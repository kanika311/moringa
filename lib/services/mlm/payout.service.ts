import { AppError } from '@/lib/api';
import { createNotification } from '@/lib/audit';
import { withTransaction } from '@/lib/db';
import { roundMoney } from '@/lib/utils';
import { User } from '@/models/User';
import { Kyc } from '@/models/mlm/Kyc';
import { MlmPlan } from '@/models/mlm/MlmPlan';
import { Rank } from '@/models/mlm/Rank';
import { Withdrawal } from '@/models/mlm/Withdrawal';
import { recalculateUserRank } from './rank.service';
import { creditWallet, debitWallet } from './wallet.service';
import { getMonthKey } from './commission.engine';

export async function requestWithdrawal(params: {
  userId: string;
  amount: number;
  method: 'bank' | 'upi';
  upiId?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
}) {
  return withTransaction(async (session) => {
    const plan = await MlmPlan.findOne({ isActive: true }).session(session ?? null).lean();
    const minAmount = plan?.minWithdrawalAmount ?? 500;
    const tdsPercent = plan?.tdsPercent ?? 5;
    const requireKyc = plan?.requireKycForWithdrawal ?? true;

    if (params.amount < minAmount) {
      throw new AppError(`Minimum withdrawal amount is ₹${minAmount}`, 400);
    }

    if (requireKyc) {
      const kyc = await Kyc.findOne({ userId: params.userId })
        .session(session ?? null)
        .lean();
      if (!kyc || kyc.status !== 'approved') {
        throw new AppError('KYC verification must be approved before requesting withdrawal', 403);
      }
    }

    if (params.method === 'upi' && !params.upiId) {
      throw new AppError('UPI ID is required for UPI withdrawals', 400);
    }
    if (
      params.method === 'bank' &&
      (!params.accountNumber || !params.ifscCode || !params.accountHolderName)
    ) {
      throw new AppError('Complete bank account details are required', 400);
    }

    const tdsAmount = roundMoney((params.amount * tdsPercent) / 100);
    const netPayable = roundMoney(params.amount - tdsAmount);

    await debitWallet({
      userId: params.userId,
      amount: params.amount,
      category: 'withdrawal',
      referenceType: 'Withdrawal',
      description: `Withdrawal request of ₹${params.amount} (TDS ₹${tdsAmount})`,
      session,
    });

    const [withdrawal] = await Withdrawal.create(
      [
        {
          userId: params.userId,
          amount: params.amount,
          tdsAmount,
          netPayable,
          method: params.method,
          payoutDetails: {
            upiId: params.upiId,
            bankName: params.bankName,
            accountNumber: params.accountNumber,
            ifscCode: params.ifscCode,
            accountHolderName: params.accountHolderName,
          },
          status: 'pending',
        },
      ],
      { session }
    );

    await createNotification({
      recipientType: 'admin',
      type: 'withdrawal',
      title: 'New Withdrawal Request',
      message: `Withdrawal request of ₹${params.amount} submitted.`,
      link: '/admin/mlm/withdrawals',
    });

    return withdrawal;
  });
}

export async function processWithdrawalAction(params: {
  withdrawalId: string;
  action: 'approved' | 'paid' | 'rejected';
  adminId: string;
  transactionRef?: string;
  adminNote?: string;
}) {
  return withTransaction(async (session) => {
    const withdrawal = await Withdrawal.findById(params.withdrawalId).session(session ?? null);
    if (!withdrawal) {
      throw new AppError('Withdrawal request not found', 404);
    }

    if (withdrawal.status === 'paid' || withdrawal.status === 'rejected') {
      throw new AppError(`Withdrawal is already ${withdrawal.status}`, 400);
    }

    if (params.action === 'rejected') {
      withdrawal.status = 'rejected';
      withdrawal.adminNote = params.adminNote;
      withdrawal.processedBy = params.adminId as unknown as typeof withdrawal.processedBy;
      withdrawal.processedAt = new Date();
      await withdrawal.save({ session });

      await creditWallet({
        userId: withdrawal.userId.toString(),
        amount: withdrawal.amount,
        category: 'withdrawal_refund',
        referenceType: 'Withdrawal',
        referenceId: withdrawal._id.toString(),
        description: `Refund for rejected withdrawal (${params.adminNote || 'Rejected by admin'})`,
        session,
      });

      await createNotification({
        recipientType: 'user',
        recipientId: withdrawal.userId.toString(),
        type: 'withdrawal',
        title: 'Withdrawal Rejected',
        message: `Your withdrawal of ₹${withdrawal.amount} was rejected and refunded to your wallet.`,
        link: '/account/mlm/withdrawals',
      });

      return withdrawal;
    }

    withdrawal.status = params.action;
    if (params.transactionRef) withdrawal.transactionRef = params.transactionRef;
    if (params.adminNote) withdrawal.adminNote = params.adminNote;
    withdrawal.processedBy = params.adminId as unknown as typeof withdrawal.processedBy;
    withdrawal.processedAt = new Date();
    await withdrawal.save({ session });

    await createNotification({
      recipientType: 'user',
      recipientId: withdrawal.userId.toString(),
      type: 'withdrawal',
      title: `Withdrawal ${params.action === 'paid' ? 'Paid' : 'Approved'}`,
      message: `Your withdrawal of ₹${withdrawal.netPayable} has been marked ${params.action}.`,
      link: '/account/mlm/withdrawals',
    });

    return withdrawal;
  });
}

export async function runPayoutAndRankCycle() {
  const plan = await MlmPlan.findOne({ isActive: true }).lean();
  const ranks = await Rank.find().lean();
  const rankMap = new Map(ranks.map((r) => [r.name, r]));
  const monthKey = getMonthKey();

  const users = await User.find({ status: 'active' }).select(
    '_id rank monthlyPersonalBv lastActiveMonth isActiveThisMonth'
  );

  let ranksUpdated = 0;
  let flatBonusesPaid = 0;

  for (const u of users) {
    // Reset monthly active status if month rolled over
    if (u.lastActiveMonth !== monthKey && plan && plan.monthlyMinPersonalBv > 0) {
      u.monthlyPersonalBv = 0;
      u.isActiveThisMonth = false;
      u.lastActiveMonth = monthKey;
      await u.save();
    }

    const oldRank = u.rank;
    const newRank = await recalculateUserRank(u._id.toString());
    if (newRank !== oldRank) {
      ranksUpdated += 1;
      const rankDef = rankMap.get(newRank);
      if (rankDef && rankDef.flatBonus > 0) {
        await creditWallet({
          userId: u._id.toString(),
          amount: rankDef.flatBonus,
          category: 'rank_bonus',
          referenceType: 'Rank',
          referenceId: rankDef._id.toString(),
          description: `One-time rank promotion bonus for achieving ${newRank}`,
        });
        flatBonusesPaid += 1;
      }
    }
  }

  return {
    usersProcessed: users.length,
    ranksUpdated,
    flatBonusesPaid,
  };
}
