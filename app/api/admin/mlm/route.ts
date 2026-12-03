import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { createNotification, logAdminAction } from '@/lib/audit';
import { withTransaction } from '@/lib/db';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { processWithdrawalAction, runPayoutAndRankCycle } from '@/lib/services/mlm/payout.service';
import { getDirectChildren, getTeamStats, getUplineIds } from '@/lib/services/mlm/tree.service';
import { creditWallet, debitWallet } from '@/lib/services/mlm/wallet.service';
import { parsePagination } from '@/lib/utils';
import { mlmPlanSchema, rankSchema, walletAdjustSchema } from '@/lib/validations/mlm.schema';
import { User } from '@/models/User';
import { Commission } from '@/models/mlm/Commission';
import { Kyc } from '@/models/mlm/Kyc';
import { MlmPlan } from '@/models/mlm/MlmPlan';
import { Rank } from '@/models/mlm/Rank';
import { Withdrawal } from '@/models/mlm/Withdrawal';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.MLM_READ },
  async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const section = sp.get('section') || 'overview';
    const { page, limit, skip } = parsePagination(sp);

    if (section === 'plan') {
      const plan = await MlmPlan.findOne({ key: 'default' }).lean();
      return apiSuccess({ plan });
    }

    if (section === 'ranks') {
      const ranks = await Rank.find().sort({ order: 1 }).lean();
      return apiSuccess({ ranks });
    }

    if (section === 'tree') {
      const userId = sp.get('userId');
      const q = sp.get('q')?.trim();

      if (q) {
        const users = await User.find({
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
            { referralCode: { $regex: q, $options: 'i' } },
          ],
        })
          .select('name email referralCode level rank personalVolume teamVolume isActiveThisMonth mlmBlocked sponsorId path')
          .limit(20)
          .lean();
        return apiSuccess({ users });
      }

      if (userId) {
        const node = await User.findById(userId).lean();
        if (!node) throw new AppError('User not found', 404);
        const uplineIds = getUplineIds(node);
        const [uplines, children, teamStats] = await Promise.all([
          User.find({ _id: { $in: uplineIds } })
            .select('name email referralCode level rank')
            .lean(),
          getDirectChildren(node._id.toString(), node.level),
          getTeamStats(node),
        ]);
        return apiSuccess({ node, uplines, children, teamStats });
      }

      const roots = await User.find({ sponsorId: null })
        .select('name email referralCode level rank personalVolume teamVolume isActiveThisMonth mlmBlocked createdAt')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return apiSuccess({ roots });
    }

    if (section === 'commissions') {
      const status = sp.get('status');
      const query = status ? { status } : {};
      const [items, total] = await Promise.all([
        Commission.find(query)
          .populate('userId', 'name email referralCode')
          .populate('buyerId', 'name email referralCode')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Commission.countDocuments(query),
      ]);
      return apiSuccess({
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    }

    if (section === 'withdrawals') {
      const status = sp.get('status');
      const query = status ? { status } : {};
      const [items, total] = await Promise.all([
        Withdrawal.find(query)
          .populate('userId', 'name email referralCode')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Withdrawal.countDocuments(query),
      ]);
      return apiSuccess({
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    }

    if (section === 'kyc') {
      const status = sp.get('status');
      const query = status ? { status } : {};
      const items = await Kyc.find(query)
        .populate('userId', 'name email referralCode')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
      return apiSuccess({ items });
    }

    // Overview
    const [plan, ranks, topEarners, totalCommissions, pendingWithdrawals, pendingKyc] =
      await Promise.all([
        MlmPlan.findOne({ key: 'default' }).lean(),
        Rank.find().sort({ order: 1 }).lean(),
        User.find()
          .select('name email referralCode rank walletBalance personalVolume teamVolume')
          .sort({ teamVolume: -1 })
          .limit(10)
          .lean(),
        Commission.aggregate<{ total: number }>([
          { $match: { status: 'credited' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Withdrawal.countDocuments({ status: 'pending' }),
        Kyc.countDocuments({ status: 'pending' }),
      ]);

    return apiSuccess({
      plan,
      ranks,
      topEarners,
      totalCommissionsPaid: totalCommissions[0]?.total ?? 0,
      pendingWithdrawals,
      pendingKyc,
    });
  }
);

const mlmActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('update-plan'),
    data: mlmPlanSchema,
  }),
  z.object({
    action: z.literal('upsert-rank'),
    id: z.string().optional(),
    data: rankSchema,
  }),
  z.object({
    action: z.literal('delete-rank'),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal('process-withdrawal'),
    withdrawalId: z.string().min(1),
    status: z.enum(['approved', 'paid', 'rejected']),
    transactionRef: z.string().optional(),
    adminNote: z.string().optional(),
  }),
  z.object({
    action: z.literal('process-kyc'),
    kycId: z.string().min(1),
    status: z.enum(['approved', 'rejected']),
    rejectionReason: z.string().optional(),
  }),
  z.object({
    action: z.literal('wallet-adjust'),
    data: walletAdjustSchema,
  }),
  z.object({
    action: z.literal('toggle-mlm-block'),
    userId: z.string().min(1),
    mlmBlocked: z.boolean(),
  }),
  z.object({
    action: z.literal('run-payout-cycle'),
  }),
]);

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.MLM_READ,
    schema: mlmActionSchema,
  },
  async ({ admin, body }) => {
    if (body.action === 'update-plan') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.MLM_MANAGE)) {
        throw new AppError('Insufficient permissions to edit MLM plan', 403);
      }
      const plan = await MlmPlan.findOneAndUpdate(
        { key: 'default' },
        { $set: { ...body.data, key: 'default' } },
        { upsert: true, new: true }
      );
      await logAdminAction({
        admin: admin!,
        action: 'mlm.plan.update',
        entityType: 'MlmPlan',
        entityId: plan._id.toString(),
      });
      return apiSuccess({ plan }, 'MLM plan updated');
    }

    if (body.action === 'upsert-rank') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.MLM_MANAGE)) {
        throw new AppError('Insufficient permissions', 403);
      }
      const rank = body.id
        ? await Rank.findByIdAndUpdate(body.id, { $set: body.data }, { new: true })
        : await Rank.create(body.data);
      await logAdminAction({
        admin: admin!,
        action: 'mlm.rank.upsert',
        entityType: 'Rank',
        entityId: rank?._id.toString(),
      });
      return apiSuccess({ rank }, 'Rank saved');
    }

    if (body.action === 'delete-rank') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.MLM_MANAGE)) {
        throw new AppError('Insufficient permissions', 403);
      }
      await Rank.findByIdAndDelete(body.id);
      return apiSuccess(null, 'Rank deleted');
    }

    if (body.action === 'process-withdrawal') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.WITHDRAWALS_APPROVE)) {
        throw new AppError('Insufficient permissions to process withdrawals', 403);
      }
      const withdrawal = await processWithdrawalAction({
        withdrawalId: body.withdrawalId,
        action: body.status,
        adminId: admin!.id,
        transactionRef: body.transactionRef,
        adminNote: body.adminNote,
      });
      await logAdminAction({
        admin: admin!,
        action: `mlm.withdrawal.${body.status}`,
        entityType: 'Withdrawal',
        entityId: body.withdrawalId,
        details: { transactionRef: body.transactionRef },
      });
      return apiSuccess({ withdrawal }, `Withdrawal marked ${body.status}`);
    }

    if (body.action === 'process-kyc') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.KYC_APPROVE)) {
        throw new AppError('Insufficient permissions to review KYC', 403);
      }
      const kyc = await Kyc.findByIdAndUpdate(
        body.kycId,
        {
          $set: {
            status: body.status,
            rejectionReason: body.rejectionReason,
            reviewedBy: admin!.id,
            reviewedAt: new Date(),
          },
        },
        { new: true }
      );
      if (!kyc) throw new AppError('KYC record not found', 404);

      await createNotification({
        recipientType: 'user',
        recipientId: kyc.userId.toString(),
        type: 'kyc',
        title: `KYC ${body.status === 'approved' ? 'Approved' : 'Rejected'}`,
        message:
          body.status === 'approved'
            ? 'Your KYC has been approved. You can now request wallet withdrawals.'
            : `Your KYC was rejected: ${body.rejectionReason || 'Please re-submit valid documents.'}`,
        link: '/account/mlm/kyc',
      });

      await logAdminAction({
        admin: admin!,
        action: `mlm.kyc.${body.status}`,
        entityType: 'Kyc',
        entityId: kyc._id.toString(),
      });
      return apiSuccess({ kyc }, `KYC ${body.status}`);
    }

    if (body.action === 'wallet-adjust') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.WALLET_ADJUST)) {
        throw new AppError('Insufficient permissions to adjust wallets', 403);
      }
      const newBalance = await withTransaction(async (session) => {
        if (body.data.type === 'credit') {
          return creditWallet({
            userId: body.data.userId,
            amount: body.data.amount,
            category: 'admin_adjustment',
            referenceType: 'Admin',
            referenceId: admin!.id,
            description: `Admin credit: ${body.data.reason}`,
            session,
          });
        }
        const res = await debitWallet({
          userId: body.data.userId,
          amount: body.data.amount,
          category: 'admin_adjustment',
          referenceType: 'Admin',
          referenceId: admin!.id,
          description: `Admin debit: ${body.data.reason}`,
          session,
        });
        return res.balanceAfter;
      });

      await logAdminAction({
        admin: admin!,
        action: `mlm.wallet.${body.data.type}`,
        entityType: 'User',
        entityId: body.data.userId,
        details: { amount: body.data.amount, reason: body.data.reason },
      });
      return apiSuccess({ walletBalance: newBalance }, 'Wallet adjusted');
    }

    if (body.action === 'toggle-mlm-block') {
      if (!hasPermission(admin!.permissions, PERMISSIONS.MLM_MANAGE)) {
        throw new AppError('Insufficient permissions', 403);
      }
      const user = await User.findByIdAndUpdate(
        body.userId,
        { $set: { mlmBlocked: body.mlmBlocked } },
        { new: true }
      );
      if (!user) throw new AppError('User not found', 404);
      await logAdminAction({
        admin: admin!,
        action: 'mlm.user.block_toggle',
        entityType: 'User',
        entityId: user._id.toString(),
        details: { mlmBlocked: body.mlmBlocked },
      });
      return apiSuccess({ user }, 'User MLM status updated');
    }

    // run-payout-cycle
    if (!hasPermission(admin!.permissions, PERMISSIONS.MLM_MANAGE)) {
      throw new AppError('Insufficient permissions', 403);
    }
    const result = await runPayoutAndRankCycle();
    await logAdminAction({
      admin: admin!,
      action: 'mlm.payout_cycle.run',
      entityType: 'MlmPlan',
      details: result,
    });
    return apiSuccess(result, 'Payout & rank recalculation cycle complete');
  }
);
