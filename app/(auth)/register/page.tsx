'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';

function RegisterForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    referralCode: sp.get('ref') || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || 'Registration failed');
        return;
      }
      await refreshUser();
      toast.success('Account created! Welcome to Moringa Pure.');
      router.push(sp.get('redirect') || '/account/mlm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-moringa-900">Join Moringa Pure</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Shop organic moringa & activate your referral partner code
        </p>
      </div>
      <Input
        required
        placeholder="Full Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <Input
        type="email"
        required
        placeholder="Email address"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <Input
        placeholder="Phone Number"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <Input
        type="password"
        required
        minLength={8}
        placeholder="Password (min 8 characters)"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      <div>
        <label className="text-xs font-medium text-muted-foreground">
          Sponsor Referral Code (Optional)
        </label>
        <Input
          placeholder="e.g. MRGDEMO1"
          value={form.referralCode}
          onChange={(e) => setForm({ ...form, referralCode: e.target.value.toUpperCase() })}
          className="mt-1 uppercase"
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creating Account...' : 'Create Account'}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-moringa-700 hover:underline">
          Sign In
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-sm">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
