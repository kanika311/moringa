'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';

export default function AdminReportsPage() {
  const [type, setType] = useState<'sales' | 'products' | 'tax' | 'commissions' | 'payouts'>('sales');
  const [from, setFrom] = useState(
    new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10)
  );
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    fetch(`/api/admin/reports?type=${type}&from=${from}&to=${to}`, {
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setRows(json?.data?.rows ?? []))
      .catch(() => {});
  }, [type, from, to]);

  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Reports & CSV Exports</h1>
        <a href={`/api/admin/reports?type=${type}&from=${from}&to=${to}&format=csv`}>
          <Button className="gap-1.5">
            <Download className="h-4 w-4" />
            Export CSV / Excel
          </Button>
        </a>
      </div>

      <Card>
        <CardContent className="flex flex-wrap gap-3 p-4">
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className="w-48"
          >
            <option value="sales">Sales Report</option>
            <option value="products">Product-Wise Sales</option>
            <option value="tax">GST / Tax Report</option>
            <option value="commissions">MLM Commissions</option>
            <option value="payouts">Payouts / Withdrawals</option>
          </Select>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-44" />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-44" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="capitalize">{type} Report ({rows.length} rows)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No records in selected date range.</p>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-left uppercase text-muted-foreground">
                  {headers.map((h) => (
                    <th key={h} className="px-3 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    {headers.map((h) => (
                      <td key={h} className="px-3 py-2">{String(r[h] ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
