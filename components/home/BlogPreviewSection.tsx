'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

export interface HomeBlogItem {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  category: string;
}

const FALLBACK_BLOGS: HomeBlogItem[] = [
  {
    _id: 'b-1',
    title: '5 Morning Smoothies with Organic Moringa Powder',
    slug: '5-morning-smoothies-with-moringa-powder',
    excerpt: 'Simple kitchen blends pairing shade-dried moringa with seasonal fruit and seeds.',
    coverImage: '/images/products/moriviva-moringa-powder.jpg',
    category: 'Recipes',
  },
  {
    _id: 'b-2',
    title: 'Cold-Pressed Moringa Oil for Skin Barrier Care',
    slug: 'cold-pressed-moringa-oil-skin-repair',
    excerpt: 'Why cold-pressed Ben oil has been valued traditionally for soft, hydrated skin.',
    coverImage: '/images/products/amla-juice.jpg',
    category: 'Skincare',
  },
  {
    _id: 'b-3',
    title: 'Shade-Dried vs Sun-Dried Moringa Leaves',
    slug: 'shade-dried-vs-sun-dried-moringa',
    excerpt: 'How gentle drying below 40°C preserves vibrant green color and delicate nutrients.',
    coverImage: '/images/products/lemon-grass-leaves.jpg',
    category: 'Craft',
  },
];

export function BlogPreviewSection({ blogs }: { blogs: HomeBlogItem[] }) {
  const posts = (blogs.length > 0 ? blogs : FALLBACK_BLOGS).slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
              Journal &amp; Guides
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Moringa Wellness Journal
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0057D9] underline-offset-4 hover:text-[#083A87] hover:underline"
          >
            All Articles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post._id}
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-3xl border border-[#BFDBFE]/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0057D9] hover:shadow-lg"
            >
              <div className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-[#EFF6FF] to-[#FBF7EC]">
                <Image
                  src={post.coverImage || '/images/products/moriviva-moringa-powder.jpg'}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  unoptimized={(post.coverImage || '/images/products/moriviva-moringa-powder.jpg').endsWith('.svg')}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-0.5 text-xs font-bold text-[#0057D9]">
                  {post.category}
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[#0F172A] group-hover:text-[#0057D9]">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#475569]">
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </MotionReveal>
    </section>
  );
}
