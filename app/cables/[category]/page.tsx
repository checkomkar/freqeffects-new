import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs, Faq, JsonLd } from '@/components/JsonLd';
import { ProductTile } from '@/components/ProductTile';
import { categories, products } from '@/lib/catalog';
import { guideFor } from '@/lib/guides';
import { site } from '@/lib/site';

type Props = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));
const find = async (p: Props['params']) => { const { category } = await p; return categories.find((c) => c.slug === category); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  return c ? { title: c.metaTitle, description: c.intro, alternates: { canonical: `/cables/${c.slug}` } } : {};
}

export default async function Category({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  const guide = guideFor(c.kind);
  const list = products.filter((p) => p.config.kind === c.kind);
  return (
    <div className="pb-20">
      <div className="wrap">
        <Breadcrumbs trail={[['Shop', '/shop'], [c.title, `/cables/${c.slug}`]]} />
        <h1 className="max-w-[14ch] pt-8">{c.title}</h1>
        <p className="mt-5 max-w-[60ch] text-lg">{c.intro}</p>
        <div className="mt-10 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductTile key={p.slug} product={p} priority />)}</div>
        <section className="my-16 grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_2fr]">
          <h2>How to choose</h2>
          <div><p className="max-w-[60ch] text-lg">{c.answer}</p><p className="mt-5 flex flex-wrap gap-x-8 gap-y-2"><Link href="/build" className="link font-semibold">Build one to your own length</Link><Link href={`/guides/${guide.slug}`} className="link font-semibold">Guide: {guide.title}</Link></p></div>
        </section>
        <Faq items={c.faqs} />
      </div>
      <JsonLd data={{ '@type': 'ItemList', name: c.title, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${site.url}/products/${p.slug}` })) }} />
    </div>
  );
}
