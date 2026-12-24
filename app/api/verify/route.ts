import { after } from 'next/server';
import { sendNewOrderEmails } from '@/lib/email';
import { hasOrders, saveOrder } from '@/lib/orders';
import { razorpay, signedBy } from '@/lib/razorpay';
import { orderNo, type RazorpayOrder } from '@/lib/tracking';

/** Confirms that a payment result really came from Razorpay, then saves the order so the buyer sees its number at once. */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const b = await req.json().catch(() => null);
  const [orderId, paymentId] = [b?.razorpay_order_id, b?.razorpay_payment_id];
  if (!secret || ![orderId, paymentId].every((p) => typeof p === 'string' && /^\w{5,60}$/.test(p)) || !signedBy(secret, `${orderId}|${paymentId}`, b.razorpay_signature)) return Response.json({ ok: false }, { status: 400 });
  // The payment is good from here on. If saving fails, Razorpay's own message to /api/razorpay saves it instead.
  let number: string | undefined;
  if (hasOrders()) try {
    const order = await saveOrder(await razorpay<RazorpayOrder>(`orders/${orderId}`), paymentId);
    if (order) { number = orderNo(order.number); after(() => sendNewOrderEmails(order)); }
  } catch (e) { console.error('Order not saved yet', orderId, e); }
  return Response.json({ ok: true, number });
}
