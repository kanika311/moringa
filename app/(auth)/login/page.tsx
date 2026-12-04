'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';

function getSafeRedirect(raw: string | null, fallback = '/account/profile'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return fallback;
}

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTarget = getSafeRedirect(sp.get('redirect'), '/account/profile');

  // If the customer already has a valid/refreshed session, redirect immediately
  useEffect(() => {
    if (!authLoading && user) {
      window.location.replace(redirectTarget);
    }
  }, [authLoading, user, redirectTarget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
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
        toast.error(json?.message || 'Login failed. Please check your credentials.');
        return;
      }

      await refreshUser();
      toast.success('Welcome back!');
      router.refresh();
      window.location.assign(redirectTarget);
    } catch {
      toast.error('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-moringa-900">Welcome Back</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sign in to manage orders, wallet, and your Wellness Partner tree
        </p>
      </div>
      <Input
        type="email"
        required
        placeholder="Email address"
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
      <div className="flex justify-end">
        <Link href="/forgot" className="text-xs text-moringa-700 hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Signing in...' : 'Sign In'}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        New to Moringa Pure?{' '}
        <Link
          href={
            sp.get('redirect')
              ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
              : '/register'
          }
          className="font-semibold text-moringa-700 hover:underline"
        >
          Create Account
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
