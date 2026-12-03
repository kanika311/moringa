'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { formatCurrency } from '@/lib/utils';
import type { ProductDTO } from '@/types';

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const defaultVariant =
    product.variants.find((v) => v.isActive && v.stock > 0) || product.variants[0];
  const discountPct =
    defaultVariant && defaultVariant.mrp > defaultVariant.price
      ? Math.round(((defaultVariant.mrp - defaultVariant.price) / defaultVariant.mrp) * 100)
      : 0;
  const outOfStock = !defaultVariant || defaultVariant.stock <= 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-royal-100 bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-moringa-400 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-moringa-50">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[0]?.url || '/images/placeholder-product.svg'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <Badge variant="default" className="bg-royal-700 text-xs font-bold">
              {discountPct}% OFF
            </Badge>
          )}
          {product.isBestSeller && (
            <Badge variant="secondary" className="text-xs font-bold">
              Best Seller
            </Badge>
          )}
          {product.isNewArrival && (
            <Badge variant="success" className="text-xs font-bold">
              New
            </Badge>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-royal-800 shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-sm font-medium text-royal-700">
          <span>
            {typeof product.category === 'object' ? product.category.name : 'Moringa'}
          </span>
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1 font-semibold text-amber-600">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              {product.ratingAvg.toFixed(1)} ({product.ratingCount})
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-foreground hover:text-royal-700"
        >
          {product.name}
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {product.shortDescription}
        </p>

        {defaultVariant && (
          <div className="mt-auto pt-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-royal-900">
                  {formatCurrency(defaultVariant.price)}
                </span>
                {defaultVariant.mrp > defaultVariant.price && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatCurrency(defaultVariant.mrp)}
                  </span>
                )}
              </div>
              <span className="text-sm font-semibold text-moringa-700">
                {defaultVariant.name}
              </span>
            </div>

            {product.mlmEligible && defaultVariant.bv > 0 && (
              <p className="mt-1 text-sm font-semibold text-moringa-700">
                Earn {defaultVariant.bv} BV • {defaultVariant.pv} PV
              </p>
            )}

            <Button
              className="mt-3.5 h-10 w-full gap-2 text-sm font-bold"
              disabled={outOfStock}
              onClick={() =>
                defaultVariant._id && addToCart(product._id, defaultVariant._id, 1)
              }
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
