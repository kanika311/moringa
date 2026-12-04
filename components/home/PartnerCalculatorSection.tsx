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
        <div className="grid gap-8 overflow-hidden rounded-3xl bg-[#2F5D3A] p-7 text-[#FBF7EC] shadow-2xl sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#8DBF5A]/20 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#DDE8D0]">
              <Calculator className="h-3.5 w-3.5 text-[#8DBF5A]" />
              Wellness Partner Network
            </span>
            <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              Share Organic Moringa, Build Steady Partner Rewards
            </h2>
            <p className="text-base leading-relaxed text-[#DDE8D0]">
              Every customer receives a unique referral code &amp; QR link. When your referred
              community orders, commissions flow transparently into your wallet—usable at checkout
              or withdrawable via UPI and bank transfer.
            </p>
            <ul className="space-y-2.5 text-sm text-[#FBF7EC]">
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
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#8DBF5A] px-7 text-base font-bold text-[#1B2A1F] transition hover:bg-[#DDE8D0]"
              >
                Join as Partner
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-[#1B2A1F]/45 p-6 backdrop-blur-sm space-y-6 lg:col-span-6">
            <h3 className="font-serif text-xl font-semibold text-[#FBF7EC]">
              Illustrative Reward Estimator
            </h3>

            <div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Direct Referred Partners</span>
                <span className="text-[#8DBF5A]">{partners} Partners</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                value={partners}
                onChange={(e) => setPartners(Number(e.target.value))}
                aria-label="Number of referred partners"
                className="mt-2 h-2 w-full cursor-pointer accent-[#8DBF5A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Average Monthly Order</span>
                <span className="text-[#8DBF5A]">{formatCurrency(avgPurchase)}</span>
              </div>
              <input
                type="range"
                min={300}
                max={3000}
                step={100}
                value={avgPurchase}
                onChange={(e) => setAvgPurchase(Number(e.target.value))}
                aria-label="Average monthly purchase amount"
                className="mt-2 h-2 w-full cursor-pointer accent-[#8DBF5A]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white/10 p-4 text-center text-xs">
              <div>
                <p className="text-[#DDE8D0]">L1 (10%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l1))}</p>
              </div>
              <div>
                <p className="text-[#DDE8D0]">L2 (5%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l2))}</p>
              </div>
              <div>
                <p className="text-[#DDE8D0]">L3 (3%)</p>
                <p className="mt-1 text-base font-bold">{formatCurrency(Math.round(l3))}</p>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-white/15 pt-4">
              <span className="text-sm text-[#DDE8D0]">Estimated Monthly Potential</span>
              <span className="font-serif text-3xl font-bold text-[#8DBF5A]">
                {formatCurrency(totalEstimated)}
              </span>
            </div>
          </div>
        </div>
      </MotionReveal>
    </section>
  );
}
