'use client';

import React, { useState } from 'react';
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

  return (
    <header className="sticky top-0 z-40 border-b border-royal-100 bg-white/95 backdrop-blur">
      {settings.announcementEnabled && settings.announcementBar && (
        <div className="bg-gradient-to-r from-royal-800 via-royal-700 to-moringa-700 px-4 py-1.5 text-center text-xs font-medium text-white">
          {settings.announcementBar}
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.logoUrl || '/images/logo.jpg'}
            alt={settings.siteName}
            className="h-10 w-10 rounded-full object-cover shadow-sm border border-moringa-200"
          />
          <div>
            <span className="block text-lg font-bold leading-none text-moringa-900">
              {settings.siteName}
            </span>
            <span className="text-[11px] font-medium tracking-wider text-moringa-600">
              ORGANIC & NETWORK
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-moringa-700 ${
                pathname === link.href ? 'text-moringa-700 font-semibold' : 'text-foreground/80'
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
            className="hidden rounded-lg p-2 text-foreground/80 hover:bg-moringa-50 hover:text-moringa-700 sm:inline-flex"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Cart"
            className="relative rounded-lg p-2 text-foreground/80 hover:bg-moringa-50 hover:text-moringa-700"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-moringa-700 px-1 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/account/mlm">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <Network className="h-4 w-4" />
                  Partner Hub
                </Button>
              </Link>
              <Link href="/account/profile">
                <Button variant="outline" size="sm" className="gap-1.5">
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
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Join / Sign Up</Button>
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="rounded-lg p-2 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-moringa-100 bg-card px-4 py-4 md:hidden">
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
