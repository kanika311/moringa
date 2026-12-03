import { z } from 'zod';
import { apiHandler, apiSuccess } from '@/lib/api';
import { calculateCartPricing, mergeGuestCart } from '@/lib/services/cart.service';
import { cartItemSchema, syncCartSchema } from '@/lib/validations/order.schema';
import { Cart } from '@/models/Cart';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const cart = await Cart.findOne({ userId: user!.id }).lean();
  const summary = await calculateCartPricing({
    items: (cart?.items ?? []).map((i) => ({
      productId: i.productId.toString(),
      variantId: i.variantId.toString(),
      quantity: i.quantity,
    })),
    couponCode: cart?.couponCode,
    userId: user!.id,
  });
  return apiSuccess(summary);
});

const cartActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('merge'),
    items: z.array(cartItemSchema),
  }),
  z.object({
    action: z.literal('set'),
    items: z.array(cartItemSchema),
    couponCode: z.string().optional(),
  }),
  z.object({
    action: z.literal('upsert'),
    productId: z.string().min(1),
    variantId: z.string().min(1),
    quantity: z.number().int().min(0).max(50),
  }),
  z.object({
    action: z.literal('coupon'),
    couponCode: z.string().trim().toUpperCase().optional().or(z.literal('')),
  }),
]);

export const POST = apiHandler(
  { auth: 'user', schema: cartActionSchema },
  async ({ user, body }) => {
    let cart = await Cart.findOne({ userId: user!.id });
    if (!cart) {
      cart = await Cart.create({ userId: user!.id, items: [] });
    }

    if (body.action === 'merge') {
      cart = await mergeGuestCart(user!.id, body.items);
    } else if (body.action === 'set') {
      const targetCart = cart!;
      targetCart.items = body.items.map((i) => ({
        productId: i.productId as unknown as typeof targetCart.items[0]['productId'],
        variantId: i.variantId as unknown as typeof targetCart.items[0]['variantId'],
        quantity: i.quantity,
      }));
      if (body.couponCode !== undefined) {
        targetCart.couponCode = body.couponCode || undefined;
      }
      await targetCart.save();
    } else if (body.action === 'upsert') {
      const targetCart = cart!;
      const idx = targetCart.items.findIndex(
        (i) =>
          i.productId.toString() === body.productId &&
          i.variantId.toString() === body.variantId
      );
      if (body.quantity <= 0) {
        if (idx >= 0) targetCart.items.splice(idx, 1);
      } else if (idx >= 0) {
        targetCart.items[idx].quantity = body.quantity;
      } else {
        targetCart.items.push({
          productId: body.productId as unknown as typeof targetCart.items[0]['productId'],
          variantId: body.variantId as unknown as typeof targetCart.items[0]['variantId'],
          quantity: body.quantity,
        });
      }
      await targetCart.save();
    } else if (body.action === 'coupon') {
      const targetCart = cart!;
      targetCart.couponCode = body.couponCode || undefined;
      await targetCart.save();
    }

    const summary = await calculateCartPricing({
      items: cart!.items.map((i) => ({
        productId: i.productId.toString(),
        variantId: i.variantId.toString(),
        quantity: i.quantity,
      })),
      couponCode: cart!.couponCode,
      userId: user!.id,
    });

    return apiSuccess(summary, 'Cart updated');
  }
);

export const PUT = apiHandler(
  { auth: 'user', schema: syncCartSchema },
  async ({ user, body }) => {
    const cart = await Cart.findOneAndUpdate(
      { userId: user!.id },
      {
        $set: {
          items: body.items,
          couponCode: body.couponCode || undefined,
        },
      },
      { upsert: true, new: true }
    );
    const summary = await calculateCartPricing({
      items: cart.items.map((i) => ({
        productId: i.productId.toString(),
        variantId: i.variantId.toString(),
        quantity: i.quantity,
      })),
      couponCode: cart.couponCode,
      userId: user!.id,
    });
    return apiSuccess(summary, 'Cart synced');
  }
);

export const DELETE = apiHandler({ auth: 'user' }, async ({ user }) => {
  await Cart.updateOne(
    { userId: user!.id },
    { $set: { items: [] }, $unset: { couponCode: 1 } }
  );
  return apiSuccess(null, 'Cart cleared');
});
