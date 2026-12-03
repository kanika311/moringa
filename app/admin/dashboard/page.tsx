'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Coins, Package, ShoppingCart, Users } from 'lucide-react';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { DashboardSkeleton } from '@/components/shared/Skeletons';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface DashboardData {
  kpis: {
    totalSales: number;
    avgOrderValue: number;
    totalOrders: number;
    totalCustomers: number;
    newUsers30d: number;
    totalCommissionsPaid: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalsAmount: number;
  };
  dailyRevenue: Array<{ _id: string; revenue: number; orders: number }>;
  topProducts: Array<{ _id: string; name: string; sold: number; revenue: number }>;
  lowStockProducts: Array<{
    _id: string;
    name: string;
    variants: Array<{ name: string; stock: number; lowStockThreshold: number }>;
  }>;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    userId?: { name: string };
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setData(json?.data ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (!data) return <div className="text-sm">Failed to load dashboard.</div>;

  const kpiCards = [
    {
      label: 'Total Sales',
      val: formatCurrency(data.kpis.totalSales),
      sub: `Avg Order: ${formatCurrency(data.kpis.avgOrderValue)}`,
      icon: Package,
    },
    {
      label: 'Total Orders',
      val: String(data.kpis.totalOrders),
      sub: `${data.recentOrders.length} recent orders`,
      icon: ShoppingCart,
    },
    {
      label: 'Customers & Partners',
      val: String(data.kpis.totalCustomers),
      sub: `+${data.kpis.newUsers30d} in last 30 days`,
      icon: Users,
    },
    {
      label: 'MLM Commissions Paid',
      val: formatCurrency(data.kpis.totalCommissionsPaid),
      sub: `${data.kpis.pendingWithdrawalsCount} pending withdrawals (${formatCurrency(
        data.kpis.pendingWithdrawalsAmount
      )})`,
      icon: Coins,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Store & Network Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((k) => (
          <Card key={k.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
                <k.icon className="h-4 w-4 text-moringa-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold">{k.val}</p>
              <p className="mt-1 text-xs text-muted-foreground">{k.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>30-Day Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={data.dailyRevenue} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground">No product sales yet.</p>
            ) : (
              data.topProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.sold} units sold</p>
                  </div>
                  <span className="font-bold text-moringa-700">
                    {formatCurrency(p.revenue)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.lowStockProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground">All SKUs are sufficiently stocked.</p>
            ) : (
              data.lowStockProducts.map((p) => (
                <div key={p._id} className="rounded-xl border p-3 text-sm">
                  <p className="font-semibold">{p.name}</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    {p.variants
                      .filter((v) => v.stock <= v.lowStockThreshold)
                      .map((v, i) => (
                        <Badge key={i} variant="warning">
                          {v.name}: {v.stock} left
                        </Badge>
                      ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.recentOrders.map((o) => (
              <div
                key={o._id}
                className="flex items-center justify-between rounded-xl border p-3 text-sm"
              >
                <div>
                  <p className="font-semibold">#{o.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.userId?.name || 'Customer'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{o.orderStatus}</Badge>
                  <span className="font-bold">{formatCurrency(o.totalAmount)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
