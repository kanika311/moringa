'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface PublicSettings {
  siteName: string;
  tagline?: string;
  logoUrl?: string;
  announcementBar?: string;
  announcementEnabled: boolean;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  codEnabled: boolean;
  razorpayEnabled: boolean;
  upiQrEnabled: boolean;
  upiQrUrl: string;
  upiId: string;
  upiMerchantName: string;
  socials?: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
    twitter?: string;
  };
}

const defaultSettings: PublicSettings = {
  siteName: 'Moringa Pure',
  tagline: 'Organic Farm-to-Home Moringa Superfoods & Wellness Network',
  logoUrl: '/images/logo.jpg',
  announcementBar: 'Free shipping on orders above ₹999 • 100% Organic Certified Moringa',
  announcementEnabled: true,
  contactEmail: 'support@moringapure.com',
  contactPhone: '+91 98765 43210',
  address: 'Firosapur, Alawalpur, Jakhania, Ghazipur, Uttar Pradesh - 233305',
  currency: 'INR',
  freeShippingThreshold: 999,
  flatShippingFee: 79,
  codEnabled: true,
  razorpayEnabled: true,
  upiQrEnabled: true,
  upiQrUrl: '/images/upi-qr.jpg',
  upiId: 'QR919838590070-0008@unionbankofindia',
  upiMerchantName: 'ANUJ ORGANIC AND NATURAL PRODUCT',
};

const SettingsContext = createContext<PublicSettings>(defaultSettings);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PublicSettings>(defaultSettings);

  useEffect(() => {
    fetch('/api/cms')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data?.settings) {
          setSettings((prev) => ({ ...prev, ...json.data.settings }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
