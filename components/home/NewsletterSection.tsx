'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Leaf } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail('');
    toast.success('Subscribed to Moringa Pure harvest & wellness updates!');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <MotionReveal>
        <div className="rounded-3xl border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F1F8E9] px-4 py-10 text-center text-[#0F172A] shadow-lg sm:px-12 sm:py-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#BFDBFE] bg-white text-[#0057D9] shadow-sm">
            <Leaf className="h-6 w-6 text-[#2F5D3A]" />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-[#083A87] sm:text-4xl">
            Fresh Harvest Notes &amp; Member Offers
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#1E293B]">
            Subscribe for seasonal batch alerts, moringa recipes, and Wellness Partner updates.
          </p>

          {submitted ? (
            <p className="mt-6 text-base font-bold text-[#0057D9]">
              Thank you for joining! Watch your inbox for our latest harvest updates.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 flex-1 rounded-full border border-[#93C5FD] bg-white px-5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0057D9]"
              />
              <button
                type="submit"
                className="h-12 rounded-full bg-[#0057D9] px-7 text-sm font-bold text-white shadow-sm transition hover:bg-[#083A87]"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </MotionReveal>
    </section>
  );
}
