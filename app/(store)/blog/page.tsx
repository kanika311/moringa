import React from 'react';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Blog } from '@/models/Blog';

export const dynamic = 'force-dynamic';

export default async function BlogListPage() {
  await connectDB();
  const posts = await Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).lean();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-moringa-900">Moringa Wellness Journal</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Evidence-backed guides on moringa nutrition, recipes, and holistic health.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post._id.toString()}
            href={`/blog/${post.slug}`}
            className="overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage || '/images/placeholder-product.svg'}
              alt={post.title}
              className="h-48 w-full object-cover"
            />
            <div className="p-5">
              <span className="text-xs font-semibold uppercase text-moringa-700">
                {post.category}
              </span>
              <h2 className="mt-1 text-lg font-bold">{post.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
