'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminNotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = async () => {
    const res = await fetch('/api/admin/notifications', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setItems(json.data?.notifications ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    });
    toast.success('All notifications marked read');
    load();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Notifications</CardTitle>
        <Button size="sm" variant="outline" onClick={markAll}>
          Mark All Read
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notifications yet.</p>
        ) : (
          items.map((n) => (
            <div key={n._id} className="flex items-start justify-between rounded-xl border p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{n.title}</span>
                  <Badge variant={n.isRead ? 'secondary' : 'default'}>
                    {n.isRead ? 'Read' : 'New'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {new Date(n.createdAt).toLocaleString('en-IN')}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
