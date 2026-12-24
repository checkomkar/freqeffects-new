import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AnalyticsChoice } from '@/components/Analytics';
import { Breadcrumbs } from '@/components/JsonLd';
import { policies } from '@/lib/policies';
import { site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(policies).map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const p = policies[slug];
  return p ? { title: p.title, description: p.intro, alternates: { canonical: `/policies/${slug}` } } : {};
}
export default async function Policy({ params }: Props) {
  const { slug } = await params; const p = policies[slug];
  if (!p) notFound();
  return (
    <div className="wrap pb-24"><Breadcrumbs trail={[[p.title, `/policies/${slug}`]]} /><h1 className="max-w-[14ch] pt-8">{p.title}</h1>
      <div className="prose mt-8"><p className="text-xl font-medium">{p.intro}</p>{p.sections.map(([h, t]) => <section key={h} className="space-y-3"><h2>{h}</h2><p>{t}</p></section>)}{slug === 'privacy' && site.gaId && <AnalyticsChoice />}</div>
    </div>
  );
}
