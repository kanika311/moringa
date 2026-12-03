'use client';

import React, { useState } from 'react';
import { PackageSearch } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';

interface TrackedOrder {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  courierName?: string;
  trackingId?: string;
  totalAmount: number;
  createdAt: string;
  statusHistory: Array<{ status: string; note?: string; changedAt: string }>;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const qs = new URLSearchParams({ orderNumber });
      if (phone) qs.set('phone', phone);
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Order not found');
      } else {
        setOrder(json.data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <PackageSearch className="mx-auto h-10 w-10 text-moringa-700" />
        <h1 className="mt-3 text-3xl font-extrabold text-moringa-900">Track Your Order</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your order number (e.g. MRG-...) to view live shipment milestones.
        </p>
      </div>

      <form onSubmit={handleTrack} className="mt-8 rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <Input
          required
          placeholder="Order Number (e.g. MRG-261203-A1B2C3)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
        />
        <Input
          placeholder="Last 4 digits or full phone (optional verification)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Searching...' : 'Track Order'}
        </Button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      {order && (
        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
            <div>
              <p className="text-lg font-bold">#{order.orderNumber}</p>
              <p className="text-xs text-muted-foreground">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')} • Total{' '}
                {formatCurrency(order.totalAmount)}
              </p>
            </div>
            <Badge className="uppercase">{order.orderStatus}</Badge>
          </div>

          {order.trackingId && (
            <div className="rounded-xl bg-moringa-50 p-3 text-sm">
              <strong>Courier:</strong> {order.courierName || 'Partner Courier'} •{' '}
              <strong>Tracking ID:</strong> {order.trackingId}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Timeline</h3>
            {order.statusHistory.map((h, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-moringa-700" />
                <div>
                  <p className="font-semibold capitalize">{h.status}</p>
                  {h.note && <p className="text-xs text-muted-foreground">{h.note}</p>}
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(h.changedAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
