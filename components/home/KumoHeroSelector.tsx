'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Leaf, ShoppingBag, Sparkles } from 'lucide-react';
import { HERO_PRODUCTS, type HeroProductConfig, type HomeProductItem } from '@/data/home-products';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';

function ProductSensoryIllustration({ item }: { item: HeroProductConfig }) {
  return (
    <div className="relative mx-auto flex h-[290px] w-full max-w-[270px] items-center justify-center sm:h-[420px] sm:max-w-[420px]">
      {/* Soft radial aura */}
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
        className="absolute inset-4 rounded-full opacity-60 blur-2xl sm:inset-6"
        style={{ backgroundColor: item.softHex }}
      />

      {/* Dotted orbital ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 40, ease: 'linear' }}
        className="absolute inset-2 rounded-full border-2 border-dashed border-[#0057D9]/25 sm:inset-4"
      />

      {/* Orbiting ingredient/benefit chips */}
      <motion.span
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
        className="absolute left-0 top-2 z-20 rounded-full border border-[#BFDBFE] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#083A87] shadow-md backdrop-blur-sm sm:top-10 sm:px-3.5 sm:py-1.5 sm:text-sm"
      >
        ✦ {item.orbitChips[0]}
      </motion.span>
      <motion.span
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut', delay: 0.4 }}
        className="absolute right-0 top-12 z-20 rounded-full border border-[#DDE8D0] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#2F5D3A] shadow-md backdrop-blur-sm sm:top-20 sm:px-3.5 sm:py-1.5 sm:text-sm"
      >
        ✦ {item.orbitChips[1]}
      </motion.span>
      <motion.span
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.9, ease: 'easeInOut', delay: 0.8 }}
        className="absolute bottom-2 left-2 z-20 rounded-full border border-[#93C5FD] bg-[#0057D9] px-2.5 py-1 text-[11px] font-bold text-white shadow-md sm:bottom-8 sm:left-6 sm:px-3.5 sm:py-1.5 sm:text-sm"
      >
        ✦ {item.orbitChips[2]}
      </motion.span>

      {/* Floating decorative moringa leaves */}
      <motion.div
        animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
        className="absolute bottom-6 right-2 z-20 text-[#2F5D3A]/70 sm:bottom-14 sm:right-6"
      >
        <Leaf className="h-6 w-6 fill-[#8DBF5A]/40 sm:h-7 sm:w-7" />
      </motion.div>

      {/* Central Sensory Visual Card — Replace /images/placeholder-product.svg with real photos anytime */}
      <motion.div
        key={item.key}
        initial={{ scale: 0.9, opacity: 0, rotate: -3 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        className="relative z-10 flex h-56 w-44 flex-col items-center justify-center rounded-3xl border-4 border-white bg-white p-2 shadow-2xl ring-2 ring-[#0057D9]/20 sm:h-80 sm:w-64 sm:p-2.5"
      >
        {item.key === 'powder' && (
          <div className="relative flex h-full w-full flex-col items-center justify-center">
            {/* Floating fine powder particles */}
            {[...Array(5)].map((_, idx) => (
              <motion.span
                key={idx}
                animate={{ y: [0, -18, 0], opacity: [0.3, 0.9, 0.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.6 + idx * 0.4,
                  delay: idx * 0.25,
                }}
                className="absolute z-10 h-2 w-2 rounded-full bg-[#8DBF5A]"
                style={{
                  top: `${10 + idx * 8}%`,
                  left: `${idx % 2 === 0 ? -6 + idx * 10 : 85 - idx * 8}%`,
                }}
              />
            ))}
            <Image
              src={item.image}
              alt={item.title}
              width={240}
              height={300}
              priority
              unoptimized={item.image.endsWith('.svg')}
              className="h-full w-full rounded-2xl object-contain"
            />
          </div>
        )}

        {item.key === 'capsules' && (
          <div className="relative flex h-full w-full flex-col items-center justify-center">
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
              className="absolute -right-4 -top-2 z-10 h-8 w-4 rotate-45 rounded-full border-2 border-[#2F5D3A] bg-gradient-to-b from-[#8DBF5A] to-[#2F5D3A]"
            />
            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
              className="absolute -left-4 bottom-2 z-10 h-7 w-3.5 -rotate-12 rounded-full border-2 border-[#2F5D3A] bg-gradient-to-b from-[#DDE8D0] to-[#8DBF5A]"
            />
            <Image
              src={item.image}
              alt={item.title}
              width={240}
              height={300}
              priority
              unoptimized={item.image.endsWith('.svg')}
              className="h-full w-full rounded-2xl object-contain"
            />
          </div>
        )}

        {item.key === 'tea' && (
          <div className="relative flex h-full w-full flex-col items-center justify-center">
            {/* Animated tea steam wisps */}
            {[0, 1, 2].map((w) => (
              <motion.span
                key={w}
                animate={{ y: [0, -24], opacity: [0.6, 0], scaleX: [1, 1.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.4,
                  delay: w * 0.6,
                }}
                className="absolute -top-3 z-10 h-6 w-2 rounded-full bg-[#8DBF5A]/45 blur-[1px]"
                style={{ left: `${42 + w * 10}%` }}
              />
            ))}
            <Image
              src={item.image}
              alt={item.title}
              width={240}
              height={300}
              priority
              unoptimized={item.image.endsWith('.svg')}
              className="h-full w-full rounded-2xl object-contain"
            />
          </div>
        )}

        {item.key === 'oil' && (
          <div className="relative flex h-full w-full flex-col items-center justify-center">
            {/* Animated golden oil droplets */}
            <motion.span
              animate={{ y: [0, 14, 0], scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="absolute -top-2 right-2 z-10 h-5 w-4 rounded-b-full rounded-tl-full bg-amber-400/80 shadow"
            />
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
              className="absolute -bottom-1 left-2 z-10 h-7 w-7 rounded-full bg-[#A7B85A]/45 blur-[2px]"
            />
            <Image
              src={item.image}
              alt={item.title}
              width={240}
              height={300}
              priority
              unoptimized={item.image.endsWith('.svg')}
              className="h-full w-full rounded-2xl object-contain"
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function KumoHeroSelector({
  hydratedProducts,
}: {
  hydratedProducts: HomeProductItem[];
}) {
  const [selectedKey, setSelectedKey] = useState<HeroProductConfig['key']>('powder');
  const { user } = useAuth();
  const { addToCart } = useCart();

  const active =
    HERO_PRODUCTS.find((p) => p.key === selectedKey) || HERO_PRODUCTS[0];
  const dbMatch = hydratedProducts.find((p) => p.slug === active.slug);

  const handleAdd = async () => {
    if (!user) {
      await addToCart('', '', 1);
      return;
    }
    if (dbMatch?.dbProductId && dbMatch?.dbVariantId) {
      await addToCart(dbMatch.dbProductId, dbMatch.dbVariantId, 1);
    } else {
      window.location.href = `/product/${active.slug}`;
    }
  };

  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-br ${active.bgGradient} pt-20 pb-12 transition-colors duration-700 sm:pt-28 sm:pb-24`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Product Switcher Pills */}
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#BFDBFE] bg-white/90 p-1.5 shadow-sm backdrop-blur-md sm:inline-flex sm:flex-wrap sm:gap-2 sm:rounded-full">
            {HERO_PRODUCTS.map((item) => {
              const isSelected = item.key === active.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedKey(item.key)}
                  onMouseEnter={() => setSelectedKey(item.key)}
                  className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition-all duration-300 sm:rounded-full sm:px-4 sm:text-sm ${
                    isSelected
                      ? 'bg-[#0057D9] text-white shadow-md shadow-[#0057D9]/25'
                      : 'text-[#0F172A]/80 hover:bg-[#EFF6FF] hover:text-[#0057D9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <span className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-white/90 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#083A87] shadow-sm sm:rounded-full sm:px-4 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0057D9]" />
            <span className="leading-snug">Anuj Organic &amp; Natural Product • Ghazipur, UP</span>
          </span>
        </div>

        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-12">
          {/* Left Typography & Details */}
          <div className="min-w-0 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="space-y-5 sm:space-y-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0057D9] sm:text-sm sm:tracking-[0.2em]">
                  {active.label} • {active.weight}
                </p>

                <h1 className="break-words font-serif text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
                  {active.title}
                </h1>

                {active.tagline && (
                  <p className="max-w-xl text-sm leading-relaxed text-[#1E293B] sm:text-lg">
                    {active.tagline}
                  </p>
                )}

                <ul className="space-y-2.5 pt-1">
                  {active.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A] sm:text-base"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2F5D3A] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">{benefit}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-baseline gap-3 pt-1 sm:gap-4 sm:pt-2">
                  <span className="font-serif text-2xl font-bold text-[#083A87] sm:text-4xl">
                    {formatCurrency(dbMatch?.price ?? active.price)}
                  </span>
                  <span className="text-base text-[#475569] line-through sm:text-lg">
                    {formatCurrency(dbMatch?.mrp ?? active.mrp)}
                  </span>
                  <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0057D9]">
                    +{dbMatch?.bv ?? active.bv} Partner BV
                  </span>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:gap-3.5 sm:pt-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2F5D3A] px-6 text-sm font-semibold text-white shadow-lg shadow-[#2F5D3A]/20 transition hover:bg-[#1B5E20] sm:h-12 sm:w-auto sm:px-7 sm:text-base"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </button>
                  <Link
                    href={`/product/${active.slug}`}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-[#0057D9] bg-white/90 px-6 text-sm font-semibold text-[#0057D9] transition hover:bg-[#0057D9] hover:text-white sm:h-12 sm:w-auto sm:px-7 sm:text-base"
                  >
                    Shop Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Interactive Sensory Visual */}
          <div className="min-w-0 lg:col-span-6">
            <AnimatePresence mode="wait">
              <ProductSensoryIllustration key={active.key} item={active} />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
