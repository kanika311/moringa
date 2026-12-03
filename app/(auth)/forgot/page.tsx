'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (res.ok) {
        setSent(true);
        toast.success(json.message);
      } else {
        toast.error(json.message || 'Request failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-moringa-900">Forgot Password</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Enter your email to receive a password reset link
        </p>
      </div>
      {sent ? (
        <p className="rounded-xl bg-moringa-50 p-4 text-center text-sm text-moringa-800">
          If an account exists with {email}, a reset link has been sent.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>
      )}
      <p className="text-center text-xs">
        <Link href="/login" className="text-moringa-700 hover:underline">
          Back to Login
        </Link>
      </p>
    </div>
  );
}
