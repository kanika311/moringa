'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Factory, Network, PackageCheck, Sprout } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

const FARM_STEPS = [
  {
    step: '01',
    title: 'Organic Farm Cultivation',
    summary: 'Single-origin PKM-1 moringa leaves grown naturally without synthetic sprays.',
    detail:
      'Harvested at sunrise when leaf phytonutrient concentration peaks. Triple-washed in pure water before dehydration.',
    stat: '100% Pesticide-Free',
    bg: 'from-[#EDF5E3] to-[#DDE8D0]',
    icon: Sprout,
  },
  {
    step: '02',
    title: 'Shade-Dried Manufacturing',
    summary: 'Slowly shade-dried below 40°C at our Ghazipur, UP facility.',
    detail:
      'Low-temperature shade drying protects delicate chlorophyll, vitamin C, and amino acids—milled micro-fine under FSSAI Reg: 22724405000059.',
    stat: '< 40°C Nutrient Lock',
    bg: 'from-[#E5F2EB] to-[#CDE4D7]',
    icon: Factory,
  },
  {
    step: '03',
    title: 'Direct E-Commerce Dispatch',
    summary: 'Packed fresh in nitrogen-sealed pouches & shipped pan-India.',
    detail:
      'Skip middlemen warehouses. Order with UPI QR, Razorpay, Wallet, or Cash on Delivery with downloadable GST tax invoices.',
    stat: 'Pan-India COD & UPI',
    bg: 'from-[#EFF6FF] to-[#DBEAFE]',
    isBlue: true,
    icon: PackageCheck,
  },
  {
    step: '04',
    title: 'Partner Rewards',
    summary: 'Share wellness and earn transparent multi-level BV commissions.',
    detail:
      'Every eligible purchase credits Business Volume (BV) across up to 5 network levels with instant ledger tracking and UPI/Bank withdrawals.',
    stat: 'Up to 5 Levels',
    bg: 'from-[#EFF6FF] via-[#EBF5EC] to-[#D1FAE5]',
    isBlue: true,
    icon: Network,
  },
];

export function FarmToHomeStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = FARM_STEPS[activeIndex];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
            Transparent Sourcing &amp; Network
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            From Farm to Home
          </h2>
        </div>

        <div className="mt-8 grid gap-8 sm:mt-10 sm:gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Scroll-Driven Steps */}
          <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-6">
            {FARM_STEPS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const useBlue = 'isBlue' in item && item.isBlue;
              return (
                <motion.div
                  key={item.step}
                  onViewportEnter={() => setActiveIndex(idx)}
                  viewport={{ amount: 0.6 }}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer rounded-3xl border p-6 transition-all duration-300 ${
                    isSelected
                      ? useBlue
                        ? 'border-[#0057D9] bg-white shadow-lg ring-1 ring-[#0057D9]/15'
                        : 'border-[#2F5D3A] bg-white shadow-lg'
                      : 'border-[#DDE8D0] bg-white/80 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                        isSelected
                          ? useBlue
                            ? 'bg-[#0057D9] text-white'
                            : 'bg-[#2F5D3A] text-white'
                          : useBlue
                            ? 'bg-[#DBEAFE] text-[#083A87]'
                            : 'bg-[#DDE8D0] text-[#2F5D3A]'
                      }`}
                    >
                      {item.step}
                    </span>
                    <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                      {item.title}
                    </h3>
                  </div>
                  <p
                    className={`mt-3 text-base font-semibold ${
                      useBlue ? 'text-[#0057D9]' : 'text-[#2F5D3A]'
                    }`}
                  >
                    {item.summary}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                    {item.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Right Sticky Changing Visual */}
          <div className="min-w-0 lg:sticky lg:top-28 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.step}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.35 }}
                className={`relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl border border-[#BFDBFE] bg-gradient-to-br ${active.bg} p-5 shadow-xl sm:min-h-[380px] sm:p-10`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-4 py-1 text-xs font-bold text-white ${
                      'isBlue' in active && active.isBlue ? 'bg-[#0057D9]' : 'bg-[#2F5D3A]'
                    }`}
                  >
                    Stage {active.step} / 04
                  </span>
                  <span className="rounded-full bg-white/95 px-4 py-1 text-xs font-bold text-[#083A87] shadow-sm">
                    {active.stat}
                  </span>
                </div>

                <div className="my-8 flex flex-col items-center text-center">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className={`flex h-28 w-28 items-center justify-center rounded-full border-4 border-white text-white shadow-xl ${
                      'isBlue' in active && active.isBlue ? 'bg-[#0057D9]' : 'bg-[#2F5D3A]'
                    }`}
                  >
                    <active.icon className="h-12 w-12 text-white" />
                  </motion.div>
                  <h4 className="mt-6 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                    {active.title}
                  </h4>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-[#1E293B]">
                    {active.detail}
                  </p>
                </div>

                <div className="flex justify-center gap-2">
                  {FARM_STEPS.map((s, i) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Select stage ${s.step}`}
                      className={`h-2 rounded-full transition-all ${
                        i === activeIndex ? 'w-8 bg-[#0057D9]' : 'w-2 bg-[#083A87]/25'
                      }`}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </MotionReveal>
    </section>
  );
}
