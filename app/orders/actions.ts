'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { hasEmail, sendEmail, sendNewOrderEmails } from '@/lib/email';
import { allowed, getOrder, knownOrders, saveOrder, updateOrder } from '@/lib/orders';
import { razorpay } from '@/lib/razorpay';
import { isOwner, isPassword, signIn, signOut, visitorIp } from '@/lib/session';
import { checkUpdate, parseOrderNo, type RazorpayOrder } from '@/lib/tracking';

export type Result = { ok: boolean; text: string } | null;
const signedOut: Result = { ok: false, text: 'You have been signed out. Reload the page and sign in again.' };

export async function login(_: Result, f: FormData): Promise<Result> {
  if (!(await allowed('login', await visitorIp(), 10))) return { ok: false, text: 'Too many tries. Wait 15 minutes, then try again.' };
  if (!isPassword(f.get('password'))) return { ok: false, text: 'That password is not right.' };
  await signIn();
  redirect('/orders');
}
export async function logout() { await signOut(); redirect('/orders'); }

export async function save(_: Result, f: FormData): Promise<Result> {
  if (!(await isOwner())) return signedOut;
  const number = parseOrderNo(f.get('number')), u = checkUpdate(f.get('status'), f.get('courier'), f.get('tracking'));
  if ('error' in u) return { ok: false, text: u.error! };
  const before = number && (await getOrder(number));
  if (!before) return { ok: false, text: 'This order was not found.' };
  const order = (await updateOrder(before.number, u.status, u.courier, u.tracking, String(f.get('note') ?? '').trim().slice(0, 1000) || null))!;
  let text = 'Saved.', ok = true;
  if (order.status === 'shipped' && !order.shipped_email_at) {
    ok = await sendEmail('shipped', order);
    text = ok ? 'Saved. The buyer has been emailed the tracking number.' : hasEmail() ? 'Saved, but the email did not send. Try “Email tracking number”.' : 'Saved. Email is not set up yet, so send the buyer the tracking number yourself.';
  } else if (order.status === 'shipped' && order.tracking !== before.tracking) text = 'Saved. The tracking number changed, so email it to the buyer again.';
  revalidatePath('/orders');
  return { ok, text };
}

export async function email(_: Result, f: FormData): Promise<Result> {
  if (!(await isOwner())) return signedOut;
  const number = parseOrderNo(f.get('number')), order = number && (await getOrder(number)), kind = f.get('kind') === 'shipped' ? 'shipped' : 'confirm';
  if (!order || (kind === 'shipped' && !(order.courier && order.tracking))) return { ok: false, text: 'Save the courier and tracking number first.' };
  const ok = await sendEmail(kind, order, true);
  revalidatePath('/orders');
  return { ok, text: ok ? `Sent to ${order.email}.` : hasEmail() ? 'The email did not send. Try again in a minute.' : 'Email is not set up yet.' };
}

/** A safety net: looks through the latest 100 Razorpay orders for paid ones that are missing here. */
export async function findMissing(): Promise<Result> {
  if (!(await isOwner())) return signedOut;
  try {
    const { items } = await razorpay<{ items: RazorpayOrder[] }>('orders?count=100');
    const paid = items.filter((o) => o.status === 'paid'), known = await knownOrders(paid.map((o) => o.id));
    let added = 0;
    for (const o of paid.filter((x) => !known.has(x.id)).reverse()) {
      const pays = await razorpay<{ items: { id: string; status: string }[] }>(`orders/${o.id}/payments`);
      const order = await saveOrder(o, pays.items.find((x) => x.status === 'captured')?.id ?? null);
      if (order) { added++; await sendNewOrderEmails(order); }
    }
    revalidatePath('/orders');
    return { ok: true, text: added ? `Added ${added} missing ${added === 1 ? 'order' : 'orders'}.` : 'Nothing is missing.' };
  } catch (e) { console.error('Razorpay check failed', e); return { ok: false, text: 'Razorpay did not respond. Try again in a minute.' }; }
}
