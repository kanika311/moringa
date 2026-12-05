import React from 'react';
import { Footer } from '@/components/shared/Footer';
import { Navbar } from '@/components/shared/Navbar';
import { CartDrawer } from '@/components/store/CartDrawer';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-cream-50">
      <Navbar />
      <CartDrawer />
      <main className="flex-1 min-w-0">{children}</main>
      <Footer />
    </div>
  );
}
