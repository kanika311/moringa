import React from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-moringa-50 via-cream-50 to-moringa-100 px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo.jpg"
          alt="Moringa Pure"
          className="h-12 w-12 rounded-full object-cover shadow-sm border border-moringa-200"
        />
        <span className="text-xl font-bold text-moringa-900">Moringa Pure</span>
      </Link>
      <div className="w-full max-w-md rounded-3xl border border-moringa-100 bg-card p-7 shadow-lg">
        {children}
      </div>
    </div>
  );
}
