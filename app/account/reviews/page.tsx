'use client';

import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface ReviewRow {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  status: string;
  createdAt: string;
}

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  useEffect(() => {
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setReviews(json?.data?.reviews ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-moringa-900">Product Reviews</h1>
      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews submitted"
          description="Share your feedback on products you've purchased from Moringa Pure."
          actionLabel="Explore Store"
          actionHref="/shop"
        />
      ) : (
        reviews.map((r) => (
          <Card key={r._id}>
            <CardContent className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>
                <Badge variant="secondary">{r.status}</Badge>
              </div>
              <p className="font-semibold text-sm">{r.title}</p>
              <p className="text-sm text-muted-foreground">{r.comment}</p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
