'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { SingleImageUpload } from '@/components/admin/ImageUploadField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    siteName: 'Moringa Pure',
    tagline: '',
    logoUrl: '/images/logo.jpg',
    faviconUrl: '/favicon.ico',
    announcementBar: '',
    announcementEnabled: true,
    contactEmail: 'support@moringapure.com',
    contactPhone: '',
    address: '',
    currency: 'INR',
    freeShippingThreshold: 999,
    flatShippingFee: 79,
    defaultGstRate: 5,
    codEnabled: true,
    razorpayEnabled: true,
    upiQrEnabled: true,
    upiQrUrl: '/images/upi-qr.jpg',
    upiId: 'QR919838590070-0008@unionbankofindia',
    upiMerchantName: 'ANUJ ORGANIC AND NATURAL PRODUCT',
  });

  useEffect(() => {
    fetch('/api/admin/settings', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data?.settings) {
          setForm((prev) => ({ ...prev, ...json.data.settings }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) toast.success('Site settings saved');
    else toast.error('Failed to save settings');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store & Shipping Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2 max-w-3xl">
          <div>
            <label className="text-xs font-medium">Site Name</label>
            <Input value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium">Tagline</label>
            <Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <SingleImageUpload
              label="Store Logo (Auto WebP)"
              value={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
              folder="moringa-brand"
            />
          </div>
          <div className="sm:col-span-2">
            <SingleImageUpload
              label="Payment UPI QR Image (Auto WebP)"
              value={form.upiQrUrl}
              onChange={(url) => setForm({ ...form, upiQrUrl: url })}
              folder="moringa-brand"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Merchant UPI ID</label>
            <Input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium">UPI Merchant Name</label>
            <Input value={form.upiMerchantName} onChange={(e) => setForm({ ...form, upiMerchantName: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium">Announcement Bar Text</label>
            <Input value={form.announcementBar} onChange={(e) => setForm({ ...form, announcementBar: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium">Support Email</label>
            <Input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium">Support Phone</label>
            <Input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium">Address</label>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium">Free Shipping Above (₹)</label>
            <Input type="number" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} />
          </div>
          <div>
            <label className="text-xs font-medium">Flat Shipping Fee (₹)</label>
            <Input type="number" value={form.flatShippingFee} onChange={(e) => setForm({ ...form, flatShippingFee: Number(e.target.value) })} />
          </div>
          <div>
            <label className="text-xs font-medium">Default GST (%)</label>
            <Input type="number" value={form.defaultGstRate} onChange={(e) => setForm({ ...form, defaultGstRate: Number(e.target.value) })} />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-6 text-sm pt-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} />
              Show Announcement Bar
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} />
              Enable Cash on Delivery
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.razorpayEnabled} onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })} />
              Enable Razorpay Payments
            </label>
          </div>

          <div className="sm:col-span-2">
            <Button type="submit">Save Settings</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
