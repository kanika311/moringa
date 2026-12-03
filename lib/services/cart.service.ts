import { AppError } from '@/lib/api';
import { roundMoney } from '@/lib/utils';
import { Cart } from '@/models/Cart';
import { Product } from '@/models/Product';
import { Setting } from '@/models/Setting';
import { validateAndCalculateCoupon } from './coupon.service';

export interface PricedCartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantName: string;
  sku: string;
  image: string;
  categoryId: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  stock: number;
  bv: number;
  pv: number;
  gstRate: number;
  mlmEligible: boolean;
  lineTotal: number;
}

export interface CartPricingSummary {
  items: PricedCartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  couponError?: string;
  shippingFee: number;
  freeShippingThreshold: number;
  gstAmount: number;
  totalAmount: number;
  totalBv: number;
  totalPv: number;
}

export async function calculateCartPricing(params: {
  items: Array<{ productId: string; variantId: string; quantity: number }>;
  couponCode?: string;
  userId?: string;
  strictStock?: boolean;
}): Promise<CartPricingSummary> {
  const settings = await Setting.findOne({ key: 'global' }).lean();
  const freeShippingThreshold = settings?.freeShippingThreshold ?? 999;
  const flatShippingFee = settings?.flatShippingFee ?? 79;

  if (!params.items.length) {
    return {
      items: [],
      subtotal: 0,
      discount: 0,
      shippingFee: 0,
      freeShippingThreshold,
      gstAmount: 0,
      totalAmount: 0,
      totalBv: 0,
      totalPv: 0,
    };
  }

  const productIds = Array.from(new Set(params.items.map((i) => i.productId)));
  const products = await Product.find({
    _id: { $in: productIds },
    status: 'published',
  }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const pricedItems: PricedCartItem[] = [];
  let subtotal = 0;
  let totalBv = 0;
  let totalPv = 0;
  let rawGst = 0;

  for (const rawItem of params.items) {
    const product = productMap.get(rawItem.productId);
    if (!product) {
      if (params.strictStock) {
        throw new AppError('One or more products in your cart are unavailable', 400);
      }
      continue;
    }

    const variant = product.variants.find(
      (v) => v._id.toString() === rawItem.variantId && v.isActive
    );
    if (!variant) {
      if (params.strictStock) {
        throw new AppError(`Variant unavailable for ${product.name}`, 400);
      }
      continue;
    }

    if (variant.stock < rawItem.quantity) {
      if (params.strictStock) {
        throw new AppError(
          `Only ${variant.stock} units available for ${product.name} (${variant.name})`,
          409
        );
      }
    }

    const effectiveQty = Math.min(rawItem.quantity, Math.max(variant.stock, 0));
    if (effectiveQty <= 0) {
      if (params.strictStock) {
        throw new AppError(`${product.name} (${variant.name}) is out of stock`, 409);
      }
      continue;
    }

    const lineTotal = roundMoney(variant.price * effectiveQty);
    subtotal = roundMoney(subtotal + lineTotal);

    if (product.mlmEligible) {
      totalBv = roundMoney(totalBv + variant.bv * effectiveQty);
      totalPv = roundMoney(totalPv + variant.pv * effectiveQty);
    }

    const gstRate = product.gstRate ?? settings?.defaultGstRate ?? 5;
    rawGst = roundMoney(rawGst + (lineTotal * gstRate) / (100 + gstRate));

    pricedItems.push({
      productId: product._id.toString(),
      variantId: variant._id.toString(),
      slug: product.slug,
      name: product.name,
      variantName: variant.name,
      sku: variant.sku,
      image: product.images[0]?.url || '/images/placeholder-product.svg',
      categoryId: product.category.toString(),
      quantity: effectiveQty,
      unitPrice: variant.price,
      mrp: variant.mrp,
      stock: variant.stock,
      bv: variant.bv,
      pv: variant.pv,
      gstRate,
      mlmEligible: product.mlmEligible,
      lineTotal,
    });
  }

  let discount = 0;
  let appliedCouponCode: string | undefined;
  let couponError: string | undefined;

  if (params.couponCode && pricedItems.length > 0) {
    try {
      const couponRes = await validateAndCalculateCoupon({
        code: params.couponCode,
        subtotal,
        userId: params.userId,
        items: pricedItems.map((i) => ({
          productId: i.productId,
          categoryId: i.categoryId,
          lineTotal: i.lineTotal,
        })),
      });
      discount = couponRes.discount;
      appliedCouponCode = couponRes.code;
    } catch (err) {
      if (params.strictStock) {
        throw err;
      }
      couponError = err instanceof Error ? err.message : 'Invalid coupon';
    }
  }

  const discountedSubtotal = Math.max(0, roundMoney(subtotal - discount));
  const shippingFee =
    pricedItems.length === 0 || discountedSubtotal >= freeShippingThreshold
      ? 0
      : flatShippingFee;

  // Adjust GST proportionally after coupon discount (prices are GST-inclusive)
  const discountRatio = subtotal > 0 ? discountedSubtotal / subtotal : 1;
  const gstAmount = roundMoney(rawGst * discountRatio);
  const totalAmount = roundMoney(discountedSubtotal + shippingFee);

  return {
    items: pricedItems,
    subtotal,
    discount,
    couponCode: appliedCouponCode,
    couponError,
    shippingFee,
    freeShippingThreshold,
    gstAmount,
    totalAmount,
    totalBv,
    totalPv,
  };
}

export async function mergeGuestCart(
  userId: string,
  guestItems: Array<{ productId: string; variantId: string; quantity: number }>
) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }

  for (const g of guestItems) {
    const existing = cart.items.find(
      (i) =>
        i.productId.toString() === g.productId &&
        i.variantId.toString() === g.variantId
    );
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + g.quantity);
    } else {
      cart.items.push({
        productId: g.productId as unknown as typeof cart.items[0]['productId'],
        variantId: g.variantId as unknown as typeof cart.items[0]['variantId'],
        quantity: Math.min(50, g.quantity),
      });
    }
  }

  await cart.save();
  return cart;
}
