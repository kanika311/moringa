import React from 'react';
import type { ProductDTO } from '@/types';

export function ProductJsonLd({ product, url }: { product: ProductDTO; url: string }) {
  const firstVariant = product.variants[0];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.shortDescription,
    sku: firstVariant?.sku,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: firstVariant?.price ?? 0,
      availability:
        (firstVariant?.stock ?? 0) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
