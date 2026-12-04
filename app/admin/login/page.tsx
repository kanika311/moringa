'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const rawText = await res.text();
      let json: { message?: string } | null = null;
      try {
        json = rawText ? (JSON.parse(rawText) as { message?: string }) : null;
      } catch {
        json = null;
      }
      if (!res.ok) {
        toast.error(json?.message || 'Invalid admin credentials');
        return;
      }
      toast.success('Welcome to Moringa Admin');
      router.refresh();
      window.location.assign('/admin/dashboard');
    } catch {
      toast.error('Unable to reach admin portal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-moringa-900 px-4">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 shadow-2xl space-y-6">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.jpg"
            alt="Admin Logo"
            className="mx-auto h-16 w-16 rounded-full object-cover shadow-md border border-moringa-200"
          />
          <h1 className="mt-3 text-2xl font-bold text-moringa-900 dark:text-white">
            Admin Control Portal
          </h1>
          <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-moringa-700" />
            RBAC Protected Staff Sign-In
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            required
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Authenticating...' : 'Sign In to Admin'}
          </Button>
        </form>
      </div>
    </div>
  );
}
