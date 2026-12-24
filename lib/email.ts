import 'server-only';
import { markEmailed, type EmailKind, type Order } from './orders';
import { rupees, site } from './site';
import { orderNo, trackingUrl } from './tracking';

export const hasEmail = () => Boolean(process.env.RESEND_API_KEY);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const p = (s: string) => `<p style="margin:0 0 16px">${s}</p>`;
const list = (o: Order) => `<ul style="margin:0 0 16px;padding-left:20px">${o.items.map((i) => `<li style="margin:0 0 6px">${esc(i)}</li>`).join('')}</ul>`;
const button = (href: string, label: string) => p(`<a href="${esc(href)}" style="display:inline-block;background:#d3101a;color:#fff;padding:12px 22px;border-radius:99px;text-decoration:none;font-weight:600">${label}</a>`);
const page = (title: string, body: string) => `<!doctype html><html lang="en-IN"><body style="margin:0;background:#efefef;padding:24px 12px;font:16px/1.55 Arial,Helvetica,sans-serif;color:#000"><div style="max-width:560px;margin:0 auto;background:#fff"><div style="background:#000;color:#fff;padding:20px 28px;font-size:20px;font-weight:700">FreqEffects</div><div style="padding:28px"><h1 style="font-size:26px;line-height:1.2;margin:0 0 18px">${title}</h1>${body}</div></div></body></html>`;

function write(kind: EmailKind, o: Order) {
  const no = orderNo(o.number), track = `${site.url}/track?order=${no}`, first = o.name.trim().split(/\s+/)[0], total = rupees(o.amount / 100);
  if (kind === 'owner') return {
    subject: `New order ${no}: ${total}`,
    html: page(`New order ${no}`, p(`${esc(o.name)} paid ${total}.`) + list(o) + p(`${esc(o.address).replace(/\n/g, '<br>')}<br>${esc(o.city)}<br>${o.phone}`) + button(`${site.url}/orders`, 'Open your orders')),
    text: `${o.name} paid ${total}.\n\n${o.items.map((i) => `- ${i}`).join('\n')}\n\n${o.address}\n${o.city}\n${o.phone}\n\n${site.url}/orders`,
  };
  if (kind === 'confirm') return {
    subject: `Order ${no} confirmed`,
    html: page(`Thank you, ${esc(first)}`, p(`We have your order <strong>${no}</strong> and your payment of ${total}. We will build and test your cables and send them in ${site.dispatchDays}.`) + list(o) + p(`Delivering to:<br>${esc(o.name)}<br>${esc(o.address).replace(/\n/g, '<br>')}<br>${esc(o.city)}`) + button(track, 'Track your order') + p('You will need your order number and mobile number. If anything above is wrong, reply to this email before we start building.')),
    text: `Thank you, ${first}.\n\nWe have your order ${no} and your payment of ${total}. We will build and test your cables and send them in ${site.dispatchDays}.\n\n${o.items.map((i) => `- ${i}`).join('\n')}\n\nDelivering to:\n${o.name}\n${o.address}\n${o.city}\n\nTrack your order: ${track}\n\nIf anything above is wrong, reply to this email before we start building.`,
  };
  const go = trackingUrl(o.courier, o.tracking);
  return {
    subject: `Order ${no} is on its way`,
    html: page('Your cables are on their way', p(`We have sent order <strong>${no}</strong> with ${esc(o.courier!)}. Your tracking number is <strong>${esc(o.tracking!)}</strong>.`) + button(go ?? track, go ? `Track with ${esc(o.courier!)}` : 'Track your order') + p('It can take a day for the courier to show the first update.') + list(o)),
    text: `We have sent order ${no} with ${o.courier}. Your tracking number is ${o.tracking}.\n\n${go ?? track}\n\nIt can take a day for the courier to show the first update.\n\n${o.items.map((i) => `- ${i}`).join('\n')}`,
  };
}

/** Sends one email and notes the time. Returns false, and logs why, when it could not be sent. */
export async function sendEmail(kind: EmailKind, o: Order, again = false) {
  const to = kind === 'owner' ? site.email : o.email;
  if (!hasEmail() || !to) return false;
  try {
    const res = await fetch(`${process.env.RESEND_BASE_URL || 'https://api.resend.com'}/emails`, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      // The key stops a second copy when Razorpay and the browser both report the same payment
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Idempotency-Key': `${o.razorpay_order}-${kind}${again ? `-${Date.now()}` : ''}` },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'FreqEffects <orders@freqeffects.com>', to: [to], ...(kind === 'owner' ? { reply_to: o.email } : site.email && { reply_to: site.email }), ...write(kind, o) }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    await markEmailed(o.number, kind);
    return true;
  } catch (e) { console.error(`Email ${kind} for ${orderNo(o.number)} failed`, e instanceof Error ? e.message : e); return false; }
}
export const sendNewOrderEmails = (o: Order) => Promise.all([!o.confirm_email_at && sendEmail('confirm', o), !o.owner_email_at && sendEmail('owner', o)]);
