'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { readChoice, saveChoice, startAnalytics } from '@/lib/analytics';

/** Asks once, then loads Google Analytics only for visitors who agree. */
export function Analytics({ id }: { id: string }) {
  const path = usePathname();
  const [ask, setAsk] = useState(false);
  const owner = path.startsWith('/orders'); // never counted
  useEffect(() => { if (owner) return; const c = readChoice(); if (c === 'yes') startAnalytics(id); else setAsk(c === null); }, [id, owner]);
  if (!ask || owner || path === '/cart' || path === '/build') return null; // these keep the bottom of the screen for paying and prices
  const answer = (v: 'yes' | 'no') => { saveChoice(v); setAsk(false); if (v === 'yes') startAnalytics(id); };
  return (
    <section aria-label="Visitor statistics" className="fixed inset-x-0 bottom-0 z-50 border-t border-black/30 bg-white p-5 text-black sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-md sm:border">
      <p>May we count your visit? Google Analytics shows us which cables and guides people look at. We do not use it for ads. <Link href="/policies/privacy" className="link">Privacy</Link></p>
      <div className="mt-4 flex gap-3"><button className="btn" onClick={() => answer('yes')}>Allow</button><button className="btn btn-line" onClick={() => answer('no')}>No thanks</button></div>
    </section>
  );
}

/** On the privacy page, so the answer can be changed later. */
export function AnalyticsChoice() {
  const [choice, setChoice] = useState<'yes' | 'no' | null>(null);
  useEffect(() => setChoice(readChoice()), []);
  const change = () => { saveChoice(choice === 'yes' ? 'no' : 'yes'); location.reload(); };
  return <p>Visitor statistics are {choice === 'yes' ? 'on' : 'off'} in this browser. <button className="link font-semibold" onClick={change}>Turn them {choice === 'yes' ? 'off' : 'on'}</button></p>;
}
