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
        <div className="rounded-3xl border border-[#DDE8D0] bg-gradient-to-br from-[#2F5D3A] to-[#1B2A1F] px-6 py-14 text-center text-[#FBF7EC] shadow-xl sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#8DBF5A]/20 text-[#8DBF5A]">
            <Leaf className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold sm:text-4xl">
            Fresh Harvest Notes &amp; Member Offers
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#DDE8D0]">
            Subscribe for seasonal batch alerts, moringa recipes, and Wellness Partner updates.
          </p>

          {submitted ? (
            <p className="mt-6 text-base font-semibold text-[#8DBF5A]">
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
                className="h-12 flex-1 rounded-full border border-white/20 bg-[#FBF7EC] px-5 text-sm text-[#1B2A1F] placeholder:text-[#1B2A1F]/50 focus:outline-none focus:ring-2 focus:ring-[#8DBF5A]"
              />
              <button
                type="submit"
                className="h-12 rounded-full bg-[#8DBF5A] px-7 text-sm font-bold text-[#1B2A1F] transition hover:bg-[#DDE8D0]"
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
