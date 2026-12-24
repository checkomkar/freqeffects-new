'use client';
import { useSyncExternalStore } from 'react';
import { cartEvent } from './analytics';
import { keyOf, priceOf, type Config } from './catalog';

export type Line = { config: Config; qty: number };
const KEY = 'fqfx-cart-v1';
const EMPTY: Line[] = [];
let cache: Line[] | null = null;
const listeners = new Set<() => void>();

function read(): Line[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    // drop anything we no longer sell instead of failing at checkout
    cache = Array.isArray(raw) ? raw.filter((l) => l?.config && priceOf(l.config) !== null && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 20) : [];
  } catch { cache = []; }
  return cache!;
}
function write(next: Line[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: cart lasts for this visit */ }
  listeners.forEach((l) => l());
}
function subscribe(fn: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; fn(); } };
  listeners.add(fn);
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(fn); window.removeEventListener('storage', onStorage); };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function addToCart(config: Config, qty = 1) {
  cartEvent('add_to_cart', [{ config, qty }]);
  const k = keyOf(config);
  const hit = read().some((l) => keyOf(l.config) === k);
  write(hit ? read().map((l) => (keyOf(l.config) === k ? { ...l, qty: Math.min(20, l.qty + qty) } : l)) : [...read(), { config, qty }]);
}
export const setQty = (config: Config, qty: number) =>
  write(qty < 1 ? read().filter((l) => keyOf(l.config) !== keyOf(config)) : read().map((l) => (keyOf(l.config) === keyOf(config) ? { ...l, qty: Math.min(20, qty) } : l)));
export const clearCart = () => write([]);
