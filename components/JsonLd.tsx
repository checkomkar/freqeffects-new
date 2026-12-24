import { site } from '@/lib/site';

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }} />;
}

/** Visible breadcrumb trail plus the matching search-engine data. */
export function Breadcrumbs({ trail }: { trail: [string, string][] }) {
  const all: [string, string][] = [['Home', '/'], ...trail];
  return (
    <nav aria-label="Breadcrumb" className="pt-6 text-[.95rem]">
      <ol className="flex flex-wrap gap-x-2">
        {all.map(([name, href], i) => (
          <li key={href} className="flex gap-x-2">
            {i < all.length - 1 ? <><a className="hover:underline" href={href}>{name}</a><span aria-hidden>/</span></> : <span aria-current="page">{name}</span>}
          </li>
        ))}
      </ol>
      <JsonLd data={{ '@type': 'BreadcrumbList', itemListElement: all.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + (href === '/' ? '' : href) })) }} />
    </nav>
  );
}

export function Faq({ items, title = 'Questions people ask' }: { items: [string, string][]; title?: string }) {
  return (
    <section className="faq grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_2fr]">
      <h2>{title}</h2>
      <div className="border-t border-black/30">
        {items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
      <JsonLd data={{ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    </section>
  );
}
