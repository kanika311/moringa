import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/shared/Providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Moringa Pure | Organic Moringa Superfoods & Wellness Network',
    template: '%s | Moringa Pure',
  },
  description:
    'Shop 100% organic shade-dried Moringa powder, capsules, herbal tea, cold-pressed oil, dried leaves, and seeds. Join our Wellness Partner referral network.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Moringa Pure',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
