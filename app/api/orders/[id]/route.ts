import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { withTransaction } from '@/lib/db';
import { restoreStockForOrder } from '@/lib/services/inventory.service';
import { reverseOrderCommissions } from '@/lib/services/mlm/commission.engine';
import { creditWallet } from '@/lib/services/mlm/wallet.service';
import { getPaymentProvider } from '@/lib/services/payment.service';
import { Order } from '@/models/Order';
import { Payment } from '@/models/Payment';

export const GET = apiHandler({ auth: 'user' }, async ({ user, params }) => {
  const order = await Order.findOne({
    _id: params.id,
    userId: user!.id,
  }).lean();
  if (!order) throw new AppError('Order not found', 404);
  return apiSuccess({ order });
});

export const PATCH = apiHandler({ auth: 'user' }, async ({ user, params }) => {
  const cancelled = await withTransaction(async (session) => {
    const order = await Order.findOne({
      _id: params.id,
      userId: user!.id,
    }).session(session ?? null);

    if (!order) throw new AppError('Order not found', 404);
    if (!['placed', 'confirmed'].includes(order.orderStatus)) {
      throw new AppError('Only placed or confirmed orders can be cancelled', 400);
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Cancelled by customer',
      changedAt: new Date(),
      changedBy: user!.email,
    });

    if (order.stockDeducted) {
      await restoreStockForOrder(order, session);
      order.stockDeducted = false;
    }

    if (order.commissionProcessed && !order.commissionReversed) {
      await reverseOrderCommissions(order._id.toString(), 'Customer cancelled', session);
    }

    if (order.walletUsed > 0) {
      await creditWallet({
        userId: order.userId.toString(),
        amount: order.walletUsed,
        category: 'order_refund',
        referenceType: 'Order',
        referenceId: order._id.toString(),
        description: `Wallet refund for cancelled Order #${order.orderNumber}`,
        session,
      });
    }

    if (
      order.paymentMethod === 'razorpay' &&
      order.paymentStatus === 'paid' &&
      order.razorpayPaymentId
    ) {
      const provider = getPaymentProvider('razorpay');
      await provider.refundPayment(order.razorpayPaymentId, order.payableAmount);
      order.paymentStatus = 'refunded';
      await Payment.updateOne(
        { orderId: order._id },
        { $set: { status: 'refunded' } },
        { session }
      );
    } else if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }

    await order.save({ session });
    return order;
  });

  return apiSuccess({ order: cancelled }, 'Order cancelled');
});
