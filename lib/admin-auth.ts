import { cookies } from 'next/headers';
import crypto from 'crypto';

const ADMIN_COOKIE = 'denolion_admin';
const ADMIN_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function verifyAdminPassword(password: string): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  return password === adminPassword;
}

export async function setAdminSession(): Promise<void> {
  const store = await cookies();
  const token = createSignedToken();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_TTL_SECONDS,
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifySignedToken(token);
}

function createSignedToken(): string {
  const secret = process.env.ADMIN_PASSWORD || 'fallback';
  const expires = Date.now() + ADMIN_TTL_SECONDS * 1000;
  const payload = `${expires}`;
  const signature = hmacSha256(payload, secret);
  return `${payload}.${signature}`;
}

function verifySignedToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const expires = Number(parts[0]);
  if (Date.now() > expires) return false;
  const secret = process.env.ADMIN_PASSWORD || 'fallback';
  const expected = hmacSha256(parts[0], secret);
  return timingSafeEqual(parts[1], expected);
}

function hmacSha256(message: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(message)
    .digest('hex');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export { ADMIN_COOKIE };
