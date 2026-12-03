'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Award, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface HeroBannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl: string;
}

export function HeroSlider({ banners }: { banners: HeroBannerItem[] }) {
  const [index, setIndex] = useState(0);

  const slides: HeroBannerItem[] =
    banners.length > 0
      ? banners
      : [
          {
            _id: 'default-hero',
            title: 'Pure Shade-Dried Organic Moringa',
            subtitle:
              '92 nutrients, 46 antioxidants, and complete plant protein — harvested fresh from certified Indian organic farms.',
            ctaText: 'Shop Superfoods',
            ctaLink: '/shop',
            imageUrl: '/images/hero-moringa.svg',
          },
        ];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index % slides.length];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-royal-900 via-royal-700 to-moringa-700 text-white shadow-xl">
      {/* Decorative blue-green glow orbs */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-moringa-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-royal-500/30 blur-3xl" />

      <AnimatePresence mode="wait">
        <motion.div
          key={current._id}
          initial={{ opacity: 0.5, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.5 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 grid items-center gap-8 px-6 py-12 sm:px-12 lg:grid-cols-12 lg:py-16"
        >
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-moringa-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-moringa-300" />
              100% Organic • FSSAI & USDA Certified
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100/95 sm:text-lg">
                {current.subtitle}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={current.ctaLink || '/shop'}>
                <Button
                  size="lg"
                  className="gap-2 bg-moringa-500 text-white shadow-lg shadow-moringa-900/30 hover:bg-moringa-400"
                >
                  {current.ctaText || 'Shop Superfoods'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  Become a Wellness Partner
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs">
              <div>
                <p className="text-lg font-extrabold text-moringa-200">16+</p>
                <p className="text-blue-100/80">Pure Moringa SKUs</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-moringa-200">5-Level</p>
                <p className="text-blue-100/80">Partner Rewards</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-moringa-200">100%</p>
                <p className="text-blue-100/80">Shade-Dried Leaf</p>
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:flex lg:justify-center">
            <div className="relative flex flex-col items-center rounded-3xl border border-white/20 bg-white/10 p-6 text-center backdrop-blur-md shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.jpg"
                alt="ANOP Moringa Pure"
                className="h-40 w-40 rounded-full border-4 border-white/70 object-cover shadow-xl"
              />
              <p className="mt-4 text-lg font-bold text-white">ANOP Moringa Pure</p>
              <p className="mt-1 text-xs text-blue-100">
                Farm-Fresh Superfoods & Transparent Wellness Network
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-full bg-moringa-600/80 px-2.5 py-1">
                  <Leaf className="h-3 w-3" /> Organic
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-royal-600/80 px-2.5 py-1">
                  <ShieldCheck className="h-3 w-3" /> Lab Tested
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1">
                  <Award className="h-3 w-3" /> BV Rewards
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white hover:bg-black/50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white hover:bg-black/50"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  );
}
