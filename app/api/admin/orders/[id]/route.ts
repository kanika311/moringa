import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { updateOrderStatusByAdmin } from '@/lib/services/order.service';
import { updateOrderStatusSchema } from '@/lib/validations/order.schema';
import { Order } from '@/models/Order';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.ORDERS_READ },
  async ({ params }) => {
    const order = await Order.findById(params.id)
      .populate('userId', 'name email phone referralCode')
      .lean();
    if (!order) throw new AppError('Order not found', 404);
    return apiSuccess({ order });
  }
);

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.ORDERS_WRITE,
    schema: updateOrderStatusSchema,
  },
  async ({ admin, params, body }) => {
    const order = await updateOrderStatusByAdmin({
      orderId: params.id,
      newStatus: body.orderStatus,
      admin: admin!,
      courierName: body.courierName,
      trackingId: body.trackingId,
      note: body.note,
    });

    return apiSuccess({ order }, 'Order updated');
  }
);
