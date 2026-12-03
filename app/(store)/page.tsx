import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  HeartHandshake,
  Leaf,
  Network,
  Pill,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Truck,
  Coffee,
} from 'lucide-react';
import { HeroSlider, type HeroBannerItem } from '@/components/store/HeroSlider';
import { NewsletterBox } from '@/components/store/NewsletterBox';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import { connectDB } from '@/lib/db';
import { Banner } from '@/models/Banner';
import { Blog } from '@/models/Blog';
import { Category } from '@/models/Category';
import { Product } from '@/models/Product';
import { Testimonial } from '@/models/Testimonial';
import type { ProductDTO } from '@/types';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    const [banners, categories, featuredProducts, testimonials, blogs] = await Promise.all([
      Banner.find({ isActive: true, position: 'hero' }).sort({ order: 1 }).lean(),
      Category.find({ isActive: true }).sort({ order: 1 }).limit(6).lean(),
      Product.find({ status: 'published', isFeatured: true })
        .populate('category', 'name slug')
        .limit(8)
        .lean(),
      Testimonial.find({ isActive: true }).sort({ order: 1 }).limit(3).lean(),
      Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3).lean(),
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
    };
  } catch {
    return {
      banners: [],
      categories: [],
      featuredProducts: [],
      testimonials: [],
      blogs: [],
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
  const { banners, categories, featuredProducts, testimonials, blogs } = await getHomeData();

  const benefits = [
    {
      icon: Leaf,
      title: '92 Bioavailable Nutrients',
      desc: 'Shade-dried moringa leaves preserve natural chlorophyll, vitamins A, C, E, and essential amino acids.',
    },
    {
      icon: Sparkles,
      title: 'Daily Natural Energy',
      desc: 'Clean, caffeine-free plant iron and antioxidants to fight fatigue and support immunity.',
    },
    {
      icon: ShieldCheck,
      title: 'Batch Lab Tested',
      desc: 'Every batch is FSSAI compliant and tested for heavy metals, purity, and zero adulteration.',
    },
    {
      icon: HeartHandshake,
      title: 'Wellness Partner Income',
      desc: 'Share pure moringa wellness with your community and earn transparent multi-level commissions.',
    },
  ];

  return (
    <div className="bg-gradient-to-b from-royal-50/40 via-cream-50 to-moringa-50/30">
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
        <HeroSlider banners={banners} />

        {/* Blue-Green Trust Bar */}
        <section className="grid gap-4 rounded-2xl border border-royal-100 bg-white/90 p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl bg-royal-50/70 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-700 text-white">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-royal-900">Free Delivery ₹999+</p>
              <p className="text-xs text-muted-foreground">Fast dispatch & COD</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-moringa-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moringa-700 text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-moringa-900">100% Organic Farms</p>
              <p className="text-xs text-muted-foreground">Zero fillers or preservatives</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-royal-50/70 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-700 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-royal-900">FSSAI Lab Certified</p>
              <p className="text-xs text-muted-foreground">Verified batch purity</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-moringa-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moringa-700 text-white">
              <Network className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-moringa-900">Partner Wallet & BV</p>
              <p className="text-xs text-muted-foreground">5-level network rewards</p>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-royal-100 px-3 py-0.5 text-xs font-semibold text-royal-800">
                Pure Harvest Forms
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-royal-900 sm:text-3xl">
                Shop by Moringa Category
              </h2>
              <p className="text-sm text-muted-foreground">
                Pure leaves, micro-fine powders, capsules, herbal teas, cold-pressed oils & seeds
              </p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold text-royal-700 hover:text-moringa-700 hover:underline"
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
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                      isBlue
                        ? 'bg-royal-50 text-royal-700 group-hover:bg-royal-700 group-hover:text-white'
                        : 'bg-moringa-50 text-moringa-700 group-hover:bg-moringa-700 group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-foreground">{cat.name}</h3>
                  {cat.description && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                      {cat.description}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Products */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-moringa-100 px-3 py-0.5 text-xs font-semibold text-moringa-800">
                Best Sellers & Partner Picks
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-royal-900 sm:text-3xl">
                Featured Organic Superfoods
              </h2>
              <p className="text-sm text-muted-foreground">
                Every order earns instant Business Volume (BV) & Point Volume (PV)
              </p>
            </div>
            <Link href="/shop">
              <Button className="gap-1.5 bg-royal-700 hover:bg-royal-800">
                Browse Full Store <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>

        {/* Dual Store + MLM Partner Spotlight */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-gradient-to-br from-royal-800 to-royal-600 p-8 text-white shadow-lg">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              Wellness Partner Network
            </span>
            <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              Share Wellness, Earn 5-Level Rewards
            </h2>
            <p className="mt-2 text-sm text-blue-100">
              Join ANOP Moringa Pure with zero joining fee. Share your referral link or QR code
              and track downlines, ranks, and wallet payouts in real time.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-blue-50">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-moringa-300" />
                10% Direct L1 + multi-level commissions up to 5 levels
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-moringa-300" />
                Starter → Silver → Gold → Diamond rank bonuses
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-moringa-300" />
                Spend wallet at checkout or withdraw via UPI / Bank
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register">
                <Button className="bg-moringa-500 text-white hover:bg-moringa-400">
                  Join Partner Program
                </Button>
              </Link>
              <Link href="/account/mlm">
                <Button
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/15"
                >
                  Partner Dashboard
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-moringa-200 bg-gradient-to-br from-moringa-50 via-white to-royal-50 p-8 shadow-sm">
            <span className="inline-block rounded-full bg-moringa-100 px-3 py-1 text-xs font-semibold text-moringa-800">
              Farm-to-Home Purity
            </span>
            <h2 className="mt-4 text-2xl font-extrabold text-royal-900 sm:text-3xl">
              Why Moringa Oleifera is the Miracle Tree
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {benefits.map((b, i) => (
                <div
                  key={b.title}
                  className="rounded-2xl border border-royal-100/80 bg-white p-4 shadow-sm"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      i % 2 === 0
                        ? 'bg-royal-100 text-royal-700'
                        : 'bg-moringa-100 text-moringa-700'
                    }`}
                  >
                    <b.icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-royal-900">{b.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section>
            <div className="text-center">
              <span className="inline-block rounded-full bg-royal-100 px-3 py-0.5 text-xs font-semibold text-royal-800">
                Community Reviews
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-royal-900 sm:text-3xl">
                Loved by Customers & Partners
              </h2>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t._id}
                  className="rounded-2xl border border-royal-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex gap-0.5 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-500" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-royal-50 pt-3">
                    <p className="text-sm font-bold text-royal-900">{t.name}</p>
                    <p className="text-xs font-medium text-moringa-700">{t.roleOrCity}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Blog Preview */}
        {blogs.length > 0 && (
          <section>
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-block rounded-full bg-moringa-100 px-3 py-0.5 text-xs font-semibold text-moringa-800">
                  Nutrition & Guides
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-royal-900">
                  Moringa Wellness Journal
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-sm font-semibold text-royal-700 hover:underline"
              >
                All Articles →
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
                    className="h-44 w-full object-cover transition group-hover:scale-105"
                  />
                  <div className="p-5">
                    <span className="inline-block rounded-full bg-royal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-royal-700">
                      {post.category}
                    </span>
                    <h3 className="mt-2 font-bold text-foreground group-hover:text-royal-700">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <NewsletterBox />
      </div>
    </div>
  );
}
