'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HOME_CATEGORIES } from '@/data/home-products';
import { MotionReveal } from './MotionReveal';

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
              Six Pure Forms
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Shop by Moringa Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-bold text-[#0057D9] underline-offset-4 hover:text-[#083A87] hover:underline"
          >
            Browse All Products →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {HOME_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#BFDBFE]/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0057D9] hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#FBF7EC]">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 45vw, 180px"
                  unoptimized={cat.image.endsWith('.svg')}
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#0F172A] group-hover:text-[#083A87]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#475569]">{cat.tagline}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#0057D9] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </MotionReveal>
    </section>
  );
}
