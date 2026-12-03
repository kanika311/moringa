import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const syncCartSchema = z.object({
  items: z.array(cartItemSchema),
  couponCode: z.string().trim().toUpperCase().optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(15),
  line1: z.string().trim().min(4).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(12),
  country: z.string().trim().min(2).max(60).default('India'),
  isDefault: z.boolean().default(false),
});

export const createOrderSchema = z.object({
  shippingAddress: addressSchema.omit({ label: true, isDefault: true }),
  paymentMethod: z.enum(['razorpay', 'cod', 'wallet', 'upi_qr']),
  couponCode: z.string().trim().toUpperCase().optional().or(z.literal('')),
  useWallet: z.boolean().default(false),
  walletAmount: z.number().min(0).optional(),
  upiTransactionRef: z.string().trim().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export const verifyRazorpaySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'placed',
    'confirmed',
    'packed',
    'shipped',
    'delivered',
    'cancelled',
    'returned',
  ]),
  courierName: z.string().trim().optional(),
  trackingId: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(32).toUpperCase(),
  description: z.string().max(300).optional(),
  discountType: z.enum(['percent', 'flat']),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).default(0),
  maxDiscountAmount: z.number().min(0).nullable().optional(),
  usageLimit: z.number().int().min(1).nullable().optional(),
  perUserLimit: z.number().int().min(1).default(1),
  applicableCategories: z.array(z.string()).default([]),
  applicableProducts: z.array(z.string()).default([]),
  startsAt: z.string().optional(),
  expiresAt: z.string(),
  isActive: z.boolean().default(true),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1000),
});
