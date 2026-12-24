import type { Metadata } from 'next';
import Link from 'next/link';
import { ClearCart } from '@/components/ClearCart';
import { hasEmail } from '@/lib/email';
import { site } from '@/lib/site';
import { orderNo, parseOrderNo } from '@/lib/tracking';

export const metadata: Metadata = { title: 'Order received', robots: { index: false } };
export default async function Thanks({ searchParams }: { searchParams: Promise<{ payment?: string | string[]; order?: string | string[] }> }) {
  const { payment, order } = await searchParams, n = parseOrderNo(order);
  const id = typeof payment === 'string' && /^pay_\w{5,40}$/.test(payment) ? payment : null;
  return (
    <div className="wrap pb-24">
      {id && <ClearCart />}
      <h1 className="pt-14">{id ? 'Order received' : 'No order here'}</h1>
      {id ? <div className="prose mt-6 text-lg"><p>Your payment went through. We will build and test your cables and send them in {site.dispatchDays}.</p>{n ? <p>Your order number is <strong>{orderNo(n)}</strong>.{hasEmail() && ' We are emailing it to you now.'} Use it with your mobile number to see how your order is getting on.</p> : <p>Your payment ID is <strong>{id}</strong>. Keep it in case you need to contact us.</p>}</div>
        : <p className="mt-6 text-lg">If you have just paid, check your email for the Razorpay receipt.</p>}
      <p className="mt-8 flex flex-wrap gap-3">{id && n && <Link className="btn" href={`/track?order=${orderNo(n)}`}>Track your order</Link>}<Link className={`btn ${id && n ? 'btn-line' : ''}`} href="/shop">Shop cables</Link></p>
    </div>
  );
}
