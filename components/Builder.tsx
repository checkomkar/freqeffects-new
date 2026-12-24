'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { addToCart } from '@/lib/cart';
import { cablesFor, endsFor, finishesFor, lengthLabel, nameOf, packLabel, packs, partnersOf, plugLabels, priceOf, sleeves, type Config, type Finish, type Plug, type Sleeve } from '@/lib/catalog';
import { rupees } from '@/lib/site';
import { CablePreview } from './CablePreview';
import { Options } from './OptionPickers';

const allPlugs = Object.keys(plugLabels) as Plug[];
const uses: Record<Plug, string> = {
  straight: 'Guitar, amp, keyboard', angle: 'Guitar, pedalboard', flat: 'Tight pedalboards',
  trs: 'Audio interface, monitors', xlrFemale: 'Plugs into a microphone', xlrMale: 'Plugs into a mixer or speaker',
};
const presets = [0.15, 0.3, 0.6, 1, 1.5, 3, 5, 6, 10, 20];
type Choice = { a: Plug; b: Plug; cable: string; length: number; finish: Finish; sleeve: Sleeve; pack: number };

/** Turns the choices into something we can build, changing only what no longer fits. */
function settle(c: Choice) {
  const b = endsFor(c.a, c.b) ? c.b : c.a === 'xlrFemale' ? 'xlrMale' : c.a === 'xlrMale' ? 'xlrFemale' : c.a;
  const ends = endsFor(c.a, b)!, cables = cablesFor(ends), cable = cables.find((s) => s.name === c.cable) ?? cables[0];
  const length = Math.min(cable.max, Math.max(cable.min, c.length)), finish = finishesFor(ends).includes(c.finish) ? c.finish : 'nickel';
  const v = cable.variants.find((x) => priceOf({ ...x, length, ends, finish, sleeve: c.sleeve, pack: 1 }))!;
  const config: Config = { ...v, length, ends, finish, sleeve: c.sleeve, pack: packs[v.kind].includes(c.pack) ? c.pack : 1 };
  return { choice: { ...c, b, cable: cable.name, length, finish, pack: config.pack }, config, cables, cable };
}

function PlugPicker({ legend, name, value, plugs, finishOf, onChange }: { legend: string; name: string; value: Plug; plugs: Plug[]; finishOf: (p: Plug) => Finish; onChange: (p: Plug) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-2xl font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {plugs.map((p) => (
          <label key={p} className="plug-opt">
            <input type="radio" name={name} checked={value === p} onChange={() => onChange(p)} />
            <span>
              <Image src={`/images/plugs/${p}-${finishOf(p)}.jpg`} alt="" width={480} height={480} sizes="(min-width: 1024px) 200px, 50vw" className="aspect-[4/3] w-full object-cover object-bottom" />
              <span className="block px-3 py-2.5"><strong className="block font-semibold leading-snug">{plugLabels[p]}</strong><span className="block text-[.95rem] leading-snug opacity-80">{uses[p]}</span></span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Builder() {
  const [s, setS] = useState(() => settle({ a: 'straight', b: 'angle', cable: 'Mogami 2524', length: 3, finish: 'black', sleeve: 'red', pack: 1 }));
  const [text, setText] = useState('3');
  const [added, setAdded] = useState(false);
  const { choice: c, config, cables, cable } = s;
  const typed = Math.round(parseFloat(text) * 100) / 100, lengthOk = typed >= cable.min && typed <= cable.max;
  const set = (patch: Partial<Choice>) => { const n = settle({ ...c, ...patch }); setS(n); setText(String(n.choice.length)); setAdded(false); };
  const price = lengthOk ? priceOf(config) : null;
  const finishOf = (p: Plug): Finish => (p === 'flat' ? 'nickel' : c.finish);
  return (
    <div className="flex flex-col gap-x-14 gap-y-10 lg:grid lg:grid-cols-[3fr_2fr]">
      <div className="space-y-10">
        <PlugPicker legend="Connector on one end" name="a" value={c.a} plugs={allPlugs} finishOf={finishOf} onChange={(a) => set({ a })} />
        <div>
          <PlugPicker legend="Connector on the other end" name="b" value={c.b} plugs={partnersOf(c.a)} finishOf={finishOf} onChange={(b) => set({ b })} />
          <p className="mt-3 max-w-[60ch] text-black/75">These are the connectors that work with your first choice. Need a different pair, such as XLR to a guitar jack? <Link href="/contact" className="link">Ask us</Link>.</p>
        </div>
        <div>
          <Options legend="Cable" name="cable" value={c.cable} options={cables.map((x) => ({ value: x.name, label: x.name }))} onChange={(name) => set({ cable: name })} />
          {(c.a === 'flat' || c.b === 'flat') && <p className="mt-3 text-black/75">Flat-back jacks come in nickel, with {cables.map((x) => x.name).join(' or ')} cable.</p>}
        </div>
        <div className="space-y-3">
          <Options legend="Length" name="length" value={lengthOk ? c.length : -1} options={presets.filter((v) => v >= cable.min && v <= cable.max).map((v) => ({ value: v, label: lengthLabel(v) }))} onChange={(length) => set({ length })} />
          <label className="field max-w-60">Or type a length in metres
            <input inputMode="decimal" value={text} aria-invalid={!lengthOk} aria-describedby="length-help"
              onChange={(e) => { const t = e.target.value.replace(',', '.'), n = Math.round(parseFloat(t) * 100) / 100; if (n >= cable.min && n <= cable.max) set({ length: n }); setText(t); setAdded(false); }} />
          </label>
          <p id="length-help" className={lengthOk ? 'text-black/75' : 'font-semibold text-[#8f1812]'}>{lengthOk ? `${cable.name} can be anything from ${lengthLabel(cable.min)} to ${lengthLabel(cable.max)}.` : `Enter a length between ${cable.min} and ${cable.max} metres.`}</p>
        </div>
        <Options<Finish> legend="Connector finish" name="finish" value={c.finish} options={finishesFor(config.ends).map((v) => ({ value: v, label: v === 'black' ? 'Black and gold' : 'Nickel' }))} onChange={(finish) => set({ finish })} />
        <Options<Sleeve> legend="Sleeve colour, to tell your cables apart" name="sleeve" value={c.sleeve} options={(Object.keys(sleeves) as Sleeve[]).map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1), swatch: sleeves[v] }))} onChange={(sleeve) => set({ sleeve })} />
        <Options legend="Quantity" name="pack" value={c.pack} options={packs[config.kind].map((v) => ({ value: v, label: packLabel(v) }))} onChange={(pack) => set({ pack })} />
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 h-fit border-t border-black/30 lg:bottom-auto lg:top-24 lg:mx-0 lg:border-0">
        <div className="bg-mist px-5 py-4 lg:p-8">
          <div className="hidden lg:block"><CablePreview config={config} plugs={[c.a, c.b]} /></div>
          <h2 className="!text-2xl lg:mt-2 lg:!text-3xl">{nameOf(config)}</h2>
          <p className="mt-1 lg:mt-2">{plugLabels[c.a]} to {plugLabels[c.b].replace(/^(Straight|Right|Flat)/, (w) => w.toLowerCase())}, {lengthLabel(c.length)}{c.pack > 1 && `, ${packLabel(c.pack).toLowerCase()}`}</p>
          <div className="mt-3 flex items-center justify-between gap-4 border-t border-black/30 pt-3 lg:mt-5 lg:pt-5">
            <p className="num text-3xl font-semibold lg:text-4xl" aria-live="polite">{price ? rupees(price) : 'Check length'}</p>
            <button className="btn" disabled={!price} onClick={() => { addToCart(config); setAdded(true); }}>Add to cart</button>
          </div>
          <p role="status" className={added ? 'mt-3' : 'lg:mt-3 lg:min-h-7'}>{added && <>Added to your cart. <Link href="/cart" className="link font-semibold">Go to cart</Link></>}</p>
        </div>
      </div>
    </div>
  );
}
