import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { getDirectChildren, getTeamStats } from '@/lib/services/mlm/tree.service';
import { Order } from '@/models/Order';
import { User } from '@/models/User';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CUSTOMERS_READ },
  async ({ params }) => {
    const customer = await User.findById(params.id)
      .populate('sponsorId', 'name email referralCode')
      .lean();
    if (!customer) throw new AppError('Customer not found', 404);

    const [orders, teamStats, directReferrals] = await Promise.all([
      Order.find({ userId: customer._id }).sort({ createdAt: -1 }).limit(20).lean(),
      getTeamStats(customer),
      getDirectChildren(customer._id.toString(), customer.level),
    ]);

    return apiSuccess({ customer, orders, teamStats, directReferrals });
  }
);

const updateCustomerSchema = z.object({
  status: z.enum(['active', 'blocked']).optional(),
  mlmBlocked: z.boolean().optional(),
});

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.CUSTOMERS_WRITE,
    schema: updateCustomerSchema,
  },
  async ({ admin, params, body }) => {
    const customer = await User.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true }
    );
    if (!customer) throw new AppError('Customer not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'customer.update',
      entityType: 'User',
      entityId: customer._id.toString(),
      details: body,
    });

    return apiSuccess({ customer }, 'Customer updated');
  }
);
