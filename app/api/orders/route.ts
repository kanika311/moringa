import { apiHandler, apiSuccess } from '@/lib/api';
import { parsePagination } from '@/lib/utils';
import { Order } from '@/models/Order';

export const GET = apiHandler({ auth: 'user' }, async ({ req, user }) => {
  const { page, limit, skip } = parsePagination(req.nextUrl.searchParams);

  const [items, total] = await Promise.all([
    Order.find({ userId: user!.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments({ userId: user!.id }),
  ]);

  return apiSuccess({
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});
