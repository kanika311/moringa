'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface AddressItem {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [form, setForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true,
  });

  const loadAddresses = async () => {
    const res = await fetch('/api/addresses', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();
      setAddresses(json.data?.addresses ?? []);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success('Address saved');
      setForm({
        label: 'Home',
        fullName: '',
        phone: '',
        line1: '',
        line2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false,
      });
      loadAddresses();
    } else {
      toast.error(json.message || 'Could not save address');
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Address removed');
      loadAddresses();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-moringa-900">Saved Addresses</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((addr) => (
          <Card key={addr._id}>
            <CardContent className="p-4 flex justify-between items-start">
              <div className="text-sm space-y-1">
                <p className="font-bold">
                  {addr.label} {addr.isDefault && '(Default)'}
                </p>
                <p>{addr.fullName} • {addr.phone}</p>
                <p className="text-muted-foreground">
                  {addr.line1} {addr.line2}
                </p>
                <p className="text-muted-foreground">
                  {addr.city}, {addr.state} - {addr.postalCode}
                </p>
              </div>
              <button
                onClick={() => handleDelete(addr._id)}
                className="text-muted-foreground hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Address</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Label (Home / Office)"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
            <Input
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <Input
              required
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              required
              placeholder="Address Line 1"
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
            />
            <Input
              placeholder="Address Line 2 (optional)"
              value={form.line2}
              onChange={(e) => setForm({ ...form, line2: e.target.value })}
            />
            <Input
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Input
              required
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
            <Input
              required
              placeholder="Postal Code"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Button type="submit">Save Address</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
