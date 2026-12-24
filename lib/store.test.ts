import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { cablesFor, endsFor, finishesFor, kinds, packs, partnersOf, plugLabels, priceOf, products, viewsOf, type Config, type Ends, type Kind, type Plug } from './catalog.ts';
import { resonance, response } from './tone.ts';

const ok: Config = { kind: 'instrument', cable: 'spectra', length: 3, ends: 'ss', finish: 'nickel', sleeve: 'red', pack: 1 };

test('every product can be bought in every length and pack it offers', () => {
  for (const p of products) for (const length of kinds[p.config.kind].lengths) for (const pack of packs[p.config.kind]) {
    const price = priceOf({ ...p.config, length, pack });
    assert.ok(price && Number.isInteger(price) && price >= 490, `${p.slug} ${length} ${pack} -> ${price}`);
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
  assert.equal(priceOf(ok), 1530);
  assert.equal(priceOf({ ...ok, length: 4 }), 1740);
  assert.equal(priceOf({ ...ok, pack: 2 }), 3060);
  assert.ok(priceOf({ ...ok, finish: 'black' })! > priceOf(ok)!);
});
test('every plug choice on a product page has its own existing picture', () => {
  const shop: Partial<Record<Kind, Ends[]>> = { instrument: ['rr', 'sr', 'ss'], patch: ['rr', 'sr', 'ss'], microphone: ['xx'] };
  for (const p of products) {
    const views = viewsOf(p);
    if (p.config.kind !== 'balanced' && p.config.ends !== 'ff') assert.deepEqual(views.map((v) => v.ends).sort(), shop[p.config.kind], p.slug);
    for (const v of views) assert.ok(existsSync(`public${v.image}`), v.image);
  }
});
test('flat plugs are sold in nickel only, and only on cables they fit', () => {
  const flat: Config = { ...ok, kind: 'patch', length: 0.2, ends: 'ff' };
  assert.deepEqual(finishesFor('ff'), ['nickel']);
  assert.equal(priceOf(flat), 510); // 490 once Razorpay has taken its fee
  assert.equal(priceOf({ ...flat, finish: 'black' }), null);
  assert.ok(priceOf({ ...ok, ends: 'sf' }));
  assert.equal(priceOf({ ...ok, cable: 'mogami-2524', ends: 'sf' }), null);
});
test('every pair of plugs the builder offers can be bought, in every cable and across its whole length range', () => {
  for (const a of Object.keys(plugLabels) as Plug[]) {
    assert.ok(partnersOf(a).length > 0, a);
    for (const b of partnersOf(a)) {
      const ends = endsFor(a, b)!;
      assert.equal(ends, endsFor(b, a));
      assert.ok(cablesFor(ends).length > 0, ends);
      for (const f of finishesFor(ends)) assert.ok(existsSync(`public/images/plugs/${a}-${f}.jpg`), `${a} ${f}`);
      for (const s of cablesFor(ends)) for (let cm = Math.round(s.min * 100); cm <= s.max * 100; cm++) for (const finish of finishesFor(ends))
        assert.ok(s.variants.some((v) => priceOf({ ...ok, ...v, ends, finish, length: cm / 100 })), `${ends} ${s.name} ${cm} cm`);
    }
  }
  assert.equal(endsFor('straight', 'xlrMale'), null);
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
