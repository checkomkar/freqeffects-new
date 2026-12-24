import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/** Checks a signature made by Razorpay: hex HMAC-SHA256. */
export function signedBy(secret: string, text: string, signature: unknown) {
  if (typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac('sha256', secret).update(text).digest(), Buffer.from(signature, 'hex'));
}

export async function razorpay<T>(path: string, body?: object): Promise<T> {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? 'POST' : 'GET', cache: 'no-store', body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path.split('?')[0]} ${res.status} ${await res.text().catch(() => '')}`);
  return res.json();
}
