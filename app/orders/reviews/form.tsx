'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { sources, type Review } from '@/lib/reviews';
import { steady } from '@/lib/steady';
import type { Result } from '../actions';
import { saveReview } from './actions';

const store = steady<Result>(saveReview, { ok: false, text: 'The connection was cut, so this may not be saved. Press the button again.' });

/** Phone photos are too big to send as they are, so the browser shrinks them first. */
async function shrink(file: File) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('No image'))), 'image/jpeg', 0.88));
}

export function ReviewForm({ review: r, cables, today }: { review?: Review; cables: [slug: string, name: string][]; today: string }) {
  const [result, go, busy] = useActionState(store, null), form = useRef<HTMLFormElement>(null), [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null), [bad, setBad] = useState(false), [reading, setReading] = useState(false), latest = useRef(0);
  useEffect(() => { if (result?.ok && !r) { form.current?.reset(); setPhoto(null); } }, [result, r]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);
  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0], turn = ++latest.current;
    setPhoto(null); setBad(false); setReading(Boolean(file));
    if (!file) return;
    const blob = await shrink(file).catch(() => null);
    if (turn !== latest.current) return; // another photo was picked meanwhile
    setReading(false);
    if (blob) setPhoto({ blob, url: URL.createObjectURL(blob) }); else { setBad(true); input.value = ''; }
  }
  const shown = photo?.url ?? (r?.photo && `/photos/${r.photo}`);
  return (
    <form ref={form} className="grid gap-4 bg-mist p-5 sm:grid-cols-2 sm:p-6" onSubmit={(e) => {
      e.preventDefault(); // a plain form action would clear what was typed when there is a mistake
      const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null, f = new FormData(e.currentTarget, button);
      if (button?.value === 'remove' && !confirm(`Remove the review from ${r?.name}? This cannot be undone.`)) return;
      if (photo) f.set('photo', photo.blob, 'photo.jpg');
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
      <div className="flex flex-wrap items-start gap-5 sm:col-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown} alt="The photo for this review" className="max-h-40 max-w-40" />}
        <div className="min-w-0 flex-1 basis-60">
          <label className="field">{shown ? 'Change the photo' : 'Photo of the customer or their cable (optional)'}<input type="file" accept="image/*" onChange={(e) => pick(e.currentTarget)} /></label>
          <p role="status" className="mt-2 font-semibold text-[#8f1812] empty:hidden">{bad && 'That photo could not be opened. Try a JPG or PNG.'}</p>
          {r?.photo && !photo && <label className="mt-3 flex items-start gap-3"><input type="checkbox" name="nophoto" value="yes" className="mt-1 size-5 shrink-0 accent-black" />Take this photo off the website</label>}
        </div>
      </div>
      <label className="flex items-start gap-3 sm:col-span-2"><input type="checkbox" name="agreed" value="yes" required defaultChecked={Boolean(r)} className="mt-1 size-5 shrink-0 accent-black" />The customer agreed to have their words, name, city and any photo on the website</label>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <button className="btn" disabled={busy || reading}>{r ? 'Save changes' : 'Add review'}</button>
        {r && <button className="link" name="do" value="remove" formNoValidate disabled={busy}>Remove</button>}
        <p role="status" className={`empty:hidden ${result?.ok ? '' : 'font-semibold text-[#8f1812]'}`}>{result?.text}</p>
      </div>
    </form>
  );
}
