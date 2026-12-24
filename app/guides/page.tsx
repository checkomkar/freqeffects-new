import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/JsonLd';
import { guides } from '@/lib/guides';

export const metadata: Metadata = { title: 'Cable guides', description: 'Straight answers about guitar cable length, cable brands, TS, TRS and XLR connectors, and pedalboard patch cables.', alternates: { canonical: '/guides' } };

export default function Guides() {
  return (
    <div className="wrap pb-20">
      <Breadcrumbs trail={[['Guides', '/guides']]} />
      <h1 className="pb-10 pt-8">Cable guides</h1>
      <ul className="border-t border-black/30">
        {guides.map((g) => (
          <li key={g.slug} className="border-b border-black/30"><Link href={`/guides/${g.slug}`} className="group grid gap-x-12 gap-y-3 py-8 lg:grid-cols-2"><h2 className="decoration-red decoration-2 underline-offset-4 group-hover:underline">{g.title}</h2><p className="max-w-[58ch] text-lg">{g.answer}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
