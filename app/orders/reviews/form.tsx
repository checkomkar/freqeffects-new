'use client';
import { startTransition, useActionState, useEffect, useRef } from 'react';
import { sources, type Review } from '@/lib/reviews';
import { steady } from '@/lib/steady';
import type { Result } from '../actions';
import { saveReview } from './actions';

const store = steady<Result>(saveReview, { ok: false, text: 'The connection was cut, so this may not be saved. Press the button again.' });

export function ReviewForm({ review: r, cables, today }: { review?: Review; cables: [slug: string, name: string][]; today: string }) {
  const [result, go, busy] = useActionState(store, null), form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (result?.ok && !r) form.current?.reset(); }, [result, r]);
  return (
    <form ref={form} className="grid gap-4 bg-mist p-5 sm:grid-cols-2 sm:p-6" onSubmit={(e) => {
      e.preventDefault(); // a plain form action would clear what was typed when there is a mistake
      const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null, f = new FormData(e.currentTarget, button);
      if (button?.value === 'remove' && !confirm(`Remove the review from ${r?.name}? This cannot be undone.`)) return;
      startTransition(() => go(f));
    }}>
      {r && <input type="hidden" name="id" value={r.id} />}
      <label className="field sm:col-span-2">What the customer said, in their own words<textarea name="words" rows={5} required maxLength={1500} defaultValue={r?.words} /></label>
      <label className="field">Customer’s name<input name="name" required maxLength={60} defaultValue={r?.name} autoComplete="off" /></label>
      <label className="field">City (optional)<input name="city" maxLength={60} defaultValue={r?.city} autoComplete="off" /></label>
      <label className="field">Cable they bought<select name="product" defaultValue={r?.product ?? ''}><option value="">Something else, or not sure</option>{cables.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}</select></label>
      <label className="field">Rating<select name="stars" defaultValue={r?.stars ?? ''}><option value="">They did not give one</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}</select></label>
      <label className="field">How they sent it<select name="source" defaultValue={r?.source ?? sources[0]}>{sources.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label className="field">When they said it<input name="said_on" type="date" required max={today} defaultValue={r?.said_on ?? today} /></label>
      <label className="flex items-start gap-3 sm:col-span-2"><input type="checkbox" name="agreed" value="yes" required defaultChecked={Boolean(r)} className="mt-1 size-5 shrink-0 accent-black" />The customer agreed to have their words, name and city on the website</label>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <button className="btn" disabled={busy}>{r ? 'Save changes' : 'Add review'}</button>
        {r && <button className="link" name="do" value="remove" formNoValidate disabled={busy}>Remove</button>}
        <p role="status" className={`empty:hidden ${result?.ok ? '' : 'font-semibold text-[#8f1812]'}`}>{result?.text}</p>
      </div>
    </form>
  );
}
