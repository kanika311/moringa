import React from 'react';
import type { Metadata } from 'next';
import { DM_Sans, Fraunces } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/shared/Providers';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Moringa Pure | Anuj Organic & Natural Product',
    template: '%s | Moringa Pure',
  },
  description:
    'Organic shade-dried Moringa powder, capsules, herbal tea, cold-pressed oil, leaves, and seeds crafted by Anuj Organic & Natural Product (FSSAI Reg: 22724405000059).',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Moringa Pure',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="font-sans bg-[#FBF7EC] text-[#1B2A1F]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
