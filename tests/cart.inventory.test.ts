import { describe, expect, it, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';

// Mock Mongoose models to verify server-side cart price recalculation & stock guards deterministically
vi.mock('@/models/Setting', () => ({
  Setting: {
    findOne: () => ({
      lean: async () => ({
        freeShippingThreshold: 999,
        flatShippingFee: 79,
        defaultGstRate: 5,
      }),
    }),
  },
}));

const prodId = new mongoose.Types.ObjectId().toString();
const varId = new mongoose.Types.ObjectId().toString();
const catId = new mongoose.Types.ObjectId().toString();

vi.mock('@/models/Product', () => ({
  Product: {
    find: () => ({
      lean: async () => [
        {
          _id: prodId,
          name: 'Organic Moringa Powder',
          slug: 'organic-moringa-powder',
          category: catId,
          status: 'published',
          mlmEligible: true,
          gstRate: 5,
          images: [{ url: '/images/placeholder-product.svg' }],
          variants: [
            {
              _id: varId,
              name: '250g',
              sku: 'MRG-PWD-250',
              price: 350,
              mrp: 450,
              stock: 5,
              bv: 200,
              pv: 20,
              isActive: true,
            },
          ],
        },
      ],
    }),
  },
}));

vi.mock('@/models/Coupon', () => ({
  Coupon: {
    findOne: async () => ({
      _id: 'coupon1',
      code: 'MORINGA10',
      discountType: 'percent',
      discountValue: 10,
      minOrderAmount: 300,
      maxDiscountAmount: 200,
      usageLimit: 100,
      usedCount: 0,
      perUserLimit: 5,
      usedBy: [],
      applicableCategories: [],
      applicableProducts: [],
      startsAt: new Date(Date.now() - 10000),
      expiresAt: new Date(Date.now() + 100000),
      isActive: true,
    }),
  },
}));

import { calculateCartPricing } from '@/lib/services/cart.service';

describe('Cart Server-Side Price & Stock Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('recalculates subtotal, coupon discount, GST, shipping, and BV server-side', async () => {
    const res = await calculateCartPricing({
      items: [{ productId: prodId, variantId: varId, quantity: 2 }],
      couponCode: 'MORINGA10',
      strictStock: true,
    });

    expect(res.subtotal).toBe(700);
    expect(res.discount).toBe(70);
    expect(res.shippingFee).toBe(79); // 630 < 999 threshold
    expect(res.totalAmount).toBe(709);
    expect(res.totalBv).toBe(400);
    expect(res.totalPv).toBe(40);
  });

  it('rejects checkout when requested quantity exceeds available stock', async () => {
    await expect(
      calculateCartPricing({
        items: [{ productId: prodId, variantId: varId, quantity: 10 }],
        strictStock: true,
      })
    ).rejects.toThrow(/Only 5 units available/);
  });

  it('applies free shipping when discounted subtotal meets threshold', async () => {
    const res = await calculateCartPricing({
      items: [{ productId: prodId, variantId: varId, quantity: 4 }],
      strictStock: true,
    });
    expect(res.subtotal).toBe(1400);
    expect(res.shippingFee).toBe(0);
    expect(res.totalAmount).toBe(1400);
  });
});
