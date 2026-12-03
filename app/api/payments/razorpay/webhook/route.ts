import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/lib/api';
import { connectDB } from '@/lib/db';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';
import { finalizePaidOrder } from '@/lib/services/order.service';
import { Order } from '@/models/Order';
import { Payment } from '@/models/Payment';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return apiError('Invalid webhook signature', 401);
    }

    await connectDB();
    const payload = JSON.parse(rawBody);
    const event: string = payload.event;
    const paymentEntity = payload?.payload?.payment?.entity;

    if (!paymentEntity) {
      return apiSuccess({ ignored: true }, 'No payment entity');
    }

    const razorpayOrderId: string | undefined = paymentEntity.order_id;
    const razorpayPaymentId: string | undefined = paymentEntity.id;

    if (event === 'payment.captured' && razorpayOrderId && razorpayPaymentId) {
      await finalizePaidOrder({
        razorpayOrderId,
        razorpayPaymentId,
        signatureVerified: true,
        rawPayload: payload,
      });
    } else if (event === 'payment.failed' && razorpayOrderId) {
      const order = await Order.findOne({ razorpayOrderId });
      if (order && order.paymentStatus === 'pending') {
        order.paymentStatus = 'failed';
        await order.save();
        await Payment.updateOne(
          { orderId: order._id, providerOrderId: razorpayOrderId },
          {
            $set: {
              providerPaymentId: razorpayPaymentId,
              status: 'failed',
              rawPayload: payload,
            },
          }
        );
      }
    }

    return apiSuccess({ received: true }, 'Webhook processed');
  } catch (err) {
    console.error('[Razorpay Webhook Error]', err);
    return apiError('Webhook processing failed', 500);
  }
}
