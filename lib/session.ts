import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';

const NAME = 'fqfx-owner', DAYS = 14;
const password = () => process.env.ORDERS_PASSWORD || '';
/** The owner's page stays shut until a password of at least 12 characters is set. */
export const canSignIn = () => password().length >= 12;
const hash = (s: string) => createHash('sha256').update(s).digest();
export const isPassword = (s: unknown) => canSignIn() && typeof s === 'string' && s.length < 200 && timingSafeEqual(hash(s), hash(password()));
// Signed with the password itself, so changing it signs out every device
const sign = (until: string) => createHmac('sha256', `fqfx-owner|${password()}`).update(until).digest();

export async function signIn() {
  const until = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(NAME, `${until}.${sign(until).toString('hex')}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/orders', maxAge: DAYS * 86400 });
}
export const signOut = async () => { (await cookies()).set(NAME, '', { path: '/orders', maxAge: 0 }); };
export async function isOwner() {
  const [until, mac] = ((await cookies()).get(NAME)?.value ?? '').split('.');
  if (!canSignIn() || !/^\d{13}$/.test(until ?? '') || !/^[0-9a-f]{64}$/.test(mac ?? '')) return false;
  return timingSafeEqual(Buffer.from(mac, 'hex'), sign(until)) && Number(until) > Date.now();
}
export async function visitorIp() {
  const h = await headers();
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}
