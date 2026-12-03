import type { ClientSession } from 'mongoose';
import { AppError } from '@/lib/api';
import { createNotification } from '@/lib/audit';
import type { IOrder } from '@/models/Order';
import { Product } from '@/models/Product';

export async function deductStockForOrder(
  order: IOrder,
  session?: ClientSession
): Promise<void> {
  if (order.stockDeducted) return;

  const deducted: Array<{ productId: unknown; variantId: unknown; quantity: number }> = [];

  try {
    for (const item of order.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          variants: {
            $elemMatch: {
              _id: item.variantId,
              stock: { $gte: item.quantity },
            },
          },
        },
        {
          $inc: { 'variants.$.stock': -item.quantity },
        },
        { new: true, session }
      );

      if (!updated) {
        throw new AppError(
          `Insufficient stock for ${item.name} (${item.variantName})`,
          409
        );
      }

      deducted.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      });

      const variant = updated.variants.find(
        (v) => v._id.toString() === item.variantId.toString()
      );
      if (variant && variant.stock <= variant.lowStockThreshold) {
        await createNotification({
          recipientType: 'admin',
          type: 'low_stock',
          title: 'Low Stock Alert',
          message: `${updated.name} (${variant.name}) has only ${variant.stock} units left.`,
          link: `/admin/products`,
        });
      }
    }
  } catch (err) {
    // Compensate if running without an active multi-document transaction
    if (!session && deducted.length > 0) {
      for (const d of deducted) {
        await Product.updateOne(
          { _id: d.productId, 'variants._id': d.variantId },
          { $inc: { 'variants.$.stock': d.quantity } }
        );
      }
    }
    throw err;
  }
}

export async function restoreStockForOrder(
  order: IOrder,
  session?: ClientSession
): Promise<void> {
  if (!order.stockDeducted) return;

  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.productId, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stock': item.quantity } },
      { session }
    );
  }
}
