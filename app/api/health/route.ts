import os from 'os';
import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  const start = Date.now();
  const mem = process.memoryUsage();
  const basePayload = {
    uptimeSeconds: Math.round(process.uptime()),
    instance: process.env.HOSTNAME || os.hostname(),
    memoryMb: {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
    },
    timestamp: new Date().toISOString(),
  };

  // Fast liveness probe (?mode=live)
  if (mode === 'live') {
    return NextResponse.json(
      {
        success: true,
        message: 'Alive',
        data: { status: 'ok', mode: 'live', ...basePayload },
        errors: null,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  }

  // Full readiness probe (verifies MongoDB connectivity & latency for load balancers)
  try {
    await connectDB();
    await mongoose.connection.db?.admin().ping();
    const dbLatencyMs = Date.now() - start;

    return NextResponse.json(
      {
        success: true,
        message: 'Healthy',
        data: {
          status: 'ok',
          mode: 'ready',
          database: 'connected',
          dbLatencyMs,
          ...basePayload,
        },
        errors: null,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: 'Service unhealthy',
        data: {
          status: 'degraded',
          mode: 'ready',
          database: 'disconnected',
          error: err instanceof Error ? err.message : 'Database ping failed',
          ...basePayload,
        },
        errors: null,
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  }
}
