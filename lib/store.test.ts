import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { finishesFor, kinds, packs, priceOf, products, viewsOf, type Config, type Kind } from './catalog.ts';
import { resonance, response } from './tone.ts';

const ok: Config = { kind: 'instrument', cable: 'spectra', length: 3, ends: 'ss', finish: 'nickel', sleeve: 'red', pack: 1 };

test('every product can be bought in every length and pack it offers', () => {
  for (const p of products) for (const length of kinds[p.config.kind].lengths) for (const pack of packs[p.config.kind]) {
    const price = priceOf({ ...p.config, length, pack });
    assert.ok(price && Number.isInteger(price) && price >= 500, `${p.slug} ${length} ${pack} -> ${price}`);
  }
});
test('longer never costs less', () => {
  for (const kind of Object.keys(kinds) as Kind[]) for (const cable of Object.keys(kinds[kind].cables)) {
    let last = 0;
    for (let l = kinds[kind].min; l <= kinds[kind].max; l += 0.05) {
      const price = priceOf({ ...ok, kind, cable, ends: kinds[kind].ends[0], length: Math.min(l, kinds[kind].max) })!;
      assert.ok(price >= last && price > 0, `${kind} ${cable} ${l}`); last = price;
    }
  }
});
test('listed prices are exact', () => {
  assert.equal(priceOf(ok), 1490);
  assert.equal(priceOf({ ...ok, length: 4 }), 1690);
  assert.equal(priceOf({ ...ok, pack: 2 }), 2980);
  assert.ok(priceOf({ ...ok, finish: 'black' })! > priceOf(ok)!);
});
test('every plug choice on a product page has its own existing picture', () => {
  for (const p of products) {
    const views = viewsOf(p);
    if (p.config.kind !== 'balanced' && p.config.ends !== 'ff') assert.deepEqual(views.map((v) => v.ends).sort(), kinds[p.config.kind].ends.filter((e) => e !== 'ff').sort(), p.slug);
    for (const v of views) assert.ok(existsSync(`public${v.image}`), v.image);
  }
});
test('flat plugs are sold in nickel only, on patch cables only', () => {
  const flat: Config = { ...ok, kind: 'patch', length: 0.2, ends: 'ff' };
  assert.deepEqual(finishesFor('ff'), ['nickel']);
  assert.equal(priceOf(flat), 890);
  assert.equal(priceOf({ ...flat, finish: 'black' }), null);
  assert.equal(priceOf({ ...ok, ends: 'ff' }), null);
});
test('tampered orders are refused', () => {
  for (const bad of [{ length: -5 }, { length: NaN }, { length: '3' }, { length: 999 }, { cable: 'constructor' }, { kind: '__proto__' }, { ends: 'xx' }, { pack: 0 }, { pack: 0.1 }, { finish: 'gold' }, { sleeve: 'toString' }])
    assert.equal(priceOf({ ...ok, ...bad } as Config), null, JSON.stringify(bad));
  assert.equal(priceOf(null as unknown as Config), null);
});
test('tone model: marked peak is the real maximum, and falls with length', () => {
  let last = Infinity;
  for (let m = 1; m <= 15; m++) {
    const r = resonance(130, m);
    let best = 0, top = -Infinity;
    for (let f = 500; f < 12000; f += 5) if (response(f, r) > top) { top = response(f, r); best = f; }
    assert.ok(Math.abs(best - r.peak) < 10, `${m} m: ${best} vs ${r.peak}`);
    assert.ok(r.peak < last); last = r.peak;
  }
});
