import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

const MIME_MAP: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

export async function GET(
  _req: NextRequest,
  context: { params: { slug: string[] } }
) {
  const parts = context.params.slug || [];
  if (parts.length === 0 || parts.some((p) => p.includes('..') || p.includes('/') || p.includes('\\'))) {
    return new NextResponse('Invalid path', { status: 400 });
  }

  const baseDir = path.resolve(process.cwd(), 'public', 'uploads');
  const filePath = path.resolve(baseDir, ...parts);
  if (!filePath.startsWith(baseDir) || !fs.existsSync(filePath)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'image/webp';
  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
