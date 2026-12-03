'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { CheckCircle2, Copy, CreditCard, QrCode, Truck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';

interface SavedAddress {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const settings = useSettings();
  const { user, loading: authLoading } = useAuth();
  const { summary, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState<'upi_qr' | 'razorpay' | 'cod'>('upi_qr');
  const [upiTransactionRef, setUpiTransactionRef] = useState('');
  const [useWallet, setUseWallet] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name,
      phone: prev.phone || user.phone || '',
    }));

    fetch('/api/addresses', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const list = (json?.data?.addresses ?? []) as SavedAddress[];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setForm({
            fullName: def.fullName,
            phone: def.phone,
            line1: def.line1,
            line2: def.line2 || '',
            city: def.city,
            state: def.state,
            postalCode: def.postalCode,
            country: def.country || 'India',
          });
        }
      })
      .catch(() => {});
  }, [user]);

  const loadRazorpayScript = (): Promise<boolean> => {
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-moringa-900">Sign in to Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your cart items are preserved and will merge automatically once you sign in.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login?redirect=/checkout">
            <Button>Login</Button>
          </Link>
          <Link href="/register?redirect=/checkout">
            <Button variant="outline">Create Account</Button>
          </Link>
        </div>
      </div>
    );
  }

  const walletApplicable =
    useWallet && user ? Math.min(user.walletBalance, summary.totalAmount) : 0;
  const finalPayable = Math.max(0, summary.totalAmount - walletApplicable);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (summary.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSubmitting(true);
    try {
      const effectiveMethod = finalPayable === 0 ? 'wallet' : paymentMethod;
      if (effectiveMethod === 'upi_qr' && upiTransactionRef.trim().length < 4) {
        toast.error('Please scan the QR and enter your UPI Transaction / UTR Reference ID');
        setSubmitting(false);
        return;
      }

      const endpoint =
        effectiveMethod === 'razorpay'
          ? '/api/payments/razorpay/create-order'
          : effectiveMethod === 'upi_qr'
            ? '/api/payments/upi-qr'
            : '/api/payments/cod';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingAddress: form,
          paymentMethod: effectiveMethod,
          couponCode: summary.couponCode || '',
          useWallet,
          upiTransactionRef: effectiveMethod === 'upi_qr' ? upiTransactionRef.trim() : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || 'Could not place order');
        return;
      }

      const { order, razorpay } = json.data;
      if (!razorpay) {
        await refreshCart();
        toast.success('Order placed successfully!');
        router.push(`/order-success/${order._id}`);
        return;
      }

      // Mock sandbox flow when Razorpay test keys are placeholders
      if (razorpay.isMock) {
        const verifyRes = await fetch('/api/payments/razorpay/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order._id,
            razorpayOrderId: razorpay.orderId,
            razorpayPaymentId: `pay_mock_${Date.now()}`,
            razorpaySignature: 'mock_signature',
          }),
        });
        if (verifyRes.ok) {
          await refreshCart();
          toast.success('Sandbox payment verified!');
          router.push(`/order-success/${order._id}`);
        } else {
          toast.error('Sandbox payment verification failed');
        }
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error('Failed to load Razorpay checkout');
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        name: 'Moringa Pure',
        description: `Order #${order.orderNumber}`,
        order_id: razorpay.orderId,
        prefill: {
          name: form.fullName,
          email: user?.email,
          contact: form.phone,
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (verifyRes.ok) {
            await refreshCart();
            toast.success('Payment verified!');
            router.push(`/order-success/${order._id}`);
          } else {
            toast.error('Payment signature verification failed');
          }
        },
      });
      rzp.open();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-moringa-900">Checkout</h1>

      <form onSubmit={handleCheckout} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {addresses.length > 0 && (
            <div className="rounded-2xl border bg-card p-5 space-y-3">
              <h2 className="font-semibold">Saved Addresses</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    type="button"
                    key={addr._id}
                    onClick={() =>
                      setForm({
                        fullName: addr.fullName,
                        phone: addr.phone,
                        line1: addr.line1,
                        line2: addr.line2 || '',
                        city: addr.city,
                        state: addr.state,
                        postalCode: addr.postalCode,
                        country: addr.country || 'India',
                      })
                    }
                    className="rounded-xl border p-3 text-left text-xs hover:border-moringa-700"
                  >
                    <p className="font-semibold">{addr.label} — {addr.fullName}</p>
                    <p className="text-muted-foreground">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="text-lg font-bold">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <Input
                required
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <Input
              required
              placeholder="Address Line 1 (House/Flat, Street)"
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
            />
            <Input
              placeholder="Address Line 2 (Landmark, optional)"
              value={form.line2}
              onChange={(e) => setForm({ ...form, line2: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                required
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <Input
                required
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              <Input
                required
                placeholder="PIN / Postal Code"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="text-lg font-bold">Payment Method</h2>

            {user && user.walletBalance > 0 && (
              <label className="flex items-center justify-between rounded-xl border border-moringa-200 bg-moringa-50/50 p-4 cursor-pointer">
                <div className="flex items-center gap-3">
                  <Wallet className="h-5 w-5 text-moringa-700" />
                  <div>
                    <p className="text-sm font-semibold">Use Wallet Balance</p>
                    <p className="text-xs text-muted-foreground">
                      Available: {formatCurrency(user.walletBalance)}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="h-4 w-4 accent-moringa-700"
                />
              </label>
            )}

            {finalPayable > 0 && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi_qr')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left ${
                      paymentMethod === 'upi_qr'
                        ? 'border-royal-700 bg-royal-50/70'
                        : 'border-border'
                    }`}
                  >
                    <QrCode className="h-5 w-5 text-royal-700 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">UPI QR Scan &amp; Pay</p>
                      <p className="text-xs text-muted-foreground">Union Bank / BHIM / GPay</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left ${
                      paymentMethod === 'razorpay'
                        ? 'border-moringa-700 bg-moringa-50'
                        : 'border-border'
                    }`}
                  >
                    <CreditCard className="h-5 w-5 text-moringa-700 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">Razorpay Online</p>
                      <p className="text-xs text-muted-foreground">Cards / NetBanking / UPI</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left ${
                      paymentMethod === 'cod'
                        ? 'border-moringa-700 bg-moringa-50'
                        : 'border-border'
                    }`}
                  >
                    <Truck className="h-5 w-5 text-moringa-700 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">Pay when delivered</p>
                    </div>
                  </button>
                </div>

                {paymentMethod === 'upi_qr' && (
                  <div className="rounded-2xl border-2 border-royal-200 bg-gradient-to-br from-royal-50/60 to-moringa-50/60 p-5">
                    <div className="grid gap-6 sm:grid-cols-12 sm:items-center">
                      <div className="sm:col-span-5 flex flex-col items-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.upiQrUrl || '/images/upi-qr.jpg'}
                          alt="Union Bank UPI QR Code"
                          className="w-full max-w-[230px] rounded-2xl border-2 border-white shadow-md object-contain bg-white"
                        />
                      </div>

                      <div className="sm:col-span-7 space-y-3">
                        <div>
                          <span className="inline-block rounded-full bg-royal-700 px-3 py-0.5 text-xs font-bold text-white">
                            Official Merchant QR
                          </span>
                          <h3 className="mt-2 text-lg font-extrabold text-royal-900">
                            {settings.upiMerchantName || 'ANUJ ORGANIC AND NATURAL PRODUCT'}
                          </h3>
                          <p className="text-sm text-slate-600">
                            Pay exact amount:{' '}
                            <strong className="text-lg text-moringa-800">
                              {formatCurrency(finalPayable)}
                            </strong>
                          </p>
                        </div>

                        <div className="rounded-xl border bg-white p-3 space-y-2">
                          <label className="block text-xs font-semibold text-muted-foreground">
                            Merchant UPI ID
                          </label>
                          <div className="flex items-center gap-2">
                            <Input
                              readOnly
                              value={settings.upiId || 'QR919838590070-0008@unionbankofindia'}
                              className="font-mono text-xs font-bold"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  settings.upiId || 'QR919838590070-0008@unionbankofindia'
                                );
                                toast.success('UPI ID copied!');
                              }}
                              className="gap-1 shrink-0"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </Button>
                          </div>
                          <a
                            href={`upi://pay?pa=${encodeURIComponent(
                              settings.upiId || 'QR919838590070-0008@unionbankofindia'
                            )}&pn=${encodeURIComponent(
                              settings.upiMerchantName || 'ANUJ ORGANIC AND NATURAL PRODUCT'
                            )}&am=${finalPayable.toFixed(2)}&cu=INR`}
                            className="inline-block text-xs font-bold text-royal-700 hover:underline"
                          >
                            Open directly in GPay / PhonePe / Paytm / BHIM →
                          </a>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-royal-900">
                            Enter UPI Transaction / UTR Reference No. (after paying) *
                          </label>
                          <Input
                            required={paymentMethod === 'upi_qr'}
                            placeholder="e.g. 432819054321"
                            value={upiTransactionRef}
                            onChange={(e) => setUpiTransactionRef(e.target.value)}
                            className="mt-1 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold">Order Summary</h2>
          <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
            {summary.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex justify-between gap-2"
              >
                <span className="text-muted-foreground">
                  {item.name} ({item.variantName}) × {item.quantity}
                </span>
                <span className="font-medium">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-moringa-700">
                <span>Discount</span>
                <span>-{formatCurrency(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {summary.shippingFee === 0 ? 'Free' : formatCurrency(summary.shippingFee)}
              </span>
            </div>
            {walletApplicable > 0 && (
              <div className="flex justify-between text-moringa-700">
                <span>Wallet Applied</span>
                <span>-{formatCurrency(walletApplicable)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Payable</span>
              <span className="text-moringa-800">{formatCurrency(finalPayable)}</span>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full gap-2"
            disabled={submitting || summary.items.length === 0}
          >
            <CheckCircle2 className="h-5 w-5" />
            {submitting
              ? 'Processing...'
              : finalPayable === 0
                ? 'Place Order with Wallet'
                : paymentMethod === 'upi_qr'
                  ? `Submit UPI Payment (${formatCurrency(finalPayable)})`
                  : paymentMethod === 'razorpay'
                    ? `Pay ${formatCurrency(finalPayable)}`
                    : 'Place COD Order'}
          </Button>
        </div>
      </form>
    </div>
  );
}
