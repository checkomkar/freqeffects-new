import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Cart', robots: { index: false } };
export const dynamic = 'force-dynamic'; // follow the payment settings without a rebuild

export default function Cart() {
  const pay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;
  return (
    <div className="wrap pb-20"><h1 className="pb-8 pt-12">Your cart</h1>
      <CartView mode={pay ? { kind: 'razorpay' } : site.whatsapp ? { kind: 'whatsapp', number: site.whatsapp } : { kind: 'closed' }} />
    </div>
  );
}
