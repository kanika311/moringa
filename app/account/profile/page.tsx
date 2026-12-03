'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { SingleImageUpload } from '@/components/admin/ImageUploadField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency } from '@/lib/utils';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, avatar }),
      });
      const json = await res.json();
      if (res.ok) {
        await refreshUser();
        toast.success('Profile updated');
      } else {
        toast.error(json.message || 'Update failed');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <div className="p-6 text-sm">Loading profile...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>My Profile</CardTitle>
          <div className="flex gap-2">
            <Badge variant={user.emailVerified ? 'success' : 'warning'}>
              {user.emailVerified ? 'Email Verified' : 'Email Unverified'}
            </Badge>
            <Badge variant="secondary">Rank: {user.rank}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="max-w-lg space-y-4">
            <div>
              <label className="text-xs font-medium">Full Name</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium">Email</label>
              <Input readOnly value={user.email} className="mt-1 bg-muted" />
            </div>
            <div>
              <label className="text-xs font-medium">Phone</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1"
              />
            </div>
            <SingleImageUpload
              label="Profile Photo (Auto WebP)"
              value={avatar}
              onChange={setAvatar}
              folder="moringa-avatars"
            />
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-cream-50 p-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Referral Code</p>
                <p className="font-mono font-bold text-moringa-800">{user.referralCode}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Wallet Balance</p>
                <p className="font-bold text-moringa-800">
                  {formatCurrency(user.walletBalance)}
                </p>
              </div>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
