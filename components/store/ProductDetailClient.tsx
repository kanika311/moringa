'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Heart, Leaf, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { formatCurrency } from '@/lib/utils';
import type { ProductDTO } from '@/types';

interface ReviewItem {
  _id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export function ProductDetailClient({
  product,
  initialReviews,
}: {
  product: ProductDTO;
  initialReviews: ReviewItem[];
}) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedImg, setSelectedImg] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'benefits' | 'usage' | 'ingredients'>(
    'description'
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const images = product.images.length
    ? product.images
    : [{ url: '/images/placeholder-product.svg', alt: product.name, order: 0 }];
  const wishlisted = isWishlisted(product._id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product._id,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const json = await res.json();
      if (res.ok && json.data?.review) {
        setReviews((prev) => [json.data.review, ...prev]);
        setReviewTitle('');
        setReviewComment('');
        toast.success('Review published!');
      } else {
        toast.error(json.message || 'Could not submit review');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery with zoom */}
        <div className="space-y-3">
          <div
            onClick={() => setZoomed(!zoomed)}
            className="relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border bg-moringa-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[selectedImg]?.url || '/images/placeholder-product.svg'}
              alt={images[selectedImg]?.alt || product.name}
              className={`h-full w-full object-cover transition-transform duration-300 ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    selectedImg === idx ? 'border-moringa-700' : 'border-transparent'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt || product.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {typeof product.category === 'object' ? product.category.name : 'Moringa'}
              </Badge>
              {product.mlmEligible && (
                <Badge variant="success">Partner BV Eligible</Badge>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-moringa-900">{product.name}</h1>
            <p className="mt-2 text-muted-foreground">{product.shortDescription}</p>

            {product.ratingCount > 0 && (
              <div className="mt-2 flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                <span className="font-semibold">{product.ratingAvg.toFixed(1)}</span>
                <span className="text-muted-foreground">({product.ratingCount} reviews)</span>
              </div>
            )}
          </div>

          {variant && (
            <>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-moringa-800">
                  {formatCurrency(variant.price)}
                </span>
                {variant.mrp > variant.price && (
                  <span className="text-lg text-muted-foreground line-through">
                    {formatCurrency(variant.mrp)}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  (Inclusive of {product.gstRate}% GST)
                </span>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold">Select Pack / Weight</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v._id || idx}
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                        selectedVariantIdx === idx
                          ? 'border-moringa-700 bg-moringa-50 text-moringa-900'
                          : 'border-border hover:border-moringa-300'
                      }`}
                    >
                      {v.name} — {formatCurrency(v.price)}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  SKU: {variant.sku} •{' '}
                  {variant.stock > 0 ? (
                    <span className="text-moringa-700 font-medium">
                      In Stock ({variant.stock} available)
                    </span>
                  ) : (
                    <span className="text-red-600 font-medium">Out of Stock</span>
                  )}
                  {product.mlmEligible && ` • ${variant.bv} BV / ${variant.pv} PV`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center rounded-xl border bg-card">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(variant.stock || 1, q + 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  className="flex-1 gap-2"
                  disabled={variant.stock <= 0}
                  onClick={() =>
                    variant._id && addToCart(product._id, variant._id, quantity)
                  }
                >
                  <ShoppingBag className="h-5 w-5" />
                  {variant.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => toggleWishlist(product._id)}
                  aria-label="Wishlist"
                >
                  <Heart
                    className={`h-5 w-5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`}
                  />
                </Button>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-2xl border bg-cream-50 p-4 text-xs">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-moringa-700" />
              <span>100% USDA & India Organic</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-moringa-700" />
              <span>Zero Fillers or Preservatives</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Tabs */}
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap gap-2 border-b pb-3">
          {(['description', 'benefits', 'usage', 'ingredients'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                activeTab === tab
                  ? 'bg-moringa-700 text-white'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="prose prose-sm mt-4 max-w-none text-foreground">
          {activeTab === 'description' && (
            <div dangerouslySetInnerHTML={{ __html: product.description }} />
          )}
          {activeTab === 'benefits' && (
            <div
              dangerouslySetInnerHTML={{
                __html:
                  product.benefits ||
                  '<p>Rich in natural iron, vitamin C, plant protein, and antioxidants to support immunity and daily energy.</p>',
              }}
            />
          )}
          {activeTab === 'usage' && (
            <div
              dangerouslySetInnerHTML={{
                __html:
                  product.usage ||
                  '<p>Take 1–2 servings daily with warm water, smoothies, or meals as directed.</p>',
              }}
            />
          )}
          {activeTab === 'ingredients' && (
            <p>{product.ingredients || '100% Pure Organic Moringa Oleifera.'}</p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-moringa-900">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl border bg-card p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{rev.userName}</span>
                    {rev.isVerifiedPurchase && (
                      <Badge variant="success">Verified Buyer</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                    ))}
                  </div>
                </div>
                <p className="text-sm font-medium">{rev.title}</p>
                <p className="text-sm text-muted-foreground">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="rounded-2xl border bg-card p-5 space-y-3 h-fit">
          <h3 className="font-semibold">Write a Review</h3>
          <div>
            <label className="text-xs font-medium">Rating</label>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? 'fill-amber-500 text-amber-500' : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <Input
            required
            placeholder="Review headline"
            value={reviewTitle}
            onChange={(e) => setReviewTitle(e.target.value)}
          />
          <Textarea
            required
            placeholder="Share your experience with this moringa product..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
          />
          <Button type="submit" disabled={submittingReview} className="w-full">
            {submittingReview ? 'Submitting...' : 'Submit Review'}
          </Button>
        </form>
      </div>
    </div>
  );
}
