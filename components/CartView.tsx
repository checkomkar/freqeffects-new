'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { cartEvent } from '@/lib/analytics';
import { setQty, useCart } from '@/lib/cart';
import { describe, keyOf, nameOf, priceOf } from '@/lib/catalog';
import { forgetDetails, readDetails, saveDetails } from '@/lib/details';
import { priceOrder } from '@/lib/order';
import { rupees } from '@/lib/site';

type Mode = { kind: 'razorpay' } | { kind: 'whatsapp'; number: string } | { kind: 'closed' };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global { interface Window { Razorpay?: new (o: object) => { open(): void } } }

const loadRazorpay = () => new Promise<void>((ok, fail) => {
  if (window.Razorpay) return ok();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => ok();
  s.onerror = () => { s.remove(); fail(new Error('The payment window could not load. Check your connection or ad blocker, then try again.')); };
  document.head.append(s);
});

const fields: [string, string, React.InputHTMLAttributes<HTMLInputElement>][] = [
  ['name', 'Full name', { autoComplete: 'name', maxLength: 80 }],
  ['phone', 'Mobile number', { autoComplete: 'tel', type: 'tel', pattern: '(\\+?91[\\s\\-]?)?[6-9][0-9\\s\\-]{9,11}', title: '10-digit Indian mobile number' }],
  ['email', 'Email', { autoComplete: 'email', type: 'email', maxLength: 120 }],
  ['address', 'Address', {}],
  ['city', 'City', { autoComplete: 'address-level2', maxLength: 60 }],
  ['state', 'State', { autoComplete: 'address-level1', maxLength: 60 }],
  ['pin', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric', pattern: '[1-9][0-9]{5}', maxLength: 6, title: '6-digit PIN code' }],
];

export function CartView({ mode }: { mode: Mode }) {
  const lines = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved] = useState(readDetails); // the form only appears in the browser, once the cart is read
  const [remember, setRemember] = useState(saved.remember);
  const order = priceOrder(lines);

  if (!order) return (
    <div className="py-10">
      <p className="text-lg">Your cart is empty.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/shop" className="btn">Shop cables</Link><Link href="/build" className="btn btn-line">Build a cable</Link></div>
    </div>
  );

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    customer.address = customer.address.trim().replace(/\s*\n\s*/g, '\n'); // forms send two characters for each new line
    if (remember) saveDetails(customer); else forgetDetails();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lines, customer }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      cartEvent('begin_checkout', lines);
      await loadRazorpay();
      new window.Razorpay!({
        key: data.key, order_id: data.orderId, amount: data.amount, currency: 'INR', name: 'FreqEffects', description: 'Handmade audio cables',
        prefill: { name: customer.name, email: customer.email, contact: `+91${customer.phone.replace(/\D/g, '').slice(-10)}` }, theme: { color: '#000000' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (r: RazorpayResult) => {
          const check = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) }).then((x) => x.json()).catch(() => null);
          if (check?.ok) { cartEvent('purchase', lines, { transaction_id: r.razorpay_payment_id, value: data.amount / 100, shipping: order!.shipping }); router.push(`/thanks?payment=${encodeURIComponent(r.razorpay_payment_id)}${check.number ? `&order=${check.number}` : ''}`); return; }
          setBusy(false);
          setError(`We could not confirm the payment. Do not pay again. Contact us with payment ID ${r.razorpay_payment_id}.`);
        },
      }).open();
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'No connection. You have not been charged. Check your internet and try again.');
    }
  }

  const message = `Hello FreqEffects, I would like to order:\n${order.text.map((t) => `- ${t}`).join('\n')}\nShipping: ${order.shipping ? rupees(order.shipping) : 'free'}\nTotal: ${rupees(order.total)}`;
  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[3fr_2fr]">
      <ul className="h-fit border-t border-black/30">
        {lines.map((l) => (
          <li key={keyOf(l.config)} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 border-b border-black/30 py-6">
            <div><h2 className="!text-2xl !tracking-normal">{nameOf(l.config)}</h2><p className="mt-1 text-black/75">{describe(l.config)}</p></div>
            <p className="num text-2xl font-semibold">{rupees(priceOf(l.config)! * l.qty)}</p>
            <div className="flex items-center gap-1">
              <button className="grid size-11 place-items-center rounded-[3px] border-[1.5px] border-black/40 text-xl" aria-label={`One fewer ${nameOf(l.config)}`} onClick={() => setQty(l.config, l.qty - 1)}>−</button>
              <span className="num w-10 text-center text-xl">{l.qty}</span>
              <button className="grid size-11 place-items-center rounded-[3px] border-[1.5px] border-black/40 text-xl" aria-label={`One more ${nameOf(l.config)}`} onClick={() => setQty(l.config, l.qty + 1)}>+</button>
            </div>
            <button className="link self-center" onClick={() => setQty(l.config, 0)}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="h-fit bg-mist p-6 sm:p-8">
        <dl className="space-y-2">
          <div className="flex justify-between"><dt>Cables</dt><dd className="num text-lg">{rupees(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping in India</dt><dd className="num text-lg">{order.shipping ? rupees(order.shipping) : 'Free'}</dd></div>
          <div className="flex items-baseline justify-between border-t border-black/30 pt-3 font-semibold"><dt>Total</dt><dd className="num text-4xl">{rupees(order.total)}</dd></div>
        </dl>
        {mode.kind === 'razorpay' && (
          <form onSubmit={pay} className="mt-7 grid grid-cols-2 gap-4">
            {fields.map(([name, label, props]) => <label key={name} className={`field ${['city', 'state', 'pin'].includes(name) ? '' : 'col-span-2'}`}>{label}{name === 'address'
              ? <textarea name={name} required rows={3} maxLength={240} autoComplete="street-address" defaultValue={saved.values[name]} />
              : <input name={name} required defaultValue={saved.values[name]} {...props} />}</label>)}
            <label className="col-span-2 flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-5 shrink-0 accent-black" checked={remember} onChange={(e) => { setRemember(e.target.checked); if (!e.target.checked) forgetDetails(); }} />
              <span>Remember my details on this device<span className="block text-[.95rem] text-black/75">Untick this on a shared computer.</span></span>
            </label>
            <button className="btn col-span-2" disabled={busy}>{busy ? 'Opening payment…' : `Pay ${rupees(order.total)}`}</button>
            <p className="col-span-2 text-[.95rem]">UPI, cards and netbanking through Razorpay. We never see your card details.</p>
          </form>
        )}
        {mode.kind === 'whatsapp' && (
          <div className="mt-7">
            <a className="btn w-full" target="_blank" rel="noopener" href={`https://wa.me/${mode.number}?text=${encodeURIComponent(message)}`}>Order on WhatsApp</a>
            <p className="mt-3 text-[.95rem]">This opens a chat with your order written out. Nothing is charged until we confirm it with you.</p>
          </div>
        )}
        {mode.kind === 'closed' && <p className="mt-7 border-t border-black/30 pt-5">Online ordering is not open yet. Your cart is saved on this device, so you can come back to it.</p>}
        <p role="alert" className="mt-4 font-semibold text-[#8f1812] empty:hidden">{error}</p>
      </div>
    </div>
  );
}
