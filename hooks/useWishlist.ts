'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './useAuth';

export function useWishlist() {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setIds([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/wishlist', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        const products = (json.data?.products ?? []) as Array<{ _id: string }>;
        setIds(products.map((p) => p._id));
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        toast.error('Please login to save to wishlist');
        return;
      }
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      const json = await res.json();
      if (res.ok) {
        setIds(json.data?.productIds ?? []);
        toast.success(json.message);
      }
    },
    [user]
  );

  return {
    wishlistIds: ids,
    loading,
    isWishlisted: (id: string) => ids.includes(id),
    toggleWishlist,
    refreshWishlist: fetchWishlist,
  };
}
