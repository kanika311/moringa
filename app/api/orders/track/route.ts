import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { Order } from '@/models/Order';

export const GET = apiHandler(
  { auth: 'none', rateLimit: { limit: 20, windowMs: 60_000 } },
  async ({ req }) => {
  const orderNumber = req.nextUrl.searchParams.get('orderNumber')?.trim().toUpperCase();
  const phone = req.nextUrl.searchParams.get('phone')?.trim();

  if (!orderNumber) {
    throw new AppError('Order number is required', 400);
  }

  const order = await Order.findOne({ orderNumber }).lean();
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (phone && !order.shippingAddress.phone.endsWith(phone.slice(-4))) {
    throw new AppError('Phone number does not match order records', 403);
  }

  return apiSuccess({
    order: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      courierName: order.courierName,
      trackingId: order.trackingId,
      statusHistory: order.statusHistory,
      totalAmount: order.totalAmount,
      items: order.items,
      createdAt: order.createdAt,
    },
  });
});
