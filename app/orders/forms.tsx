'use client';
import { startTransition, useActionState, useState } from 'react';
import { steady } from '@/lib/steady';
import { couriers, stageLabels, statuses, type Status } from '@/lib/tracking';
import { email, findMissing, login, save, type Result } from './actions';

const offline = (text: string): Result => ({ ok: false, text });
const signIn = steady<Result>(login, offline('The connection was cut before we got an answer. Check your internet, reload the page and try again.'), true);
const look = steady<Result>(() => findMissing(), offline('The connection was cut. Try again.'), true);
const store = steady<Result>(save, offline('The connection was cut, so this may not be saved. Press Save again.'));
const mail = steady<Result>(email, offline('The connection was cut. Reload the page to see whether the email was sent.'));

const Note = ({ r }: { r: Result }) => <p role="status" className={`empty:hidden ${r?.ok ? '' : 'font-semibold text-[#8f1812]'}`}>{r?.text}</p>;

export function Login() {
  const [r, go, busy] = useActionState(signIn, null);
  return (
    <form action={go} className="mt-8 grid max-w-sm gap-4">
      <label className="field">Password<input name="password" type="password" required autoComplete="current-password" /></label>
      <button className="btn" disabled={busy}>Sign in</button>
      <Note r={r} />
    </form>
  );
}

export function FindMissing() {
  const [r, go, busy] = useActionState(look, null);
  return <form action={go} className="flex flex-wrap items-center gap-x-4 gap-y-2"><button className="link font-semibold" disabled={busy}>{busy ? 'Checking Razorpay…' : 'Check Razorpay for missing orders'}</button><Note r={r} /></form>;
}

type Props = { id: string; status: Status; courier: string; tracking: string; note: string; confirmed: string; shipped: string };
export function Editor(o: Props) {
  const [r, go, busy] = useActionState(store, null), [e, send, sending] = useActionState(mail, null), [status, setStatus] = useState(o.status);
  const parcel = status === 'shipped' || status === 'delivered';
  return (
    <div className="grid h-fit gap-5 bg-mist p-5 sm:p-6">
      <form onSubmit={(ev) => { ev.preventDefault(); /* a plain form action would clear what was typed when there is a mistake */ if (status === 'cancelled' && o.status !== 'cancelled' && !confirm(`Cancel ${o.id}? This does not refund the buyer. Do that in Razorpay.`)) return; const f = new FormData(ev.currentTarget); startTransition(() => go(f)); }} action={go} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="number" value={o.id} />
        <label className="field sm:col-span-2">Stage<select name="status" value={status} onChange={(ev) => setStatus(ev.target.value as Status)}>{statuses.map((s) => <option key={s} value={s}>{stageLabels[s]}</option>)}</select></label>
        <div className={parcel ? 'contents' : 'hidden'}>
          <label className="field">Courier<select key={o.courier} name="courier" defaultValue={o.courier}><option value="">Choose</option>{Object.keys(couriers).map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field">Tracking number<input key={o.tracking} name="tracking" defaultValue={o.tracking} maxLength={40} autoComplete="off" autoCapitalize="characters" /></label>
        </div>
        <label className="field sm:col-span-2">Note, only you see this<textarea key={o.note} name="note" rows={2} maxLength={1000} defaultValue={o.note} /></label>
        <button className="btn sm:col-span-2" disabled={busy}>{busy ? 'Saving…' : status === 'shipped' && !o.shipped ? 'Save and email the buyer' : 'Save'}</button>
        <div className="sm:col-span-2 empty:hidden"><Note r={r} /></div>
      </form>
      <form action={send} className="grid gap-1 border-t border-black/30 pt-4 text-[.95rem]">
        <input type="hidden" name="number" value={o.id} />
        <p>{o.confirmed ? `Confirmation emailed ${o.confirmed}. ` : 'Confirmation not emailed. '}<button className="link" name="kind" value="confirm" disabled={sending}>{o.confirmed ? 'Send again' : 'Email confirmation'}</button></p>
        {o.tracking && <p>{o.shipped ? `Tracking emailed ${o.shipped}. ` : 'Tracking not emailed. '}<button className="link" name="kind" value="shipped" disabled={sending}>{o.shipped ? 'Send again' : 'Email tracking number'}</button></p>}
        <Note r={e} />
      </form>
    </div>
  );
}
