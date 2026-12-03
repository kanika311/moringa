'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import type { ProductDTO } from '@/types';

export function FeaturedProductsSlider({ products }: { products: ProductDTO[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const total = products.length;

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 16;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 310, behavior: 'smooth' });
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [total, paused]);

  if (total === 0) return null;

  const scrollStep = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (dir === -1 && el.scrollLeft <= 10) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: dir * 310, behavior: 'smooth' });
    }
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className="rounded-3xl border border-royal-100 bg-white/95 p-6 shadow-sm sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-royal-100 to-moringa-100 px-4 py-1 text-sm font-bold text-royal-900">
            <Sparkles className="h-4 w-4 text-moringa-700" />
            Featured Only ({total})
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-900 sm:text-4xl">
            Featured Moringa Superfoods
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Auto-scrolling featured products — swipe or use the horizontal scrollbar to explore.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollStep(-1)}
                aria-label="Scroll left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-royal-200 bg-white text-royal-900 shadow-sm transition hover:bg-royal-700 hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollStep(1)}
                aria-label="Scroll right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-royal-200 bg-white text-royal-900 shadow-sm transition hover:bg-royal-700 hover:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <Link href="/shop">
            <Button className="h-11 gap-1.5 bg-royal-700 text-sm font-bold hover:bg-royal-800">
              All Products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Horizontal Scroll Track with Styled Scrollbar */}
      <div
        ref={trackRef}
        className="moringa-hscroll flex gap-5 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory"
      >
        {products.map((product) => (
          <div key={product._id} className="w-[270px] sm:w-[295px] shrink-0 snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
