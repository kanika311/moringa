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
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-moringa-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-royal-500/30 blur-3xl" />

      <AnimatePresence mode="wait">
        <motion.div
          key={current._id}
          initial={{ opacity: 0.5, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.5 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 grid items-center gap-8 px-6 py-12 sm:px-14 lg:grid-cols-12 lg:py-16"
        >
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-sm font-bold uppercase tracking-wide text-moringa-100 backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-moringa-300" />
              100% Organic • FSSAI & Lab Certified
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-50 sm:text-xl">
                {current.subtitle}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={current.ctaLink || '/shop'}>
                <Button
                  size="lg"
                  className="h-12 gap-2 bg-moringa-500 px-7 text-base font-bold text-white shadow-lg shadow-moringa-900/30 hover:bg-moringa-400"
                >
                  {current.ctaText || 'Shop Superfoods'}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/50 bg-white/10 px-7 text-base font-bold text-white backdrop-blur-sm hover:bg-white/20"
                >
                  Become a Wellness Partner
                </Button>
              </Link>
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-3 gap-6 border-t border-white/20 pt-6">
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">16+</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Pure Moringa SKUs</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">5-Level</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Partner Rewards</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-moringa-200 sm:text-3xl">100%</p>
                <p className="mt-0.5 text-sm font-medium text-blue-100">Shade-Dried Leaf</p>
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:flex lg:justify-center">
            <div className="relative flex flex-col items-center rounded-3xl border border-white/25 bg-white/10 p-8 text-center backdrop-blur-md shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.jpg"
                alt="ANOP Moringa Pure"
                className="h-44 w-44 rounded-full border-4 border-white/80 object-cover shadow-xl"
              />
              <p className="mt-5 text-2xl font-extrabold text-white">ANOP Moringa Pure</p>
              <p className="mt-1.5 text-base text-blue-100">
                Farm-Fresh Superfoods & Transparent Wellness Network
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5 text-sm font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-moringa-600/90 px-3.5 py-1.5">
                  <Leaf className="h-4 w-4" /> Organic
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-600/90 px-3.5 py-1.5">
                  <ShieldCheck className="h-4 w-4" /> Lab Tested
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5">
                  <Award className="h-4 w-4" /> BV Rewards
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
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2.5 text-white hover:bg-black/55"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2.5 text-white hover:bg-black/55"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {slides.map((s, i) => (
              <button
                key={s._id}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? 'w-8 bg-moringa-300' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
