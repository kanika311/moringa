import { apiHandler, apiSuccess } from '@/lib/api';
import { calculateCartPricing } from '@/lib/services/cart.service';
import { syncCartSchema } from '@/lib/validations/order.schema';

export const POST = apiHandler(
  { auth: 'optional-user', schema: syncCartSchema },
  async ({ user, body }) => {
    const summary = await calculateCartPricing({
      items: body.items,
      couponCode: body.couponCode,
      userId: user?.id,
    });
    return apiSuccess(summary);
  }
);
