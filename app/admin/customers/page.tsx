'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';

interface CustomerRow {
  _id: string;
  name: string;
  email: string;
  referralCode: string;
  rank: string;
  walletBalance: number;
  status: 'active' | 'blocked';
  mlmBlocked: boolean;
  personalVolume: number;
  teamVolume: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 350);

  const load = async () => {
    const qs = debouncedQ ? `?q=${encodeURIComponent(debouncedQ)}` : '';
    const res = await fetch(`/api/admin/customers${qs}`, { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setCustomers(json.data?.items ?? []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const toggle = async (id: string, patch: Partial<Pick<CustomerRow, 'status' | 'mlmBlocked'>>) => {
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      toast.success('Customer updated');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Customers & Partners</h1>
        <Input
          placeholder="Search name, email, referral code..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Referral Code</th>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">PV / TV</th>
              <th className="px-4 py-3">Wallet</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email}</p>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{c.referralCode}</td>
                <td className="px-4 py-3">
                  <Badge variant="secondary">{c.rank}</Badge>
                </td>
                <td className="px-4 py-3">
                  {c.personalVolume} / {c.teamVolume}
                </td>
                <td className="px-4 py-3 font-bold">{formatCurrency(c.walletBalance)}</td>
                <td className="px-4 py-3 space-x-1">
                  <Badge variant={c.status === 'active' ? 'success' : 'destructive'}>
                    {c.status}
                  </Badge>
                  {c.mlmBlocked && <Badge variant="warning">MLM Blocked</Badge>}
                </td>
                <td className="px-4 py-3 flex gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      toggle(c._id, {
                        status: c.status === 'active' ? 'blocked' : 'active',
                      })
                    }
                  >
                    {c.status === 'active' ? 'Block' : 'Unblock'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggle(c._id, { mlmBlocked: !c.mlmBlocked })}
                  >
                    {c.mlmBlocked ? 'Enable MLM' : 'Block MLM'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
