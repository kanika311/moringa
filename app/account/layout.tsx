'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  Coins,
  FileCheck,
  Heart,
  MapPin,
  Network,
  Package,
  Star,
  User,
  Wallet,
  Banknote,
} from 'lucide-react';
import { Footer } from '@/components/shared/Footer';
import { Navbar } from '@/components/shared/Navbar';
import { CartDrawer } from '@/components/store/CartDrawer';

const accountLinks = [
  { href: '/account/profile', label: 'Profile', icon: User },
  { href: '/account/orders', label: 'My Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/reviews', label: 'My Reviews', icon: Star },
];

const mlmLinks = [
  { href: '/account/mlm', label: 'MLM Overview', icon: Award },
  { href: '/account/mlm/team-tree', label: 'Team Tree', icon: Network },
  { href: '/account/mlm/commissions', label: 'Commissions', icon: Coins },
  { href: '/account/mlm/wallet', label: 'Wallet Ledger', icon: Wallet },
  { href: '/account/mlm/withdrawals', label: 'Withdrawals', icon: Banknote },
  { href: '/account/mlm/kyc', label: 'KYC Verification', icon: FileCheck },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />
      <CartDrawer />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 lg:sticky lg:top-28 lg:w-64 lg:self-start">
          <div className="space-y-5 rounded-2xl border border-[#BFDBFE]/80 bg-white p-4 shadow-sm lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <div>
              <p className="px-2 text-xs font-bold uppercase tracking-wider text-[#083A87]">
                Customer Account
              </p>
              <nav className="mt-2 space-y-1">
                {accountLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      pathname === item.href
                        ? 'bg-[#0057D9] text-white shadow-sm'
                        : 'text-[#0F172A]/80 hover:bg-[#EFF6FF] hover:text-[#0057D9]'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="border-t border-[#DBEAFE] pt-4">
              <p className="px-2 text-xs font-bold uppercase tracking-wider text-[#2F5D3A]">
                Partner MLM Hub
              </p>
              <nav className="mt-2 space-y-1">
                {mlmLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      pathname === item.href
                        ? 'bg-[#2F5D3A] text-white shadow-sm'
                        : 'text-[#0F172A]/80 hover:bg-[#F1F8E9] hover:text-[#2F5D3A]'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
