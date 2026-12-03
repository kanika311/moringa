'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import type { ProductDTO } from '@/types';

export function FeaturedProductsSlider({ products }: { products: ProductDTO[] }) {
  const [startIdx, setStartIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = products.length;

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(() => {
      setStartIdx((prev) => (prev + 1) % total);
    }, 4500);
    return () => clearInterval(timer);
  }, [total, paused]);

  if (total === 0) return null;

  const visibleCount = Math.min(4, total);
  const visibleProducts: ProductDTO[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleProducts.push(products[(startIdx + i) % total]);
  }

  const next = () => setStartIdx((prev) => (prev + 1) % total);
  const prev = () => setStartIdx((prev) => (prev - 1 + total) % total);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="rounded-3xl border border-royal-100 bg-white/95 p-6 shadow-sm sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-royal-100 to-moringa-100 px-4 py-1 text-sm font-bold text-royal-900">
            <Sparkles className="h-4 w-4 text-moringa-700" />
            Featured Collection ({total})
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-900 sm:text-4xl">
            Featured Moringa Superfoods
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Hand-picked bestsellers managed from Admin — slide to explore every featured pack.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {total > 1 && (
            <>
              <button
                onClick={prev}
                aria-label="Previous featured product"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-royal-200 bg-white text-royal-900 shadow-sm transition hover:bg-royal-700 hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={next}
                aria-label="Next featured product"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-royal-200 bg-white text-royal-900 shadow-sm transition hover:bg-royal-700 hover:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <Link href="/shop?featured=true">
            <Button variant="outline" className="h-11 gap-1.5 border-royal-200 text-sm font-bold text-royal-800 hover:bg-royal-50">
              View All <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <ProductCard key={`${product._id}-${startIdx}`} product={product} />
        ))}
      </div>

      {total > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {products.map((p, idx) => (
            <button
              key={p._id}
              onClick={() => setStartIdx(idx)}
              aria-label={`Show featured product ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                idx === startIdx
                  ? 'w-8 bg-gradient-to-r from-royal-700 to-moringa-600'
                  : 'w-2.5 bg-royal-200 hover:bg-royal-400'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
