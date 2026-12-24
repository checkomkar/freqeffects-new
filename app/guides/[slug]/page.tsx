import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs, Faq, JsonLd } from '@/components/JsonLd';
import { guideBySlug, guides } from '@/lib/guides';
import { site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  return g ? { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` }, openGraph: { type: 'article', publishedTime: g.date, images: [{ url: g.image, width: 1600, height: 1200 }] } } : {};
}

export default async function GuidePage({ params }: Props) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  return (
    <div className="wrap pb-20">
      <Breadcrumbs trail={[['Guides', '/guides'], [g.title, `/guides/${g.slug}`]]} />
      <article>
        <h1 className="max-w-[16ch] pt-8">{g.title}</h1>
        <p className="mt-8 max-w-[56ch] text-xl font-medium leading-relaxed">{g.answer}</p>
        <div className="prose mt-10">
          {g.blocks.map((b, i) => (
            <div key={i} className="space-y-4">
              {b.h && <h2>{b.h}</h2>}
              {b.p && <p>{b.p}</p>}
              {b.ul && <ul>{b.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
              {b.table && <div className="table-scroll" tabIndex={0} role="region" aria-label={b.h}><table><thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{b.table.rows.map((r) => <tr key={r[0] + r[1]}>{r.map((c, j) => j ? <td key={j}>{c}</td> : <th key={j} scope="row" className="font-semibold">{c}</th>)}</tr>)}</tbody></table></div>}
              {b.link && <p><Link href={b.link[1]} className="font-semibold">{b.link[0]}</Link></p>}
            </div>
          ))}
        </div>
        <p className="mt-10 text-black/75">Last updated <time dateTime={g.date}>{new Date(g.date).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'UTC' })}</time></p>
      </article>
      <div className="mt-16"><Faq items={g.faqs} /></div>
      <JsonLd data={{ '@type': 'Article', headline: g.title, description: g.description, datePublished: g.date, dateModified: g.date, image: site.url + g.image, mainEntityOfPage: `${site.url}/guides/${g.slug}`, author: { '@id': `${site.url}/#store`, '@type': 'Organization', name: site.name }, publisher: { '@id': `${site.url}/#store` } }} />
    </div>
  );
}
