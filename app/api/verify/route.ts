import { createHmac, timingSafeEqual } from 'node:crypto';

/** Confirms that a payment result really came from Razorpay. */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const b = await req.json().catch(() => null);
  const parts = [b?.razorpay_order_id, b?.razorpay_payment_id, b?.razorpay_signature];
  if (!secret || !parts.every((p) => typeof p === 'string' && p.length < 200)) return Response.json({ ok: false }, { status: 400 });
  const expected = createHmac('sha256', secret).update(`${parts[0]}|${parts[1]}`).digest();
  const given = Buffer.from(parts[2], 'hex');
  const ok = given.length === expected.length && timingSafeEqual(given, expected);
  return Response.json({ ok }, { status: ok ? 200 : 400 });
}
