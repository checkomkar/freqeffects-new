'use client';
import Link from 'next/link';
import { useState } from 'react';
import { addToCart } from '@/lib/cart';
import { describe, endLabels, finishesFor, kinds, lengthLabel, nameOf, packLabel, packs, priceOf, sleeves, type Config, type Finish, type Kind, type Sleeve } from '@/lib/catalog';
import { rupees } from '@/lib/site';
import { CablePreview } from './CablePreview';
import { Options } from './OptionPickers';

const start = (kind: Kind, keep?: Config): Config => {
  const k = kinds[kind];
  return { kind, cable: Object.keys(k.cables)[0], length: k.lengths[1], ends: k.ends[0], finish: keep?.finish ?? 'black', sleeve: keep?.sleeve ?? 'red', pack: 1 };
};

export function Builder() {
  const [c, setC] = useState<Config>(start('instrument'));
  const [text, setText] = useState(String(c.length));
  const [added, setAdded] = useState(false);
  const k = kinds[c.kind];
  const set = (patch: Partial<Config>) => { setC((v) => ({ ...v, ...patch })); setAdded(false); };
  const typed = Math.round(parseFloat(text) * 100) / 100;
  const lengthOk = typed >= k.min && typed <= k.max;
  const price = lengthOk ? priceOf(c) : null;
  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1fr]">
      <div className="order-2 space-y-8 lg:order-1">
        <Options legend="What is it for?" name="kind" value={c.kind} options={(Object.keys(kinds) as Kind[]).map((v) => ({ value: v, label: kinds[v].label }))}
          onChange={(kind) => { const n = start(kind, c); setC(n); setText(String(n.length)); setAdded(false); }} />
        <Options legend="Cable" name="cable" value={c.cable} options={Object.entries(k.cables).map(([value, s]) => ({ value, label: s.name }))} onChange={(cable) => set({ cable })} />
        <div className="space-y-3">
          <Options legend="Length" name="length" value={lengthOk ? c.length : -1} options={k.lengths.map((v) => ({ value: v, label: lengthLabel(v) }))} onChange={(length) => { set({ length }); setText(String(length)); }} />
          <label className="field max-w-60">Or type a length in metres
            <input inputMode="decimal" value={text} aria-invalid={!lengthOk} aria-describedby="length-help"
              onChange={(e) => { const t = e.target.value.replace(',', '.'); setText(t); const n = Math.round(parseFloat(t) * 100) / 100; if (n >= k.min && n <= k.max) set({ length: n }); }} />
          </label>
          <p id="length-help" className={lengthOk ? 'text-black/75' : 'font-semibold text-[#8f1812]'}>{lengthOk ? `Anything from ${lengthLabel(k.min)} to ${lengthLabel(k.max)}.` : `Enter a length between ${k.min} and ${k.max} metres.`}</p>
        </div>
        {k.ends.length > 1 && <Options legend="Connectors" name="ends" value={c.ends} options={k.ends.map((v) => ({ value: v, label: endLabels[v] }))} onChange={(ends) => set({ ends, finish: finishesFor(ends).includes(c.finish) ? c.finish : 'nickel' })} />}
        <Options<Finish> legend="Connector finish" name="finish" value={c.finish} options={finishesFor(c.ends).map((v) => ({ value: v, label: v === 'black' ? 'Black' : 'Nickel' }))} onChange={(finish) => set({ finish })} />
        <Options<Sleeve> legend="Sleeve colour, to tell your cables apart" name="sleeve" value={c.sleeve} options={(Object.keys(sleeves) as Sleeve[]).map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1), swatch: sleeves[v] }))} onChange={(sleeve) => set({ sleeve })} />
        <Options legend="Quantity" name="pack" value={c.pack} options={packs[c.kind].map((v) => ({ value: v, label: packLabel(v) }))} onChange={(pack) => set({ pack })} />
      </div>
      <div className="order-1 lg:order-2">
        <div className="bg-mist p-5 sm:p-8 lg:sticky lg:top-24">
          <CablePreview config={c} />
          <h2 className="mt-2 !text-3xl">{nameOf(c)}</h2>
          <p className="mt-2">{describe(c)}</p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/30 pt-5">
            <p className="num text-4xl font-semibold" aria-live="polite">{price ? rupees(price) : 'Check length'}</p>
            <button className="btn" disabled={!price} onClick={() => { addToCart(c); setAdded(true); }}>Add to cart</button>
          </div>
          <p role="status" className="mt-3 min-h-7">{added && <>Added to your cart. <Link href="/cart" className="link font-semibold">Go to cart</Link></>}</p>
        </div>
      </div>
    </div>
  );
}
