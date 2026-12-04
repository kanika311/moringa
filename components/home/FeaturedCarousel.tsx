'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import type { HomeProductItem } from '@/data/home-products';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';
import { MotionReveal } from './MotionReveal';

export function FeaturedCarousel({ products }: { products: HomeProductItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();

  const scrollBy = (offset: number) => {
    trackRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleAdd = async (item: HomeProductItem) => {
    if (item.dbProductId && item.dbVariantId) {
      await addToCart(item.dbProductId, item.dbVariantId, 1);
    } else {
      window.location.href = `/product/${item.slug}`;
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2F5D3A]">
              Curated Harvests
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1B2A1F] sm:text-4xl">
              Featured Moringa Products
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-320)}
              aria-label="Scroll featured products left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE8D0] bg-white text-[#2F5D3A] transition hover:bg-[#2F5D3A] hover:text-[#FBF7EC]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(320)}
              aria-label="Scroll featured products right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE8D0] bg-white text-[#2F5D3A] transition hover:bg-[#2F5D3A] hover:text-[#FBF7EC]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="moringa-hscroll mt-8 flex gap-5 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory"
        >
          {products.map((p) => {
            const discountPct =
              p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

            return (
              <div
                key={p.id}
                className="group flex w-[275px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#DDE8D0] bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg sm:w-[295px]"
              >
                <Link
                  href={`/product/${p.slug}`}
                  className="relative aspect-square overflow-hidden rounded-2xl bg-[#FBF7EC]"
                >
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="295px"
                    unoptimized={p.image.endsWith('.svg')}
                    className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex flex-col gap-1">
                    {discountPct > 0 && (
                      <span className="rounded-full bg-[#2F5D3A] px-2.5 py-0.5 text-[11px] font-bold text-[#FBF7EC]">
                        {discountPct}% OFF
                      </span>
                    )}
                    {p.badge && (
                      <span className="rounded-full bg-[#8DBF5A] px-2.5 py-0.5 text-[11px] font-bold text-[#1B2A1F]">
                        {p.badge}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#2F5D3A]">
                    <span>{p.category}</span>
                    <span>{p.weight}</span>
                  </div>
                  <Link
                    href={`/product/${p.slug}`}
                    className="mt-1.5 line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#1B2A1F] hover:text-[#2F5D3A]"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1B2A1F]/70">
                    {p.shortDescription}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-xl font-bold text-[#2F5D3A]">
                        {formatCurrency(p.price)}
                      </span>
                      {p.mrp > p.price && (
                        <span className="text-sm text-[#1B2A1F]/45 line-through">
                          {formatCurrency(p.mrp)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(p)}
                      className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#2F5D3A] bg-[#2F5D3A] text-sm font-semibold text-[#FBF7EC] transition-colors hover:bg-[#1B2A1F]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </MotionReveal>
    </section>
  );
}
