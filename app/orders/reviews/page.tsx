import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { products } from '@/lib/catalog';
import { hasOrders } from '@/lib/orders';
import { listReviews } from '@/lib/review-store';
import { isOwner } from '@/lib/session';
import { ReviewForm } from './form';

export const metadata: Metadata = { title: 'Your reviews', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

const ask = 'Hi! This is FreqEffects. You bought a cable from us a while ago, and we now have a website: freqeffects.com\n\nHow has the cable held up? If you can, reply with a line or two and a rating out of 5. Honest answers only. A photo of you or the cable would be lovely too.\n\nMay we put your reply on the website with your name, city and photo?';

export default async function Reviews() {
  if (!hasOrders() || !(await isOwner())) redirect('/orders');
  const reviews = await listReviews(), cables = products.map((p) => [p.slug, p.name] as [string, string]);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return (
    <div className="wrap pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-12"><h1>Reviews</h1><Link className="link" href="/orders">Back to orders</Link></div>
      <div className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2>Add a review</h2>
          <p className="mt-4 max-w-[46ch]">It appears on the front page, and on the cable’s own page if you choose one. Copy the customer’s words as they wrote them.</p>
          <p className="mt-4 max-w-[46ch]">Need to ask someone? <a className="link" href={`https://wa.me/?text=${encodeURIComponent(ask)}`} target="_blank" rel="noopener">Open a ready message in WhatsApp</a>, then pick the customer.</p>
        </div>
        <ReviewForm cables={cables} today={today} />
      </div>
      <h2 className="mt-16 border-b border-black/30 pb-5">On the website</h2>
      {!reviews.length && <p className="py-8 text-lg">No reviews yet. The reviews section stays hidden until you add one.</p>}
      {reviews.map((r) => (
        <details key={r.id} className="border-b border-black/30 py-5">
          <summary><span className="font-semibold">{r.name}</span>{r.city && `, ${r.city}`}: <span className="[overflow-wrap:anywhere]">{r.words.length > 90 ? `${r.words.slice(0, 90)}…` : r.words}</span></summary>
          <div className="mt-5 max-w-4xl"><ReviewForm key={JSON.stringify(r)} review={r} cables={cables} today={today} /></div>
        </details>
      ))}
    </div>
  );
}
