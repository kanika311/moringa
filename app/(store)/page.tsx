import React from 'react';
import Link from 'next/link';
import {
  Coffee,
  Droplets,
  Leaf,
  Network,
  Pill,
  ShieldCheck,
  Sprout,
  Star,
  Truck,
} from 'lucide-react';
import { HeroSlider, type HeroBannerItem } from '@/components/store/HeroSlider';
import { FeaturedProductsSlider } from '@/components/store/FeaturedProductsSlider';
import {
  InteractiveBenefitsAndCalculator,
  InteractiveFaqAccordion,
  InteractiveProductShowcase,
} from '@/components/store/HomeInteractiveSections';
import { NewsletterBox } from '@/components/store/NewsletterBox';
import { connectDB } from '@/lib/db';
import { Banner } from '@/models/Banner';
import { Blog } from '@/models/Blog';
import { Category } from '@/models/Category';
import { FAQ } from '@/models/FAQ';
import { Product } from '@/models/Product';
import { Testimonial } from '@/models/Testimonial';
import type { ProductDTO } from '@/types';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    const [banners, categories, featuredProducts, products, testimonials, blogs, faqs] =
      await Promise.all([
        Banner.find({ isActive: true, position: 'hero' }).sort({ order: 1 }).lean(),
        Category.find({ isActive: true }).sort({ order: 1 }).limit(6).lean(),
        Product.find({ status: 'published', isFeatured: true })
          .populate('category', 'name slug')
          .sort({ updatedAt: -1 })
          .limit(12)
          .lean(),
        Product.find({ status: 'published' })
          .populate('category', 'name slug')
          .sort({ isFeatured: -1, createdAt: -1 })
          .limit(16)
          .lean(),
        Testimonial.find({ isActive: true }).sort({ order: 1 }).limit(3).lean(),
        Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3).lean(),
        FAQ.find({ isActive: true }).sort({ order: 1 }).limit(5).lean(),
      ]);

    return {
      banners: JSON.parse(JSON.stringify(banners)) as HeroBannerItem[],
      categories: JSON.parse(JSON.stringify(categories)) as Array<{
        _id: string;
        name: string;
        slug: string;
        description?: string;
      }>,
      featuredProducts: JSON.parse(JSON.stringify(featuredProducts)) as ProductDTO[],
      products: JSON.parse(JSON.stringify(products)) as ProductDTO[],
      testimonials: JSON.parse(JSON.stringify(testimonials)) as Array<{
        _id: string;
        name: string;
        roleOrCity: string;
        rating: number;
        quote: string;
      }>,
      blogs: JSON.parse(JSON.stringify(blogs)) as Array<{
        _id: string;
        title: string;
        slug: string;
        excerpt: string;
        coverImage: string;
        category: string;
      }>,
      faqs: JSON.parse(JSON.stringify(faqs)) as Array<{
        _id: string;
        question: string;
        answer: string;
        category: string;
      }>,
    };
  } catch {
    return {
      banners: [],
      categories: [],
      featuredProducts: [],
      products: [],
      testimonials: [],
      blogs: [],
      faqs: [],
    };
  }
}

function getCategoryIcon(slug: string) {
  if (slug.includes('capsule')) return Pill;
  if (slug.includes('tea')) return Coffee;
  if (slug.includes('oil')) return Droplets;
  if (slug.includes('seed')) return Sprout;
  return Leaf;
}

export default async function HomePage() {
  const { banners, categories, featuredProducts, products, testimonials, blogs, faqs } =
    await getHomeData();

  return (
    <div className="bg-gradient-to-b from-royal-50/50 via-cream-50 to-moringa-50/40">
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
        <HeroSlider banners={banners} />

        {/* Crystal-Clear Trust Bar */}
        <section className="grid gap-4 rounded-3xl border border-royal-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl bg-royal-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal-700 text-white">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-extrabold text-royal-900">Free Delivery ₹999+</p>
              <p className="text-sm text-slate-600">Fast dispatch & COD</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-moringa-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-moringa-700 text-white">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-extrabold text-moringa-900">100% Organic Farms</p>
              <p className="text-sm text-slate-600">Zero fillers or additives</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-royal-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal-700 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-extrabold text-royal-900">FSSAI Lab Certified</p>
              <p className="text-sm text-slate-600">Verified batch purity</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-moringa-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-moringa-700 text-white">
              <Network className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-extrabold text-moringa-900">Partner Wallet & BV</p>
              <p className="text-sm text-slate-600">5-level network rewards</p>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-royal-100 px-4 py-1 text-sm font-bold text-royal-800">
                Pure Harvest Forms
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-900 sm:text-4xl">
                Shop by Moringa Category
              </h2>
              <p className="mt-1 text-base text-slate-600">
                Pure leaves, micro-fine powders, capsules, herbal teas, cold-pressed oils & seeds
              </p>
            </div>
            <Link
              href="/shop"
              className="text-base font-bold text-royal-700 hover:text-moringa-700 hover:underline"
            >
              View All Categories →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat, idx) => {
              const Icon = getCategoryIcon(cat.slug);
              const isBlue = idx % 2 === 0;
              return (
                <Link
                  key={cat._id}
                  href={`/shop?category=${cat.slug}`}
                  className="group rounded-2xl border border-royal-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-moringa-500 hover:shadow-md"
                >
                  <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${
                      isBlue
                        ? 'bg-royal-50 text-royal-700 group-hover:bg-royal-700 group-hover:text-white'
                        : 'bg-moringa-50 text-moringa-700 group-hover:bg-moringa-700 group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-foreground">{cat.name}</h3>
                  {cat.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {cat.description}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Products Slider (controlled via Admin isFeatured flag) */}
        <FeaturedProductsSlider products={featuredProducts} />

        {/* Interactive Category-Filterable Product Grid */}
        <InteractiveProductShowcase categories={categories} products={products} />

        {/* Interactive Benefits Switcher + Partner Earnings Calculator */}
        <InteractiveBenefitsAndCalculator />

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section>
            <div className="text-center">
              <span className="inline-block rounded-full bg-royal-100 px-4 py-1 text-sm font-bold text-royal-800">
                Community Reviews
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-royal-900 sm:text-4xl">
                Loved by Customers & Partners
              </h2>
            </div>
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t._id}
                  className="rounded-2xl border border-royal-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-5 w-5 fill-amber-500" />
                    ))}
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-slate-700">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-5 border-t border-royal-50 pt-4">
                    <p className="text-base font-bold text-royal-900">{t.name}</p>
                    <p className="text-sm font-semibold text-moringa-700">{t.roleOrCity}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Blog Preview */}
        {blogs.length > 0 && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-moringa-100 px-4 py-1 text-sm font-bold text-moringa-800">
                  Nutrition & Guides
                </span>
                <h2 className="mt-2 text-3xl font-extrabold text-royal-900 sm:text-4xl">
                  Moringa Wellness Journal
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-base font-bold text-royal-700 hover:underline"
              >
                Read All Articles →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {blogs.map((post) => (
                <Link
                  key={post._id}
                  href={`/blog/${post.slug}`}
                  className="group overflow-hidden rounded-2xl border border-royal-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage || '/images/placeholder-product.svg'}
                    alt={post.title}
                    className="h-48 w-full object-cover transition group-hover:scale-105"
                  />
                  <div className="p-6">
                    <span className="inline-block rounded-full bg-royal-50 px-3 py-1 text-xs font-bold uppercase text-royal-700">
                      {post.category}
                    </span>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-foreground group-hover:text-royal-700">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Interactive FAQ Accordion */}
        <InteractiveFaqAccordion faqs={faqs} />

        <NewsletterBox />
      </div>
    </div>
  );
}
