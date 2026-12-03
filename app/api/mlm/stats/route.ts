import mongoose from 'mongoose';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { getUserRankProgress } from '@/lib/services/mlm/rank.service';
import { getTeamStats } from '@/lib/services/mlm/tree.service';
import { User } from '@/models/User';
import { Commission } from '@/models/mlm/Commission';
import { MlmPlan } from '@/models/mlm/MlmPlan';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const me = await User.findById(user!.id).lean();
  if (!me) throw new AppError('User not found', 404);

  const userObjectId = new mongoose.Types.ObjectId(user!.id);

  const [teamStats, rankProgress, earningsAgg, plan] = await Promise.all([
    getTeamStats(me),
    getUserRankProgress(user!.id),
    Commission.aggregate<{ _id: string; total: number }>([
      { $match: { userId: userObjectId, status: 'credited' } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    MlmPlan.findOne({ isActive: true }).lean(),
  ]);

  const earningsByType: Record<string, number> = {
    direct: 0,
    level: 0,
    rank_bonus: 0,
  };
  let totalEarned = 0;
  for (const row of earningsAgg) {
    earningsByType[row._id] = row.total;
    totalEarned += row.total;
  }

  return apiSuccess({
    profile: {
      referralCode: me.referralCode,
      rank: me.rank,
      walletBalance: me.walletBalance,
      personalVolume: me.personalVolume,
      teamVolume: me.teamVolume,
      monthlyPersonalBv: me.monthlyPersonalBv,
      isActiveThisMonth: me.isActiveThisMonth,
      mlmBlocked: me.mlmBlocked,
    },
    teamStats,
    rankProgress,
    earnings: {
      totalEarned,
      byType: earningsByType,
    },
    plan: plan
      ? {
          name: plan.name,
          maxDepth: plan.maxDepth,
          monthlyMinPersonalBv: plan.monthlyMinPersonalBv,
          minWithdrawalAmount: plan.minWithdrawalAmount,
          tdsPercent: plan.tdsPercent,
          levels: plan.levels,
        }
      : null,
  });
});
