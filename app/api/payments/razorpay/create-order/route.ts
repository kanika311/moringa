import { apiHandler, apiSuccess } from '@/lib/api';
import { createOrderFromUserCart } from '@/lib/services/order.service';
import { createOrderSchema } from '@/lib/validations/order.schema';

export const POST = apiHandler(
  { auth: 'user', schema: createOrderSchema },
  async ({ user, body }) => {
    const result = await createOrderFromUserCart({
      userId: user!.id,
      shippingAddress: {
        ...body.shippingAddress,
        country: body.shippingAddress.country || 'India',
      },
      paymentMethod: 'razorpay',
      couponCode: body.couponCode,
      useWallet: body.useWallet,
      walletAmount: body.walletAmount,
      notes: body.notes,
    });

    return apiSuccess(result, 'Order created for payment', 201);
  }
);
