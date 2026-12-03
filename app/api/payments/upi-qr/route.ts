import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { createOrderFromUserCart } from '@/lib/services/order.service';
import { createOrderSchema } from '@/lib/validations/order.schema';

export const POST = apiHandler(
  { auth: 'user', schema: createOrderSchema },
  async ({ user, body }) => {
    if (!body.upiTransactionRef || body.upiTransactionRef.trim().length < 4) {
      throw new AppError('Please enter your UPI Transaction / UTR Reference Number', 400);
    }

    const result = await createOrderFromUserCart({
      userId: user!.id,
      shippingAddress: {
        ...body.shippingAddress,
        country: body.shippingAddress.country || 'India',
      },
      paymentMethod: 'upi_qr',
      couponCode: body.couponCode,
      useWallet: body.useWallet,
      walletAmount: body.walletAmount,
      upiTransactionRef: body.upiTransactionRef.trim(),
      notes: body.notes,
    });

    return apiSuccess(result, 'UPI QR order submitted for verification', 201);
  }
);
