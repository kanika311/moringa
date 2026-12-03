'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/useDebounce';

interface CategoryOption {
  _id: string;
  name: string;
  slug: string;
}

export function ShopFilters({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get('q') || '');
  const debouncedQ = useDebounce(q, 350);

  useEffect(() => {
    const params = new URLSearchParams(sp.toString());
    if (debouncedQ) params.set('q', debouncedQ);
    else params.delete('q');
    params.delete('page');
    const next = params.toString();
    if (next !== sp.toString()) {
      router.push(`/shop${next ? `?${next}` : ''}`);
    }
  }, [debouncedQ, router, sp]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm space-y-4">
      <div className="grid gap-3 md:grid-cols-5">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search moringa powder, capsules, tea..."
            className="pl-9"
          />
        </div>

        <Select
          value={sp.get('category') || ''}
          onChange={(e) => updateParam('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          value={sp.get('rating') || ''}
          onChange={(e) => updateParam('rating', e.target.value)}
        >
          <option value="">All Ratings</option>
          <option value="4">4★ & above</option>
          <option value="3">3★ & above</option>
        </Select>

        <Select
          value={sp.get('sort') || 'newest'}
          onChange={(e) => updateParam('sort', e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="popular">Best Selling</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </Select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={sp.get('inStock') === 'true'}
              onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
              className="rounded border-moringa-400 text-moringa-700"
            />
            <span>In Stock Only</span>
          </label>
          <div className="flex items-center gap-1.5">
            <span>Max Price (₹):</span>
            <Input
              type="number"
              className="h-8 w-24 text-xs"
              placeholder="e.g. 1500"
              defaultValue={sp.get('maxPrice') || ''}
              onBlur={(e) => updateParam('maxPrice', e.target.value)}
            />
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setQ('');
            router.push('/shop');
          }}
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
}
