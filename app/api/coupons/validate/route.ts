import { z } from 'zod';
import { apiHandler, apiSuccess } from '@/lib/api';
import { calculateCartPricing } from '@/lib/services/cart.service';
import { cartItemSchema } from '@/lib/validations/order.schema';

const validateCouponReqSchema = z.object({
  code: z.string().trim().min(1).toUpperCase(),
  items: z.array(cartItemSchema).min(1),
});

export const POST = apiHandler(
  { auth: 'optional-user', schema: validateCouponReqSchema },
  async ({ user, body }) => {
    const summary = await calculateCartPricing({
      items: body.items,
      couponCode: body.code,
      userId: user?.id,
      strictStock: false,
    });
    return apiSuccess(
      {
        valid: !summary.couponError && summary.discount > 0,
        discount: summary.discount,
        couponCode: summary.couponCode,
        error: summary.couponError || null,
        summary,
      },
      summary.couponError || 'Coupon applied'
    );
  }
);
