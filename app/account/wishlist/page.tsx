'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { formatCurrency } from '@/lib/utils';
import type { ProductDTO } from '@/types';

export default function WishlistPage() {
  const { addToCart } = useCart();
  const { toggleWishlist } = useWishlist();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/wishlist', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setProducts(json.data?.products ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const moveToCart = async (product: ProductDTO) => {
    const v = product.variants[0];
    if (v?._id) {
      await addToCart(product._id, v._id, 1);
      await toggleWishlist(product._id);
      load();
    }
  };

  if (loading) return <div className="p-6 text-sm">Loading wishlist...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-moringa-900">My Wishlist</h1>

      {products.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save your favorite moringa powders, oils, and herbal teas for later."
          actionLabel="Browse Products"
          actionHref="/shop"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const v = p.variants[0];
            return (
              <Card key={p._id}>
                <CardContent className="p-4 space-y-3">
                  <Link href={`/product/${p.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]?.url || '/images/placeholder-product.svg'}
                      alt={p.name}
                      className="aspect-square w-full rounded-xl object-cover bg-moringa-50"
                    />
                  </Link>
                  <div>
                    <Link href={`/product/${p.slug}`} className="font-semibold hover:text-moringa-700">
                      {p.name}
                    </Link>
                    {v && (
                      <p className="text-sm font-bold text-moringa-800">
                        {formatCurrency(v.price)}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 gap-1.5" onClick={() => moveToCart(p)}>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Move to Cart
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await toggleWishlist(p._id);
                        load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
