'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Heart,
  LogOut,
  Menu,
  Network,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useSettings } from '@/contexts/SettingsContext';
import { Button } from '@/components/ui/button';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const settings = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop Moringa' },
    { href: '/blog', label: 'Wellness Blog' },
    { href: '/pages/about', label: 'Our Story' },
    { href: '/track-order', label: 'Track Order' },
    { href: '/contact', label: 'Contact' },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const headerClasses = isHome
    ? `fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#BFDBFE] bg-white/95 backdrop-blur-md shadow-sm'
          : 'border-b border-transparent bg-transparent'
      }`
    : 'sticky top-0 z-40 border-b border-[#BFDBFE] bg-white/95 backdrop-blur-md';

  return (
    <header className={headerClasses}>
      {settings.announcementEnabled && settings.announcementBar && (!isHome || scrolled) && (
        <div className="bg-gradient-to-r from-[#083A87] via-[#0057D9] to-[#2F5D3A] px-4 py-1.5 text-center text-xs font-semibold text-white">
          {settings.announcementBar}
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-3.5">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <Image
            src={settings.logoUrl || '/images/logo.jpg'}
            alt={settings.siteName}
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 rounded-full border-2 border-[#0057D9]/25 bg-white object-cover shadow-sm sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <span className="block truncate font-serif text-base font-bold leading-none text-[#083A87] sm:text-lg">
              {settings.siteName}
            </span>
            <span className="block truncate text-[10px] font-bold tracking-wider text-[#0057D9] sm:text-[11px]">
              ANUJ ORGANIC • FSSAI
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#0057D9] ${
                pathname === link.href
                  ? 'border-b-2 border-[#0057D9] pb-0.5 font-bold text-[#0057D9]'
                  : 'text-[#0F172A]/85'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="hidden rounded-full p-2 text-[#0F172A]/80 transition hover:bg-[#EFF6FF] hover:text-[#0057D9] sm:inline-flex"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Cart"
            className="relative rounded-full p-2 text-[#0F172A]/80 transition hover:bg-[#EFF6FF] hover:text-[#0057D9]"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0057D9] px-1 text-[11px] font-bold text-white shadow-sm">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/account/mlm">
                <Button size="sm" className="gap-1.5 rounded-full bg-[#0057D9] text-white hover:bg-[#083A87]">
                  <Network className="h-4 w-4" />
                  Partner Hub
                </Button>
              </Link>
              <Link href="/account/profile">
                <Button variant="outline" size="sm" className="gap-1.5 border-[#BFDBFE] text-[#083A87] hover:bg-[#EFF6FF]">
                  <User className="h-4 w-4" />
                  {user.name.split(' ')[0]}
                </Button>
              </Link>
              <button
                onClick={handleLogout}
                aria-label="Sign out"
                className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="font-semibold text-[#083A87] hover:bg-[#EFF6FF]">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="rounded-full bg-[#0057D9] px-4 font-semibold text-white shadow-sm hover:bg-[#083A87]">
                  Join / Sign Up
                </Button>
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="rounded-lg p-2 text-[#1B2A1F] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#BFDBFE] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-foreground/90"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/account/profile"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-moringa-700"
                  >
                    My Account ({user.name})
                  </Link>
                  <Link
                    href="/account/mlm"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-moringa-700"
                  >
                    MLM Partner Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-left text-sm font-medium text-red-600"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button className="w-full" size="sm">
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
