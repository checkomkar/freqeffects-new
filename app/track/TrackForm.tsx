'use client';
import { startTransition, useActionState } from 'react';
import { steady } from '@/lib/steady';
import { stageLabels, stages, stageText } from '@/lib/tracking';
import { findOrder, type Found } from './actions';

const find = steady<Found>(findOrder, { error: 'The connection was cut. Check your internet and try again.' }, true);

export function TrackForm({ order }: { order: string }) {
  const [r, go, busy] = useActionState(find, null);
  const found = r && 'id' in r ? r : null, at = found ? stages.indexOf(found.status as never) : -1;
  const dates = found ? [found.placed, '', found.shipped, found.delivered] : [];
  return (
    <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[2fr_3fr]">
      <form action={go} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => go(f)); /* keeps what was typed */ }} className="grid h-fit gap-4 bg-mist p-6 sm:p-8">
        <label className="field">Order number<input name="order" required defaultValue={found?.id ?? order} key={found?.id ?? order} placeholder="FQ-1001" maxLength={12} autoComplete="off" /></label>
        <label className="field">Mobile number<input name="phone" required type="tel" autoComplete="tel" maxLength={16} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Looking…' : 'Track order'}</button>
        <p role="alert" className="font-semibold text-[#8f1812] empty:hidden">{r && 'error' in r ? r.error : ''}</p>
      </form>
      <div aria-live="polite">{found && <>
        <h2>{found.id}</h2>
        <p className="mt-3 text-lg">{stageText[found.status]}</p>
        {at >= 0 && <ol className="mt-8">{stages.map((s, i) => (
          <li key={s} aria-current={i === at ? 'step' : undefined} className={`relative flex justify-between gap-6 pb-7 pl-9 last:pb-0 ${i > at ? 'text-black/70' : ''} ${i === at ? 'font-semibold' : ''}`}>
            {i < stages.length - 1 && <span aria-hidden className={`absolute bottom-0 left-[.5rem] top-3 w-[3px] ${i < at ? 'bg-red' : 'bg-black/20'}`} />}
            <span aria-hidden className={`absolute left-0 top-[.2rem] size-[1.2rem] rounded-full border-[3px] ${i <= at ? 'border-red bg-red' : 'border-black/30 bg-white'}`} />
            <span>{stageLabels[s]}<span className="sr-only">{i < at ? ', done' : i > at ? ', not yet' : ''}</span></span><span className="font-normal">{dates[i]}</span>
          </li>
        ))}</ol>}
        {found.tracking && <div className="mt-8 border-t border-black/30 pt-6"><p>{found.courier}, tracking number <strong className="[overflow-wrap:anywhere]">{found.tracking}</strong></p>
          {found.url && <a className="btn btn-red mt-4" href={found.url} target="_blank" rel="noopener noreferrer">Track with {found.courier}</a>}</div>}
        <div className="mt-8 border-t border-black/30 pt-6"><h3>In this order</h3><ul className="mt-2 list-disc space-y-1 pl-5">{found.items.map((i, n) => <li key={n}>{i}</li>)}</ul></div>
      </>}</div>
    </div>
  );
}
