import { NextRequest, NextResponse } from 'next/server';
import { ZodError, type ZodSchema } from 'zod';
import { connectDB } from './db';
import { getCurrentAdmin, getCurrentUser } from './auth';
import { hasPermission, type Permission } from './rbac';
import { checkRateLimit } from './rate-limit';
import type { AdminActor, ApiResponse, CustomerActor } from '@/types';

export class AppError extends Error {
  statusCode: number;
  errors?: Record<string, string[]> | string[] | null;

  constructor(
    message: string,
    statusCode = 400,
    errors?: Record<string, string[]> | string[] | null
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors ?? null;
  }
}

export function apiSuccess<T>(
  data: T,
  message = 'Success',
  status = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      errors: null,
    },
    { status }
  );
}

export function apiError(
  message: string,
  status = 400,
  errors: Record<string, string[]> | string[] | null = null
): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
      errors,
    },
    { status }
  );
}

export interface ApiContext<TBody = unknown> {
  req: NextRequest;
  params: Record<string, string>;
  body: TBody;
  user: CustomerActor | null;
  admin: AdminActor | null;
}

export interface ApiHandlerOptions<TBody = unknown> {
  auth?: 'user' | 'admin' | 'optional-user' | 'none';
  permission?: Permission;
  schema?: ZodSchema<TBody>;
  rateLimit?: { limit: number; windowMs: number };
  skipDb?: boolean;
}

export function apiHandler<TBody = unknown>(
  options: ApiHandlerOptions<TBody>,
  handler: (ctx: ApiContext<TBody>) => Promise<NextResponse>
) {
  return async (
    req: NextRequest,
    routeContext?: { params?: Record<string, string> }
  ): Promise<NextResponse> => {
    try {
      if (options.rateLimit) {
        const ip =
          req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
          req.headers.get('x-real-ip') ||
          'unknown';
        const key = `${req.nextUrl.pathname}:${ip}`;
        const rl = checkRateLimit(key, options.rateLimit.limit, options.rateLimit.windowMs);
        if (!rl.allowed) {
          const res = apiError('Too many requests. Please try again shortly.', 429);
          res.headers.set('Retry-After', String(rl.retryAfterSeconds));
          res.headers.set('X-RateLimit-Remaining', '0');
          res.headers.set('X-RateLimit-Reset', String(Math.ceil(rl.resetAt / 1000)));
          return res;
        }
      }

      if (!options.skipDb) {
        await connectDB();
      }

      let user: CustomerActor | null = null;
      let admin: AdminActor | null = null;

      if (options.auth === 'user') {
        user = await getCurrentUser();
        if (!user) {
          return apiError('Authentication required', 401);
        }
      } else if (options.auth === 'optional-user') {
        user = await getCurrentUser();
      } else if (options.auth === 'admin') {
        admin = await getCurrentAdmin();
        if (!admin) {
          return apiError('Admin authentication required', 401);
        }
        if (options.permission && !hasPermission(admin.permissions, options.permission)) {
          return apiError('Insufficient permissions', 403);
        }
      }

      let body = undefined as TBody;
      if (options.schema) {
        const raw = await req.json().catch(() => null);
        if (raw === null) {
          return apiError('Invalid JSON request body', 400);
        }
        body = options.schema.parse(raw);
      }

      return await handler({
        req,
        params: routeContext?.params ?? {},
        body,
        user,
        admin,
      });
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'digest' in error &&
        (error as { digest?: string }).digest === 'DYNAMIC_SERVER_USAGE'
      ) {
        throw error;
      }

      if (error instanceof AppError) {
        return apiError(error.message, error.statusCode, error.errors ?? null);
      }

      if (error instanceof ZodError) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of error.issues) {
          const path = issue.path.join('.') || '_root';
          if (!fieldErrors[path]) fieldErrors[path] = [];
          fieldErrors[path].push(issue.message);
        }
        return apiError('Validation failed', 422, fieldErrors);
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: number }).code === 11000
      ) {
        return apiError('Duplicate record already exists', 409);
      }

      console.error('[API Error]', error);
      const message =
        process.env.NODE_ENV === 'production'
          ? 'Internal server error'
          : error instanceof Error
            ? error.message
            : 'Internal server error';
      return apiError(message, 500);
    }
  };
}
