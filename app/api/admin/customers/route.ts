import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { parsePagination } from '@/lib/utils';
import { User } from '@/models/User';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CUSTOMERS_READ },
  async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp);
    const q = sp.get('q')?.trim();

    const query: Record<string, unknown> = {};
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { referralCode: { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(query)
        .populate('sponsorId', 'name email referralCode')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return apiSuccess({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }
);
