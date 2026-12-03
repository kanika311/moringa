import { AppError } from '@/lib/api';
import { roundMoney } from '@/lib/utils';
import { Coupon } from '@/models/Coupon';

export interface CouponValidationInput {
  code: string;
  subtotal: number;
  userId?: string;
  items: Array<{
    productId: string;
    categoryId: string;
    lineTotal: number;
  }>;
}

export async function validateAndCalculateCoupon(
  input: CouponValidationInput
): Promise<{ couponId: string; code: string; discount: number }> {
  const code = input.code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code, isActive: true });

  if (!coupon) {
    throw new AppError('Invalid or inactive coupon code', 400);
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw new AppError('This coupon is not active yet', 400);
  }
  if (coupon.expiresAt < now) {
    throw new AppError('This coupon has expired', 400);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('Coupon usage limit has been reached', 400);
  }

  if (input.userId) {
    const userUsage = coupon.usedBy.find(
      (u) => u.userId.toString() === input.userId
    );
    if (userUsage && userUsage.count >= coupon.perUserLimit) {
      throw new AppError('You have already used this coupon the maximum number of times', 400);
    }
  }

  if (input.subtotal < coupon.minOrderAmount) {
    throw new AppError(
      `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`,
      400
    );
  }

  // Filter eligible items if coupon is restricted to specific categories or products
  const hasCategoryFilter = coupon.applicableCategories.length > 0;
  const hasProductFilter = coupon.applicableProducts.length > 0;

  let eligibleTotal = input.subtotal;
  if (hasCategoryFilter || hasProductFilter) {
    const catSet = new Set(coupon.applicableCategories.map((c) => c.toString()));
    const prodSet = new Set(coupon.applicableProducts.map((p) => p.toString()));

    eligibleTotal = input.items
      .filter((item) => {
        const matchCat = hasCategoryFilter && catSet.has(item.categoryId);
        const matchProd = hasProductFilter && prodSet.has(item.productId);
        return matchCat || matchProd;
      })
      .reduce((sum, item) => sum + item.lineTotal, 0);

    if (eligibleTotal <= 0) {
      throw new AppError('Coupon is not applicable to the products in your cart', 400);
    }
  }

  let discount =
    coupon.discountType === 'percent'
      ? (eligibleTotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
    discount = coupon.maxDiscountAmount;
  }

  discount = Math.min(roundMoney(discount), roundMoney(input.subtotal));

  return {
    couponId: coupon._id.toString(),
    code: coupon.code,
    discount,
  };
}
