'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Factory,
  Leaf,
  Network,
  PackageCheck,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const STAGES = [
  {
    step: '01',
    title: 'Organic Farm Cultivation',
    tagline: 'Hand-picked PKM-1 Moringa leaves & heirloom seeds',
    description:
      'Grown naturally without synthetic pesticides or chemical fertilizers. Only vibrant young leaves and mature winged pods are selected at peak phytonutrient density.',
    metrics: ['Zero Pesticides', 'Heirloom PKM-1 Variety', 'Triple-Washed Fresh'],
    icon: Sprout,
    accent: 'from-moringa-700 to-moringa-500',
  },
  {
    step: '02',
    title: 'Shade-Dried Manufacturing',
    tagline: 'Processed below 40°C at our Ghazipur FSSAI facility',
    description:
      'Unlike harsh sun-drying that destroys chlorophyll and Vitamin C, our controlled shade-dehydration and cold-press extraction preserve 92 nutrients and 46 antioxidants.',
    metrics: ['FSSAI Reg: 22724405000059', 'Cold-Milled Micro Powder', 'Moisture Lab Tested'],
    icon: Factory,
    accent: 'from-royal-800 to-royal-600',
  },
  {
    step: '03',
    title: 'Direct E-Commerce Dispatch',
    tagline: 'Nitrogen-flushed freshness delivered across India',
    description:
      'Food-grade pouches and amber glass oils ship straight from our manufacturing unit to customers with UPI QR, Razorpay, Wallet, and Cash on Delivery checkout.',
    metrics: ['Free Shipping ₹999+', 'PDF GST Invoices', '7-Day Easy Replacement'],
    icon: PackageCheck,
    accent: 'from-royal-700 to-moringa-600',
  },
  {
    step: '04',
    title: '5-Level MLM Partner Rewards',
    tagline: 'Automatic BV/PV tracking & instant wallet payouts',
    description:
      'Every product carries Business Volume (BV). When your referred network shops, our transparent unilevel engine credits commissions up to 5 levels deep.',
    metrics: ['L1 10% Direct Bonus', 'Silver → Diamond Ranks', 'UPI & Bank Withdrawals'],
    icon: Network,
    accent: 'from-moringa-700 to-royal-700',
  },
];

const TICKER_ITEMS = [
  'ANUJ ORGANIC & NATURAL PRODUCT',
  'FSSAI REG: 22724405000059',
  'SHADE-DRIED MORINGA POWDER',
  'COLD-PRESSED BEN OIL',
  '5-LEVEL PARTNER MLM NETWORK',
  'VEGAN HPMC CAPSULES',
  'HERBAL MORINGA TEAS',
  'DIRECT FROM MANUFACTURER',
];

export function ManufacturingShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STAGES[activeIdx];

  return (
    <section className="space-y-8">
      {/* Infinite Smooth Motion Ticker */}
      <div className="overflow-hidden rounded-2xl border border-royal-200 bg-gradient-to-r from-royal-900 via-royal-800 to-moringa-800 py-3.5 text-white shadow-sm">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, duration: 24, ease: 'linear' }}
          className="flex w-max items-center gap-8 whitespace-nowrap text-sm font-bold tracking-wider"
        >
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, i) => (
            <span key={i} className="inline-flex items-center gap-2.5">
              <Leaf className="h-4 w-4 text-moringa-300" />
              {text}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Wix-Style Interactive 4-Step Manufacturing + E-Commerce + MLM Pipeline */}
      <div className="rounded-3xl border border-royal-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-100 px-4 py-1 text-sm font-bold text-royal-800">
              <ShieldCheck className="h-4 w-4" />
              Manufacturer to Customer &amp; Partner
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-900 sm:text-4xl">
              How ANOP Connects Organic Manufacturing with E-Commerce &amp; MLM
            </h2>
          </div>
          <Link href="/pages/about">
            <Button variant="outline" className="border-royal-200 font-bold text-royal-800">
              Our Manufacturing Story →
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Interactive Step Tabs */}
          <div className="lg:col-span-5 space-y-3">
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition ${
                    isActive
                      ? 'border-royal-700 bg-gradient-to-r from-royal-50 to-moringa-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-moringa-400'
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${
                      isActive
                        ? 'bg-gradient-to-br from-royal-700 to-moringa-600 text-white'
                        : 'bg-slate-100 text-royal-900'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-royal-900">{stage.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{stage.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Stage Detail Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className={`flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br ${current.accent} p-7 text-white shadow-xl sm:p-9`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/20 px-4 py-1 text-sm font-bold">
                      Stage {current.step} of 04
                    </span>
                    <current.icon className="h-9 w-9 text-moringa-200" />
                  </div>

                  <h3 className="mt-5 text-3xl font-extrabold">{current.title}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-blue-50">
                    {current.description}
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {current.metrics.map((m) => (
                      <div
                        key={m}
                        className="flex items-center gap-2 rounded-xl bg-white/15 p-3 text-sm font-bold backdrop-blur-sm"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-moringa-200" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3 border-t border-white/20 pt-5">
                  <Link href="/shop">
                    <Button className="bg-white font-bold text-royal-900 hover:bg-moringa-50">
                      Shop Manufactured Products
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button
                      variant="outline"
                      className="border-white/50 bg-transparent font-bold text-white hover:bg-white/15"
                    >
                      Join as Partner
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
