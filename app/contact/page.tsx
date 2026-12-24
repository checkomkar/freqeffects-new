import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/JsonLd';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact us about a cable or order', description: 'Message FreqEffects on WhatsApp or by email about a custom cable, an unusual length, a bulk order, a repair or an order you have placed.', alternates: { canonical: '/contact' } };
export default function Contact() {
  const any = site.whatsapp || site.email;
  return (
    <div className="wrap pb-24">
      <Breadcrumbs trail={[['Contact', '/contact']]} />
      <h1 className="pt-8">Contact us</h1>
      <p className="mt-5 max-w-[56ch] text-lg">Ask about a cable, a custom length, a bulk order or a repair. Tell us what you want to connect, and how far apart it is.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {site.whatsapp && <a className="btn" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">Message on WhatsApp</a>}
        {site.email && <a className="btn btn-line" href={`mailto:${site.email}`}>{site.email}</a>}
        {!any && <p>Our contact details will be here shortly.</p>}
      </div>
      <p className="mt-10">Already ordered? <Link className="link" href="/track">Track your order</Link>.</p>
      <p className="mt-3">Looking for shipping, returns or warranty? See <Link className="link" href="/policies/shipping">shipping</Link>, <Link className="link" href="/policies/returns">returns</Link> and <Link className="link" href="/policies/warranty">warranty</Link>.</p>
    </div>
  );
}
