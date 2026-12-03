import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

export const CUSTOMER_ACCESS_COOKIE = 'moringa_access';
export const CUSTOMER_REFRESH_COOKIE = 'moringa_refresh';
export const ADMIN_ACCESS_COOKIE = 'moringa_admin_access';
export const ADMIN_REFRESH_COOKIE = 'moringa_admin_refresh';

export interface AccessTokenPayload extends JWTPayload {
  sub: string;
  email: string;
  name: string;
  actorType: 'user' | 'admin';
  roleName?: string;
  permissions?: string[];
  referralCode?: string;
}

export interface RefreshTokenPayload extends JWTPayload {
  sub: string;
  actorType: 'user' | 'admin';
  tokenVersion: number;
}

function getAccessSecret(): Uint8Array {
  const secret = process.env.JWT_ACCESS_SECRET || 'dev-access-secret-moringa-store-32-chars-minimum';
  return new TextEncoder().encode(secret);
}

function getRefreshSecret(): Uint8Array {
  const secret = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-moringa-store-32-chars-minimum';
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(payload: AccessTokenPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getAccessSecret());
}

export async function signRefreshToken(payload: RefreshTokenPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getRefreshSecret());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    return payload as AccessTokenPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    return payload as RefreshTokenPayload;
  } catch {
    return null;
  }
}
