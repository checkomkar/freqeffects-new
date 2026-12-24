// node rec.mjs w|t SHOT  -> frames/<fmt>_<shot>/00000.jpg at 60 fps
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [, , fmt, shot, still] = process.argv, tall = fmt === 't', FPS = 60;
const [w, h, d] = tall ? [405, 720, 1080 / 405] : [1440, 810, 4 / 3];
const T = { film: 9.5, choice: 2.8, pull: 2.6, product: 2.55, build: 2.35, custom: 2.4 };
const N = Math.round(T[shot] * FPS), dir = `frames/${fmt}_${shot}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: tall, isMobile: tall })).newPage(), cdp = await p.context().newCDPSession(p);
const url = { film: '/', choice: '/', pull: '/', product: '/products/mogami-2524-instrument-cable', build: '/build', custom: '/shop' }[shot];
await p.goto('http://localhost:3000' + url, { waitUntil: 'networkidle' });
await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
// from here on, time only moves when we say so
await p.evaluate((tall) => {
  let q = [], id = 1, now = performance.now(); const real = requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => { q.push([++id, f]); return id; }; window.cancelAnimationFrame = (i) => { q = q.filter(([k]) => k !== i); };
  window.__step = async (dt) => { dispatchEvent(new Event('scroll')); now += dt; const r = q; q = []; r.forEach(([, f]) => f(now)); await new Promise((r) => real(() => real(r)));
    for (const a of document.getAnimations()) { const e = a.effect.getComputedTiming().endTime; if (a.playState !== 'paused') { a.pause(); a.currentTime = 0; } const t = a.currentTime + dt; if (t >= e) a.finish(); else a.currentTime = t; } };
  const c = document.createElement('div'); c.popover = 'manual'; c.id = '__c';
  c.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;border:0;padding:0;background:none;overflow:visible;pointer-events:none;width:0;height:0;opacity:0;transition:none';
  c.innerHTML = tall ? '<i style="position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;background:rgb(120 120 120/.45);border:2px solid rgb(255 255 255/.9);box-shadow:0 1px 6px rgb(0 0 0/.35)"></i>'
    : '<svg width="30" height="38" viewBox="0 0 15 19" style="position:absolute;left:-2px;top:-2px;filter:drop-shadow(0 1px 2px rgb(0 0 0/.4))"><path d="M1 1v14.2l3.6-3.4 2.4 5.6 2.5-1.1-2.4-5.4h5z" fill="#000" stroke="#fff" stroke-width="1.2"/></svg>';
  document.body.append(c); window.__cur = (x, y, s, o) => { if (c.matches(':popover-open')) c.hidePopover(); c.showPopover(); c.style.transform = `translate(${x}px,${y}px) scale(${s})`; c.style.opacity = o; };
}, tall);
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); }, io = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const lerp = (keys, t, e = io) => { let i = keys.findIndex(([k]) => t <= k); if (i < 0) return keys.at(-1)[1]; if (!i) return keys[0][1]; const [a, x] = keys[i - 1], [z, y] = keys[i]; return x + (y - x) * e((t - a) / (z - a)); };
const m = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s)?.getBoundingClientRect(); return e && { y: e.top + scrollY, h: e.height }; }; const li = [...document.querySelectorAll('main ul li')].filter((e) => e.querySelector('h3') && e.querySelector('a[href^="/products"]')).slice(0, 4).map((e) => { const q = e.getBoundingClientRect(); return { y: q.top + scrollY, h: q.height }; }); return { film: r('.film'), pull: r('.pull'), li }; });
// scroll paths, in seconds
let scroll = () => 0, acts = [], start = [w * .62, h * .8];
if (shot === 'film') { const R = m.film.h - h + 64; scroll = (t) => m.film.y - 64 + R * lerp([[0, 0], [.55, .01], [3.1, .37], [5.5, .485], [6.5, .58], [7.0, .66], [7.5, .74], [8.6, .97], [9.5, .985]], t, (x) => x); }
if (shot === 'choice') { const at = m.li.map((q) => tall ? q.y - 64 : q.y + q.h / 2 - (h + 64) / 2); scroll = (t) => lerp([[0, at[0] - 90], [.45, at[0]], [.65, at[0]], [1.1, at[1]], [1.35, at[1]], [1.8, at[2]], [2.05, at[2]], [2.5, at[3]], [2.8, at[3]]], t); }
if (shot === 'pull') { const R = m.pull.h - h + 64; scroll = (t) => m.pull.y - 64 + R * lerp([[0, .1], [2.35, .9], [2.6, .92]], t); }
const opt = (s) => p.locator('label.opt', { hasText: s }).first();
if (shot === 'product') { scroll = () => (tall ? 420 : 0); acts = [[.45, opt('Right angle both ends')], [1.3, opt('Straight to straight')], [2.05, tall ? opt('Pair') : p.getByRole('button', { name: 'Add to cart' })]]; }
if (shot === 'build') { scroll = () => (tall ? 260 : 420); acts = tall ? [[.5, opt('XLR microphone')], [1.4, opt('Balanced studio')]] : [[.45, opt('Nickel')], [1.05, opt('Blue')], [1.7, opt('5 m')]]; }
if (shot === 'custom') acts = [[.4, p.locator('.ask-button')], [2.0, p.locator('[value=whatsapp]')]];
const words = 'Two 7 m XLR cables, one red and one blue sleeve'; let done = 0, typed = 0, pos = [...start], from = [...start], t0 = 0, target = null;
await p.evaluate(async (y) => { scrollTo(0, y); for (let i = 0; i < 90; i++) await __step(1000 / 60); }, scroll(0));
for (let n = 0; n < N; n++) {
  const t = n / FPS; await p.evaluate((y) => scrollTo(0, y), scroll(t));
  if (acts.length) {
    if (done < acts.length && !target && t >= (done ? acts[done - 1][0] + .12 : 0) && !(shot === 'custom' && done === 1 && t < 1.45)) { const r = await acts[done][1].boundingBox(); target = [r.x + r.width * .55, r.y + r.height * .55]; from = [...pos]; t0 = t; }
    if (target) { const k = ease((t - t0) / (acts[done][0] - t0)); pos = from.map((v, i) => v + (target[i] - v) * k); if (t >= acts[done][0]) { if (!(shot === 'custom' && done === 1)) await acts[done][1].click({ force: true, noWaitAfter: true }); done++; target = null; if (shot !== 'custom') await p.evaluate(() => document.activeElement?.blur()); } }
    const press = acts.reduce((v, [a]) => Math.max(v, 1 - Math.abs(t - a) / .13), 0), last = acts.reduce((v, [a]) => (a - .3 <= t ? a : v), -9);
    const op = tall ? Math.min(1, Math.max(0, 1 - Math.max(0, t - last - .12) / .15)) * (last > -9 ? Math.min(1, (t - last + .3) / .12) : 0) : 1;
    if (shot === 'custom' && t > .6) { const k = Math.min(words.length, Math.floor((t - .6) / .85 * words.length)); if (k > typed) { await p.locator('[name=need]').pressSequentially(words.slice(typed, k), { delay: 0 }); typed = k; } }
    await p.evaluate((a) => __cur(...a), [...pos, 1 - .18 * Math.max(0, press), op]);
  }
  await p.evaluate(() => __step(1000 / 60));
  if (still && n % Number(still)) continue;
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true });
  fs.writeFileSync(`${dir}/${String(n).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64'));
}
await b.close(); console.log(fmt, shot, N);
