'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { summary, loading, updateQuantity, removeItem, applyCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Sign in to View Your Cart</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please login to add organic moringa products and manage your cart.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login?redirect=/cart">
            <Button className="bg-[#0057D9] text-white hover:bg-[#083A87]">Login</Button>
          </Link>
          <Link href="/register?redirect=/cart">
            <Button variant="outline">Create Account</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-moringa-900">Shopping Cart</h1>

      {loading && summary.items.length === 0 ? (
        <div className="mt-8 rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading your cart...
        </div>
      ) : summary.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your shopping cart is empty"
            description="Discover organic moringa powders, capsules, herbal teas, and cold-pressed oils."
            actionLabel="Explore Moringa Shop"
            actionHref="/shop"
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {summary.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 rounded-xl object-cover bg-moringa-50"
                />
                <div className="flex-1">
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-base font-semibold hover:text-moringa-700"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Pack: {item.variantName} • SKU: {item.sku}
                  </p>
                  <p className="mt-1 text-sm font-medium text-moringa-800">
                    {formatCurrency(item.unitPrice)} each
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center rounded-lg border">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.variantId, item.quantity - 1)
                      }
                      className="p-2 hover:bg-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.variantId,
                          Math.min(item.stock, item.quantity + 1)
                        )
                      }
                      className="p-2 hover:bg-muted"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="min-w-[80px] text-right font-bold">
                    {formatCurrency(item.lineTotal)}
                  </span>

                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-muted-foreground hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4 h-fit">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await applyCoupon(couponInput);
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <Button type="submit" variant="outline">
                Apply
              </Button>
            </form>

            <div className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-moringa-700 font-medium">
                  <span>Discount ({summary.couponCode})</span>
                  <span>-{formatCurrency(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {summary.shippingFee === 0 ? 'Free' : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Included GST</span>
                <span>{formatCurrency(summary.gstAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-moringa-700">
                <span>Partner Volume</span>
                <span>
                  {summary.totalBv} BV / {summary.totalPv} PV
                </span>
              </div>
              <div className="flex justify-between border-t pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-moringa-800">{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>

            <Link href="/checkout" className="block">
              <Button size="lg" className="w-full">
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
