import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  CUSTOMER_ACCESS_COOKIE,
  CUSTOMER_REFRESH_COOKIE,
  type AccessTokenPayload,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from './jwt';
import { connectDB } from './db';
import type { AdminActor, CustomerActor } from '@/types';

function shouldUseSecureCookie(req?: Request): boolean {
  if (req) {
    const forwardedProto = req.headers.get('x-forwarded-proto');
    if (forwardedProto) {
      return forwardedProto.split(',')[0].trim() === 'https';
    }
    try {
      const url = new URL(req.url);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
        return false;
      }
      return url.protocol === 'https:';
    } catch {
      // Fallback below
    }
  }
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
  if (appUrl.startsWith('http://')) return false;
  return process.env.NODE_ENV === 'production' && appUrl.startsWith('https://');
}

export function setCustomerCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string,
  req?: Request
) {
  const secure = shouldUseSecureCookie(req);
  response.cookies.set(CUSTOMER_ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 15,
  });
  response.cookies.set(CUSTOMER_REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearCustomerCookies(response: NextResponse) {
  response.cookies.delete(CUSTOMER_ACCESS_COOKIE);
  response.cookies.delete(CUSTOMER_REFRESH_COOKIE);
}

export function setAdminCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string,
  req?: Request
) {
  const secure = shouldUseSecureCookie(req);
  response.cookies.set(ADMIN_ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 15,
  });
  response.cookies.set(ADMIN_REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminCookies(response: NextResponse) {
  response.cookies.delete(ADMIN_ACCESS_COOKIE);
  response.cookies.delete(ADMIN_REFRESH_COOKIE);
}

export async function issueCustomerTokens(user: {
  _id: { toString(): string };
  email: string;
  name: string;
  referralCode: string;
  tokenVersion?: number;
}) {
  const accessToken = await signAccessToken({
    sub: user._id.toString(),
    email: user.email,
    name: user.name,
    actorType: 'user',
    referralCode: user.referralCode,
  });
  const refreshToken = await signRefreshToken({
    sub: user._id.toString(),
    actorType: 'user',
    tokenVersion: user.tokenVersion ?? 0,
  });
  return { accessToken, refreshToken };
}

export async function issueAdminTokens(admin: {
  _id: { toString(): string };
  email: string;
  name: string;
  roleName: string;
  permissions: string[];
  tokenVersion?: number;
}) {
  const accessToken = await signAccessToken({
    sub: admin._id.toString(),
    email: admin.email,
    name: admin.name,
    actorType: 'admin',
    roleName: admin.roleName,
    permissions: admin.permissions,
  });
  const refreshToken = await signRefreshToken({
    sub: admin._id.toString(),
    actorType: 'admin',
    tokenVersion: admin.tokenVersion ?? 0,
  });
  return { accessToken, refreshToken };
}

export async function getCurrentUser(): Promise<CustomerActor | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(CUSTOMER_ACCESS_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload || payload.actorType !== 'user' || !payload.sub) {
    return null;
  }

  return {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
    referralCode: payload.referralCode || '',
    actorType: 'user',
  };
}

export async function getCurrentAdmin(): Promise<AdminActor | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_ACCESS_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload || payload.actorType !== 'admin' || !payload.sub) {
    return null;
  }

  // Re-verify active admin & live role permissions from DB
  await connectDB();
  const { Admin } = await import('@/models/Admin');
  const admin = await Admin.findById(payload.sub).populate('roleId').lean();
  if (!admin || !admin.isActive) return null;

  const roleDoc = admin.roleId as unknown as {
    _id: { toString(): string };
    name: string;
    permissions: string[];
  } | null;

  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    roleId: roleDoc?._id?.toString() || '',
    roleName: roleDoc?.name || payload.roleName || 'Staff',
    permissions: roleDoc?.permissions || payload.permissions || [],
    actorType: 'admin',
  };
}

export { verifyAccessToken, verifyRefreshToken };
export type { AccessTokenPayload };
