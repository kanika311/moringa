'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Factory,
  Leaf,
  Network,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface HeroBannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl: string;
}

type HeroMode = 'ecommerce' | 'mlm' | 'manufacturing';

const MODE_CONFIG: Record<
  HeroMode,
  {
    pill: string;
    label: string;
    headline: string;
    sub: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  }
> = {
  ecommerce: {
    pill: 'Direct from Organic Manufacturer',
    label: 'Organic E-Commerce',
    headline: 'Pure Moringa Superfoods, Farm-to-Door',
    sub: 'Shop shade-dried Moringa powder, vegan capsules, herbal teas, cold-pressed oil, leaves & seeds manufactured under strict FSSAI standards.',
    primaryCta: { label: 'Shop Superfoods', href: '/shop' },
    secondaryCta: { label: 'Track Order', href: '/track-order' },
  },
  mlm: {
    pill: '5-Level Unilevel Partner Network',
    label: 'MLM Partner Income',
    headline: 'Share Organic Wellness, Grow Recurring Income',
    sub: 'Every order generates instant BV & PV. Earn 10% direct L1 and up to 5 levels of commissions, rank bonuses & fast UPI/bank payouts.',
    primaryCta: { label: 'Join Partner Network', href: '/register' },
    secondaryCta: { label: 'Open Partner Hub', href: '/account/mlm' },
  },
  manufacturing: {
    pill: 'FSSAI Reg. 22724405000059 • Ghazipur, UP',
    label: 'In-House Manufacturing',
    headline: 'Crafted by Anuj Organic & Natural Product',
    sub: 'Low-temperature shade drying below 40°C locks in 92 nutrients and 46 antioxidants — zero fillers, zero preservatives, full batch traceability.',
    primaryCta: { label: 'Explore Quality Story', href: '/pages/about' },
    secondaryCta: { label: 'Bulk & Partner Inquiry', href: '/contact' },
  },
};

export function HeroSlider({ banners }: { banners: HeroBannerItem[] }) {
  const [mode, setMode] = useState<HeroMode>('ecommerce');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const modes: HeroMode[] = ['ecommerce', 'mlm', 'manufacturing'];

  useEffect(() => {
    if (!autoCycle) return;
    const timer = setInterval(() => {
      setMode((prev) => {
        const nextIdx = (modes.indexOf(prev) + 1) % modes.length;
        return modes[nextIdx];
      });
      if (banners.length > 1) {
        setBannerIdx((prev) => (prev + 1) % banners.length);
      }
    }, 5500);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCycle, banners.length]);

  const activeCfg = MODE_CONFIG[mode];
  const cmsBanner = banners[bannerIdx];

  return (
    <section
      onMouseEnter={() => setAutoCycle(false)}
      onMouseLeave={() => setAutoCycle(true)}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-royal-900 via-[#0E4378] to-moringa-800 text-white shadow-2xl"
    >
      {/* Animated Botanical & Tech Orbs */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.35, 0.22] }}
        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-moringa-400/25 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut', delay: 1 }}
        className="pointer-events-none absolute -bottom-28 -left-24 h-[400px] w-[400px] rounded-full bg-royal-500/35 blur-3xl"
      />

      <div className="relative z-10 px-6 py-10 sm:px-12 lg:py-14">
        {/* Interactive Wix-Style Mode Switcher Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/20 bg-white/10 p-1.5 backdrop-blur-md">
            {modes.map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setAutoCycle(false);
                  }}
                  className={`relative rounded-xl px-4 py-2 text-sm font-bold transition ${
                    active
                      ? 'bg-white text-royal-900 shadow-md'
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {MODE_CONFIG[m].label}
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => {
                setAutoCycle(false);
                setMode(modes[(modes.indexOf(mode) - 1 + modes.length) % modes.length]);
              }}
              aria-label="Previous mode"
              className="rounded-full border border-white/25 bg-white/10 p-2 hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoCycle(false);
                setMode(modes[(modes.indexOf(mode) + 1) % modes.length]);
              }}
              aria-label="Next mode"
              className="rounded-full border border-white/25 bg-white/10 p-2 hover:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-sm font-bold text-moringa-100 backdrop-blur-sm">
                  <Sparkles className="h-4 w-4 text-moringa-300" />
                  {activeCfg.pill}
                </span>

                <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                  {mode === 'ecommerce' && cmsBanner?.title ? cmsBanner.title : activeCfg.headline}
                </h1>

                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-50 sm:text-xl">
                  {mode === 'ecommerce' && cmsBanner?.subtitle ? cmsBanner.subtitle : activeCfg.sub}
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href={activeCfg.primaryCta.href}>
                    <Button
                      size="lg"
                      className="h-13 gap-2 bg-moringa-500 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-black/25 hover:bg-moringa-400"
                    >
                      {activeCfg.primaryCta.label}
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href={activeCfg.secondaryCta.href}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-13 border-white/50 bg-white/10 px-8 py-3.5 text-base font-bold text-white backdrop-blur-sm hover:bg-white/20"
                    >
                      {activeCfg.secondaryCta.label}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Dual Store + MLM Live Pillars */}
            <div className="mt-9 grid max-w-xl grid-cols-3 gap-5 border-t border-white/20 pt-6">
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">16+</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Organic SKUs</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">5 Levels</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Unilevel Payouts</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">&lt;40°C</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Shade-Dried Craft</p>
              </div>
            </div>
          </div>

          {/* Right: Wix-Inspired Interactive Floating Visual Canvas */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {mode === 'ecommerce' && (
                <motion.div
                  key="card-ecom"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="relative mx-auto max-w-md rounded-3xl border border-white/25 bg-white/10 p-6 backdrop-blur-md shadow-2xl"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/logo.jpg"
                        alt="ANOP Logo"
                        className="h-12 w-12 rounded-full border-2 border-white object-cover"
                      />
                      <div>
                        <p className="text-base font-extrabold">ANOP Storefront</p>
                        <p className="text-xs text-moringa-200">Direct Manufacturer Price</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-moringa-500 px-3 py-1 text-xs font-bold">
                      In Stock
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/placeholder-product.svg"
                        alt="Moringa Leaf Powder"
                        className="h-20 w-20 rounded-xl bg-moringa-50 object-cover"
                      />
                      <div className="flex-1">
                        <span className="text-xs font-bold uppercase text-royal-700">
                          Best Seller • Moringa Powder
                        </span>
                        <h3 className="text-base font-extrabold text-royal-900">
                          Shade-Dried Leaf Powder
                        </h3>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-lg font-extrabold text-moringa-700">₹349</span>
                          <span className="rounded-full bg-moringa-100 px-2.5 py-0.5 text-xs font-bold text-moringa-800">
                            +200 BV
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className="mt-4 grid grid-cols-2 gap-3 text-xs font-semibold"
                  >
                    <div className="flex items-center gap-2 rounded-xl bg-white/15 p-3">
                      <QrCode className="h-5 w-5 text-moringa-300 shrink-0" />
                      <span>Instant UPI QR &amp; Razorpay</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-white/15 p-3">
                      <ShoppingBag className="h-5 w-5 text-moringa-300 shrink-0" />
                      <span>COD Pan-India Delivery</span>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {mode === 'mlm' && (
                <motion.div
                  key="card-mlm"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="relative mx-auto max-w-md rounded-3xl border border-white/25 bg-white/10 p-6 backdrop-blur-md shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Network className="h-6 w-6 text-moringa-300" />
                      <span className="text-lg font-extrabold">Live Partner Network</span>
                    </div>
                    <span className="rounded-full bg-moringa-500 px-3 py-1 text-xs font-bold">
                      Gold Rank
                    </span>
                  </div>

                  <div className="space-y-2.5 rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
                    <div className="flex items-center justify-between border-b pb-2.5">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Wallet Balance</p>
                        <p className="text-2xl font-extrabold text-royal-900">₹14,850.00</p>
                      </div>
                      <Wallet className="h-8 w-8 text-moringa-600" />
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 pt-1 text-center text-xs font-bold">
                      {[
                        { lvl: 'L1', pct: '10%' },
                        { lvl: 'L2', pct: '5%' },
                        { lvl: 'L3', pct: '3%' },
                        { lvl: 'L4', pct: '2%' },
                        { lvl: 'L5', pct: '1%' },
                      ].map((item) => (
                        <div key={item.lvl} className="rounded-lg bg-royal-50 p-2">
                          <p className="text-royal-700">{item.lvl}</p>
                          <p className="text-moringa-700">{item.pct}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className="flex items-center justify-between rounded-xl bg-moringa-600/90 px-4 py-3 text-sm font-bold"
                  >
                    <span className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      L1 Commission Auto-Credited
                    </span>
                    <span>+₹250.00</span>
                  </motion.div>
                </motion.div>
              )}

              {mode === 'manufacturing' && (
                <motion.div
                  key="card-mfg"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="relative mx-auto max-w-md rounded-3xl border border-white/25 bg-white/10 p-6 backdrop-blur-md shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Factory className="h-6 w-6 text-moringa-300" />
                      <span className="text-lg font-extrabold">ANOP Manufacturing</span>
                    </div>
                    <span className="rounded-full bg-royal-500 px-3 py-1 text-xs font-bold">
                      Certified
                    </span>
                  </div>

                  <div className="rounded-2xl bg-white p-4 text-slate-900 shadow-lg space-y-3">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-9 w-9 text-moringa-700 shrink-0" />
                      <div>
                        <p className="text-sm font-extrabold text-royal-900">
                          Anuj Organic &amp; Natural Product
                        </p>
                        <p className="text-xs text-slate-600">
                          Ghazipur, Uttar Pradesh — 233305
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-moringa-50 p-2.5">
                        <p className="text-slate-500">FSSAI Reg. ID</p>
                        <p className="font-mono font-bold text-moringa-800">22724405000059</p>
                      </div>
                      <div className="rounded-xl bg-royal-50 p-2.5">
                        <p className="text-slate-500">Valid Upto</p>
                        <p className="font-bold text-royal-800">17-03-2029</p>
                      </div>
                    </div>
                  </div>

                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className="flex items-center justify-between rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-moringa-300" />
                      Ayurveda Aahara &amp; Pure Leaf Mill
                    </span>
                    <Award className="h-4 w-4 text-moringa-300" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
