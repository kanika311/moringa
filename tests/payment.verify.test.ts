import { describe, expect, it, vi, beforeEach } from 'vitest';
import { verifyRazorpaySignature, verifyRazorpayWebhookSignature } from '@/lib/razorpay';
import crypto from 'crypto';

describe('Payment Verification & Security', () => {
  beforeEach(() => {
    process.env.RAZORPAY_KEY_SECRET = 'test_rzp_secret_123456';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret_123456';
  });

  it('verifies valid Razorpay checkout signature via HMAC-SHA256', () => {
    const orderId = 'order_test_001';
    const paymentId = 'pay_test_001';
    const sig = crypto
      .createHmac('sha256', 'test_rzp_secret_123456')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(
      verifyRazorpaySignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: sig,
      })
    ).toBe(true);
  });

  it('rejects tampered Razorpay checkout signature', () => {
    expect(
      verifyRazorpaySignature({
        razorpayOrderId: 'order_test_001',
        razorpayPaymentId: 'pay_test_001',
        razorpaySignature: '0'.repeat(64),
      })
    ).toBe(false);
  });

  it('verifies valid Razorpay webhook signature on raw JSON payload', () => {
    const rawBody = JSON.stringify({ event: 'payment.captured', payload: {} });
    const sig = crypto
      .createHmac('sha256', 'test_webhook_secret_123456')
      .update(rawBody)
      .digest('hex');

    expect(verifyRazorpayWebhookSignature(rawBody, sig)).toBe(true);
    expect(verifyRazorpayWebhookSignature(rawBody + ' ', sig)).toBe(false);
  });
});
