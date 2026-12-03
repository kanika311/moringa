import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { parsePagination } from '@/lib/utils';
import { Order } from '@/models/Order';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.ORDERS_READ },
  async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp);
    const status = sp.get('status');
    const q = sp.get('q')?.trim();

    const query: Record<string, unknown> = {};
    if (status) query.orderStatus = status;
    if (q) {
      query.$or = [
        { orderNumber: { $regex: q, $options: 'i' } },
        { 'shippingAddress.fullName': { $regex: q, $options: 'i' } },
        { 'shippingAddress.phone': { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Order.find(query)
        .populate('userId', 'name email referralCode')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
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
