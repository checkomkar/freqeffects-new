'use client';
import { track } from '@/lib/analytics';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

/** Floating button and short form. It writes the buyer's message and opens it in WhatsApp or their email app. */
export function CustomOrder({ whatsapp, email }: { whatsapp: string; email: string }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [covered, setCovered] = useState(false);

  // The landing film and the cable pull put their own text where the button sits, so step aside for them.
  useEffect(() => {
    const check = () => {
      const film = document.querySelector('.film')?.getBoundingClientRect();
      const onHero = scrollY < innerHeight * 0.2 && innerWidth > innerHeight * 0.8;
      const pull = document.querySelector('.pull')?.getBoundingClientRect();
      const inFilm = !!film && film.bottom > innerHeight * 0.9 && !onHero;
      const priceBar = path === '/build' && innerWidth < 1024; // the builder keeps its price at the bottom of small screens
      setCovered(priceBar || inFilm || (!!pull && pull.top < innerHeight * 0.3 && pull.bottom > innerHeight * 0.9));
    };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check); };
  }, [path]);

  if (path === '/cart' || path.startsWith('/orders')) return null; // keep the payment form and the owner's page clear

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? (whatsapp ? 'whatsapp' : 'email');
    const text = [
      `Hello FreqEffects, I would like a custom order.\n\n${get('need')}`,
      get('length') && `Length: ${get('length')}`, get('quantity') && `Quantity: ${get('quantity')}`,
      path.startsWith('/products/') && `I was looking at: ${location.origin}${path}`,
    ].filter(Boolean).join('\n');
    track('generate_lead', { method: via });
    if (via === 'whatsapp') window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else location.href = `mailto:${email}?subject=${encodeURIComponent('Custom cable order')}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  }

  return (
    <>
      <button type="button" className="btn ask-button" data-covered={covered || undefined} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden><path d="M2.5 3.5h15v10.5H9l-4 3.2V14H2.5z" /></svg>
        Custom order
      </button>
      {/* a click on the backdrop lands on the dialog itself */}
      <dialog ref={dialog} className="ask" aria-labelledby="ask-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <form onSubmit={send} className="grid grid-cols-2 gap-4 p-6 sm:p-7">
          <div className="col-span-2 flex items-start justify-between gap-4">
            <h2 id="ask-title" className="!text-[1.7rem]">Can’t find the cable you need?</h2>
            <button type="button" aria-label="Close" className="-mr-3 -mt-2 grid size-11 shrink-0 place-items-center text-2xl leading-none" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <p className="col-span-2 -mt-1">Tell us what you want to connect. We will reply with what we can make and the price.</p>
          <label className="field col-span-2">What do you need?<textarea name="need" required rows={3} maxLength={800} placeholder="An 8-way loom from my interface to the patchbay" /></label>
          <label className="field">Length (optional)<input name="length" maxLength={40} placeholder="3 metres" /></label>
          <label className="field">Quantity (optional)<input name="quantity" maxLength={20} inputMode="numeric" /></label>
          {whatsapp && <button className="btn col-span-2" value="whatsapp">Continue in WhatsApp</button>}
          {email && <button className={`btn col-span-2 ${whatsapp ? 'btn-line' : ''}`} value="email">Continue by email</button>}
          <p className="col-span-2 text-[.95rem] text-black/75">Your message opens ready to send. You can add photos there too.</p>
        </form>
      </dialog>
    </>
  );
}
