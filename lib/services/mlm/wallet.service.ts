import type { ClientSession } from 'mongoose';
import { AppError } from '@/lib/api';
import { roundMoney } from '@/lib/utils';
import { User } from '@/models/User';
import { WalletTransaction, type IWalletTransaction } from '@/models/mlm/WalletTransaction';

export async function creditWallet(params: {
  userId: string;
  amount: number;
  category: IWalletTransaction['category'];
  referenceType?: string;
  referenceId?: string;
  level?: number;
  description: string;
  session?: ClientSession;
}): Promise<number> {
  const amount = roundMoney(params.amount);
  if (amount <= 0) return 0;

  const updated = await User.findByIdAndUpdate(
    params.userId,
    { $inc: { walletBalance: amount } },
    { new: true, session: params.session }
  );

  if (!updated) {
    throw new AppError('User not found for wallet credit', 404);
  }

  await WalletTransaction.create(
    [
      {
        userId: updated._id,
        type: 'credit',
        category: params.category,
        amount,
        balanceAfter: roundMoney(updated.walletBalance),
        status: 'completed',
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        level: params.level,
        description: params.description,
      },
    ],
    { session: params.session }
  );

  return roundMoney(updated.walletBalance);
}

export async function debitWallet(params: {
  userId: string;
  amount: number;
  category: IWalletTransaction['category'];
  referenceType?: string;
  referenceId?: string;
  description: string;
  allowPartialClamp?: boolean;
  session?: ClientSession;
}): Promise<{ debited: number; balanceAfter: number }> {
  const amount = roundMoney(params.amount);
  if (amount <= 0) {
    const u = await User.findById(params.userId).session(params.session ?? null).lean();
    return { debited: 0, balanceAfter: u?.walletBalance ?? 0 };
  }

  let effectiveDebit = amount;
  if (params.allowPartialClamp) {
    const userDoc = await User.findById(params.userId)
      .session(params.session ?? null)
      .lean();
    if (!userDoc) throw new AppError('User not found', 404);
    effectiveDebit = Math.min(amount, Math.max(0, roundMoney(userDoc.walletBalance)));
    if (effectiveDebit <= 0) {
      return { debited: 0, balanceAfter: userDoc.walletBalance };
    }
  }

  const updated = await User.findOneAndUpdate(
    { _id: params.userId, walletBalance: { $gte: effectiveDebit } },
    { $inc: { walletBalance: -effectiveDebit } },
    { new: true, session: params.session }
  );

  if (!updated) {
    throw new AppError('Insufficient wallet balance', 400);
  }

  await WalletTransaction.create(
    [
      {
        userId: updated._id,
        type: 'debit',
        category: params.category,
        amount: effectiveDebit,
        balanceAfter: roundMoney(updated.walletBalance),
        status: 'completed',
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        description: params.description,
      },
    ],
    { session: params.session }
  );

  return {
    debited: effectiveDebit,
    balanceAfter: roundMoney(updated.walletBalance),
  };
}
