'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail('');
    toast.success('Subscribed to Moringa Pure wellness updates!');
  };

  return (
    <section className="rounded-3xl bg-gradient-to-r from-royal-800 via-royal-700 to-moringa-700 px-6 py-12 text-center text-white shadow-lg sm:px-12">
      <h2 className="text-2xl font-bold sm:text-3xl">
        Join the Blue-Green Wellness Movement
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-blue-100">
        Receive organic harvest updates, nutrition guides, exclusive discount coupons, and partner tips.
      </p>
      {submitted ? (
        <p className="mt-5 text-sm font-semibold text-moringa-200">
          Thank you for subscribing! Check your inbox for your welcome coupon.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
        >
          <Input
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white text-foreground"
          />
          <Button type="submit" className="bg-moringa-500 text-white hover:bg-moringa-400">
            Subscribe
          </Button>
        </form>
      )}
    </section>
  );
}
