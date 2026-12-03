import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { FAQ } from '@/models/FAQ';
import { Page } from '@/models/Page';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  if (params.slug === 'faq') return { title: 'Frequently Asked Questions' };
  await connectDB();
  const page = await Page.findOne({ slug: params.slug, isPublished: true }).lean();
  if (!page) return { title: 'Page Not Found' };
  return { title: page.seoTitle || page.title, description: page.seoDescription };
}

export default async function CmsStaticPage({
  params,
}: {
  params: { slug: string };
}) {
  await connectDB();

  if (params.slug === 'faq') {
    const faqs = await FAQ.find({ isActive: true }).sort({ order: 1 }).lean();
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-moringa-900">
          Frequently Asked Questions
        </h1>
        <div className="mt-8 space-y-4">
          {faqs.map((faq) => (
            <div key={faq._id.toString()} className="rounded-2xl border bg-card p-5 shadow-sm">
              <h2 className="font-semibold text-moringa-900">{faq.question}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const page = await Page.findOne({ slug: params.slug, isPublished: true }).lean();
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-moringa-900">{page.title}</h1>
      <div
        className="prose prose-green mt-6 max-w-none rounded-2xl border bg-card p-6 sm:p-8"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </div>
  );
}
