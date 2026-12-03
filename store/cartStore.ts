'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface GuestCartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

interface CartUIState {
  guestItems: GuestCartItem[];
  couponCode: string;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  setCouponCode: (code: string) => void;
  addGuestItem: (item: GuestCartItem) => void;
  updateGuestQty: (productId: string, variantId: string, quantity: number) => void;
  removeGuestItem: (productId: string, variantId: string) => void;
  clearGuestCart: () => void;
}

export const useCartUIStore = create<CartUIState>()(
  persist(
    (set) => ({
      guestItems: [],
      couponCode: '',
      drawerOpen: false,
      setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
      setCouponCode: (couponCode) => set({ couponCode }),
      addGuestItem: (item) =>
        set((state) => {
          const existing = state.guestItems.find(
            (i) => i.productId === item.productId && i.variantId === item.variantId
          );
          if (existing) {
            return {
              guestItems: state.guestItems.map((i) =>
                i.productId === item.productId && i.variantId === item.variantId
                  ? { ...i, quantity: Math.min(50, i.quantity + item.quantity) }
                  : i
              ),
            };
          }
          return { guestItems: [...state.guestItems, item] };
        }),
      updateGuestQty: (productId, variantId, quantity) =>
        set((state) => ({
          guestItems:
            quantity <= 0
              ? state.guestItems.filter(
                  (i) => !(i.productId === productId && i.variantId === variantId)
                )
              : state.guestItems.map((i) =>
                  i.productId === productId && i.variantId === variantId
                    ? { ...i, quantity: Math.min(50, quantity) }
                    : i
                ),
        })),
      removeGuestItem: (productId, variantId) =>
        set((state) => ({
          guestItems: state.guestItems.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),
      clearGuestCart: () => set({ guestItems: [], couponCode: '' }),
    }),
    {
      name: 'moringa-guest-cart',
      partialize: (state) => ({
        guestItems: state.guestItems,
        couponCode: state.couponCode,
      }),
    }
  )
);
