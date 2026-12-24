import { describe, nameOf, priceOf, type Config } from './catalog';

type Params = Record<string, unknown>;
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void } }
const KEY = 'fqfx-analytics-v1';
let started = false;
let waiting: [string, Params][] = [];

/** Sends an event to Google Analytics, or drops it if the visitor has said no. Never pass names, phone numbers or addresses. */
export function track(name: string, params: Params = {}) {
  if (started) window.gtag!('event', name, params);
  else if (readChoice() !== 'no' && waiting.length < 20) waiting.push([name, params]);
}
export function readChoice(): 'yes' | 'no' | null {
  try { const v = localStorage.getItem(KEY); return v === 'yes' || v === 'no' ? v : null; } catch { return null; }
}
export function saveChoice(v: 'yes' | 'no') {
  try { localStorage.setItem(KEY, v); } catch { /* private mode: applies to this page only */ }
  if (v === 'no') waiting = [];
}

const assistants: [RegExp, string][] = [
  [/chatgpt|openai/, 'chatgpt'], [/claude\.ai|anthropic/, 'claude'], [/perplexity/, 'perplexity'], [/gemini\.google/, 'gemini'], [/copilot/, 'copilot'],
];
/** Which AI assistant sent this visitor, if any. */
export function assistantFrom(referrer: string, search: string) {
  let host = '';
  try { host = new URL(referrer).hostname; } catch { /* no referrer */ }
  const from = `${host} ${new URLSearchParams(search).get('utm_source') ?? ''}`.toLowerCase();
  return assistants.find(([re]) => re.test(from))?.[1] ?? null;
}

export function startAnalytics(id: string) {
  if (started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  // Google's script needs the arguments object itself, not an array
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function () { window.dataLayer!.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);
  const ai = assistantFrom(document.referrer, location.search);
  if (ai) track(`visit_from_${ai}`);
  waiting.forEach(([n, p]) => track(n, p));
  waiting = [];
}

const item = (c: Config, quantity: number) => ({ item_id: `${c.kind}-${c.cable}-${c.ends}`, item_name: nameOf(c), item_brand: 'FreqEffects', item_category: c.kind, item_variant: describe(c), price: priceOf(c) ?? 0, quantity });
export const cartEvent = (name: 'view_item' | 'add_to_cart' | 'begin_checkout' | 'purchase', lines: { config: Config; qty: number }[], extra: Params = {}) =>
  track(name, { currency: 'INR', value: lines.reduce((n, l) => n + (priceOf(l.config) ?? 0) * l.qty, 0), items: lines.map((l) => item(l.config, l.qty)), ...extra });
