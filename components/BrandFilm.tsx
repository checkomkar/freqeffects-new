'use client';
import { useEffect, useRef, useState } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { useReducedMotion } from '@/components/scroll';
import { site } from '@/lib/site';

const file = (tall: boolean, ext: string) => `/video/freqeffects-film-${tall ? '9x16' : '16x9'}.${ext}`;

/** The 41 second film. It loads as it comes near, plays silently while on screen and waits when it is not. Upright phones get the 9:16 cut. */
export function BrandFilm() {
  const [tall, setTall] = useState<boolean>();
  const [muted, setMuted] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const ours = useRef(false), held = useRef(false);   // whether we paused it or the visitor did, so theirs is respected
  const still = useReducedMotion();

  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTall(matchMedia('(max-aspect-ratio: 4/5)').matches); near.disconnect(); } }, { rootMargin: '100% 0px' });
    near.observe(video.current!);
    return () => near.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current!;
    if (tall === undefined) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= .5) { if (!still && !held.current && !v.ended) v.play().catch(() => { /* the visible controls still work */ }); }
      else if (!v.paused) { ours.current = true; v.pause(); }
    }, { threshold: [0, .5] });
    seen.observe(v);
    return () => seen.disconnect();
  }, [tall, still]);

  const soundOn = () => { const v = video.current!; v.muted = false; v.currentTime = 0; v.play().catch(() => { /* the visible controls still work */ }); v.focus({ preventScroll: true }); };

  return (
    <section id="film" className="brand-film" aria-label="The FreqEffects film">
      <div className="wrap pb-10 pt-20 sm:pb-14 sm:pt-28"><h2 className="max-w-[14ch]">Hear the music, not the cable</h2></div>
      <div className="relative">
        <video ref={video} controls playsInline muted={muted} preload="none"
          src={tall === undefined ? undefined : file(tall, 'mp4')} poster={tall === undefined ? undefined : file(tall, 'jpg')}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)} onPlay={() => { held.current = false; }}
          onPause={(e) => { if (ours.current) ours.current = false; else if (!e.currentTarget.ended) held.current = true; }}>
          <track kind="captions" src="/video/freqeffects-film.vtt" srcLang="en" label="English" />
        </video>
        {muted && tall !== undefined && <button type="button" className="btn btn-white brand-film-sound" onClick={soundOn}>Turn on sound</button>}
      </div>
      <JsonLd data={{
        '@type': 'VideoObject', name: 'FreqEffects: hear the music, not the cable', duration: 'PT41S', uploadDate: '2026-12-24T00:00:00+05:30', inLanguage: 'en-IN',
        description: 'How a FreqEffects cable is made in India: Neutrik connectors at both ends, Mogami, Klotz, Belden or Spectra cable cut to length, and hand-soldered joints.',
        thumbnailUrl: [site.url + file(false, 'jpg')], contentUrl: site.url + file(false, 'mp4'),
      }} />
    </section>
  );
}
