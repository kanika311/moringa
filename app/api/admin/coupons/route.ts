import { apiHandler, apiSuccess } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { couponSchema } from '@/lib/validations/order.schema';
import { Coupon } from '@/models/Coupon';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.COUPONS_MANAGE },
  async () => {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return apiSuccess({ coupons });
  }
);

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.COUPONS_MANAGE,
    schema: couponSchema,
  },
  async ({ admin, body }) => {
    const coupon = await Coupon.create({
      ...body,
      startsAt: body.startsAt ? new Date(body.startsAt) : new Date(),
      expiresAt: new Date(body.expiresAt),
    });

    await logAdminAction({
      admin: admin!,
      action: 'coupon.create',
      entityType: 'Coupon',
      entityId: coupon._id.toString(),
      details: { code: coupon.code },
    });

    return apiSuccess({ coupon }, 'Coupon created', 201);
  }
);
