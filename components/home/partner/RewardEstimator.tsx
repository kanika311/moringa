'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { Calculator, ChevronDown, Info } from 'lucide-react';

function formatWholeRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function AnimatedCurrency({ value }: { value: number }) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    const controls = animate(currentRef.current, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        const rounded = Math.round(latest);
        currentRef.current = rounded;
        setDisplayValue(rounded);
      },
    });

    return () => controls.stop();
  }, [value, prefersReduced]);

  return <>{formatWholeRupees(displayValue)}</>;
}

interface SmoothSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayText: string;
  ariaLabel: string;
  onChange: (val: number) => void;
}

function SmoothSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  displayText,
  ariaLabel,
  onChange,
}: SmoothSliderProps) {
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const pct = ratio * 100;
  const clampedTooltipLeft = `clamp(28px, ${pct}%, calc(100% - 28px))`;
  const showTooltip = active || hovered;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold text-[#1F2937] sm:text-sm">
        <label htmlFor={id}>{label}</label>
        <span className="shrink-0 rounded-full bg-[#E8F3E0] px-2.5 py-0.5 text-[11px] font-bold text-[#2F7D4F] sm:text-xs">
          {displayText}
        </span>
      </div>

      <div
        className="relative mt-6 flex h-7 items-center"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Unfilled track */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8F3E0]">
          {/* Filled green track via GPU scaleX transform */}
          <motion.div
            className="h-full w-full origin-left rounded-full bg-[#2F7D4F]"
            initial={false}
            animate={{ scaleX: ratio }}
            transition={
              prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 30 }
            }
          />
        </div>

        {/* Tooltip bubble above thumb */}
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-7"
          style={{ left: clampedTooltipLeft }}
        >
          <motion.div
            initial={false}
            animate={{
              opacity: showTooltip ? 1 : 0.9,
              y: showTooltip && !prefersReduced ? -3 : 0,
              scale: showTooltip && !prefersReduced ? 1.06 : 0.96,
            }}
            transition={{ duration: 0.18 }}
            className="whitespace-nowrap rounded-lg bg-[#1F2937] px-2.5 py-1 text-[11px] font-bold text-white shadow-md"
          >
            {displayText}
            <span className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-[#1F2937]" />
          </motion.div>
        </div>

        {/* Animated visual thumb */}
        <div
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${pct}%` }}
        >
          <motion.div
            animate={{
              scale: active ? 1.25 : hovered ? 1.15 : 1,
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className={`h-5 w-5 rounded-full border-2 border-white bg-[#2F7D4F] shadow-md ${
              active ? 'ring-4 ring-[#2F7D4F]/25' : ''
            }`}
          />
        </div>

        {/* Accessible native range input overlay */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onPointerDown={() => setActive(true)}
          onPointerUp={() => setActive(false)}
          onBlur={() => setActive(false)}
          onFocus={() => setHovered(true)}
          aria-label={ariaLabel}
          className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

export function RewardEstimator() {
  const [partners, setPartners] = useState(6);
  const [avgPurchase, setAvgPurchase] = useState(800);
  const [showFormula, setShowFormula] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const prefersReduced = useReducedMotion();

  // Existing illustrative estimate logic: ~60% BV ratio under L1 10%, L2 5%, L3 3%
  const avgBv = avgPurchase * 0.6;
  const l1 = Math.round(partners * avgBv * 0.1);
  const l2 = Math.round(partners * 2 * avgBv * 0.05);
  const l3 = Math.round(partners * 4 * avgBv * 0.03);
  const totalEstimated = Math.round(partners * avgBv * 0.1 + partners * 2 * avgBv * 0.05 + partners * 4 * avgBv * 0.03);

  // Maximum possible per level for normalized bar heights (partners=25, avgPurchase=3000)
  const maxBv = 3000 * 0.6;
  const maxL3 = 25 * 4 * maxBv * 0.03; // 5400 (max single-tier value)

  const levels = [
    { label: 'L1 (10%)', amount: l1, ratio: Math.max(0.08, Math.min(1, l1 / maxL3)) },
    { label: 'L2 (5%)', amount: l2, ratio: Math.max(0.08, Math.min(1, l2 / maxL3)) },
    { label: 'L3 (3%)', amount: l3, ratio: Math.max(0.08, Math.min(1, l3 / maxL3)) },
  ];

  const handlePartnersChange = (val: number) => {
    setPartners(val);
    setPulseKey((k) => k + 1);
  };

  const handlePurchaseChange = (val: number) => {
    setAvgPurchase(val);
    setPulseKey((k) => k + 1);
  };

  return (
    <div className="w-full min-w-0 rounded-2xl border border-[#E8F3E0] bg-white p-4 shadow-xl shadow-[#2F7D4F]/5 sm:rounded-3xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F3E0] text-[#2F7D4F] sm:h-9 sm:w-9">
            <Calculator className="h-4 w-4" />
          </span>
          <h3 className="font-serif text-base font-semibold leading-snug text-[#1F2937] sm:text-xl">
            Illustrative Reward Estimator
          </h3>
        </div>
        <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#0057D9]">
          Interactive
        </span>
      </div>

      <div className="mt-5 space-y-6 sm:mt-6">
        <SmoothSlider
          id="partner-count-slider"
          label="Direct Referred Partners"
          value={partners}
          min={1}
          max={25}
          displayText={`${partners} Partners`}
          ariaLabel="Number of referred partners"
          onChange={handlePartnersChange}
        />

        <SmoothSlider
          id="avg-order-slider"
          label="Average Monthly Order"
          value={avgPurchase}
          min={300}
          max={3000}
          step={100}
          displayText={formatWholeRupees(avgPurchase)}
          ariaLabel="Average monthly purchase amount"
          onChange={handlePurchaseChange}
        />
      </div>

      {/* Bar-like Level Tiles */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {levels.map((lv) => (
          <div
            key={lv.label}
            className="relative flex h-24 min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E8F3E0] bg-[#FAF7F0] p-2 text-center sm:h-28 sm:p-3"
          >
            {/* Animated proportional fill bar using scaleY transform */}
            <motion.div
              className="pointer-events-none absolute inset-0 origin-bottom bg-[#E8F3E0]"
              initial={false}
              animate={{ scaleY: lv.ratio }}
              transition={
                prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 180, damping: 22 }
              }
            />
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#2F7D4F] sm:text-[11px]">
                {lv.label}
              </p>
            </div>
            <div className="relative z-10">
              <p className="font-serif text-sm font-bold text-[#1F2937] sm:text-lg">
                <AnimatedCurrency value={lv.amount} />
              </p>
              <p className="text-[9px] font-medium text-[#4B5563] sm:text-[10px]">Monthly Est.</p>
            </div>
          </div>
        ))}
      </div>

      {/* Total Estimated Amount with gentle update pulse/glow */}
      <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#2F7D4F]/20 bg-[#E8F3E0]/55 px-4 py-3.5 sm:mt-6 sm:px-5 sm:py-4">
        {!prefersReduced && (
          <motion.div
            key={pulseKey}
            initial={{ opacity: 0.55, scale: 0.96 }}
            animate={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-2xl bg-[#2F7D4F]/20"
          />
        )}
        <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#1F2937] sm:text-sm">
            Estimated Monthly Potential
          </span>
          <motion.span
            key={`val-${pulseKey}`}
            initial={prefersReduced ? false : { scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="font-serif text-2xl font-bold text-[#2F7D4F] sm:text-3xl"
          >
            <AnimatedCurrency value={totalEstimated} />
          </motion.span>
        </div>
      </div>

      {/* Expandable Formula + Disclaimer */}
      <div className="mt-4 space-y-2 border-t border-[#E8F3E0] pt-3.5">
        <button
          type="button"
          onClick={() => setShowFormula((s) => !s)}
          aria-expanded={showFormula}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0057D9] transition hover:text-[#083A87]"
        >
          <Info className="h-3.5 w-3.5" />
          How is this calculated?
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              showFormula ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {showFormula && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-[#E8F3E0] bg-[#FAF7F0] p-3 text-xs leading-relaxed text-[#374151]"
            >
              <p className="font-semibold text-[#1F2937]">Formula (60% Business Volume ratio):</p>
              <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-[#2F7D4F]">
                <li>BV = Order × 0.60</li>
                <li>L1 (10%) = Partners × BV × 10%</li>
                <li>L2 (5%) = (Partners × 2) × BV × 5%</li>
                <li>L3 (3%) = (Partners × 4) × BV × 3%</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-[11px] leading-relaxed text-[#4B5563]">
          Illustrative only, not guaranteed. Actual earnings depend on verified orders, eligible BV products, and monthly network activity.
        </p>
      </div>
    </div>
  );
}
