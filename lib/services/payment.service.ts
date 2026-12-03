import {
  createRazorpayOrder,
  refundRazorpayPayment,
  verifyRazorpaySignature,
} from '@/lib/razorpay';

export interface IPaymentProvider {
  readonly name: string;
  createOrder(params: {
    amountInRupees: number;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<{ providerOrderId: string; amountPaise: number; currency: string; isMock: boolean }>;
  verifyPayment(params: {
    providerOrderId: string;
    providerPaymentId: string;
    signature: string;
  }): boolean;
  refundPayment(providerPaymentId: string, amountInRupees?: number): Promise<{
    refundId: string;
    status: string;
  }>;
}

class RazorpayPaymentProvider implements IPaymentProvider {
  readonly name = 'razorpay';

  async createOrder(params: {
    amountInRupees: number;
    receipt: string;
    notes?: Record<string, string>;
  }) {
    const order = await createRazorpayOrder(params);
    return {
      providerOrderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
      isMock: order.isMock,
    };
  }

  verifyPayment(params: {
    providerOrderId: string;
    providerPaymentId: string;
    signature: string;
  }): boolean {
    if (
      params.providerOrderId.startsWith('order_mock_') &&
      params.providerPaymentId.startsWith('pay_mock_') &&
      process.env.NODE_ENV !== 'production'
    ) {
      return true;
    }
    return verifyRazorpaySignature({
      razorpayOrderId: params.providerOrderId,
      razorpayPaymentId: params.providerPaymentId,
      razorpaySignature: params.signature,
    });
  }

  async refundPayment(providerPaymentId: string, amountInRupees?: number) {
    const res = await refundRazorpayPayment(providerPaymentId, amountInRupees);
    return { refundId: res.id, status: res.status };
  }
}

export function getPaymentProvider(provider: 'razorpay'): IPaymentProvider {
  if (provider === 'razorpay') {
    return new RazorpayPaymentProvider();
  }
  throw new Error(`Unsupported payment provider: ${provider}`);
}
