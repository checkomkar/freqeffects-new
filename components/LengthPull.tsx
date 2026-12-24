'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { priceOf } from '@/lib/catalog';
import { rupees } from '@/lib/site';
import { clamp, useReducedMotion, useScrub } from './scroll';

const uses: [number, string][] = [[1, 'Gear sitting side by side'], [3.4, 'Playing at home'], [6.2, 'Rehearsals and small stages'], [99, 'Big stages, with a buffered pedal first']];

/** Scrolling pulls the cable across the screen, half a metre to ten. */
export function LengthPull() {
  const reduced = useReducedMotion();
  const box = useRef<HTMLElement>(null), cable = useRef<HTMLDivElement>(null);
  const [m, setM] = useState(0.5);
  useScrub(box, (p) => {
    const t = clamp((p - 0.04) / 0.86);
    setM(Math.round((0.5 + t * 9.5) * 10) / 10);
    if (cable.current) cable.current.style.transform = `translateX(${(78 - t * 74).toFixed(2)}vw)`;
  }, !reduced);
  const length = reduced ? 5 : m;
  return (
    <section ref={box} className={reduced ? 'bg-red text-white' : 'pull bg-red text-white'} aria-label="Any length you need">
      <div className="pull-stage">
        <div className="wrap flex flex-wrap items-start justify-between gap-x-14 gap-y-5 pt-10 sm:pt-16">
          <h2 className="max-w-[12ch]">Cut to the length you ask for</h2>
          <div className="sm:w-[22rem]"><p className="text-lg">Not 3 metres or 6. Exactly what your room, rack or pedalboard needs, down to the centimetre.</p><Link href="/build" className="btn btn-white mt-6">Build your own</Link></div>
        </div>
        <div ref={cable} className="pull-cable" aria-hidden style={{ transform: reduced ? 'translateX(20vw)' : 'translateX(78vw)' }} />
        <div className="wrap flex flex-col gap-x-10 gap-y-3 pb-8 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:pb-12" aria-hidden={!reduced}>
          <p className="num text-[clamp(5rem,17vw,16rem)] font-medium leading-[.8] !tracking-[-.06em]">{length.toFixed(1)}<span className="ml-[.12em] text-[.32em] !tracking-normal">metres</span></p>
          <p className="text-lg sm:w-[22rem]"><strong className="num block text-3xl font-semibold">{rupees(priceOf({ kind: 'instrument', cable: 'mogami-2524', length, ends: 'ss', finish: 'black', sleeve: 'red', pack: 1 })!)}</strong>in Mogami 2524<span className="mt-1 block">{uses.find(([x]) => length <= x)![1]}</span></p>
        </div>
      </div>
    </section>
  );
}
