'use client';

import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AuditItem {
  _id: string;
  adminName: string;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditItem[]>([]);

  useEffect(() => {
    fetch('/api/admin/audit-logs?limit=50', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setLogs(json?.data?.items ?? []))
      .catch(() => {});
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Audit Logs</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-2">Timestamp</th>
              <th className="py-2">Staff</th>
              <th className="py-2">Action</th>
              <th className="py-2">Entity</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l._id} className="border-b last:border-0">
                <td className="py-2 text-xs">
                  {new Date(l.createdAt).toLocaleString('en-IN')}
                </td>
                <td className="py-2">
                  <p className="font-medium text-xs">{l.adminName}</p>
                  <p className="text-[11px] text-muted-foreground">{l.adminEmail}</p>
                </td>
                <td className="py-2">
                  <Badge variant="secondary">{l.action}</Badge>
                </td>
                <td className="py-2 text-xs">
                  {l.entityType} {l.entityId ? `(${l.entityId})` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
