'use client';

import React, { useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { Award, Crown, Gem } from 'lucide-react';

interface RankTier {
  name: string;
  badge: string;
  bonusLabel: string;
  summary: string;
  perk: string;
  accentBg: string;
  accentText: string;
  ringColor: string;
  icon: React.ComponentType<{ className?: string }>;
}

const RANK_TIERS: RankTier[] = [
  {
    name: 'Silver Partner',
    badge: 'Tier 01',
    bonusLabel: 'Foundation Rank Bonus',
    summary: 'Build your direct wellness circle with steady monthly organic reorders.',
    perk: 'Unlocks L1–L3 unilevel commission access + rank bonus boost',
    accentBg: 'bg-[#E8F3E0]',
    accentText: 'text-[#2F7D4F]',
    ringColor: 'border-[#E8F3E0] hover:border-[#2F7D4F]/40',
    icon: Award,
  },
  {
    name: 'Gold Partner',
    badge: 'Tier 02',
    bonusLabel: 'Growth Leadership Bonus',
    summary: 'Mentor active partners across multiple levels and grow recurring BV.',
    perk: 'Expanded 4-level reach + priority UPI payout settlements',
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#0057D9]',
    ringColor: 'border-[#DBEAFE] hover:border-[#0057D9]/40',
    icon: Crown,
  },
  {
    name: 'Diamond Partner',
    badge: 'Tier 03',
    bonusLabel: 'Top Circle Leadership',
    summary: 'Lead a thriving national Moringa Pure community across all 5 levels.',
    perk: 'Full 5-level unilevel payouts + maximum rank bonus tier',
    accentBg: 'bg-[#E8F3E0]',
    accentText: 'text-[#2F7D4F]',
    ringColor: 'border-[#E8F3E0] hover:border-[#2F7D4F]/50',
    icon: Gem,
  },
];

function RankTierCard({ tier, index }: { tier: RankTier; index: number }) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-y * 10);
    rawRotateY.set(x * 10);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.1 }}
      style={{ perspective: 900 }}
    >
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, -6, 0],
              }
        }
        transition={
          prefersReduced
            ? undefined
            : {
                repeat: Infinity,
                duration: 4.4 + index * 0.6,
                ease: 'easeInOut',
                delay: index * 0.35,
              }
        }
      >
        <motion.div
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                }
          }
          className={`relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-6 ${tier.ringColor}`}
        >
          {/* Shine sweep effect on hover (transform + opacity only) */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              initial={{ x: '-140%', opacity: 0 }}
              animate={hovered ? { x: '220%', opacity: [0, 0.55, 0] } : { x: '-140%', opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white to-transparent"
            />
          )}

          <div className="relative z-10 flex items-center justify-between">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tier.accentBg} ${tier.accentText}`}>
              <tier.icon className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-bold text-[#0057D9]">
              {tier.badge}
            </span>
          </div>

          <h4 className="relative z-10 mt-4 font-serif text-xl font-semibold text-[#1F2937]">
            {tier.name}
          </h4>
          <p className="relative z-10 mt-0.5 text-xs font-bold text-[#2F7D4F]">
            {tier.bonusLabel}
          </p>
          <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-[#4B5563]">
            {tier.summary}
          </p>
          <div className="relative z-10 mt-4 rounded-xl bg-[#FAF7F0] px-3.5 py-2.5 text-xs font-semibold text-[#1F2937]">
            {tier.perk}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export function RankCards() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2F7D4F]">
          Partner Rank Progression
        </p>
        <span className="text-xs font-medium text-[#4B5563]">
          Silver • Gold • Diamond Tiers
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {RANK_TIERS.map((tier, idx) => (
          <RankTierCard key={tier.name} tier={tier} index={idx} />
        ))}
      </div>
    </div>
  );
}
