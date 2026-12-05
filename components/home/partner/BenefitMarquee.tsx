'use client';

import React, { useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Coins,
  FileCheck,
  GitBranch,
  KeyRound,
  Layers,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from 'lucide-react';

interface MarqueeItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_BENEFITS: MarqueeItem[] = [
  {
    title: 'Unique Referral Code',
    description: 'Instant personal partner code generated at free signup.',
    icon: KeyRound,
  },
  {
    title: 'QR Link Sharing',
    description: 'Downloadable referral QR ready for WhatsApp & print.',
    icon: QrCode,
  },
  {
    title: '5-Level Payouts',
    description: 'Transparent unilevel commissions credited on orders.',
    icon: Layers,
  },
  {
    title: 'Real-time Tree View',
    description: 'Visual team hierarchy and live BV volume insights.',
    icon: GitBranch,
  },
  {
    title: 'UPI Withdrawals',
    description: 'Withdraw wallet balance via UPI or bank transfer.',
    icon: Smartphone,
  },
  {
    title: 'KYC Verified',
    description: 'Secure identity & bank verification for payouts.',
    icon: ShieldCheck,
  },
];

const SECONDARY_BENEFITS: MarqueeItem[] = [
  {
    title: 'Checkout Wallet Pay',
    description: 'Redeem partner rewards directly on store orders.',
    icon: Wallet,
  },
  {
    title: 'Zero Joining Fee',
    description: 'Every registered customer starts free with a code.',
    icon: CheckCircle2,
  },
  {
    title: 'Detailed Wallet Ledger',
    description: 'Track every BV credit, rank bonus, and payout entry.',
    icon: Coins,
  },
  {
    title: 'Silver, Gold & Diamond',
    description: 'Unlock higher bonus tiers as your community grows.',
    icon: Award,
  },
  {
    title: 'FSSAI Certified Line',
    description: 'Share authentic Reg. 22724405000059 organic harvests.',
    icon: FileCheck,
  },
  {
    title: 'Monthly BV Tracker',
    description: 'Clear active status and next-rank goal progress.',
    icon: Sparkles,
  },
];

function MarqueeRow({
  items,
  direction = 'left',
  speedPctPerSec = 3.2,
}: {
  items: MarqueeItem[];
  direction?: 'left' | 'right';
  speedPctPerSec?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(direction === 'left' ? 0 : -50);
  const transform = useMotionTemplate`translate3d(${progress}%, 0, 0)`;

  useAnimationFrame((_, delta) => {
    if (prefersReduced || paused) return;
    const step = (delta / 1000) * speedPctPerSec;
    if (direction === 'left') {
      let next = progress.get() - step;
      if (next <= -50) next += 50;
      progress.set(next);
    } else {
      let next = progress.get() + step;
      if (next >= 0) next -= 50;
      progress.set(next);
    }
  });

  if (prefersReduced) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3.5 rounded-2xl border border-[#E8F3E0] bg-white p-4 shadow-sm"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3E0] text-[#2F7D4F]">
              <item.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1F2937]">{item.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4B5563]">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const loopItems = [...items, ...items];

  return (
    <div
      className="relative w-full min-w-0 overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <motion.div
        style={{ transform }}
        className="flex w-max items-stretch gap-3 will-change-transform sm:gap-4"
      >
        {loopItems.map((item, idx) => (
          <div
            key={`${item.title}-${idx}`}
            className="flex w-[215px] shrink-0 items-start gap-3 rounded-2xl border border-[#E8F3E0] bg-white p-3.5 shadow-sm transition-shadow duration-200 hover:border-[#2F7D4F]/35 hover:shadow-md sm:w-[280px] sm:gap-3.5 sm:p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3E0] text-[#2F7D4F]">
              <item.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#1F2937]">{item.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function BenefitMarquee() {
  return (
    <div className="w-full min-w-0 space-y-3 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2F7D4F] sm:text-xs sm:tracking-[0.18em]">
          Partner Platform Capabilities
        </p>
        <span className="text-[11px] font-medium text-[#0057D9] sm:text-xs">
          Hover any card to pause
        </span>
      </div>

      {/* Primary marquee row moving left */}
      <MarqueeRow items={PRIMARY_BENEFITS} direction="left" speedPctPerSec={3.4} />

      {/* Secondary marquee row moving right at slower speed */}
      <MarqueeRow items={SECONDARY_BENEFITS} direction="right" speedPctPerSec={2.1} />
    </div>
  );
}
