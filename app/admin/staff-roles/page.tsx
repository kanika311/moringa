'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/skeleton';

interface RoleRow {
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
}

interface StaffRow {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
  roleId?: { _id: string; name: string };
}

export default function AdminStaffRolesPage() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    roleId: '',
  });

  const load = async () => {
    const res = await fetch('/api/admin/staff-roles', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setRoles(json.data?.roles ?? []);
      setStaff(json.data?.staff ?? []);
      if (json.data?.roles?.[0] && !staffForm.roleId) {
        setStaffForm((prev) => ({ ...prev, roleId: json.data.roles[0]._id }));
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/staff-roles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create-staff', data: staffForm }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success('Staff member created');
      setStaffForm({ ...staffForm, name: '', email: '', password: '' });
      load();
    } else {
      toast.error(json.message || 'Error');
    }
  };

  const toggleStaff = async (id: string, isActive: boolean) => {
    const res = await fetch('/api/admin/staff-roles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle-staff', id, isActive }),
    });
    if (res.ok) {
      toast.success('Staff status updated');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Staff & RBAC Roles</h1>

      <Card>
        <CardHeader><CardTitle>Add Staff Member</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={createStaff} className="grid gap-3 sm:grid-cols-4">
            <Input required placeholder="Name" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} />
            <Input required type="email" placeholder="Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
            <Input required type="password" minLength={8} placeholder="Password" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} />
            <Select value={staffForm.roleId} onChange={(e) => setStaffForm({ ...staffForm, roleId: e.target.value })}>
              {roles.map((r) => (
                <option key={r._id} value={r._id}>{r.name}</option>
              ))}
            </Select>
            <Button type="submit" className="w-fit">Create Staff</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Admin Staff</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {staff.map((s) => (
              <div key={s._id} className="flex items-center justify-between rounded-xl border p-3 text-sm">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.email} • {s.roleId?.name}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toggleStaff(s._id, !s.isActive)}>
                  {s.isActive ? 'Disable' : 'Enable'}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Configured Roles</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {roles.map((r) => (
              <div key={r._id} className="rounded-xl border p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{r.name}</span>
                  <Badge variant="secondary">{r.permissions.length} permissions</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
