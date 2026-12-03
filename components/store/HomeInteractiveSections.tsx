'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  HeartHandshake,
  HelpCircle,
  Leaf,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import type { ProductDTO } from '@/types';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

interface FaqItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
}

export function InteractiveProductShowcase({
  categories,
  products,
}: {
  categories: CategoryItem[];
  products: ProductDTO[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  const filtered =
    selectedSlug === 'all'
      ? products.slice(0, 8)
      : products
          .filter((p) => {
            const cat = typeof p.category === 'object' ? p.category.slug : '';
            return cat === selectedSlug;
          })
          .slice(0, 8);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-moringa-100 px-4 py-1 text-sm font-bold text-moringa-800">
            Interactive Store Preview
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-900 sm:text-4xl">
            Explore Pure Moringa Superfoods
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Switch categories below to preview products, packs, and Partner BV instantly.
          </p>
        </div>
        <Link href="/shop">
          <Button size="lg" className="gap-2 bg-royal-700 text-base hover:bg-royal-800">
            Open Full Shop <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={() => setSelectedSlug('all')}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
            selectedSlug === 'all'
              ? 'bg-gradient-to-r from-royal-700 to-moringa-700 text-white shadow-md'
              : 'border border-royal-200 bg-white text-royal-900 hover:border-moringa-500'
          }`}
        >
          All Superfoods
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setSelectedSlug(cat.slug)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              selectedSlug === cat.slug
                ? 'bg-gradient-to-r from-royal-700 to-moringa-700 text-white shadow-md'
                : 'border border-royal-200 bg-white text-royal-900 hover:border-moringa-500'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <motion.div
        key={selectedSlug}
        initial={{ opacity: 0.4, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {filtered.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </motion.div>
    </section>
  );
}

const BENEFIT_DETAILS = [
  {
    id: 'nutrients',
    title: '92 Bioavailable Nutrients',
    short: '7x Vitamin C of oranges, 4x Calcium of milk & plant iron.',
    detail:
      'Every spoon of ANOP shade-dried moringa powder retains vibrant green chlorophyll, all 9 essential amino acids, and natural vitamins A, C, and E without synthetic additives.',
    badge: 'Nutrient Dense',
    icon: Leaf,
  },
  {
    id: 'energy',
    title: 'Clean Daily Energy',
    short: 'Sustained focus without caffeine crashes or jitters.',
    detail:
      'Bioavailable plant iron and B-vitamins nourish red blood cells and cellular metabolism, making moringa ideal for busy professionals, athletes, and active families.',
    badge: 'Caffeine-Free',
    icon: Sparkles,
  },
  {
    id: 'purity',
    title: 'FSSAI & Lab Tested',
    short: 'Tested every batch for purity, moisture & heavy metals.',
    detail:
      'Harvested in pesticide-free South Indian farms, gently shade-dried below 40°C, and sealed in food-grade pouches with QR-verified quality standards.',
    badge: '100% Pure',
    icon: ShieldCheck,
  },
  {
    id: 'network',
    title: '5-Level Partner Earnings',
    short: 'Earn direct & team commissions on every verified order.',
    detail:
      'Share your referral code or WhatsApp link. Earn 10% on direct L1 orders plus up to 5 levels of network rewards, rank bonuses, and wallet payouts.',
    badge: 'Partner Program',
    icon: HeartHandshake,
  },
];

export function InteractiveBenefitsAndCalculator() {
  const [activeBenefit, setActiveBenefit] = useState(BENEFIT_DETAILS[0].id);
  const [directPartners, setDirectPartners] = useState(5);
  const [monthlyOrderBv, setMonthlyOrderBv] = useState(500);

  const selected =
    BENEFIT_DETAILS.find((b) => b.id === activeBenefit) || BENEFIT_DETAILS[0];

  // Unilevel estimate: L1 (10%), L2 (5% on direct*3), L3 (3% on direct*6)
  const l1Earn = directPartners * monthlyOrderBv * 0.1;
  const l2Earn = directPartners * 3 * monthlyOrderBv * 0.05;
  const l3Earn = directPartners * 6 * monthlyOrderBv * 0.03;
  const totalEstimatedMonthly = Math.round(l1Earn + l2Earn + l3Earn);

  return (
    <section className="grid gap-8 lg:grid-cols-12">
      {/* Left: Interactive Benefits Switcher */}
      <div className="lg:col-span-6 rounded-3xl border border-moringa-200 bg-white p-7 shadow-sm space-y-6">
        <div>
          <span className="inline-block rounded-full bg-moringa-100 px-4 py-1 text-sm font-bold text-moringa-800">
            Why ANOP Moringa
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-royal-900">
            Tap Any Benefit to Learn More
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {BENEFIT_DETAILS.map((b) => {
            const isActive = b.id === activeBenefit;
            return (
              <button
                key={b.id}
                onClick={() => setActiveBenefit(b.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  isActive
                    ? 'border-royal-700 bg-gradient-to-br from-royal-50 to-moringa-50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-moringa-400'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isActive
                        ? 'bg-royal-700 text-white'
                        : 'bg-moringa-100 text-moringa-700'
                    }`}
                  >
                    <b.icon className="h-5 w-5" />
                  </div>
                  <span className="text-base font-bold text-royal-900">{b.title}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{b.short}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-royal-800 to-moringa-700 p-5 text-white">
          <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider">
            {selected.badge}
          </span>
          <h3 className="mt-2 text-xl font-extrabold">{selected.title}</h3>
          <p className="mt-2 text-base leading-relaxed text-blue-50">{selected.detail}</p>
        </div>
      </div>

      {/* Right: Interactive Partner Earnings Calculator */}
      <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-royal-900 via-royal-800 to-moringa-800 p-7 text-white shadow-xl flex flex-col justify-between space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1 text-sm font-bold text-moringa-200">
            <Calculator className="h-4 w-4" />
            Interactive Partner Calculator
          </span>
          <h2 className="mt-3 text-3xl font-extrabold">
            Estimate Your Monthly Rewards
          </h2>
          <p className="mt-2 text-base text-blue-100">
            Slide to see potential commissions under our default 5-level Unilevel plan (L1: 10%, L2: 5%, L3: 3%).
          </p>
        </div>

        <div className="space-y-5 rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
          <div>
            <div className="flex justify-between text-base font-bold">
              <span>Direct L1 Partners</span>
              <span className="text-moringa-200">{directPartners} Partners</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              value={directPartners}
              onChange={(e) => setDirectPartners(Number(e.target.value))}
              className="mt-2 w-full accent-moringa-400 cursor-pointer h-2.5"
            />
          </div>

          <div>
            <div className="flex justify-between text-base font-bold">
              <span>Avg Monthly Purchase BV</span>
              <span className="text-moringa-200">{monthlyOrderBv} BV</span>
            </div>
            <input
              type="range"
              min={200}
              max={2000}
              step={100}
              value={monthlyOrderBv}
              onChange={(e) => setMonthlyOrderBv(Number(e.target.value))}
              className="mt-2 w-full accent-moringa-400 cursor-pointer h-2.5"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-4 text-center">
            <div>
              <p className="text-sm text-blue-100">L1 (10%)</p>
              <p className="text-lg font-extrabold text-white">{formatCurrency(l1Earn)}</p>
            </div>
            <div>
              <p className="text-sm text-blue-100">L2 (5%)</p>
              <p className="text-lg font-extrabold text-white">{formatCurrency(l2Earn)}</p>
            </div>
            <div>
              <p className="text-sm text-blue-100">L3 (3%)</p>
              <p className="text-lg font-extrabold text-white">{formatCurrency(l3Earn)}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-100">Estimated Monthly Wallet Credit</p>
            <p className="text-4xl font-extrabold text-moringa-200">
              {formatCurrency(totalEstimatedMonthly)}
            </p>
          </div>
          <Link href="/register">
            <Button size="lg" className="bg-moringa-500 text-base font-bold text-white hover:bg-moringa-400">
              Start Free Now →
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function InteractiveFaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string>(faqs[0]?._id || '');

  if (faqs.length === 0) return null;

  return (
    <section className="rounded-3xl border border-royal-100 bg-white p-7 shadow-sm sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-100 px-4 py-1 text-sm font-bold text-royal-800">
            <HelpCircle className="h-4 w-4" />
            Quick Answers
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-royal-900">
            Frequently Asked Questions
          </h2>
        </div>
        <Link href="/pages/faq" className="text-base font-bold text-royal-700 hover:underline">
          View All FAQs →
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {faqs.map((faq) => {
          const isOpen = openId === faq._id;
          return (
            <div
              key={faq._id}
              className="overflow-hidden rounded-2xl border border-royal-100 bg-cream-50/50"
            >
              <button
                onClick={() => setOpenId(isOpen ? '' : faq._id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-lg font-bold text-royal-900">{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-royal-700 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-royal-100 bg-white px-5 py-4 text-base leading-relaxed text-slate-700">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
