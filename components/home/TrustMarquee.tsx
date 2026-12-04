'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, Leaf, Lock, RefreshCw, Truck } from 'lucide-react';

const TRUST_ITEMS = [
  { label: '100% Organic', icon: Leaf },
  { label: 'FSSAI Certified (Reg: 22724405000059)', icon: Award },
  { label: 'COD Available', icon: Truck },
  { label: 'Secure Payment (Razorpay)', icon: Lock },
  { label: 'Easy Returns (7-day replacement)', icon: RefreshCw },
];

export function TrustMarquee() {
  return (
    <section
      aria-label="Store trust guarantees"
      className="overflow-hidden border-y border-[#BFDBFE] bg-gradient-to-r from-[#083A87] via-[#0057D9] to-[#2F5D3A] py-3.5 text-white"
    >
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
        className="flex w-max items-center gap-10 whitespace-nowrap"
      >
        {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
          <div key={idx} className="inline-flex items-center gap-2.5 text-sm font-semibold">
            <item.icon className="h-4 w-4 text-[#93C5FD]" />
            <span>{item.label}</span>
            <span className="ml-6 text-white/45">•</span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
