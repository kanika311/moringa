import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Blog } from '@/models/Blog';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  await connectDB();
  const post = await Blog.findOne({ slug: params.slug, isPublished: true }).lean();
  if (!post) return { title: 'Article Not Found' };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  await connectDB();
  const post = await Blog.findOne({ slug: params.slug, isPublished: true }).lean();
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/blog" className="text-sm font-medium text-moringa-700 hover:underline">
        ← Back to Wellness Journal
      </Link>
      <span className="mt-4 block text-xs font-semibold uppercase tracking-wider text-moringa-700">
        {post.category}
      </span>
      <h1 className="mt-2 text-3xl font-extrabold text-moringa-900 sm:text-4xl">
        {post.title}
      </h1>
      <p className="mt-2 text-xs text-muted-foreground">
        By {post.authorName} • {new Date(post.publishedAt).toLocaleDateString('en-IN')}
      </p>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={post.coverImage || '/images/placeholder-product.svg'}
        alt={post.title}
        className="mt-6 h-72 w-full rounded-3xl object-cover"
      />

      <div
        className="prose prose-green mt-8 max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}
