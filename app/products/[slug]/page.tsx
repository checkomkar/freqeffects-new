import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BuyBox } from '@/components/BuyBox';
import { Breadcrumbs, Faq, JsonLd } from '@/components/JsonLd';
import { ProductTile } from '@/components/ProductTile';
import { Reviews } from '@/components/Reviews';
import { categories, describe, headingOf, kinds, nameOf, productBySlug, productPrice, products, viewsOf } from '@/lib/catalog';
import { guideFor } from '@/lib/guides';
import { publicReviews } from '@/lib/review-store';
import { ratingOf } from '@/lib/reviews';
import { rupees, site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const revalidate = 86400; // also refreshed at once when a review is added
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  return { title: `Buy ${p.name} in India`, description: `${p.summary} ${p.config.ends === 'ff' ? 'Flat (pancake) plugs' : 'Neutrik connectors'}, handmade in India, from ${rupees(productPrice(p))}.`, alternates: { canonical: `/products/${p.slug}` }, openGraph: { images: [{ url: p.image, width: 1600, height: 1200, alt: p.alt }] } };
}

export default async function ProductPage({ params }: Props) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const cat = categories.find((c) => c.kind === p.config.kind)!;
  const guide = guideFor(p.config.kind);
  const related = products.filter((r) => r.slug !== p.slug).sort((a, b) => Number(b.config.kind === p.config.kind) - Number(a.config.kind === p.config.kind)).slice(0, 3);
  const reviews = (await publicReviews()).filter((r) => r.product === p.slug), rating = ratingOf(reviews);
  return (
    <div className="pb-20">
      <div className="wrap"><Breadcrumbs trail={[['Shop', '/shop'], [cat.title, `/cables/${cat.slug}`], [p.name, `/products/${p.slug}`]]} /></div>
      <BuyBox product={p}
        intro={<><h1 className="!text-[clamp(2.1rem,3.6vw,3.4rem)]">{headingOf(p)}</h1><p className="mb-8 mt-4 text-lg">{p.summary}</p></>}
        after={<p className="border-t border-black/30 pt-5">Made to order and sent in {site.dispatchDays}. Shipping is {rupees(site.shippingFee)}, or free from {rupees(site.freeShippingFrom)}. <Link href="/policies/warranty" className="link">Lifetime workmanship warranty</Link>. Not sure what to pick? Read <Link href={`/guides/${guide.slug}`} className="link">{guide.title.replace(/\?$/, '')}</Link>.</p>} />
      <div className="wrap mt-16 grid gap-x-14 gap-y-10 lg:grid-cols-2">
        <section><h2>About this cable</h2><div className="prose mt-5">{p.body.map((t) => <p key={t}>{t}</p>)}<p><strong>Best for:</strong> {p.bestFor.charAt(0).toLowerCase() + p.bestFor.slice(1)}.</p></div></section>
        <section><h2>Specifications</h2><table className="mt-4"><tbody>{p.specs.map(([k, v]) => <tr key={k}><th scope="row" className="w-2/5 font-semibold">{k}</th><td>{v}</td></tr>)}</tbody></table></section>
      </div>
      {reviews.length > 0 && <div className="wrap mt-16"><Reviews reviews={reviews} title="From people who bought it" onProduct /></div>}
      <div className="wrap my-16"><Faq items={p.faqs} title="Before you buy" /></div>
      <section className="wrap"><h2 className="mb-6">Also worth a look</h2><div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ProductTile key={r.slug} product={r} />)}</div></section>
      <JsonLd data={{
        '@type': 'Product', '@id': `${site.url}/products/${p.slug}#product`, name: p.name, description: `${p.summary} ${p.body.join(' ')}`, image: viewsOf(p).map((v) => site.url + v.image), sku: p.slug, category: kinds[p.config.kind].label,
        brand: { '@type': 'Brand', name: site.name }, countryOfOrigin: 'IN',
        additionalProperty: p.specs.map(([name, value]) => ({ '@type': 'PropertyValue', name, value })),
        // Search engines only want ratings customers gave, so reviews without one are left out here
        ...(rating && { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.average, reviewCount: rating.count },
          review: reviews.filter((r) => r.stars).map((r) => ({ '@type': 'Review', author: { '@type': 'Person', name: r.name }, datePublished: r.said_on, reviewBody: r.words, reviewRating: { '@type': 'Rating', ratingValue: r.stars, bestRating: 5 } })) }),
        offers: { '@type': 'Offer', url: `${site.url}/products/${p.slug}`, price: productPrice(p), priceCurrency: 'INR', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', description: `${nameOf(p.config)}, ${describe(p.config)}`, seller: { '@id': `${site.url}/#store` },
          shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: productPrice(p) >= site.freeShippingFrom ? 0 : site.shippingFee, currency: 'INR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' } },
          hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: site.returnDays, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility', merchantReturnLink: `${site.url}/policies/returns` } },
      }} />
    </div>
  );
}
