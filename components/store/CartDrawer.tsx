'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogIn, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';

export function CartDrawer() {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const {
    summary,
    loading,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    applyCoupon,
  } = useCart();
  const [couponInput, setCouponInput] = useState('');

  if (!drawerOpen) return null;

  const loginRedirect = `/login?redirect=${encodeURIComponent(pathname || '/')}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-moringa-700" />
            <h2 className="text-lg font-semibold">Your Cart ({summary.items.length})</h2>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="Close Cart"
            className="rounded-lg p-1.5 hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!authLoading && !user ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0057D9]">
                <LogIn className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-[#0F172A]">Sign in to use your cart</p>
              <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
                Please login to add organic moringa products, apply coupons, and save your cart.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link href={loginRedirect} onClick={() => setDrawerOpen(false)}>
                  <Button className="bg-[#0057D9] text-white hover:bg-[#083A87]">Login</Button>
                </Link>
                <Link
                  href={`/register?redirect=${encodeURIComponent(pathname || '/')}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Button variant="outline">Create Account</Button>
                </Link>
              </div>
            </div>
          ) : loading && summary.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 animate-pulse text-moringa-400" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">Loading your cart...</p>
            </div>
          ) : summary.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-moringa-300" />
              <p className="mt-3 font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore organic moringa powders, capsules, oils, and teas.
              </p>
              <Link href="/shop" onClick={() => setDrawerOpen(false)} className="mt-5">
                <Button>Browse Store</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {summary.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-3 rounded-xl border p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-lg object-cover bg-moringa-50"
                  />
                  <div className="flex-1">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="text-sm font-semibold hover:text-moringa-700"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{item.variantName}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity - 1)
                          }
                          className="rounded border p-1 hover:bg-muted"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-medium">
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
                          className="rounded border p-1 hover:bg-muted"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          {formatCurrency(item.lineTotal)}
                        </span>
                        <button
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="text-muted-foreground hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {summary.items.length > 0 && (
          <div className="border-t bg-cream-50 p-5 space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await applyCoupon(couponInput);
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Coupon code (e.g. MORINGA10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="h-9 text-xs"
              />
              <Button type="submit" variant="outline" size="sm">
                Apply
              </Button>
            </form>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-moringa-700">
                  <span>Discount ({summary.couponCode})</span>
                  <span>-{formatCurrency(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>
                  {summary.shippingFee === 0 ? 'Free' : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-bold">
                <span>Total (incl. GST)</span>
                <span className="text-moringa-800">{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link href="/cart" onClick={() => setDrawerOpen(false)}>
                <Button variant="outline" className="w-full">
                  View Cart
                </Button>
              </Link>
              <Link href="/checkout" onClick={() => setDrawerOpen(false)}>
                <Button className="w-full">Checkout</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
