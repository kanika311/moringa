'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { MotionReveal } from './MotionReveal';

export function PartnerCalculatorSection() {
  const [partners, setPartners] = useState(6);
  const [avgPurchase, setAvgPurchase] = useState(800);

  // Illustrative estimate assuming ~60% BV ratio under L1 10%, L2 5%, L3 3%
  const avgBv = avgPurchase * 0.6;
  const l1 = partners * avgBv * 0.1;
  const l2 = partners * 2 * avgBv * 0.05;
  const l3 = partners * 4 * avgBv * 0.03;
  const totalEstimated = Math.round(l1 + l2 + l3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="grid gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#083A87] via-[#0A4DA6] to-[#245A36] p-7 text-white shadow-2xl sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#DBEAFE]">
              <Calculator className="h-3.5 w-3.5 text-[#93C5FD]" />
              Wellness Partner Network
            </span>
            <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              Share Organic Moringa, Build Steady Partner Rewards
            </h2>
            <p className="text-base leading-relaxed text-[#E0F2FE]">
              Every customer receives a unique referral code &amp; QR link. When your referred
              community orders, commissions flow transparently into your wallet—usable at checkout
              or withdrawable via UPI and bank transfer.
            </p>
            <ul className="space-y-2.5 text-sm text-white">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#8DBF5A]" />
                Free registration with instant referral code &amp; QR generator
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#8DBF5A]" />
                5-level unilevel payouts + Silver, Gold &amp; Diamond rank tiers
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#8DBF5A]" />
                Real-time tree view, ledger &amp; KYC-verified withdrawals
              </li>
            </ul>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-bold text-[#083A87] shadow-md transition hover:bg-[#EFF6FF]"
              >
                Join as Partner
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-6 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md lg:col-span-6">
            <h3 className="font-serif text-xl font-semibold text-white">
              Illustrative Reward Estimator
            </h3>

            <div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Direct Referred Partners</span>
                <span className="text-[#93C5FD]">{partners} Partners</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                value={partners}
                onChange={(e) => setPartners(Number(e.target.value))}
                aria-label="Number of referred partners"
                className="mt-2 h-2 w-full cursor-pointer accent-[#93C5FD]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Average Monthly Order</span>
                <span className="text-[#93C5FD]">{formatCurrency(avgPurchase)}</span>
              </div>
              <input
                type="range"
                min={300}
                max={3000}
                step={100}
                value={avgPurchase}
                onChange={(e) => setAvgPurchase(Number(e.target.value))}
                aria-label="Average monthly purchase amount"
                className="mt-2 h-2 w-full cursor-pointer accent-[#93C5FD]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white/15 p-4 text-center text-xs">
              <div>
                <p className="text-[#DBEAFE]">L1 (10%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l1))}</p>
              </div>
              <div>
                <p className="text-[#DBEAFE]">L2 (5%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l2))}</p>
              </div>
              <div>
                <p className="text-[#DBEAFE]">L3 (3%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l3))}</p>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-white/20 pt-4">
              <span className="text-sm text-[#DBEAFE]">Estimated Monthly Potential</span>
              <span className="font-serif text-3xl font-bold text-[#A7F3D0]">
                {formatCurrency(totalEstimated)}
              </span>
            </div>
          </div>
        </div>
      </MotionReveal>
    </section>
  );
}
