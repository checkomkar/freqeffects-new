'use server';
import { allowed, findForBuyer, hasOrders } from '@/lib/orders';
import { visitorIp } from '@/lib/session';
import { orderNo, parseOrderNo, phone10, trackingUrl, type Status } from '@/lib/tracking';

export type Found = { error: string } | { id: string; status: Status; items: string[]; placed: string; shipped: string; delivered: string; courier: string | null; tracking: string | null; url: string | null } | null;
const day = (d: Date | null) => d?.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }) ?? '';

/** Shows only what the buyer needs: never the name, address, email or phone number. */
export async function findOrder(_: Found, f: FormData): Promise<Found> {
  if (!hasOrders()) return { error: 'Tracking is not open yet. Contact us with your payment ID and we will tell you where your order is.' };
  const number = parseOrderNo(f.get('order')), phone = phone10(f.get('phone'));
  if (!number) return { error: 'Check the order number. It looks like FQ-1001.' };
  if (!phone) return { error: 'Enter the 10-digit mobile number you used for the order.' };
  try {
    if (!(await allowed('track', await visitorIp(), 20))) return { error: 'Too many tries. Wait 15 minutes, then try again.' };
    const o = await findForBuyer(number, phone);
    if (!o) return { error: 'No order matches that order number and mobile number. Check both, or contact us.' };
    const sent = o.status === 'shipped' || o.status === 'delivered';
    return { id: orderNo(o.number), status: o.status, items: o.items, placed: day(o.placed_at), shipped: sent ? day(o.shipped_at) : '', delivered: day(o.delivered_at), courier: sent ? o.courier : null, tracking: sent ? o.tracking : null, url: sent ? trackingUrl(o.courier, o.tracking) : null };
  } catch (e) { console.error('Tracking failed', e); return { error: 'We could not look that up just now. Try again in a minute.' }; }
}
