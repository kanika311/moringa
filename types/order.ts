export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type PaymentMethod = 'razorpay' | 'cod' | 'wallet' | 'upi_qr';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItemDTO {
  productId: string;
  variantId: string;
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

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  userId: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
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
  trackingId?: string;
  courierName?: string;
  upiTransactionRef?: string;
  commissionProcessed: boolean;
  createdAt: string;
}
