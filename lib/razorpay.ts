import crypto from 'crypto';
import Razorpay from 'razorpay';

function getRazorpayClient(): Razorpay | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes('placeholder')) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function createRazorpayOrder(params: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string; isMock: boolean }> {
  const amountPaise = Math.round(params.amountInRupees * 100);
  const client = getRazorpayClient();

  if (!client) {
    // Clean sandbox fallback when real Razorpay keys are not set
    return {
      id: `order_mock_${crypto.randomBytes(6).toString('hex')}`,
      amount: amountPaise,
      currency: 'INR',
      isMock: true,
    };
  }

  const order = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: params.receipt,
    notes: params.notes,
  });

  return {
    id: order.id,
    amount: Number(order.amount),
    currency: order.currency,
    isMock: false,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;

  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(params.razorpaySignature, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;

  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function refundRazorpayPayment(
  paymentId: string,
  amountInRupees?: number
): Promise<{ id: string; status: string }> {
  const client = getRazorpayClient();
  if (!client || paymentId.startsWith('pay_mock_')) {
    return { id: `rfnd_mock_${Date.now()}`, status: 'processed' };
  }

  const refund = await client.payments.refund(paymentId, {
    amount: amountInRupees ? Math.round(amountInRupees * 100) : undefined,
  });
  return { id: refund.id, status: refund.status || 'processed' };
}
