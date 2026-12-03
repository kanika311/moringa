import { AppError } from '@/lib/api';
import { createNotification, logAdminAction } from '@/lib/audit';
import { withTransaction } from '@/lib/db';
import { buildOrderStatusEmailHtml, sendEmail } from '@/lib/mailer';
import { generateOrderNumber, roundMoney } from '@/lib/utils';
import { Cart } from '@/models/Cart';
import { Coupon } from '@/models/Coupon';
import { Order, type IOrder } from '@/models/Order';
import { Payment } from '@/models/Payment';
import { Setting } from '@/models/Setting';
import { User } from '@/models/User';
import { MlmPlan } from '@/models/mlm/MlmPlan';
import type { AdminActor, OrderStatus, PaymentMethod } from '@/types';
import { calculateCartPricing } from './cart.service';
import { deductStockForOrder, restoreStockForOrder } from './inventory.service';
import { processOrderCommissions, reverseOrderCommissions } from './mlm/commission.engine';
import { creditWallet, debitWallet } from './mlm/wallet.service';
import { getPaymentProvider } from './payment.service';

export async function createOrderFromUserCart(params: {
  userId: string;
  shippingAddress: IOrder['shippingAddress'];
  paymentMethod: PaymentMethod;
  couponCode?: string;
  useWallet?: boolean;
  walletAmount?: number;
  upiTransactionRef?: string;
  notes?: string;
}) {
  const settings = await Setting.findOne({ key: 'global' }).lean();
  if (params.paymentMethod === 'cod' && settings && !settings.codEnabled) {
    throw new AppError('Cash on Delivery is currently disabled', 400);
  }
  if (params.paymentMethod === 'razorpay' && settings && !settings.razorpayEnabled) {
    throw new AppError('Online payments are currently disabled', 400);
  }

  return withTransaction(async (session) => {
    const cart = await Cart.findOne({ userId: params.userId }).session(session ?? null);
    if (!cart || cart.items.length === 0) {
      throw new AppError('Your cart is empty', 400);
    }

    const user = await User.findById(params.userId).session(session ?? null);
    if (!user || user.status === 'blocked') {
      throw new AppError('User account is not active', 403);
    }

    const pricing = await calculateCartPricing({
      items: cart.items.map((i) => ({
        productId: i.productId.toString(),
        variantId: i.variantId.toString(),
        quantity: i.quantity,
      })),
      couponCode: params.couponCode || cart.couponCode,
      userId: params.userId,
      strictStock: true,
    });

    if (pricing.items.length === 0) {
      throw new AppError('No valid items in cart', 400);
    }

    let walletUsed = 0;
    if (params.useWallet && user.walletBalance > 0) {
      const requested =
        params.walletAmount !== undefined
          ? Math.min(params.walletAmount, user.walletBalance, pricing.totalAmount)
          : Math.min(user.walletBalance, pricing.totalAmount);
      walletUsed = roundMoney(Math.max(0, requested));
    }

    const payableAmount = roundMoney(Math.max(0, pricing.totalAmount - walletUsed));
    const effectiveMethod: PaymentMethod =
      payableAmount === 0 ? 'wallet' : params.paymentMethod;

    const orderNumber = generateOrderNumber();

    if (walletUsed > 0) {
      await debitWallet({
        userId: user._id.toString(),
        amount: walletUsed,
        category: 'order_payment',
        referenceType: 'Order',
        referenceId: orderNumber,
        description: `Wallet payment applied to Order #${orderNumber}`,
        session,
      });
    }

    const isPaidImmediately = payableAmount === 0;
    const isCodOrQr = effectiveMethod === 'cod' || effectiveMethod === 'upi_qr';

    const [order] = await Order.create(
      [
        {
          orderNumber,
          userId: user._id,
          items: pricing.items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            name: i.name,
            variantName: i.variantName,
            sku: i.sku,
            image: i.image,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            mrp: i.mrp,
            bv: i.bv,
            pv: i.pv,
            gstRate: i.gstRate,
            mlmEligible: i.mlmEligible,
            lineTotal: i.lineTotal,
          })),
          shippingAddress: params.shippingAddress,
          subtotal: pricing.subtotal,
          discount: pricing.discount,
          couponCode: pricing.couponCode,
          shippingFee: pricing.shippingFee,
          gstAmount: pricing.gstAmount,
          walletUsed,
          totalAmount: pricing.totalAmount,
          payableAmount,
          totalBv: pricing.totalBv,
          totalPv: pricing.totalPv,
          paymentMethod: effectiveMethod,
          paymentStatus: isPaidImmediately ? 'paid' : 'pending',
          orderStatus: isPaidImmediately ? 'confirmed' : 'placed',
          upiTransactionRef:
            effectiveMethod === 'upi_qr' ? params.upiTransactionRef : undefined,
          statusHistory: [
            {
              status: isPaidImmediately ? 'confirmed' : 'placed',
              note: isPaidImmediately
                ? 'Order paid in full via wallet'
                : effectiveMethod === 'upi_qr'
                  ? `UPI QR payment submitted (Ref: ${params.upiTransactionRef || 'Pending'})`
                  : `Order placed via ${effectiveMethod.toUpperCase()}`,
              changedAt: new Date(),
              changedBy: 'customer',
            },
          ],
          notes: params.notes,
        },
      ],
      { session }
    );

    if (isPaidImmediately || isCodOrQr) {
      await deductStockForOrder(order, session);
      order.stockDeducted = true;
      await order.save({ session });

      if (pricing.couponCode) {
        await incrementCouponUsage(pricing.couponCode, user._id.toString(), session);
      }

      cart.items = [];
      cart.couponCode = undefined;
      await cart.save({ session });

      await Payment.create(
        [
          {
            orderId: order._id,
            userId: user._id,
            provider: effectiveMethod,
            providerPaymentId:
              effectiveMethod === 'upi_qr' ? params.upiTransactionRef : undefined,
            amount: payableAmount > 0 ? payableAmount : walletUsed,
            currency: 'INR',
            status: isPaidImmediately ? 'captured' : 'created',
            signatureVerified: isPaidImmediately,
          },
        ],
        { session }
      );

      if (isPaidImmediately) {
        const plan = await MlmPlan.findOne({ isActive: true }).session(session ?? null).lean();
        if (!plan || plan.triggerOn === 'payment') {
          await processOrderCommissions(order._id.toString(), session);
        }
      }

      await createNotification({
        recipientType: 'admin',
        type: 'order',
        title: effectiveMethod === 'upi_qr' ? 'New UPI QR Order' : 'New Order Received',
        message:
          effectiveMethod === 'upi_qr'
            ? `Order #${order.orderNumber} (₹${order.totalAmount.toFixed(2)}) via UPI QR. UTR: ${params.upiTransactionRef || 'N/A'}.`
            : `Order #${order.orderNumber} (₹${order.totalAmount.toFixed(2)}) via ${effectiveMethod.toUpperCase()}.`,
        link: `/admin/orders`,
      });

      await sendEmail({
        to: user.email,
        subject: `Order Confirmed: #${order.orderNumber}`,
        html: buildOrderStatusEmailHtml(
          user.name,
          order.orderNumber,
          order.orderStatus,
          order.totalAmount
        ),
      }).catch(() => {});

      return { order, razorpay: null };
    }

    // Razorpay checkout flow
    const provider = getPaymentProvider('razorpay');
    const rzpOrder = await provider.createOrder({
      amountInRupees: payableAmount,
      receipt: orderNumber,
      notes: { orderId: order._id.toString(), orderNumber },
    });

    order.razorpayOrderId = rzpOrder.providerOrderId;
    await order.save({ session });

    await Payment.create(
      [
        {
          orderId: order._id,
          userId: user._id,
          provider: 'razorpay',
          providerOrderId: rzpOrder.providerOrderId,
          amount: payableAmount,
          currency: rzpOrder.currency,
          status: 'created',
        },
      ],
      { session }
    );

    return {
      order,
      razorpay: {
        orderId: rzpOrder.providerOrderId,
        amount: rzpOrder.amountPaise,
        currency: rzpOrder.currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        isMock: rzpOrder.isMock,
      },
    };
  });
}

async function incrementCouponUsage(
  code: string,
  userId: string,
  session?: import('mongoose').ClientSession
) {
  const coupon = await Coupon.findOne({ code }).session(session ?? null);
  if (!coupon) return;
  coupon.usedCount += 1;
  const entry = coupon.usedBy.find((u) => u.userId.toString() === userId);
  if (entry) {
    entry.count += 1;
  } else {
    coupon.usedBy.push({
      userId: userId as unknown as typeof coupon.usedBy[0]['userId'],
      count: 1,
    });
  }
  await coupon.save({ session });
}

export async function finalizePaidOrder(params: {
  orderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId: string;
  signatureVerified: boolean;
  rawPayload?: Record<string, unknown>;
}) {
  return withTransaction(async (session) => {
    const query = params.orderId
      ? { _id: params.orderId }
      : { razorpayOrderId: params.razorpayOrderId };

    const order = await Order.findOne(query).session(session ?? null);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.paymentStatus === 'paid') {
      return order;
    }

    await deductStockForOrder(order, session);
    order.stockDeducted = true;
    order.paymentStatus = 'paid';
    order.razorpayPaymentId = params.razorpayPaymentId;
    if (order.orderStatus === 'placed') {
      order.orderStatus = 'confirmed';
      order.statusHistory.push({
        status: 'confirmed',
        note: 'Payment verified and captured',
        changedAt: new Date(),
        changedBy: 'system',
      });
    }
    await order.save({ session });

    await Payment.findOneAndUpdate(
      { orderId: order._id, provider: 'razorpay' },
      {
        $set: {
          providerPaymentId: params.razorpayPaymentId,
          status: 'captured',
          signatureVerified: params.signatureVerified,
          rawPayload: params.rawPayload,
        },
      },
      { session }
    );

    if (order.couponCode) {
      await incrementCouponUsage(order.couponCode, order.userId.toString(), session);
    }

    await Cart.updateOne(
      { userId: order.userId },
      { $set: { items: [] }, $unset: { couponCode: 1 } },
      { session }
    );

    const plan = await MlmPlan.findOne({ isActive: true }).session(session ?? null).lean();
    if (!plan || plan.triggerOn === 'payment') {
      await processOrderCommissions(order._id.toString(), session);
    }

    const user = await User.findById(order.userId).session(session ?? null).lean();
    await createNotification({
      recipientType: 'admin',
      type: 'order',
      title: 'Paid Order Received',
      message: `Order #${order.orderNumber} (₹${order.totalAmount.toFixed(2)}) paid online.`,
      link: `/admin/orders`,
    });

    if (user) {
      await sendEmail({
        to: user.email,
        subject: `Order Confirmed: #${order.orderNumber}`,
        html: buildOrderStatusEmailHtml(
          user.name,
          order.orderNumber,
          order.orderStatus,
          order.totalAmount
        ),
      }).catch(() => {});
    }

    return order;
  });
}

export async function updateOrderStatusByAdmin(params: {
  orderId: string;
  newStatus: OrderStatus;
  admin: AdminActor;
  courierName?: string;
  trackingId?: string;
  note?: string;
}) {
  const updatedOrder = await withTransaction(async (session) => {
    const order = await Order.findById(params.orderId).session(session ?? null);
    if (!order) throw new AppError('Order not found', 404);

    if (order.orderStatus === params.newStatus) {
      return order;
    }

    const prevStatus = order.orderStatus;
    order.orderStatus = params.newStatus;
    if (params.courierName) order.courierName = params.courierName;
    if (params.trackingId) order.trackingId = params.trackingId;
    order.statusHistory.push({
      status: params.newStatus,
      note: params.note || `Status changed from ${prevStatus} to ${params.newStatus}`,
      changedAt: new Date(),
      changedBy: params.admin.email,
    });

    // Mark COD as paid on delivery, or UPI QR as paid when confirmed/delivered by admin
    if (
      (params.newStatus === 'delivered' && order.paymentMethod === 'cod') ||
      (['confirmed', 'packed', 'shipped', 'delivered'].includes(params.newStatus) &&
        order.paymentMethod === 'upi_qr' &&
        order.paymentStatus === 'pending')
    ) {
      order.paymentStatus = 'paid';
      await Payment.updateOne(
        { orderId: order._id },
        { $set: { status: 'captured', signatureVerified: true } },
        { session }
      );
    }

    await order.save({ session });

    // Trigger MLM commission on delivery, or when UPI QR payment is confirmed
    if (
      order.paymentStatus === 'paid' &&
      (params.newStatus === 'delivered' ||
        (order.paymentMethod === 'upi_qr' && params.newStatus === 'confirmed'))
    ) {
      const plan = await MlmPlan.findOne({ isActive: true }).session(session ?? null).lean();
      if (params.newStatus === 'delivered' || !plan || plan.triggerOn === 'payment') {
        await processOrderCommissions(order._id.toString(), session);
      }
    }

    // Handle cancellation or return: restore stock, reverse commissions, refund wallet/Razorpay
    if (params.newStatus === 'cancelled' || params.newStatus === 'returned') {
      if (order.stockDeducted) {
        await restoreStockForOrder(order, session);
        order.stockDeducted = false;
      }

      if (order.commissionProcessed && !order.commissionReversed) {
        await reverseOrderCommissions(
          order._id.toString(),
          `Order ${params.newStatus}`,
          session
        );
      }

      if (order.walletUsed > 0 && order.paymentStatus !== 'refunded') {
        await creditWallet({
          userId: order.userId.toString(),
          amount: order.walletUsed,
          category: 'order_refund',
          referenceType: 'Order',
          referenceId: order._id.toString(),
          description: `Wallet refund for ${params.newStatus} Order #${order.orderNumber}`,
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
    }

    return order;
  });

  await logAdminAction({
    admin: params.admin,
    action: `order.status.${params.newStatus}`,
    entityType: 'Order',
    entityId: updatedOrder._id.toString(),
    details: {
      orderNumber: updatedOrder.orderNumber,
      newStatus: params.newStatus,
      courierName: params.courierName,
      trackingId: params.trackingId,
    },
  });

  const user = await User.findById(updatedOrder.userId).lean();
  if (user) {
    const tracking =
      updatedOrder.trackingId
        ? `${updatedOrder.courierName || 'Courier'} - ${updatedOrder.trackingId}`
        : undefined;
    await sendEmail({
      to: user.email,
      subject: `Order #${updatedOrder.orderNumber} is now ${updatedOrder.orderStatus}`,
      html: buildOrderStatusEmailHtml(
        user.name,
        updatedOrder.orderNumber,
        updatedOrder.orderStatus,
        updatedOrder.totalAmount,
        tracking
      ),
    }).catch(() => {});
  }

  return updatedOrder;
}
