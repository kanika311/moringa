import React, { Suspense } from 'react';
import Link from 'next/link';
import { EmptyState } from '@/components/shared/EmptyState';
import { ProductCard } from '@/components/store/ProductCard';
import { ShopFilters } from '@/components/store/ShopFilters';
import { Button } from '@/components/ui/button';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { Product } from '@/models/Product';
import { escapeRegex } from '@/lib/utils';
import type { ProductDTO } from '@/types';

export const dynamic = 'force-dynamic';

interface ShopPageProps {
  searchParams: Record<string, string | undefined>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  await connectDB();

  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const limit = 12;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = { status: 'published' };
  const categories = await Category.find({ isActive: true }).sort({ order: 1 }).lean();

  if (searchParams.category) {
    const matched = categories.find((c) => c.slug === searchParams.category);
    if (matched) query.category = matched._id;
  }

  if (searchParams.q?.trim()) {
    const q = escapeRegex(searchParams.q.trim().slice(0, 100));
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { shortDescription: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ];
  }

  if (searchParams.maxPrice) {
    const maxP = Number(searchParams.maxPrice);
    if (!Number.isNaN(maxP) && maxP > 0) {
      query['variants.price'] = { $lte: maxP };
    }
  }

  if (searchParams.rating) {
    const minR = Number(searchParams.rating);
    if (!Number.isNaN(minR) && minR > 0) {
      query.ratingAvg = { $gte: minR };
    }
  }

  if (searchParams.inStock === 'true') {
    query['variants.stock'] = { $gt: 0 };
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (searchParams.sort === 'price_asc') sort = { 'variants.0.price': 1 };
  else if (searchParams.sort === 'price_desc') sort = { 'variants.0.price': -1 };
  else if (searchParams.sort === 'rating') sort = { ratingAvg: -1 };
  else if (searchParams.sort === 'popular') sort = { isBestSeller: -1, ratingCount: -1 };

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);
  const serializedProducts = JSON.parse(JSON.stringify(products)) as ProductDTO[];
  const serializedCategories = JSON.parse(JSON.stringify(categories)) as Array<{
    _id: string;
    name: string;
    slug: string;
  }>;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold text-moringa-900">Moringa Superfood Store</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Showing {serializedProducts.length} of {total} certified organic moringa products
        </p>
      </div>

      <Suspense fallback={null}>
        <ShopFilters categories={serializedCategories} />
      </Suspense>

      {serializedProducts.length === 0 ? (
        <EmptyState
          title="No products match your filters"
          description="Try clearing your search or adjusting category and price filters."
          actionLabel="Reset Store Filters"
          actionHref="/shop"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {serializedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const p = idx + 1;
            const params = new URLSearchParams(
              Object.entries(searchParams).filter(([, v]) => Boolean(v)) as [string, string][]
            );
            params.set('page', String(p));
            return (
              <Link key={p} href={`/shop?${params.toString()}`}>
                <Button variant={p === page ? 'default' : 'outline'} size="sm">
                  {p}
                </Button>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
