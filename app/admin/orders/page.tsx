'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import type { OrderDTO, OrderStatus } from '@/types';

const STATUS_FLOW: OrderStatus[] = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [trackingMap, setTrackingMap] = useState<Record<string, { courier: string; tracking: string }>>({});

  const load = async () => {
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    const res = await fetch(`/api/admin/orders${qs}`, { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setOrders(json.data?.items ?? []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateOrder = async (orderId: string, orderStatus: OrderStatus) => {
    const t = trackingMap[orderId];
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderStatus,
        courierName: t?.courier || undefined,
        trackingId: t?.tracking || undefined,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success(`Order updated to ${orderStatus}`);
      load();
    } else {
      toast.error(json.message || 'Failed to update order');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Orders Management</h1>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="">All Statuses</option>
          {STATUS_FLOW.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order._id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <p className="font-bold">#{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.shippingAddress.fullName} ({order.shippingAddress.phone}) •{' '}
                    {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                    {order.upiTransactionRef && (
                      <span className="ml-2 font-mono font-semibold text-royal-700">
                        • UTR: {order.upiTransactionRef}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{order.orderStatus.toUpperCase()}</Badge>
                  <span className="font-bold">{formatCurrency(order.totalAmount)}</span>
                  <a href={`/api/invoice/${order._id}`}>
                    <Button variant="outline" size="sm" className="gap-1">
                      <Download className="h-3.5 w-3.5" />
                      Invoice
                    </Button>
                  </a>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <Input
                  placeholder="Courier (e.g. Delhivery)"
                  defaultValue={order.courierName || ''}
                  onChange={(e) =>
                    setTrackingMap((prev) => ({
                      ...prev,
                      [order._id]: {
                        courier: e.target.value,
                        tracking: prev[order._id]?.tracking ?? order.trackingId ?? '',
                      },
                    }))
                  }
                />
                <Input
                  placeholder="Tracking ID"
                  defaultValue={order.trackingId || ''}
                  onChange={(e) =>
                    setTrackingMap((prev) => ({
                      ...prev,
                      [order._id]: {
                        courier: prev[order._id]?.courier ?? order.courierName ?? '',
                        tracking: e.target.value,
                      },
                    }))
                  }
                />
                <Select
                  defaultValue={order.orderStatus}
                  onChange={(e) => updateOrder(order._id, e.target.value as OrderStatus)}
                  className="sm:col-span-2"
                >
                  {STATUS_FLOW.map((s) => (
                    <option key={s} value={s}>
                      Move to: {s.toUpperCase()}
                    </option>
                  ))}
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
