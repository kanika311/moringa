'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Leaf, Lock, RefreshCw, Truck } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';

export function Footer() {
  const settings = useSettings();

  return (
    <footer className="border-t border-[#BFDBFE] bg-gradient-to-b from-[#FFFFFF] via-[#F9FBFE] to-[#F1F6FC] text-[#0F172A]">
      {/* Light Trust Badges Strip */}
      <div className="border-b border-[#BFDBFE]/80 bg-[#EDF4FC]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-3 sm:gap-4 sm:py-6 lg:grid-cols-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-white shadow-sm">
              <Leaf className="h-5 w-5 text-[#2F5D3A]" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-[#0F172A]">100% Organic</p>
              <p className="font-medium text-[#1E3A5F]">Shade-dried leaf</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-white shadow-sm">
              <Award className="h-5 w-5 text-[#0057D9]" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-[#0F172A]">FSSAI Certified</p>
              <p className="font-medium text-[#1E3A5F]">Reg: 22724405000059</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-white shadow-sm">
              <Truck className="h-5 w-5 text-[#0057D9]" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-[#0F172A]">COD Available</p>
              <p className="font-medium text-[#1E3A5F]">Pan-India delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-white shadow-sm">
              <Lock className="h-5 w-5 text-[#2F5D3A]" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-[#0F172A]">Secure Payment</p>
              <p className="font-medium text-[#1E3A5F]">Razorpay 256-bit SSL</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-white shadow-sm">
              <RefreshCw className="h-5 w-5 text-[#0057D9]" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-[#0F172A]">Easy Returns</p>
              <p className="font-medium text-[#1E3A5F]">7-day replacement</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Light Footer Content */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || '/images/logo.jpg'}
              alt={settings.siteName}
              className="h-11 w-11 rounded-full border-2 border-[#0057D9]/25 bg-white object-cover p-0.5 shadow-sm"
            />
            <div>
              <span className="block font-serif text-lg font-bold leading-tight text-[#083A87]">
                {settings.siteName}
              </span>
              <span className="text-[11px] font-bold tracking-wider text-[#2F5D3A]">
                ANUJ ORGANIC &amp; NATURAL
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm font-medium leading-relaxed text-[#1E293B]">
            {settings.tagline}
          </p>
          <p className="mt-3 text-xs font-semibold leading-relaxed text-[#083A87]">
            Marketed By: ANUJ ORGANIC AND NATURAL PRODUCT, Firoshapur, Ghazipur - 233305, Uttar Pradesh, India
          </p>
          <div className="mt-3 space-y-1 rounded-xl border border-[#93C5FD] bg-white p-3.5 text-xs text-[#0F172A] shadow-sm">
            <p className="font-bold text-[#083A87]">FSSAI License &amp; Registration</p>
            <p className="font-medium text-[#1E293B]">
              Registration ID:{' '}
              <span className="font-mono font-bold text-[#0057D9]">22724405000059</span>
            </p>
            <p className="font-medium text-[#1E293B]">
              Authority User ID:{' '}
              <span className="font-mono font-bold text-[#2F5D3A]">109407</span>
            </p>
            <p className="text-[11px] font-medium text-[#334155]">
              Valid Upto: 17-03-2029 • Manufacturing &amp; Retailer
            </p>
          </div>
        </div>

        <div>
          <h4 className="inline-block border-b-2 border-[#0057D9] pb-1 font-serif text-base font-bold text-[#083A87]">
            Moringa Store
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm font-medium text-[#1E293B]">
            <li>
              <Link href="/shop?category=moringa-powder" className="transition hover:text-[#0057D9]">
                Moringa Leaf Powder
              </Link>
            </li>
            <li>
              <Link href="/shop?category=moringa-capsules" className="transition hover:text-[#0057D9]">
                Moringa Capsules
              </Link>
            </li>
            <li>
              <Link href="/shop?category=moringa-tea" className="transition hover:text-[#0057D9]">
                Herbal Moringa Tea
              </Link>
            </li>
            <li>
              <Link href="/shop?category=moringa-oil" className="transition hover:text-[#0057D9]">
                Cold-Pressed Oil
              </Link>
            </li>
            <li>
              <Link href="/shop?category=moringa-seeds" className="transition hover:text-[#0057D9]">
                Moringa Seeds &amp; Leaves
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="inline-block border-b-2 border-[#2F5D3A] pb-1 font-serif text-base font-bold text-[#083A87]">
            Information &amp; Partner
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm font-medium text-[#1E293B]">
            <li>
              <Link href="/pages/about" className="transition hover:text-[#0057D9]">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/pages/faq" className="transition hover:text-[#0057D9]">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/pages/terms" className="transition hover:text-[#0057D9]">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/pages/privacy-policy" className="transition hover:text-[#0057D9]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/account/mlm" className="font-semibold text-[#0057D9] transition hover:text-[#083A87]">
                Wellness Partner Program
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="inline-block border-b-2 border-[#0057D9] pb-1 font-serif text-base font-bold text-[#083A87]">
            Customer Care
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm font-medium text-[#1E293B]">
            <li className="break-all text-[#0F172A]">
              Email: <span className="font-semibold text-[#083A87]">{settings.contactEmail}</span>
            </li>
            <li>
              Customer Care:{' '}
              <a
                href="tel:9919340053"
                className="font-bold text-[#0057D9] hover:text-[#083A87] hover:underline"
              >
                9919340053
              </a>
            </li>
            <li>
              <Link href="/track-order" className="transition hover:text-[#0057D9]">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-[#0057D9]">
                Contact Support
              </Link>
            </li>
            <li>
              <Link href="/admin/login" className="font-semibold text-[#2F5D3A] transition hover:text-[#0057D9]">
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Light Bottom Bar */}
      <div className="border-t border-[#BFDBFE] bg-[#EDF4FC] px-4 py-4 text-center text-xs">
        <p className="font-semibold text-[#0F172A]">
          Customer Care: <span className="text-[#0057D9]">9919340053</span> | Marketed By: ANUJ ORGANIC AND NATURAL PRODUCT, Firoshapur, Ghazipur - 233305, Uttar Pradesh, India
        </p>
        <p className="mt-1 text-[11px] font-semibold text-[#1E3A5F]">
          © {new Date().getFullYear()} {settings.siteName} • FSSAI Reg. No: 22724405000059 • User ID: 109407. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
