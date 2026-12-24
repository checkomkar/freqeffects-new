import Link from 'next/link';
import { productBySlug } from '@/lib/catalog';
import { LEAD, type Review } from '@/lib/reviews';

const month = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const via: Record<string, string> = { 'Phone or in person': 'Told us', Email: 'Sent by email' };

function Stars({ n }: { n: number }) {
  return (
    <span role="img" aria-label={`${n} out of 5`} className="mb-3 flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="0 0 20 20" width="18" height="18" aria-hidden className={i <= n ? 'fill-red' : 'fill-black/20'}><path d="M10 1.2l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L10 15.1l-5.5 3.1 1.2-6.2L1.1 7.7l6.2-.8z" /></svg>)}
    </span>
  );
}

function One({ r, big, onProduct }: { r: Review; big?: boolean; onProduct?: boolean }) {
  const p = !onProduct && r.product ? productBySlug(r.product) : null;
  return (
    <figure className={big ? '' : 'mb-10 break-inside-avoid border-t border-black/30 pt-5'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {r.photo && <img src={`/photos/${r.photo}`} alt={`Photo sent by ${r.name}`} width={r.width!} height={r.height!} loading="lazy" decoding="async" className={`mb-5 h-auto w-auto max-w-full bg-mist object-cover ${big ? 'max-h-[30rem]' : 'max-h-96'}`} />}
      {r.stars && <Stars n={r.stars} />}
      <blockquote className={`whitespace-pre-line [overflow-wrap:anywhere] ${big ? 'max-w-[24ch] font-display text-[clamp(1.6rem,2.9vw,2.6rem)] font-medium leading-[1.12] tracking-[-.03em]' : 'max-w-[62ch] text-lg'}`}>{r.words}</blockquote>
      <figcaption className="mt-4 text-[.95rem] text-black/70 [overflow-wrap:anywhere]">
        <span className="font-semibold text-black">{r.name}{r.city && `, ${r.city}`}</span><br />
        {p && <>Bought <Link className="link" href={`/products/${p.slug}`}>{p.name}</Link><br /></>}
        {via[r.source] ?? `Sent on ${r.source}`}, {month(r.said_on)}
      </figcaption>
    </figure>
  );
}

const columns = (n: number) => (n > 1 ? 'gap-x-12 sm:columns-2' : '');

/** Shows nothing until there is a real review. */
export function Reviews({ reviews, title, onProduct }: { reviews: Review[]; title: string; onProduct?: boolean }) {
  if (!reviews.length) return null;
  // The newest short review is set large; long ones would be hard to read at that size
  const lead = onProduct ? undefined : reviews.find((r) => r.words.length <= LEAD), rest = reviews.filter((r) => r !== lead), first = rest.slice(0, 6), more = rest.slice(6);
  return (
    <section>
      <h2>{title}</h2>
      <p className="mt-4 text-black/70">Customers’ own words, shared with their permission.</p>
      <div className={`mt-10 grid gap-x-14 gap-y-12 sm:mt-14 ${lead && rest.length ? 'lg:grid-cols-[1fr_1.35fr]' : ''}`}>
        {lead && <One r={lead} big />}
        {rest.length > 0 && <div>
          <div className={columns(first.length)}>{first.map((r) => <One key={r.id} r={r} onProduct={onProduct} />)}</div>
          {more.length > 0 && <details className="group pt-4"><summary className="link w-fit list-none font-semibold group-open:mb-10 [&::-webkit-details-marker]:hidden"><span className="group-open:hidden">Show {more.length} more</span><span className="hidden group-open:inline">Show fewer</span></summary><div className={columns(more.length)}>{more.map((r) => <One key={r.id} r={r} onProduct={onProduct} />)}</div></details>}
        </div>}
      </div>
    </section>
  );
}
