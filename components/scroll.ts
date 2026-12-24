'use client';
import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const watch = (cb: () => void) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
export const useReducedMotion = () => useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 to 1 as v goes from a to b, eased at both ends. */
export const ramp = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * Calls draw(progress) while a tall section scrolls behind its sticky child.
 * Progress follows the scrollbar with a little glide, and the loop stops when nothing moves.
 */
export function useScrub(ref: RefObject<HTMLElement | null>, draw: (p: number) => void, on: boolean) {
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    if (!on || !ref.current) return;
    const el = ref.current;
    let raf = 0, now = -1, last = 0;
    const target = () => { const r = el.getBoundingClientRect(); return clamp(-(r.top - 64) / Math.max(1, r.height - innerHeight + 64)); };
    const tick = (time: number) => {
      const t = target(), dt = last ? time - last : 16;
      last = time;
      now = now < 0 || Math.abs(t - now) < 0.0004 ? t : now + (t - now) * (1 - Math.exp(-dt / 90)); // by time, so a slow device still keeps up
      latest.current(now);
      raf = now === t ? 0 : requestAnimationFrame(tick);
      if (!raf) last = 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    wake();
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    el.addEventListener('redraw', wake);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', wake); removeEventListener('resize', wake); el.removeEventListener('redraw', wake); };
  }, [on, ref]);
}
