import mongoose from 'mongoose';
import { AppError } from '@/lib/api';
import { User, type IUser } from '@/models/User';
import type { MlmNodeDTO } from '@/types';

export function getSubtreePrefix(user: { _id: mongoose.Types.ObjectId | string; path: string }): string {
  const idStr = user._id.toString();
  return user.path ? `${user.path}/${idStr}` : idStr;
}

/**
 * Returns ordered upline user IDs from closest (L1 direct sponsor) to furthest ancestor.
 */
export function getUplineIds(user: Pick<IUser, 'path'>): string[] {
  if (!user.path) return [];
  return user.path.split('/').filter(Boolean).reverse();
}

export async function validateNoCircularReferral(
  userId: string,
  candidateSponsorId: string
): Promise<void> {
  if (userId === candidateSponsorId) {
    throw new AppError('Self-referral is not allowed', 400);
  }
  const sponsor = await User.findById(candidateSponsorId).select('path').lean();
  if (!sponsor) {
    throw new AppError('Sponsor not found', 404);
  }
  const ancestors = sponsor.path ? sponsor.path.split('/').filter(Boolean) : [];
  if (ancestors.includes(userId)) {
    throw new AppError('Circular referral detected', 400);
  }
}

export async function getDirectChildren(
  userId: string,
  rootLevel: number
): Promise<MlmNodeDTO[]> {
  const children = await User.find({ sponsorId: userId })
    .select('name email referralCode level rank personalVolume teamVolume isActiveThisMonth createdAt')
    .sort({ createdAt: -1 })
    .lean();

  if (children.length === 0) return [];

  const childIds = children.map((c) => c._id);
  const directCounts = await User.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
    { $match: { sponsorId: { $in: childIds } } },
    { $group: { _id: '$sponsorId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(directCounts.map((d) => [d._id.toString(), d.count]));

  return children.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    email: c.email,
    referralCode: c.referralCode,
    level: c.level,
    relativeLevel: c.level - rootLevel,
    rank: c.rank,
    personalVolume: c.personalVolume,
    teamVolume: c.teamVolume,
    isActiveThisMonth: c.isActiveThisMonth,
    directCount: countMap.get(c._id.toString()) ?? 0,
    joinedAt: c.createdAt.toISOString(),
  }));
}

export async function getDownlineList(
  rootUser: Pick<IUser, '_id' | 'path' | 'level'>,
  options: { relativeLevel?: number; page?: number; limit?: number; search?: string } = {}
) {
  const prefix = getSubtreePrefix(rootUser);
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(100, Math.max(1, options.limit ?? 20));
  const skip = (page - 1) * limit;

  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const query: Record<string, unknown> = {
    path: { $regex: `^${escaped}(/|$)` },
  };

  if (options.relativeLevel && options.relativeLevel > 0) {
    query.level = rootUser.level + options.relativeLevel;
  }

  if (options.search && options.search.trim()) {
    const term = options.search.trim();
    query.$or = [
      { name: { $regex: term, $options: 'i' } },
      { email: { $regex: term, $options: 'i' } },
      { referralCode: { $regex: term, $options: 'i' } },
    ];
  }

  const [nodes, total] = await Promise.all([
    User.find(query)
      .select('name email referralCode level rank personalVolume teamVolume isActiveThisMonth createdAt')
      .sort({ level: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(query),
  ]);

  const items: MlmNodeDTO[] = nodes.map((n) => ({
    id: n._id.toString(),
    name: n.name,
    email: n.email,
    referralCode: n.referralCode,
    level: n.level,
    relativeLevel: n.level - rootUser.level,
    rank: n.rank,
    personalVolume: n.personalVolume,
    teamVolume: n.teamVolume,
    isActiveThisMonth: n.isActiveThisMonth,
    directCount: 0,
    joinedAt: n.createdAt.toISOString(),
  }));

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getTeamStats(rootUser: Pick<IUser, '_id' | 'path' | 'level'>) {
  const prefix = getSubtreePrefix(rootUser);
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const [levelStats, directCount] = await Promise.all([
    User.aggregate<{
      _id: number;
      total: number;
      active: number;
      pvSum: number;
    }>([
      { $match: { path: { $regex: `^${escaped}(/|$)` } } },
      {
        $group: {
          _id: '$level',
          total: { $sum: 1 },
          active: { $sum: { $cond: ['$isActiveThisMonth', 1, 0] } },
          pvSum: { $sum: '$personalVolume' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    User.countDocuments({ sponsorId: rootUser._id }),
  ]);

  let totalTeam = 0;
  let activeTeam = 0;
  const byLevel = levelStats.map((row) => {
    totalTeam += row.total;
    activeTeam += row.active;
    return {
      level: row._id - rootUser.level,
      members: row.total,
      activeMembers: row.active,
      volume: row.pvSum,
    };
  });

  return {
    totalTeam,
    activeTeam,
    inactiveTeam: Math.max(0, totalTeam - activeTeam),
    directCount,
    byLevel,
  };
}
