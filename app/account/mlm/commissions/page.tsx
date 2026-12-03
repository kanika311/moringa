'use client';

import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface CommissionItem {
  _id: string;
  orderNumber: string;
  buyerId?: { name: string; referralCode: string };
  level: number;
  type: string;
  baseBv: number;
  percentage: number;
  amount: number;
  status: string;
  note?: string;
  createdAt: string;
}

export default function CommissionsPage() {
  const [items, setItems] = useState<CommissionItem[]>([]);

  useEffect(() => {
    fetch('/api/mlm/commissions', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setItems(json?.data?.items ?? []))
      .catch(() => {});
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Commission History</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No commissions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="py-2">Date</th>
                  <th className="py-2">Order #</th>
                  <th className="py-2">Buyer</th>
                  <th className="py-2">Type / Level</th>
                  <th className="py-2">Base BV</th>
                  <th className="py-2">Rate</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id} className="border-b last:border-0">
                    <td className="py-2.5 text-xs">
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2.5 font-mono text-xs">{c.orderNumber}</td>
                    <td className="py-2.5">{c.buyerId?.name || 'Partner'}</td>
                    <td className="py-2.5 capitalize">
                      {c.type.replace('_', ' ')} (L{c.level})
                    </td>
                    <td className="py-2.5">{c.baseBv}</td>
                    <td className="py-2.5">{c.percentage}%</td>
                    <td className="py-2.5 font-bold text-moringa-800">
                      {formatCurrency(c.amount)}
                    </td>
                    <td className="py-2.5">
                      <Badge
                        variant={
                          c.status === 'credited'
                            ? 'success'
                            : c.status === 'reversed'
                              ? 'destructive'
                              : 'warning'
                        }
                      >
                        {c.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
