'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
  const { user, loading: authLoading } = useAuthContext();
  const {
    guestItems,
    couponCode,
    drawerOpen,
    setDrawerOpen,
    setCouponCode,
    addGuestItem,
    updateGuestQty,
    removeGuestItem,
    clearGuestCart,
  } = useCartUIStore();

  const [summary, setSummary] = useState<CartPricingSummary>(emptySummary);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (authLoading) return;
    setLoading(true);
    try {
      if (user) {
        // Merge any guest items left in localStorage once on login
        if (guestItems.length > 0) {
          const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
      } else {
        if (guestItems.length === 0) {
          setSummary(emptySummary);
          return;
        }
        const res = await fetch('/api/cart/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: guestItems, couponCode: couponCode || undefined }),
        });
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data || emptySummary);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, guestItems, couponCode, clearGuestCart]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: string, variantId: string, quantity = 1) => {
      if (user) {
        const existing = summary.items.find(
          (i) => i.productId === productId && i.variantId === variantId
        );
        const nextQty = (existing?.quantity || 0) + quantity;
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'upsert',
            productId,
            variantId,
            quantity: nextQty,
          }),
        });
        const json = await res.json();
        if (res.ok) {
          setSummary(json.data || emptySummary);
          setDrawerOpen(true);
          toast.success('Added to cart');
        } else {
          toast.error(json.message || 'Could not update cart');
        }
      } else {
        addGuestItem({ productId, variantId, quantity });
        setDrawerOpen(true);
        toast.success('Added to cart');
      }
    },
    [user, summary.items, addGuestItem, setDrawerOpen]
  );

  const updateQuantity = useCallback(
    async (productId: string, variantId: string, quantity: number) => {
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'upsert', productId, variantId, quantity }),
        });
        const json = await res.json();
        if (res.ok) setSummary(json.data || emptySummary);
      } else {
        updateGuestQty(productId, variantId, quantity);
      }
    },
    [user, updateGuestQty]
  );

  const removeItem = useCallback(
    async (productId: string, variantId: string) => {
      if (user) {
        await updateQuantity(productId, variantId, 0);
      } else {
        removeGuestItem(productId, variantId);
      }
    },
    [user, updateQuantity, removeGuestItem]
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'coupon', couponCode: normalized }),
        });
        const json = await res.json();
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
      } else {
        setCouponCode(normalized);
        return true;
      }
    },
    [user, setCouponCode]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch('/api/cart', { method: 'DELETE' });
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
