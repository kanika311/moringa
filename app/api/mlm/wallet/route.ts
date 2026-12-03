import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { parsePagination } from '@/lib/utils';
import { User } from '@/models/User';
import { WalletTransaction } from '@/models/mlm/WalletTransaction';

export const GET = apiHandler({ auth: 'user' }, async ({ req, user }) => {
  const { page, limit, skip } = parsePagination(req.nextUrl.searchParams);

  const [me, items, total] = await Promise.all([
    User.findById(user!.id).select('walletBalance').lean(),
    WalletTransaction.find({ userId: user!.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WalletTransaction.countDocuments({ userId: user!.id }),
  ]);

  if (!me) throw new AppError('User not found', 404);

  return apiSuccess({
    balance: me.walletBalance,
    transactions: items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});
