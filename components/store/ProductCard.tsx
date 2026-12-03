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

  const defaultVariant = product.variants.find((v) => v.isActive && v.stock > 0) || product.variants[0];
  const discountPct =
    defaultVariant && defaultVariant.mrp > defaultVariant.price
      ? Math.round(((defaultVariant.mrp - defaultVariant.price) / defaultVariant.mrp) * 100)
      : 0;
  const outOfStock = !defaultVariant || defaultVariant.stock <= 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-moringa-100 bg-card shadow-sm transition hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-moringa-50">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[0]?.url || '/images/placeholder-product.svg'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {discountPct > 0 && <Badge variant="default">{discountPct}% OFF</Badge>}
          {product.isBestSeller && <Badge variant="secondary">Best Seller</Badge>}
          {product.isNewArrival && <Badge variant="success">New</Badge>}
        </div>

        <button
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-moringa-800 shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {typeof product.category === 'object' ? product.category.name : 'Moringa'}
          </span>
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1 font-medium text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {product.ratingAvg.toFixed(1)} ({product.ratingCount})
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-base font-semibold text-foreground hover:text-moringa-700"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {product.shortDescription}
        </p>

        {defaultVariant && (
          <div className="mt-auto pt-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-moringa-800">
                  {formatCurrency(defaultVariant.price)}
                </span>
                {defaultVariant.mrp > defaultVariant.price && (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(defaultVariant.mrp)}
                  </span>
                )}
              </div>
              <span className="text-xs text-moringa-700 font-medium">
                {defaultVariant.name}
              </span>
            </div>

            {product.mlmEligible && defaultVariant.bv > 0 && (
              <p className="mt-0.5 text-[11px] font-medium text-moringa-600">
                Earn {defaultVariant.bv} BV • {defaultVariant.pv} PV
              </p>
            )}

            <Button
              className="mt-3 w-full gap-2"
              size="sm"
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
