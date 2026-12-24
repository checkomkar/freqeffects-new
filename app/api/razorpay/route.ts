import { after } from 'next/server';
import { sendNewOrderEmails } from '@/lib/email';
import { hasOrders, saveOrder } from '@/lib/orders';
import { signedBy } from '@/lib/razorpay';

/** Razorpay calls this when an order is paid, so it is saved even if the buyer closes the page. An error reply makes Razorpay try again. */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !hasOrders()) return new Response('Not set up', { status: 503 });
  const text = await req.text();
  if (!signedBy(secret, text, req.headers.get('x-razorpay-signature'))) return new Response('Bad signature', { status: 400 });
  const { event, payload } = JSON.parse(text);
  if (event !== 'order.paid') return new Response('Ignored');
  try {
    const order = await saveOrder(payload.order.entity, payload.payment?.entity?.id ?? null);
    if (order) after(() => sendNewOrderEmails(order));
    return new Response(order ? 'Saved' : 'Not from this shop');
  } catch (e) {
    console.error('Order not saved', payload?.order?.entity?.id, e);
    return new Response('Try again', { status: 500 });
  }
}
