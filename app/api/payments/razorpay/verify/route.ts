import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { finalizePaidOrder } from '@/lib/services/order.service';
import { getPaymentProvider } from '@/lib/services/payment.service';
import { verifyRazorpaySchema } from '@/lib/validations/order.schema';
import { Order } from '@/models/Order';

export const POST = apiHandler(
  { auth: 'user', schema: verifyRazorpaySchema },
  async ({ user, body }) => {
    const order = await Order.findOne({ _id: body.orderId, userId: user!.id }).lean();
    if (!order) throw new AppError('Order not found', 404);
    if (order.razorpayOrderId !== body.razorpayOrderId) {
      throw new AppError('Razorpay order ID mismatch', 400);
    }

    const provider = getPaymentProvider('razorpay');
    const isValid = provider.verifyPayment({
      providerOrderId: body.razorpayOrderId,
      providerPaymentId: body.razorpayPaymentId,
      signature: body.razorpaySignature,
    });

    if (!isValid) {
      throw new AppError('Payment signature verification failed', 400);
    }

    const updatedOrder = await finalizePaidOrder({
      orderId: order._id.toString(),
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      signatureVerified: true,
    });

    return apiSuccess({ order: updatedOrder }, 'Payment verified successfully');
  }
);
