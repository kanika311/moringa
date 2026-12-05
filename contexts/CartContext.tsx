'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthContext } from './AuthContext';
import { useCartUIStore } from '@/store/cartStore';
import type { CartPricingSummary } from '@/lib/services/cart.service';

interface CartContextValue {
  summary: CartPricingSummary;
  loading: boolean;
  itemCount: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, variantId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string, variantId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<boolean>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const emptySummary: CartPricingSummary = {
  items: [],
  subtotal: 0,
  discount: 0,
  shippingFee: 0,
  freeShippingThreshold: 999,
  gstAmount: 0,
  totalAmount: 0,
  totalBv: 0,
  totalPv: 0,
};

const CartContext = createContext<CartContextValue>({
  summary: emptySummary,
  loading: false,
  itemCount: 0,
  drawerOpen: false,
  setDrawerOpen: () => {},
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
  applyCoupon: async () => false,
  clearCart: async () => {},
  refreshCart: async () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthContext();
  const {
    guestItems,
    drawerOpen,
    setDrawerOpen,
    clearGuestCart,
  } = useCartUIStore();

  const [summary, setSummary] = useState<CartPricingSummary>(emptySummary);
  const [loading, setLoading] = useState(false);

  const requireAuthForCart = useCallback(() => {
    clearGuestCart();
    setDrawerOpen(false);
    toast.error('Please login to add items to your cart');
    const currentPath =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/';
    router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
  }, [clearGuestCart, setDrawerOpen, router]);

  const refreshCart = useCallback(async () => {
    if (authLoading) return;
    if (!user) {
      if (guestItems.length > 0) {
        clearGuestCart();
      }
      setSummary(emptySummary);
      return;
    }

    setLoading(true);
    try {
      // Merge any leftover guest items once on login
      if (guestItems.length > 0) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ action: 'merge', items: guestItems }),
        });
        clearGuestCart();
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data || emptySummary);
          return;
        }
      }
      const res = await fetch('/api/cart', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setSummary(json.data || emptySummary);
      }
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, guestItems, clearGuestCart]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: string, variantId: string, quantity = 1) => {
      if (authLoading) return;
      if (!user) {
        requireAuthForCart();
        return;
      }

      const existing = summary.items.find(
        (i) => i.productId === productId && i.variantId === variantId
      );
      const nextQty = (existing?.quantity || 0) + quantity;
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'upsert',
          productId,
          variantId,
          quantity: nextQty,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSummary(json.data || emptySummary);
        setDrawerOpen(true);
        toast.success('Added to cart');
      } else {
        toast.error(json.message || 'Could not update cart');
      }
    },
    [authLoading, user, summary.items, requireAuthForCart, setDrawerOpen]
  );

  const updateQuantity = useCallback(
    async (productId: string, variantId: string, quantity: number) => {
      if (!user) {
        requireAuthForCart();
        return;
      }
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'upsert', productId, variantId, quantity }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) setSummary(json.data || emptySummary);
    },
    [user, requireAuthForCart]
  );

  const removeItem = useCallback(
    async (productId: string, variantId: string) => {
      await updateQuantity(productId, variantId, 0);
    },
    [updateQuantity]
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      if (!user) {
        requireAuthForCart();
        return false;
      }
      const normalized = code.trim().toUpperCase();
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'coupon', couponCode: normalized }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setSummary(json.data);
        if (json.data.couponError) {
          toast.error(json.data.couponError);
          return false;
        }
        toast.success(normalized ? `Coupon ${normalized} applied` : 'Coupon removed');
        return true;
      }
      return false;
    },
    [user, requireAuthForCart]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch('/api/cart', { method: 'DELETE', credentials: 'include' });
    } else {
      clearGuestCart();
    }
    setSummary(emptySummary);
  }, [user, clearGuestCart]);

  const itemCount = summary.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        summary,
        loading,
        itemCount,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  return useContext(CartContext);
}
