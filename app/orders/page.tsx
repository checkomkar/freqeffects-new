import type { Metadata } from 'next';
import Link from 'next/link';
import { hasOrders, listOrders } from '@/lib/orders';
import { canSignIn, isOwner } from '@/lib/session';
import { rupees } from '@/lib/site';
import { orderNo, stageLabels } from '@/lib/tracking';
import { logout } from './actions';
import { Editor, FindMissing, Login } from './forms';

export const metadata: Metadata = { title: 'Your orders', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

const day = (d: Date | null) => d?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) ?? '';
const views = [['open', 'To do'], ['done', 'Finished'], ['all', 'All']] as const;

export default async function Orders({ searchParams }: { searchParams: Promise<{ show?: string | string[] }> }) {
  if (!hasOrders() || !canSignIn()) return <div className="wrap pb-24"><h1 className="pt-14">Orders</h1><p className="mt-6 text-lg">This page is not set up yet.</p></div>;
  if (!(await isOwner())) return <div className="wrap pb-24"><h1 className="pt-14">Orders</h1><p className="mt-6 text-lg">This page is for the shop owner. Looking for your parcel? <Link className="link" href="/track">Track your order</Link></p><Login /></div>;
  const { show } = await searchParams, view = views.find(([v]) => v === show)?.[0] ?? 'open', orders = await listOrders(view);
  return (
    <div className="wrap pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-12"><h1>Orders</h1><div className="flex gap-6"><Link className="link" href="/orders/reviews">Reviews</Link><form action={logout}><button className="link">Sign out</button></form></div></div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-black/30 pb-5">
        <nav aria-label="Which orders" className="flex gap-6">{views.map(([v, l]) => <Link key={v} href={`/orders?show=${v}`} aria-current={v === view ? 'page' : undefined} className={v === view ? 'link font-semibold' : 'hover:underline'}>{l}</Link>)}</nav>
        <FindMissing />
      </div>
      {!orders.length && <p className="py-10 text-lg">{view === 'open' ? 'Nothing to build or send right now.' : 'No orders here yet.'}</p>}
      {orders.map((o) => (
        <article key={o.number} className="grid gap-x-12 gap-y-6 border-b border-black/30 py-8 lg:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2>{orderNo(o.number)}</h2><p className="num text-2xl font-semibold">{rupees(o.amount / 100)}</p></div>
            <p className="mt-1">{stageLabels[o.status]}. Ordered {day(o.placed_at)}{o.shipped_at && `, sent ${day(o.shipped_at)}`}{o.delivered_at && `, delivered ${day(o.delivered_at)}`}</p>
            <ul className="mt-5 list-disc space-y-1.5 pl-5 font-medium">{o.items.map((i, n) => <li key={n}>{i}</li>)}</ul>
            <address className="mt-5 whitespace-pre-line not-italic [overflow-wrap:anywhere]">{`${o.name}\n${o.address}\n${o.city}`}</address>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1"><a className="link" href={`tel:+91${o.phone}`}>{o.phone}</a><a className="link" href={`https://wa.me/91${o.phone}`} target="_blank" rel="noopener">WhatsApp</a><a className="link [overflow-wrap:anywhere]" href={`mailto:${o.email}?subject=${encodeURIComponent(`Your FreqEffects order ${orderNo(o.number)}`)}`}>{o.email}</a></p>
            <p className="mt-3 text-[.95rem] text-black/75 [overflow-wrap:anywhere]">Razorpay: {o.payment_id ?? o.razorpay_order}</p>
          </div>
          <Editor id={orderNo(o.number)} status={o.status} courier={o.courier ?? ''} tracking={o.tracking ?? ''} note={o.note ?? ''} confirmed={day(o.confirm_email_at)} shipped={day(o.shipped_email_at)} />
        </article>
      ))}
    </div>
  );
}
