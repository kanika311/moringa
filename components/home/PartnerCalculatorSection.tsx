'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calculator } from 'lucide-react';
import { BenefitMarquee } from './partner/BenefitMarquee';
import { RankCards } from './partner/RankCards';
import { RewardEstimator } from './partner/RewardEstimator';

const CHECKLIST_ITEMS = [
  'Free registration with instant referral code & QR generator',
  '5-level unilevel payouts + Silver, Gold & Diamond rank tiers',
  'Real-time tree view, ledger & KYC-verified withdrawals',
];

function AnimatedChecklistTick({ index }: { index: number }) {
  const prefersReduced = useReducedMotion();

  return (
    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F3E0] text-[#2F7D4F]">
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <motion.path
          d="M4.5 10.5L8.2 14.2L15.5 6.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1"
          initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45, delay: 0.25 + index * 0.14, ease: 'easeOut' }}
        />
      </svg>
    </span>
  );
}

function JoinPartnerButton() {
  const prefersReduced = useReducedMotion();
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [hovered, setHovered] = useState(false);

  const triggerRipple = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
  };

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -2, scale: 1.01 }}
      whileTap={prefersReduced ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="inline-block"
    >
      <Link
        href="/register"
        onClick={triggerRipple}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-full bg-[#2F7D4F] px-7 text-base font-bold text-white shadow-md shadow-[#2F7D4F]/20 transition-colors hover:bg-[#25633E]"
      >
        {/* Subtle click ripple */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              initial={{ scale: 0, opacity: 0.45 }}
              animate={{ scale: 4.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              onAnimationComplete={() =>
                setRipples((prev) => prev.filter((item) => item.id !== r.id))
              }
              style={{ left: r.x - 16, top: r.y - 16 }}
              className="pointer-events-none absolute h-8 w-8 rounded-full bg-white/60"
            />
          ))}
        </AnimatePresence>

        <span className="relative z-10">Join as Partner</span>
        <motion.span
          animate={{ x: hovered && !prefersReduced ? 4 : 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 20 }}
          className="relative z-10 inline-flex"
        >
          <ArrowRight className="h-4 w-4" />
        </motion.span>
      </Link>
    </motion.div>
  );
}

export function PartnerCalculatorSection() {
  const prefersReduced = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' as const },
    },
  };

  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-16">
      <div className="relative overflow-hidden rounded-2xl border border-[#E8F3E0] bg-[#FAF7F0] p-4 shadow-sm sm:rounded-3xl sm:p-10 lg:p-12">
        {/* Subtle slow-floating blurred botanical background shapes (transform-only) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { x: [0, 18, 0], y: [0, -14, 0], rotate: [0, 6, 0] }
            }
            transition={{ repeat: Infinity, duration: 18, ease: 'easeInOut' }}
            className="absolute -left-24 -top-20 h-72 w-72 rounded-full bg-[#2F7D4F]/10 blur-3xl"
          />
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { x: [0, -20, 0], y: [0, 16, 0], rotate: [0, -8, 0] }
            }
            transition={{ repeat: Infinity, duration: 22, ease: 'easeInOut' }}
            className="absolute right-[-60px] top-1/4 h-80 w-80 rounded-full bg-[#8DBF5A]/15 blur-3xl"
          />
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { x: [0, 14, 0], y: [0, 10, 0] }
            }
            transition={{ repeat: Infinity, duration: 20, ease: 'easeInOut' }}
            className="absolute bottom-8 left-1/3 h-64 w-64 rounded-full bg-[#2F7D4F]/[0.07] blur-3xl"
          />
        </div>

        {/* Top 2-Column Split: Narrative Left + Interactive Estimator Right */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center"
        >
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0057D9] sm:px-4 sm:text-xs">
                <Calculator className="h-3.5 w-3.5 shrink-0 text-[#0057D9]" />
                Wellness Partner Network
              </span>
            </motion.div>

            <motion.h2
              variants={itemVariants}
              className="font-serif text-2xl font-semibold leading-tight text-[#1F2937] sm:text-4xl"
            >
              Share Organic Moringa, Build Steady Partner Rewards
            </motion.h2>

            <motion.p
              variants={itemVariants}
              className="text-sm leading-relaxed text-[#374151] sm:text-base"
            >
              Every customer receives a unique referral code &amp; QR link. When your referred
              community orders, commissions flow transparently into your wallet—usable at checkout
              or withdrawable via UPI and bank transfer.
            </motion.p>

            <motion.ul variants={itemVariants} className="space-y-3 text-sm font-medium text-[#1F2937]">
              {CHECKLIST_ITEMS.map((text, idx) => (
                <li key={text} className="flex items-start gap-2.5">
                  <AnimatedChecklistTick index={idx} />
                  <span className="min-w-0">{text}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 pt-2 sm:gap-4">
              <JoinPartnerButton />
              <Link
                href="/account/mlm"
                className="text-sm font-semibold text-[#0057D9] underline-offset-4 transition hover:text-[#083A87] hover:underline"
              >
                Partner Hub Overview →
              </Link>
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="min-w-0 lg:col-span-6">
            <RewardEstimator />
          </motion.div>
        </motion.div>

        {/* Bottom Interactive Moving Cards & Rank Tiers */}
        <div className="relative z-10 mt-10 min-w-0 space-y-8 border-t border-[#E8F3E0] pt-8 sm:mt-12 sm:space-y-10 sm:pt-10">
          <BenefitMarquee />
          <RankCards />
        </div>
      </div>
    </section>
  );
}
