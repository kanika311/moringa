'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';

interface CouponRow {
  _id: string;
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [form, setForm] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'flat',
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 250,
    expiresAt: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
  });

  const load = async () => {
    const res = await fetch('/api/admin/coupons', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setCoupons(json.data?.coupons ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success('Coupon created');
      setForm({ ...form, code: '' });
      load();
    } else {
      toast.error(json.message || 'Error');
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Coupon deleted');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Discount Coupons</h1>

      <Card>
        <CardHeader>
          <CardTitle>Create Coupon</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
            <Input
              required
              placeholder="Code (e.g. MORINGA15)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
            <Select
              value={form.discountType}
              onChange={(e) =>
                setForm({ ...form, discountType: e.target.value as 'percent' | 'flat' })
              }
            >
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </Select>
            <Input
              type="number"
              required
              placeholder="Discount Value"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
            />
            <Input
              type="number"
              placeholder="Min Order Amount"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
            />
            <Input
              type="number"
              placeholder="Max Discount Cap"
              value={form.maxDiscountAmount}
              onChange={(e) => setForm({ ...form, maxDiscountAmount: Number(e.target.value) })}
            />
            <Input
              type="date"
              required
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
            <div className="sm:col-span-3">
              <Button type="submit">Create Coupon</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <Card key={c._id}>
            <CardContent className="flex items-start justify-between p-4">
              <div className="space-y-1 text-sm">
                <p className="font-mono font-bold text-moringa-800">{c.code}</p>
                <p>
                  {c.discountType === 'percent' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                </p>
                <p className="text-xs text-muted-foreground">
                  Min: ₹{c.minOrderAmount} • Used: {c.usedCount}
                </p>
                <Badge variant={c.isActive ? 'success' : 'secondary'}>
                  Expires {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                </Badge>
              </div>
              <button onClick={() => handleDelete(c._id)} className="text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
