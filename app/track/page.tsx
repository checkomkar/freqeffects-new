import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/JsonLd';
import { hasEmail } from '@/lib/email';
import { orderNo, parseOrderNo } from '@/lib/tracking';
import { TrackForm } from './TrackForm';

export const metadata: Metadata = { title: 'Track your order', description: 'See whether your FreqEffects cable is being built, on its way or delivered, using your order number and mobile number.', alternates: { canonical: '/track' } };
export default async function Track({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const n = parseOrderNo((await searchParams).order);
  return (
    <div className="wrap pb-24">
      <Breadcrumbs trail={[['Track your order', '/track']]} />
      <h1 className="pt-8">Track your order</h1>
      <p className="mt-5 max-w-[56ch] text-lg">Your order number was shown after you paid{hasEmail() && ' and is in your confirmation email'}. Can’t find it? <Link className="link" href="/contact">Contact us</Link>.</p>
      <TrackForm order={n ? orderNo(n) : ''} />
    </div>
  );
}
