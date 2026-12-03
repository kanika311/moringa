'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { OrderDTO } from '@/types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setOrders(json.data?.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}`, { method: 'PATCH' });
    const json = await res.json();
    if (res.ok) {
      toast.success('Order cancelled');
      loadOrders();
    } else {
      toast.error(json.message || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="p-6 text-sm">Loading orders...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-moringa-900">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any moringa orders yet."
          actionLabel="Shop Moringa"
          actionHref="/shop"
        />
      ) : (
        orders.map((order) => (
          <Card key={order._id}>
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <p className="font-bold">Order #{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleString('en-IN')} •{' '}
                    {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="uppercase">{order.orderStatus}</Badge>
                  <span className="font-bold text-moringa-800">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.name} ({item.variantName}) × {item.quantity}
                    </span>
                    <span className="font-medium">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              {order.trackingId && (
                <p className="text-xs text-moringa-700">
                  Courier: {order.courierName} • Tracking ID: {order.trackingId}
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <a href={`/api/invoice/${order._id}`}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Download className="h-3.5 w-3.5" />
                    Invoice PDF
                  </Button>
                </a>
                {['placed', 'confirmed'].includes(order.orderStatus) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleCancel(order._id)}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
