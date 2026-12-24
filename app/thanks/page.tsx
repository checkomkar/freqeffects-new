import type { Metadata } from 'next';
import Link from 'next/link';
import { ClearCart } from '@/components/ClearCart';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Order received', robots: { index: false } };
export default async function Thanks({ searchParams }: { searchParams: Promise<{ payment?: string | string[] }> }) {
  const { payment } = await searchParams;
  const id = typeof payment === 'string' && /^pay_\w{5,40}$/.test(payment) ? payment : null;
  return (
    <div className="wrap pb-24">
      {id && <ClearCart />}
      <h1 className="pt-14">{id ? 'Order received' : 'No order here'}</h1>
      {id ? <div className="prose mt-6 text-lg"><p>Your payment went through. We will build and test your cables and send them in {site.dispatchDays}.</p><p>Your payment ID is <strong>{id}</strong>. Keep it in case you need to contact us.</p></div>
        : <p className="mt-6 text-lg">If you have just paid, check your email for the Razorpay receipt.</p>}
      <p className="mt-8"><Link className="btn" href="/shop">Shop cables</Link></p>
    </div>
  );
}
