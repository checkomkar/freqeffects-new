import { checkCustomer, priceOrder } from '@/lib/order';
import { razorpay } from '@/lib/razorpay';

/** Creates a Razorpay order. The items and address are saved in its notes, and copied to our order book once it is paid. */
export async function POST(req: Request) {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!id || !secret) return Response.json({ error: 'Online payment is not switched on yet.' }, { status: 503 });
  const body = await req.json().catch(() => null);
  const order = priceOrder(body?.lines);
  if (!order) return Response.json({ error: 'Something in your cart is no longer available. Remove it and add it again.' }, { status: 400 });
  const customer = checkCustomer(body?.customer);
  if (!customer) return Response.json({ error: 'Check your phone number, email and PIN code.' }, { status: 400 });

  // Razorpay allows 15 notes of 256 characters each
  const items = order.text.join(' | ').match(/[\s\S]{1,240}/g)!;
  if (items.length > 10) return Response.json({ error: 'This order is too large for online checkout. Send it to us as a message instead.' }, { status: 400 });
  const notes: Record<string, string> = {
    name: customer.name, phone: customer.phone, email: customer.email, address: customer.address,
    city: `${customer.city}, ${customer.state} ${customer.pin}`,
  };
  items.forEach((t, i) => { notes[`items_${i + 1}`] = t; });

  try {
    const rzp = await razorpay<{ id: string; amount: number }>('orders', {
      amount: order.total * 100, currency: 'INR', receipt: `fqfx_${Date.now()}`, notes,
      // Collect the money at once, whatever the dashboard is set to. Expiry times are in minutes.
      payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 60, manual_expiry_period: 7200, refund_speed: 'normal' } },
    });
    return Response.json({ orderId: rzp.id, amount: rzp.amount, key: id });
  } catch (e) {
    console.error('Razorpay order failed', e);
    return Response.json({ error: 'The payment service did not respond. You have not been charged. Try again in a minute.' }, { status: 502 });
  }
}
