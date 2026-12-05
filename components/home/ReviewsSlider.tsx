'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

export interface ReviewSlideItem {
  _id: string;
  name: string;
  roleOrCity: string;
  rating: number;
  quote: string;
}

const FALLBACK_REVIEWS: ReviewSlideItem[] = [
  {
    _id: 'rev-1',
    name: 'Ananya Krishnan',
    roleOrCity: 'Bengaluru • Gold Partner',
    rating: 5,
    quote:
      'The shade-dried moringa powder is vibrant emerald green and mixes cleanly in my morning smoothie. My family orders the 1kg pack every month.',
  },
  {
    _id: 'rev-2',
    name: 'Rajeshwari Nair',
    roleOrCity: 'Kochi • Verified Customer',
    rating: 5,
    quote:
      'Cold-pressed moringa oil feels lightweight and nourishing for dry skin and scalp. Knowing it comes straight from an FSSAI-certified producer gives real confidence.',
  },
  {
    _id: 'rev-3',
    name: 'Vikram Deshmukh',
    roleOrCity: 'Pune • Silver Partner',
    rating: 5,
    quote:
      'Clear wallet tracking, fast UPI checkout, and pure herbal teas my friends genuinely reorder. Sharing my referral QR has been effortless.',
  },
];

export function ReviewsSlider({ reviews }: { reviews: ReviewSlideItem[] }) {
  const list = reviews.length > 0 ? reviews : FALLBACK_REVIEWS;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [list.length]);

  const current = list[index % list.length];

  return (
    <section className="bg-gradient-to-b from-[#EFF6FF]/85 to-[#DDE8D0]/45 py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <MotionReveal>
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
              Community Stories
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Loved Across Kitchens &amp; Networks
            </h2>
          </div>

          <div className="relative mt-8 rounded-3xl border border-[#BFDBFE] bg-white p-5 shadow-sm sm:mt-10 sm:p-12">
            <Quote className="mx-auto h-8 w-8 text-[#0057D9]" />

            <AnimatePresence mode="wait">
              <motion.div
                key={current._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="mt-4 text-center"
              >
                <div className="flex justify-center gap-1 text-amber-500">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-500" />
                  ))}
                </div>
                <p className="mx-auto mt-5 max-w-2xl font-serif text-xl leading-relaxed text-[#0F172A] sm:text-2xl">
                  &ldquo;{current.quote}&rdquo;
                </p>
                <p className="mt-6 text-base font-bold text-[#083A87]">{current.name}</p>
                <p className="text-sm text-[#475569]">{current.roleOrCity}</p>
              </motion.div>
            </AnimatePresence>

            {list.length > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev - 1 + list.length) % list.length)}
                  aria-label="Previous review"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#BFDBFE] text-[#0057D9] transition hover:bg-[#0057D9] hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="flex gap-2">
                  {list.map((r, i) => (
                    <button
                      key={r._id}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Review ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        i === index ? 'w-7 bg-[#0057D9]' : 'w-2.5 bg-[#BFDBFE]'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % list.length)}
                  aria-label="Next review"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#BFDBFE] text-[#0057D9] transition hover:bg-[#0057D9] hover:text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
