import type { ClientSession } from 'mongoose';
import { User } from '@/models/User';
import { Rank } from '@/models/mlm/Rank';

export async function recalculateUserRank(
  userId: string,
  session?: ClientSession
): Promise<string> {
  const [user, ranks] = await Promise.all([
    User.findById(userId).session(session ?? null),
    Rank.find().sort({ order: -1 }).session(session ?? null).lean(),
  ]);

  if (!user || ranks.length === 0) {
    return user?.rank || 'Starter';
  }

  const activeDirects = await User.countDocuments({
    sponsorId: user._id,
    isActiveThisMonth: true,
  }).session(session ?? null);

  let qualifiedRank = ranks[ranks.length - 1]?.name || 'Starter';
  for (const r of ranks) {
    if (
      user.personalVolume >= r.minPersonalVolume &&
      user.teamVolume >= r.minTeamVolume &&
      activeDirects >= r.minActiveDirects
    ) {
      qualifiedRank = r.name;
      break;
    }
  }

  if (user.rank !== qualifiedRank) {
    user.rank = qualifiedRank;
    await user.save({ session });
  }

  return qualifiedRank;
}

export async function getUserRankProgress(userId: string) {
  const [user, ranks] = await Promise.all([
    User.findById(userId).lean(),
    Rank.find().sort({ order: 1 }).lean(),
  ]);

  if (!user) return null;

  const activeDirects = await User.countDocuments({
    sponsorId: user._id,
    isActiveThisMonth: true,
  });

  const currentIdx = ranks.findIndex((r) => r.name === user.rank);
  const currentRank = currentIdx >= 0 ? ranks[currentIdx] : ranks[0] ?? null;
  const nextRank =
    currentIdx >= 0 && currentIdx + 1 < ranks.length
      ? ranks[currentIdx + 1]
      : currentIdx < 0
        ? ranks[0] ?? null
        : null;

  return {
    currentRank: user.rank,
    currentRankDetails: currentRank,
    nextRank,
    personalVolume: user.personalVolume,
    teamVolume: user.teamVolume,
    activeDirects,
    allRanks: ranks,
  };
}
