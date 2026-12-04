'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { MotionReveal } from './MotionReveal';

export interface FaqAccordionItem {
  _id: string;
  question: string;
  answer: string;
}

const FALLBACK_FAQS: FaqAccordionItem[] = [
  {
    _id: 'faq-1',
    question: 'Is Moringa Pure shade-dried and FSSAI registered?',
    answer:
      'Yes. All products are processed by Anuj Organic & Natural Product (Ghazipur, UP) under FSSAI Registration No. 22724405000059 using low-temperature shade drying below 40°C.',
  },
  {
    _id: 'faq-2',
    question: 'How does the Wellness Partner program work?',
    answer:
      'Every registered customer receives a referral code and QR link. When referred friends purchase BV-eligible products, commissions credit automatically to your wallet across up to 5 levels.',
  },
  {
    _id: 'faq-3',
    question: 'What payment methods are supported?',
    answer:
      'You can pay via Scan & Pay UPI QR (Union Bank / GPay / PhonePe / BHIM), Razorpay, Cash on Delivery (COD), or your earned Partner Wallet balance.',
  },
];

export function FaqAccordionSection({ faqs }: { faqs: FaqAccordionItem[] }) {
  const items = faqs.length > 0 ? faqs : FALLBACK_FAQS;
  const [openId, setOpenId] = useState<string>(items[0]?._id || '');

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057D9]">
              Common Questions
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>
          <Link
            href="/pages/faq"
            className="text-sm font-bold text-[#0057D9] underline-offset-4 hover:text-[#083A87] hover:underline"
          >
            All FAQs →
          </Link>
        </div>

        <div className="mt-8 space-y-3">
          {items.map((faq) => {
            const isOpen = openId === faq._id;
            return (
              <div
                key={faq._id}
                className="overflow-hidden rounded-2xl border border-[#BFDBFE]/80 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : faq._id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F8FAFC]"
                >
                  <span className="font-serif text-lg font-semibold text-[#0F172A]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#0057D9] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#DBEAFE] bg-[#F4F8FD] px-6 py-4 text-sm leading-relaxed text-[#1E293B] sm:text-base">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </MotionReveal>
    </section>
  );
}
