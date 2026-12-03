'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Leaf, Lock, RefreshCw, Truck } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';

export function Footer() {
  const settings = useSettings();

  return (
    <footer className="border-t border-royal-200 bg-gradient-to-br from-royal-900 via-[#0E3F66] to-moringa-900 text-moringa-50">
      {/* Trust Badges Strip */}
      <div className="border-b border-white/10 bg-black/15">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:grid-cols-5 sm:px-6">
          <div className="flex items-center gap-3">
            <Leaf className="h-6 w-6 shrink-0 text-moringa-300" />
            <div className="text-xs">
              <p className="font-semibold text-white">100% Organic</p>
              <p className="text-moringa-200">Shade-dried leaf</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 shrink-0 text-moringa-300" />
            <div className="text-xs">
              <p className="font-semibold text-white">FSSAI Certified</p>
              <p className="text-moringa-200">Reg: 22724405000059</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 shrink-0 text-moringa-300" />
            <div className="text-xs">
              <p className="font-semibold text-white">COD Available</p>
              <p className="text-moringa-200">Pan-India delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 shrink-0 text-moringa-300" />
            <div className="text-xs">
              <p className="font-semibold text-white">Secure Payment</p>
              <p className="text-moringa-200">Razorpay 256-bit SSL</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RefreshCw className="h-6 w-6 shrink-0 text-moringa-300" />
            <div className="text-xs">
              <p className="font-semibold text-white">Easy Returns</p>
              <p className="text-moringa-200">7-day replacement</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || '/images/logo.jpg'}
              alt={settings.siteName}
              className="h-10 w-10 rounded-full object-cover bg-white p-0.5"
            />
            <span className="text-lg font-bold text-white">{settings.siteName}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-moringa-200">
            {settings.tagline}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-moringa-300">
            Anuj Organic and Natural Product (ANOP) • Firosapur, Alawalpur, Jakhania, Ghazipur, Uttar Pradesh - 233305
          </p>
          <div className="mt-3 rounded-xl border border-white/15 bg-black/20 p-3 text-xs space-y-1 text-moringa-100">
            <p className="font-semibold text-white">FSSAI License &amp; Registration</p>
            <p>Registration ID: <span className="font-mono font-bold text-moringa-200">22724405000059</span></p>
            <p>Authority User ID: <span className="font-mono font-bold text-moringa-200">109407</span></p>
            <p className="text-[11px] text-moringa-300">Valid Upto: 17-03-2029 • Manufacturing &amp; Retailer</p>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-white">Moringa Store</h4>
          <ul className="mt-3 space-y-2 text-sm text-moringa-200">
            <li><Link href="/shop?category=moringa-powder" className="hover:text-white">Moringa Leaf Powder</Link></li>
            <li><Link href="/shop?category=moringa-capsules" className="hover:text-white">Moringa Capsules</Link></li>
            <li><Link href="/shop?category=moringa-tea" className="hover:text-white">Herbal Moringa Tea</Link></li>
            <li><Link href="/shop?category=moringa-oil" className="hover:text-white">Cold-Pressed Oil</Link></li>
            <li><Link href="/shop?category=moringa-seeds" className="hover:text-white">Moringa Seeds & Leaves</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">Information & Partner</h4>
          <ul className="mt-3 space-y-2 text-sm text-moringa-200">
            <li><Link href="/pages/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/pages/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link href="/pages/terms" className="hover:text-white">Terms & Conditions</Link></li>
            <li><Link href="/pages/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/account/mlm" className="hover:text-white">Wellness Partner Program</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">Customer Care</h4>
          <ul className="mt-3 space-y-2 text-sm text-moringa-200">
            <li>Email: {settings.contactEmail}</li>
            <li>Phone: {settings.contactPhone}</li>
            <li><Link href="/track-order" className="hover:text-white">Track Your Order</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Support</Link></li>
            <li><Link href="/admin/login" className="text-moringa-400 hover:text-white">Admin Portal</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 px-4 py-4 text-center text-xs text-moringa-200">
        © {new Date().getFullYear()} {settings.siteName} — Anuj Organic and Natural Product • FSSAI Reg. No: 22724405000059 • User ID: 109407. All rights reserved.
      </div>
    </footer>
  );
}
