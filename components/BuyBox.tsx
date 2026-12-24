'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { cartEvent } from '@/lib/analytics';
import { addToCart } from '@/lib/cart';
import { endLabels, kinds, lengthLabel, packLabel, packs, priceOf, viewsOf, type Product } from '@/lib/catalog';
import { rupees } from '@/lib/site';
import { Options } from './OptionPickers';

/** The picture and the options together, so the picture always shows the plugs that are selected. */
export function BuyBox({ product: p, intro, after }: { product: Product; intro: ReactNode; after: ReactNode }) {
  const [c, setC] = useState(p.config);
  useEffect(() => cartEvent('view_item', [{ config: p.config, qty: 1 }]), [p]);
  const [added, setAdded] = useState(false);
  const set = (patch: Partial<typeof c>) => { setC({ ...c, ...patch }); setAdded(false); };
  const k = kinds[c.kind], views = viewsOf(p), ends = k.ends.filter((e) => views.some((v) => v.ends === e));
  return (
    <div className="wrap mt-6 flex flex-col lg:grid lg:grid-cols-[3fr_2fr] lg:gap-x-14">
      {/* on phones the picture stays in view while the options scroll under it */}
      <div className="contents lg:block">
        <div className="sticky top-16 z-10 aspect-[4/3] w-full shrink-0 overflow-hidden bg-mist lg:relative lg:top-0">
          {views.map((v, i) => <Image key={v.ends} src={v.image} alt={v.ends === c.ends ? v.alt : ''} aria-hidden={v.ends !== c.ends} fill priority={i === 0} sizes="(min-width: 1024px) 60vw, 100vw" className={`object-cover transition-opacity duration-300 ${v.ends === c.ends ? 'opacity-100' : 'opacity-0'}`} />)}
        </div>
        <p className="mb-8 mt-3 text-[.95rem] lg:mb-0 text-black/75">{views.length > 1 && 'The picture shows the plugs you pick. '}{c.kind === 'patch' ? 'The length shown is an example.' : 'The coil is not to scale.'}{views.length === 1 && ' We cut your cable to the length you choose.'}</p>
      </div>
      <div>
      {intro}
      <div className="space-y-6">
      <Options legend="Length" name="length" value={c.length} options={k.lengths.map((v) => ({ value: v, label: lengthLabel(v) }))} onChange={(length) => set({ length })} />
      {ends.length > 1 && <Options legend="Plugs" name="ends" value={c.ends} options={ends.map((v) => ({ value: v, label: endLabels[v] }))} onChange={(ends) => set({ ends })} />}
      <Options legend="Quantity" name="pack" value={c.pack} options={packs[c.kind].map((v) => ({ value: v, label: packLabel(v) }))} onChange={(pack) => set({ pack })} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-black/30 pt-6">
        <p className="num text-4xl font-semibold" aria-live="polite">{rupees(priceOf(c)!)}</p>
        <button className="btn btn-red grow sm:grow-0" onClick={() => { addToCart(c); setAdded(true); }}>Add to cart</button>
      </div>
      <p role="status" className="min-h-7">{added && <>Added to your cart. <Link href="/cart" className="link font-semibold">Go to cart</Link></>}</p>
      </div>
      {after}
      </div>
    </div>
  );
}
