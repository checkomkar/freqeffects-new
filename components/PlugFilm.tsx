'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import track from '@/lib/plug-track.json';
import { clamp, ramp, useReducedMotion, useScrub } from './scroll';

/* 110 rendered frames of the plug with a transparent background (brand/plug/plug.py).
   Scrolling picks the frame; the colour behind it is plain CSS. */
const COUNT = 110;
type Part = 'shell' | 'tip' | 'chuck' | 'boot' | 'sleeve';
const frameAt: [number, number][] = [[0, 0], [0.05, 0], [0.34, 52], [0.5, 64], [0.63, 80], [0.79, 88], [0.95, 109], [1, 109]];
const parts: { id: Part; up: boolean; title: string; text: string }[] = [
  { id: 'shell', up: true, title: 'Shell', text: 'Black metal, 14.5 mm across' },
  { id: 'tip', up: false, title: 'Contact', text: 'Gold, with a one-piece tip and no rivets' },
  { id: 'chuck', up: true, title: 'Chuck', text: 'Grips the jacket, so a tug stops here' },
  { id: 'boot', up: false, title: 'Boot', text: 'Screws in to lock the plug shut' },
  { id: 'sleeve', up: true, title: 'Sleeve', text: 'Ours, in black, red, white or blue' },
];
const src = (tall: boolean, i: number) => `/film/${tall ? 'tall' : 'wide'}/${String(i).padStart(3, '0')}.webp`;
const copy = {
  h1: 'Built by\u00a0hand.\nMade to be\u00a0heard.',
  intro: 'Neutrik plugs and studio-grade cable, soldered by hand in India.',
  parts: 'Everything inside the plug',
  joint: 'Two solder joints carry your whole sound',
  jointText: 'Core to the tip, shield to the sleeve. We tin and solder both by hand, then test the cable from end to end.',
  end: 'Then we screw it shut and stand behind it',
  endText: 'If one of our joints fails in normal use, we repair or replace the cable. That holds for as long as you own it.',
};

export function PlugFilm() {
  const reduced = useReducedMotion();
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), poster = useRef<HTMLPictureElement>(null);
  const red = useRef<HTMLDivElement>(null), white = useRef<HTMLDivElement>(null);
  const beats = useRef<Record<string, HTMLElement | null>>({}), labels = useRef<Record<string, HTMLElement | null>>({});
  const want = useRef({ frame: 0, shown: -1 });
  const frames = useRef<{ tall: boolean; list: (HTMLImageElement | undefined)[] }>({ tall: false, list: [] });

  useEffect(() => {
    if (reduced) return;
    const mq = matchMedia('(max-aspect-ratio: 4/5)');
    let live = 0;
    const load = async () => {
      const run = ++live, tall = mq.matches, list: (HTMLImageElement | undefined)[] = new Array(COUNT);
      frames.current = { tall, list };
      want.current.shown = -1;
      // coarse pass first, so fast scrolling always has a nearby frame to show
      const order = [16, 8, 4, 2, 1].flatMap((s) => Array.from({ length: Math.ceil(COUNT / s) }, (_, i) => i * s)).filter((v, i, a) => a.indexOf(v) === i);
      const next = async (): Promise<void> => {
        const i = order.shift();
        if (i === undefined || run !== live) return;
        const img = new Image();
        img.src = src(tall, i);
        try { await img.decode(); list[i] = img; const w = want.current; if (w.shown < 0 || Math.abs(i - w.frame) < Math.abs(w.shown - w.frame)) box.current?.dispatchEvent(new Event('redraw')); } catch { /* the nearest loaded frame is used instead */ }
        return next();
      };
      await Promise.all(Array.from({ length: 6 }, next));
    };
    load();
    mq.addEventListener('change', load);
    return () => { live = -1; mq.removeEventListener('change', load); };
  }, [reduced]);

  useScrub(box, (p) => {
    const cv = canvas.current;
    if (!cv) return;
    const k = Math.max(1, frameAt.findIndex(([q]) => p <= q)), [p0, f0] = frameAt[k - 1], [p1, f1] = frameAt[k];
    const f = Math.round(f0 + (f1 - f0) * clamp((p - p0) / (p1 - p0)));
    const { tall, list } = frames.current;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    let img: HTMLImageElement | undefined;
    want.current = { frame: f, shown: -1 };
    for (let d = 0; d < COUNT && !img; d++) { const i = list[f - d] ? f - d : f + d; img = list[i]; if (img) want.current.shown = i; }
    const [iw, ih] = tall ? [9, 16] : [16, 9];
    const s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s, ox = (W - w) / 2;
    const oy = (H - h) / 2 - (tall ? ramp(p, 0.84, 0.95) * H * 0.38 : 0); // phones: lift the closed plug clear of the text
    const c = cv.getContext('2d')!;
    c.clearRect(0, 0, cv.width, cv.height);
    if (img) {
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, ox * dpr, oy * dpr, w * dpr, h * dpr);
      if (poster.current) poster.current.style.visibility = 'hidden';
    }
    const at = (id: Part | 'joint') => { const [x, y] = track[f][id]; return tall ? [ox + y * w, oy + (1 - x) * h] : [ox + x * w, oy + y * h]; };

    const show = (el: HTMLElement | null, o: number) => { if (el) { el.style.opacity = String(o); el.style.visibility = o < 0.02 ? 'hidden' : 'visible'; } };
    show(beats.current.hero, 1 - ramp(p, 0.05, 0.12));
    show(beats.current.parts, ramp(p, 0.29, 0.35) * (1 - ramp(p, 0.5, 0.54)));
    show(beats.current.joint, ramp(p, 0.62, 0.67) * (1 - ramp(p, 0.78, 0.81)));
    show(beats.current.end, ramp(p, 0.92, 0.97));
    parts.forEach(({ id }, i) => {
      const el = labels.current[id];
      if (!el) return;
      show(el, ramp(p, 0.31 + i * 0.022, 0.35 + i * 0.022) * (1 - ramp(p, 0.5, 0.53)));
      const [x, y0] = at(id);
      const y = tall && id === 'shell' ? Math.min(y0, H - 90) : tall && id === 'tip' ? Math.min(y0, H - 192) : y0; // short phones: keep both lower labels on screen
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    const [jx, jy] = at('joint'), r = ramp(p, 0.53, 0.65), wipe = ramp(p, 0.81, 0.92);
    red.current!.style.clipPath = `circle(${(r * Math.hypot(W, H)).toFixed(0)}px at ${jx.toFixed(0)}px ${jy.toFixed(0)}px)`;
    white.current!.style.clipPath = tall ? `inset(${((1 - wipe) * 100).toFixed(2)}% 0 0 0)` : `inset(0 0 0 ${((1 - wipe) * 100).toFixed(2)}%)`;
  }, !reduced);

  const cta = <div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-red">Shop cables</Link><Link href="/build" className="btn btn-line">Build your own</Link></div>;

  if (reduced) return (
    <>
      <Still bg="bg-black text-white" frame={0}><h1 className="max-w-[9ch] whitespace-pre-line text-balance">{copy.h1}</h1><p className="mt-5 max-w-[34ch] text-lg">{copy.intro}</p>{cta}</Still>
      <Still bg="bg-black text-white" frame={58}><h2 className="max-w-[12ch]">{copy.parts}</h2><ul className="mt-5 space-y-2">{parts.map((q) => <li key={q.id}><strong>{q.title}.</strong> {q.text}.</li>)}</ul></Still>
      <Still bg="bg-red text-white" frame={84}><h2 className="max-w-[16ch]">{copy.joint}</h2><p className="mt-5 max-w-[44ch] text-lg">{copy.jointText}</p></Still>
      <Still bg="bg-white" frame={109}><h2 className="max-w-[16ch]">{copy.end}</h2><p className="mt-5 max-w-[44ch] text-lg">{copy.endText}</p></Still>
    </>
  );

  const beat = (id: string) => (el: HTMLElement | null) => { beats.current[id] = el; };
  return (
    <section ref={box} className="film" aria-label="A FreqEffects plug, taken apart">
      <div className="film-stage bg-black">
        <div ref={red} className="absolute inset-0 bg-red" style={{ clipPath: 'circle(0)' }} />
        <div ref={white} className="absolute inset-0 bg-white" style={{ clipPath: 'inset(0 0 0 100%)' }} />
        <picture ref={poster}>
          <source media="(max-aspect-ratio: 4/5)" srcSet={src(true, 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src(false, 0)} alt="Black Neutrik jack plug with a gold tip and a red FreqEffects sleeve" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />

        <div ref={beat('hero')} className="film-copy film-hero text-white">
          <h1 className="max-w-[9ch] whitespace-pre-line text-balance">{copy.h1}</h1>
          <p className="mt-5 max-w-[32ch] text-lg text-white/85">{copy.intro}</p>
          {cta}
        </div>
        <div ref={beat('parts')} className="film-copy film-parts text-white" style={{ opacity: 0 }}><h2 className="max-w-[11ch]">{copy.parts}</h2></div>
        <ul className="text-white">
          {parts.map((q) => (
            <li key={q.id} ref={(el) => { labels.current[q.id] = el; }} className={`film-label ${q.up ? 'is-up' : 'is-down'} is-${q.id}`} style={{ opacity: 0 }}>
              <div><strong className="block font-semibold">{q.title}</strong><span className="block leading-snug text-white/80">{q.text}</span></div>
            </li>
          ))}
        </ul>
        <div ref={beat('joint')} className="film-copy film-low is-joint text-white" style={{ opacity: 0 }}><h2 className="max-w-[21ch]">{copy.joint}</h2><p className="max-w-[40ch] text-lg">{copy.jointText}</p></div>
        <div ref={beat('end')} className="film-copy film-low" style={{ opacity: 0 }}><h2 className="max-w-[21ch]">{copy.end}</h2><p className="max-w-[40ch] text-lg">{copy.endText} <Link href="/policies/warranty" className="link">Read the warranty</Link></p></div>
      </div>
    </section>
  );
}

function Still({ bg, frame, children }: { bg: string; frame: number; children: React.ReactNode }) {
  return (
    <section className={bg}>
      <div className="wrap grid items-center gap-8 py-14 lg:grid-cols-2">
        <div>{children}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(false, frame)} alt="" width={1920} height={1080} loading={frame ? 'lazy' : 'eager'} className="w-full" />
      </div>
    </section>
  );
}
