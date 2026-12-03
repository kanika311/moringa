import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductJsonLd } from '@/components/shared/SEO';
import { ProductCard } from '@/components/store/ProductCard';
import { ProductDetailClient } from '@/components/store/ProductDetailClient';
import { connectDB } from '@/lib/db';
import '@/models/Category';
import { Product } from '@/models/Product';
import { Review } from '@/models/Review';
import type { ProductDTO } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    await connectDB();
    const product = await Product.findOne({ slug: params.slug, status: 'published' }).lean();
    if (!product) return { title: 'Product Not Found' };

    return {
      title: product.seo?.title || product.name,
      description: product.seo?.description || product.shortDescription,
      openGraph: {
        title: product.name,
        description: product.shortDescription,
        images: product.images[0]?.url ? [product.images[0].url] : [],
      },
    };
  } catch {
    return { title: 'Moringa Product' };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  await connectDB();
  const product = await Product.findOne({ slug: params.slug, status: 'published' })
    .populate('category', 'name slug')
    .lean();

  if (!product) {
    notFound();
  }

  const [reviews, related] = await Promise.all([
    Review.find({ productId: product._id, status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Product.find({
      _id: { $ne: product._id },
      category: (product.category as { _id?: unknown })?._id || product.category,
      status: 'published',
    })
      .populate('category', 'name slug')
      .limit(4)
      .lean(),
  ]);

  const serializedProduct = JSON.parse(JSON.stringify(product)) as ProductDTO;
  const serializedReviews = JSON.parse(JSON.stringify(reviews));
  const serializedRelated = JSON.parse(JSON.stringify(related)) as ProductDTO[];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
      <ProductJsonLd
        product={serializedProduct}
        url={`${baseUrl}/product/${serializedProduct.slug}`}
      />

      <ProductDetailClient
        product={serializedProduct}
        initialReviews={serializedReviews}
      />

      {serializedRelated.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-moringa-900">Related Moringa Products</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {serializedRelated.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
