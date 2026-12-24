import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/JsonLd';
import { ProductTile } from '@/components/ProductTile';
import { categories, products } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Shop guitar, patch and XLR cables', description: 'All FreqEffects cables: guitar, pedal patch, XLR microphone and balanced studio cables with Neutrik or flat-back plugs, handmade in India.', alternates: { canonical: '/shop' } };

export default function Shop() {
  return (
    <div className="pb-20">
      <div className="wrap"><Breadcrumbs trail={[['Shop', '/shop']]} /><h1 className="pb-4 pt-8">All cables</h1><p className="max-w-[60ch] text-lg">Want something else? <Link href="/build" className="link font-semibold">Build your own</Link> with the connector you need on each end.</p></div>
      {categories.map((c, i) => (
        <section key={c.slug} className="wrap pt-12">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"><h2 className="!text-3xl">{c.title}</h2><Link className="link" href={`/cables/${c.slug}`}>How to choose</Link></div>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{products.filter((p) => p.config.kind === c.kind).map((p) => <ProductTile key={p.slug} product={p} priority={i === 0} />)}</div>
        </section>
      ))}
    </div>
  );
}
