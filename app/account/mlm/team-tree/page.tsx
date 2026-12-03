'use client';

import React, { useEffect, useState } from 'react';
import { TreeView } from '@/components/mlm/TreeView';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import type { MlmNodeDTO } from '@/types';

export default function TeamTreePage() {
  const { user } = useAuth();
  const [tableItems, setTableItems] = useState<MlmNodeDTO[]>([]);
  const [levelFilter, setLevelFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    const qs = new URLSearchParams({ mode: 'table', limit: '50' });
    if (levelFilter) qs.set('level', levelFilter);
    if (debouncedSearch) qs.set('q', debouncedSearch);

    fetch(`/api/mlm/tree?${qs.toString()}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setTableItems(json?.data?.items ?? []))
      .catch(() => {});
  }, [levelFilter, debouncedSearch]);

  if (!user) return <div className="p-6 text-sm">Loading tree...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-moringa-900">My Downline Tree</h1>
        <p className="text-xs text-muted-foreground">
          Expand partners to explore your multi-level network lazily.
        </p>
      </div>

      <TreeView rootUserId={user.id} rootName={user.name} rootCode={user.referralCode} />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Downline Directory</CardTitle>
          <div className="flex gap-2">
            <Input
              placeholder="Search name, email, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52"
            />
            <Select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-36"
            >
              <option value="">All Levels</option>
              {[1, 2, 3, 4, 5].map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl}
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="py-2">Partner</th>
                  <th className="py-2">Code</th>
                  <th className="py-2">Level</th>
                  <th className="py-2">Rank</th>
                  <th className="py-2">PV / TV</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {tableItems.map((n) => (
                  <tr key={n.id} className="border-b last:border-0">
                    <td className="py-2.5">
                      <p className="font-medium">{n.name}</p>
                      <p className="text-xs text-muted-foreground">{n.email}</p>
                    </td>
                    <td className="py-2.5 font-mono text-xs">{n.referralCode}</td>
                    <td className="py-2.5">L{n.relativeLevel}</td>
                    <td className="py-2.5">{n.rank}</td>
                    <td className="py-2.5">
                      {n.personalVolume} / {n.teamVolume}
                    </td>
                    <td className="py-2.5">
                      <Badge variant={n.isActiveThisMonth ? 'success' : 'secondary'}>
                        {n.isActiveThisMonth ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
