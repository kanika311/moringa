import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { couponSchema } from '@/lib/validations/order.schema';
import { Coupon } from '@/models/Coupon';

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.COUPONS_MANAGE,
    schema: couponSchema.partial(),
  },
  async ({ admin, params, body }) => {
    const update: Record<string, unknown> = { ...body };
    if (body.startsAt) update.startsAt = new Date(body.startsAt);
    if (body.expiresAt) update.expiresAt = new Date(body.expiresAt);

    const coupon = await Coupon.findByIdAndUpdate(params.id, { $set: update }, { new: true });
    if (!coupon) throw new AppError('Coupon not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'coupon.update',
      entityType: 'Coupon',
      entityId: params.id,
    });

    return apiSuccess({ coupon }, 'Coupon updated');
  }
);

export const DELETE = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.COUPONS_MANAGE },
  async ({ admin, params }) => {
    const deleted = await Coupon.findByIdAndDelete(params.id);
    if (!deleted) throw new AppError('Coupon not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'coupon.delete',
      entityType: 'Coupon',
      entityId: params.id,
    });

    return apiSuccess(null, 'Coupon deleted');
  }
);
