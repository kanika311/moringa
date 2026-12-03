import { apiHandler, apiSuccess } from '@/lib/api';
import { parsePagination } from '@/lib/utils';
import { Commission } from '@/models/mlm/Commission';

export const GET = apiHandler({ auth: 'user' }, async ({ req, user }) => {
  const { page, limit, skip } = parsePagination(req.nextUrl.searchParams);
  const status = req.nextUrl.searchParams.get('status');

  const query: Record<string, unknown> = { userId: user!.id };
  if (status) query.status = status;

  const [items, total] = await Promise.all([
    Commission.find(query)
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
});
