'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface ReviewItem {
  _id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  status: string;
  productId?: { name: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  const load = async () => {
    const res = await fetch('/api/admin/reviews', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setReviews(json.data?.reviews ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id: string, status: 'approved' | 'rejected') => {
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast.success(`Review ${status}`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Review Moderation</h1>
      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r._id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{r.userName}</span>
                  <span className="text-xs text-muted-foreground">
                    on {r.productId?.name || 'Product'}
                  </span>
                  <span className="flex items-center text-amber-500 text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-500 mr-0.5" />
                    {r.rating}
                  </span>
                  <Badge variant={r.status === 'approved' ? 'success' : 'warning'}>
                    {r.status}
                  </Badge>
                </div>
                <p className="font-medium text-sm">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.comment}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => moderate(r._id, 'approved')}>
                  Approve
                </Button>
                <Button size="sm" variant="destructive" onClick={() => moderate(r._id, 'rejected')}>
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
