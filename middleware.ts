import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_ACCESS_COOKIE,
  CUSTOMER_ACCESS_COOKIE,
  verifyAccessToken,
} from '@/lib/jwt';
import { hasPermission, PERMISSIONS, type Permission } from '@/lib/rbac';

const ADMIN_ROUTE_PERMISSIONS: Array<{ prefix: string; permission: Permission }> = [
  { prefix: '/admin/products', permission: PERMISSIONS.PRODUCTS_READ },
  { prefix: '/admin/categories', permission: PERMISSIONS.CATEGORIES_MANAGE },
  { prefix: '/admin/orders', permission: PERMISSIONS.ORDERS_READ },
  { prefix: '/admin/customers', permission: PERMISSIONS.CUSTOMERS_READ },
  { prefix: '/admin/coupons', permission: PERMISSIONS.COUPONS_MANAGE },
  { prefix: '/admin/reviews', permission: PERMISSIONS.REVIEWS_MODERATE },
  { prefix: '/admin/cms', permission: PERMISSIONS.CMS_MANAGE },
  { prefix: '/admin/mlm', permission: PERMISSIONS.MLM_READ },
  { prefix: '/admin/reports', permission: PERMISSIONS.REPORTS_VIEW },
  { prefix: '/admin/settings', permission: PERMISSIONS.SETTINGS_MANAGE },
  { prefix: '/admin/audit-logs', permission: PERMISSIONS.AUDIT_VIEW },
  { prefix: '/admin/staff-roles', permission: PERMISSIONS.STAFF_MANAGE },
  { prefix: '/admin/notifications', permission: PERMISSIONS.NOTIFICATIONS_VIEW },
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect Customer Account Routes (/account/*)
  if (pathname.startsWith('/account')) {
    const token = req.cookies.get(CUSTOMER_ACCESS_COOKIE)?.value;
    const payload = token ? await verifyAccessToken(token) : null;
    if (!payload || payload.actorType !== 'user') {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Protect Admin API Routes (/api/admin/*)
  if (pathname.startsWith('/api/admin')) {
    if (pathname === '/api/admin/auth/login' || pathname === '/api/admin/auth/refresh') {
      return NextResponse.next();
    }
    const token = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
    const payload = token ? await verifyAccessToken(token) : null;
    if (!payload || payload.actorType !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin authentication required', data: null, errors: null },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Protect Admin UI Routes (/admin/* except /admin/login)
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }
    const token = req.cookies.get(ADMIN_ACCESS_COOKIE)?.value;
    const payload = token ? await verifyAccessToken(token) : null;
    if (!payload || payload.actorType !== 'admin') {
      const loginUrl = new URL('/admin/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const matched = ADMIN_ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.prefix));
    if (matched && !hasPermission(payload.permissions, matched.permission)) {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/api/admin/:path*'],
};
