'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface KycRecord {
  status: 'pending' | 'approved' | 'rejected';
  panNumber: string;
  aadhaarLast4: string;
  bankAccountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  panImageUrl: string;
  aadhaarImageUrl: string;
  bankProofUrl: string;
  rejectionReason?: string;
}

export default function KycPage() {
  const [kyc, setKyc] = useState<KycRecord | null>(null);
  const [form, setForm] = useState({
    panNumber: '',
    aadhaarLast4: '',
    bankAccountNumber: '',
    ifscCode: '',
    accountHolderName: '',
    panImageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    aadhaarImageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    bankProofUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/mlm/kyc', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data?.kyc) {
          setKyc(json.data.kyc);
          setForm(json.data.kyc);
        }
      })
      .catch(() => {});
  }, []);

  const handleUpload = async (field: 'panImageUrl' | 'aadhaarImageUrl' | 'bankProofUrl', file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'moringa-kyc');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok && json.data?.url) {
      setForm((prev) => ({ ...prev, [field]: json.data.url }));
      toast.success('Document uploaded');
    } else {
      toast.error(json.message || 'Upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/mlm/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        setKyc(json.data.kyc);
        toast.success('KYC submitted for admin review');
      } else {
        toast.error(json.message || 'KYC submission failed');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Partner KYC Verification</CardTitle>
        {kyc && (
          <Badge
            variant={
              kyc.status === 'approved'
                ? 'success'
                : kyc.status === 'rejected'
                  ? 'destructive'
                  : 'warning'
            }
          >
            {kyc.status.toUpperCase()}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {kyc?.rejectionReason && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            Rejection Reason: {kyc.rejectionReason}
          </p>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 max-w-2xl">
          <Input
            required
            placeholder="PAN Number (10 chars)"
            value={form.panNumber}
            onChange={(e) => setForm({ ...form, panNumber: e.target.value.toUpperCase() })}
          />
          <Input
            required
            maxLength={4}
            placeholder="Aadhaar Last 4 Digits"
            value={form.aadhaarLast4}
            onChange={(e) => setForm({ ...form, aadhaarLast4: e.target.value })}
          />
          <Input
            required
            placeholder="Account Holder Name"
            value={form.accountHolderName}
            onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })}
          />
          <Input
            required
            placeholder="Bank Account Number"
            value={form.bankAccountNumber}
            onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })}
          />
          <Input
            required
            placeholder="IFSC Code"
            value={form.ifscCode}
            onChange={(e) => setForm({ ...form, ifscCode: e.target.value.toUpperCase() })}
          />

          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3 text-xs">
            <div>
              <label className="font-medium">PAN Proof</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && handleUpload('panImageUrl', e.target.files[0])
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium">Aadhaar Proof</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && handleUpload('aadhaarImageUrl', e.target.files[0])
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium">Bank Passbook / Cheque</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && handleUpload('bankProofUrl', e.target.files[0])
                }
                className="mt-1"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Submitting...' : 'Submit KYC Details'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
