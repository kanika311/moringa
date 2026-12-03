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
    <section className="rounded-3xl bg-gradient-to-r from-royal-800 via-royal-700 to-moringa-700 px-6 py-14 text-center text-white shadow-xl sm:px-12">
      <h2 className="text-3xl font-extrabold sm:text-4xl">
        Join the Blue-Green Wellness Movement
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-base text-blue-100 sm:text-lg">
        Receive organic harvest updates, nutrition guides, exclusive discount coupons, and partner tips.
      </p>
      {submitted ? (
        <p className="mt-6 text-base font-bold text-moringa-200">
          Thank you for subscribing! Check your inbox for your welcome coupon.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <Input
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 bg-white text-base text-foreground"
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 bg-moringa-500 px-7 text-base font-bold text-white hover:bg-moringa-400"
          >
            Subscribe
          </Button>
        </form>
      )}
    </section>
  );
}
