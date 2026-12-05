'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Coins, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

const BENEFITS = [
  {
    id: 'nutrients',
    title: '92 Bioavailable Nutrients',
    subtitle: 'Dense whole-leaf nourishment in every serving',
    expanded:
      'Moringa oleifera leaves are naturally rich in plant-based vitamins A, C, and E, calcium, potassium, iron, and essential amino acids. Gentle shade-drying helps retain these delicate nutrients without synthetic fortification.',
    icon: Leaf,
  },
  {
    id: 'energy',
    title: 'Clean Daily Energy',
    subtitle: 'Caffeine-free botanical vitality for your routine',
    expanded:
      'Traditionally used in daily Indian wellness practices, moringa pairs smoothly with morning warm water, smoothies, or herbal tea to complement active lifestyles without caffeine crashes.',
    icon: Sparkles,
  },
  {
    id: 'purity',
    title: 'FSSAI & Lab Tested',
    subtitle: 'Manufactured under Reg. No. 22724405000059',
    expanded:
      'Every batch produced at Anuj Organic & Natural Product (Ghazipur, UP) undergoes visual sorting, controlled shade-dehydration below 40°C, and moisture/purity checks with zero fillers or artificial colors.',
    icon: ShieldCheck,
  },
  {
    id: 'earnings',
    title: 'Partner Earnings',
    subtitle: 'Earn transparent BV commissions up to 5 levels',
    expanded:
      'Every product carries clear Business Volume (BV). Share your personal referral code or QR link to earn direct L1 and multi-level commissions credited straight to your wallet.',
    icon: Coins,
  },
];

export function BenefitsSection() {
  const [openId, setOpenId] = useState<string>('nutrients');

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
            Clean Nutrition &amp; Certified Quality
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            Why Choose Moringa Pure
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {BENEFITS.map((b, idx) => {
            const isOpen = openId === b.id;
            const useBlue = idx % 2 === 1;
            return (
              <div
                key={b.id}
                onClick={() => setOpenId(isOpen ? '' : b.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setOpenId(isOpen ? '' : b.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-4 transition-all duration-300 sm:rounded-3xl sm:p-6 ${
                  isOpen
                    ? useBlue
                      ? 'border-[#0057D9] bg-white shadow-lg ring-1 ring-[#0057D9]/15'
                      : 'border-[#2F5D3A] bg-white shadow-lg'
                    : 'border-[#BFDBFE]/70 bg-white/85 hover:border-[#0057D9] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3 sm:gap-4">
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors sm:h-12 sm:w-12 ${
                        isOpen
                          ? useBlue
                            ? 'bg-[#0057D9] text-white'
                            : 'bg-[#2F5D3A] text-white'
                          : useBlue
                            ? 'bg-[#EFF6FF] text-[#0057D9]'
                            : 'bg-[#DDE8D0] text-[#2F5D3A]'
                      }`}
                    >
                      <b.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
                        {b.title}
                      </h3>
                      <p className="text-xs text-[#475569] sm:text-sm">{b.subtitle}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      useBlue ? 'text-[#0057D9]' : 'text-[#2F5D3A]'
                    } ${isOpen ? 'rotate-180' : ''}`}
                  />
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 border-t border-[#E2E8F0] pt-4 text-sm leading-relaxed text-[#1E293B] sm:text-base">
                        {b.expanded}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </MotionReveal>
    </section>
  );
}
