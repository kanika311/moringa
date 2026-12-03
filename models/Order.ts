import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types';

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  name: string;
  variantName: string;
  sku: string;
  image: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  bv: number;
  pv: number;
  gstRate: number;
  mlmEligible: boolean;
  lineTotal: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  gstAmount: number;
  walletUsed: number;
  totalAmount: number;
  payableAmount: number;
  totalBv: number;
  totalPv: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    note?: string;
    changedAt: Date;
    changedBy?: string;
  }>;
  courierName?: string;
  trackingId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  upiTransactionRef?: string;
  stockDeducted: boolean;
  commissionProcessed: boolean;
  commissionReversed: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    variantName: { type: String, required: true },
    sku: { type: String, required: true },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    mrp: { type: Number, required: true },
    bv: { type: Number, default: 0 },
    pv: { type: Number, default: 0 },
    gstRate: { type: Number, default: 5 },
    mlmEligible: { type: Boolean, default: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [OrderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: { type: String },
    shippingFee: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    walletUsed: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    payableAmount: { type: Number, required: true },
    totalBv: { type: Number, default: 0 },
    totalPv: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['razorpay', 'cod', 'wallet', 'upi_qr'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
      default: 'placed',
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        note: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String },
      },
    ],
    courierName: { type: String },
    trackingId: { type: String },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String },
    upiTransactionRef: { type: String },
    stockDeducted: { type: Boolean, default: false },
    commissionProcessed: { type: Boolean, default: false },
    commissionReversed: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
