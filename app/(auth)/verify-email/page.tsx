'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

function VerifyEmailInner() {
  const sp = useSearchParams();
  const token = sp.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token missing.');
      return;
    }
    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (r) => {
        const json = await r.json();
        if (r.ok) {
          setStatus('success');
          setMessage('Your email has been verified!');
        } else {
          setStatus('error');
          setMessage(json.message || 'Invalid or expired link.');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Verification request failed.');
      });
  }, [token]);

  return (
    <div className="py-4 text-center space-y-4">
      {status === 'success' && <CheckCircle2 className="mx-auto h-12 w-12 text-moringa-700" />}
      {status === 'error' && <XCircle className="mx-auto h-12 w-12 text-red-500" />}
      <h1 className="text-xl font-bold text-moringa-900">Email Verification</h1>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Link href="/login" className="inline-block">
        <Button>Continue to Login</Button>
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-sm">Verifying...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
