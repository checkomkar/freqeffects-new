export type Kind = 'instrument' | 'patch' | 'microphone' | 'balanced';
export type Ends = 'ss' | 'sr' | 'rr' | 'xx' | 'tt' | 'tx' | 'ff' | 'sf' | 'rf' | 'yt';
export type Finish = 'black' | 'nickel';
export type Sleeve = 'black' | 'red' | 'blue' | 'white';

/** One buildable cable. Shop products and the custom builder both use this, so prices always agree. */
export type Config = { kind: Kind; cable: string; length: number; ends: Ends; finish: Finish; sleeve: Sleeve; pack: number };

/** Selling prices in rupees: a build charge, plus cable by the metre, plus the two connectors below. */
/** `not` lists plugs we do not fit to this cable. */
type CableSpec = { name: string; make: number; perMetre: number; not?: Plug[] };
export type Plug = 'straight' | 'angle' | 'flat' | 'trs' | 'xlrFemale' | 'xlrMale';
/** Black shells with gold contacts cost far more than nickel ones. `npm run margins` checks these against what the parts cost. */
export const plugPrices: Record<Finish, Record<Plug, number>> = {
  black: { straight: 1150, angle: 1230, flat: 180, trs: 1400, xlrFemale: 1400, xlrMale: 1200 },
  nickel: { straight: 500, angle: 600, flat: 180, trs: 600, xlrFemale: 550, xlrMale: 500 },
};
export const plugsOf: Record<Ends, [Plug, Plug]> = {
  ss: ['straight', 'straight'], sr: ['straight', 'angle'], rr: ['angle', 'angle'],
  xx: ['xlrFemale', 'xlrMale'], tt: ['trs', 'trs'], tx: ['trs', 'xlrMale'], ff: ['flat', 'flat'],
  sf: ['straight', 'flat'], rf: ['angle', 'flat'], yt: ['xlrFemale', 'trs'],
};

/** Flat plugs only come in bright metal. */
export const finishesFor = (ends: Ends): Finish[] => (plugsOf[ends].includes('flat') ? ['nickel'] : ['black', 'nickel']);

export const kinds: Record<Kind, { label: string; slug: string; ends: Ends[]; lengths: number[]; max: number; min: number; cables: Record<string, CableSpec> }> = {
  instrument: {
    label: 'Guitar and instrument', slug: 'guitar-cables', ends: ['ss', 'sr', 'rr', 'sf', 'rf', 'ff'], lengths: [1, 3, 5, 6, 10], min: 0.5, max: 10,
    cables: {
      'mogami-2524': { name: 'Mogami 2524', make: 800, perMetre: 600, not: ['flat'] },
      'klotz-ac110': { name: 'Klotz AC110', make: 500, perMetre: 340, not: ['flat'] },
      belden: { name: 'Belden', make: 500, perMetre: 340, not: ['flat'] },
      spectra: { name: 'Spectra', make: 160, perMetre: 110 },
    },
  },
  patch: {
    label: 'Pedal patch', slug: 'patch-cables', ends: ['rr', 'ff', 'sr', 'ss', 'sf', 'rf'], lengths: [0.15, 0.2, 0.3, 0.45, 0.6, 1], min: 0.1, max: 1,
    cables: {
      'mogami-2319': { name: 'Mogami 2319', make: 350, perMetre: 500 },
      spectra: { name: 'Spectra', make: 100, perMetre: 110 },
    },
  },
  microphone: {
    label: 'XLR microphone', slug: 'xlr-cables', ends: ['xx', 'yt', 'tx', 'tt'], lengths: [1, 3, 5, 10], min: 0.5, max: 20,
    cables: {
      'mogami-2534': { name: 'Mogami 2534', make: 500, perMetre: 740 },
      'klotz-my206': { name: 'Klotz MY206', make: 500, perMetre: 300 },
      'belden-8412': { name: 'Belden 8412', make: 500, perMetre: 800, not: ['trs'] },
      spectra: { name: 'Spectra', make: 150, perMetre: 130 },
    },
  },
  balanced: {
    label: 'Balanced studio', slug: 'balanced-cables', ends: ['tt', 'tx', 'yt', 'xx'], lengths: [1, 1.5, 3, 5], min: 0.3, max: 10,
    cables: {
      'mogami-2549': { name: 'Mogami 2549', make: 500, perMetre: 680 },
    },
  },
};

export const endLabels: Record<Ends, string> = {
  ss: 'Straight to straight', sr: 'Straight to right angle', rr: 'Right angle both ends',
  xx: 'XLR female to XLR male', tt: 'TRS jack to TRS jack', tx: 'TRS jack to XLR male', ff: 'Flat back both ends',
  sf: 'Straight to flat back', rf: 'Right angle to flat back', yt: 'XLR female to TRS jack',
};
export const sleeves: Record<Sleeve, string> = { black: '#2a2a2a', red: '#d3101a', blue: '#2b5fb3', white: '#f2f2f0' };
export const packs: Record<Kind, number[]> = { instrument: [1, 2], patch: [1, 3, 5], microphone: [1, 2], balanced: [1, 2] };
export const packLabel = (n: number) => (n === 1 ? 'Single' : n === 2 ? 'Pair' : `Pack of ${n}`);
export const lengthLabel = (m: number) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m} m`);

/** What Razorpay keeps of each payment: 2% plus 18% GST on that fee. Prices are raised so this comes out of the total, not the cable. */
export const paymentFee = 0.02 * 1.18;

/** Returns the price in whole rupees, or null when the configuration cannot be built. */
export function priceOf(c: Config): number | null {
  const k = Object.hasOwn(kinds, c?.kind) ? kinds[c.kind] : null;
  const spec = k && Object.hasOwn(k.cables, c.cable) ? k.cables[c.cable] : null;
  if (!k || !spec || !k.ends.includes(c.ends) || !packs[c.kind].includes(c.pack)) return null;
  if (plugsOf[c.ends].some((p) => spec.not?.includes(p))) return null;
  if (typeof c.length !== 'number' || !(c.length >= k.min && c.length <= k.max)) return null;
  if (!finishesFor(c.ends).includes(c.finish) || !Object.hasOwn(sleeves, c.sleeve)) return null;
  const [a, b] = plugsOf[c.ends], plug = plugPrices[c.finish];
  // round up to the next price ending in 90
  const single = Math.ceil((spec.make + spec.perMetre * c.length + plug[a] + plug[b] + 10) / 100 - 1e-9) * 100 - 10;
  const net = Math.round((single * c.pack * (c.kind === 'patch' && c.pack > 1 ? 0.95 : 1)) / 10) * 10;
  return Math.ceil(net / (1 - paymentFee) / 10) * 10;
}

export function describe(c: Config) {
  return [lengthLabel(c.length), endLabels[c.ends], `${c.finish} connectors`, `${c.sleeve} sleeve`, packLabel(c.pack).toLowerCase()].join(', ');
}
export const nameOf = (c: Config) => `${kinds[c.kind].cables[c.cable].name} ${{ instrument: 'instrument cable', patch: 'patch cable', microphone: c.ends === 'xx' ? 'XLR cable' : 'balanced cable', balanced: 'balanced cable' }[c.kind]}`;

/** Custom builder: the buyer picks a plug for each end, and these work out the rest. */
export const plugLabels: Record<Plug, string> = { straight: 'Straight jack', angle: 'Right-angle jack', flat: 'Flat-back jack', trs: 'TRS jack', xlrFemale: 'XLR female', xlrMale: 'XLR male' };
/** The pair code for two plugs in either order, or null when we do not join them. */
export const endsFor = (a: Plug, b: Plug) => (Object.keys(plugsOf) as Ends[]).find((e) => { const [x, y] = plugsOf[e]; return (x === a && y === b) || (x === b && y === a); }) ?? null;
export const partnersOf = (a: Plug) => (Object.keys(plugLabels) as Plug[]).filter((b) => endsFor(a, b));
/** One choice per cable name. Spectra, for example, is a patch cable up to 1 metre and an instrument cable above it. */
export function cablesFor(ends: Ends) {
  const found: { name: string; min: number; max: number; variants: { kind: Kind; cable: string }[] }[] = [];
  for (const kind of ['patch', 'instrument', 'microphone', 'balanced'] as Kind[]) for (const [cable, s] of Object.entries(kinds[kind].cables)) {
    const { min, max } = kinds[kind];
    if (!kinds[kind].ends.includes(ends) || plugsOf[ends].some((p) => s.not?.includes(p))) continue;
    const same = found.find((f) => f.name === s.name);
    if (same) { same.min = Math.min(same.min, min); same.max = Math.max(same.max, max); same.variants.push({ kind, cable }); } else found.push({ name: s.name, min, max, variants: [{ kind, cable }] });
  }
  return found;
}
/** Fixed key order, so equal configurations always give the same cart line. */
export const keyOf = (c: Config) => [c.kind, c.cable, c.length, c.ends, c.finish, c.sleeve, c.pack].join('|');

export type Product = {
  slug: string; name: string; image: string; alt: string; config: Config;
  /** Pictures for the other plug choices. `image` shows the plugs in `config`. */
  views?: Partial<Record<Ends, string>>;
  summary: string; body: string[]; bestFor: string; specs: [string, string][]; faqs: [string, string][];
};
const jack = 'Neutrik 6.35 mm mono (TS)';
const flat = 'Flat (pancake) 6.35 mm mono (TS), bright metal';
const workmanship: [string, string] = ['Warranty', 'Lifetime, on our soldering and assembly'];
const base = { finish: 'black', sleeve: 'red', pack: 1 } as const;

export const products: Product[] = [
  {
    slug: 'mogami-2524-instrument-cable', name: 'Mogami 2524 instrument cable', image: '/images/cables/mogami-2524-instrument-cable.jpg',
    alt: 'Coiled black guitar cable with one straight and one right-angle Neutrik plug, black shells and gold contacts',
    config: { ...base, kind: 'instrument', cable: 'mogami-2524', length: 3, ends: 'sr' },
    views: { ss: '/images/cables/mogami-2524-instrument-cable-ss.jpg', rr: '/images/cables/mogami-2524-instrument-cable-rr.jpg' },
    summary: 'The one studios ask us for: low capacitance, quiet underfoot, with black and gold Neutrik plugs.',
    body: ['Mogami 2524 has a thick 20 AWG copper core and a rated capacitance of 130 pF per metre. The lower that figure, the less treble a passive guitar loses on the way to the amp.', 'Under the copper shield sits a layer of conductive plastic. It drains the static that makes cheaper cables crackle when you step on them.'],
    bestFor: 'Passive guitars and basses, recording, longer runs',
    specs: [['Cable', 'Mogami W2524, 20 AWG copper core'], ['Capacitance', '130 pF per metre'], ['Connectors', jack], ['Shield', 'Copper, over a conductive plastic layer'], workmanship],
    faqs: [['Is Mogami 2524 good for guitar?', 'Yes. It is made for high-impedance instruments. At 130 pF per metre it keeps most of a passive guitar’s treble at normal lengths. For runs of 6 metres or more, Klotz AC110 is lower still at 65 pF per metre.'], ['Is this a Mogami-branded cable?', 'No. We buy Mogami bulk cable and Neutrik connectors, then cut, solder and test the finished cable ourselves. FreqEffects is not affiliated with either company.']],
  },
  {
    slug: 'klotz-ac110-instrument-cable', name: 'Klotz AC110 instrument cable', image: '/images/cables/klotz-ac110-instrument-cable.jpg',
    alt: 'Coiled black guitar cable with two straight Neutrik plugs, black shells and gold contacts',
    config: { ...base, kind: 'instrument', cable: 'klotz-ac110', length: 5, ends: 'ss' },
    views: { sr: '/images/cables/klotz-ac110-instrument-cable-sr.jpg', rr: '/images/cables/klotz-ac110-instrument-cable-rr.jpg' },
    summary: 'German-made cable with the lowest capacitance we list, for long runs with passive pickups.',
    body: ['Klotz rates AC110 at 65 pF per metre, half the figure for Mogami 2524. The lower that number, the less treble a passive guitar loses, so 10 metres of AC110 loads a pickup like 5 metres of Mogami.', 'It is a thick cable at 6.9 mm, with a conductive layer under the copper shield to keep it quiet when it moves.'],
    bestFor: 'Long runs, big stages, passive pickups',
    specs: [['Cable', 'Klotz AC110, 24 AWG copper core'], ['Capacitance', '65 pF per metre'], ['Outer diameter', '6.9 mm'], ['Shield', 'Copper spiral, over a conductive plastic layer'], ['Connectors', jack], workmanship],
    faqs: [['Does Klotz AC110 sound brighter than Mogami 2524?', 'Slightly, with a passive guitar and a long cable. At 5 metres AC110 adds about 325 pF less capacitance than 2524, which keeps the pickup’s treble peak higher. Through a buffered pedal you will not hear a difference.'], ['Is it too thick for a pedalboard?', 'For patch cables, yes. Use it from the guitar to the board and from the board to the amp, and choose slim Mogami 2319 between pedals.']],
  },
  {
    slug: 'belden-instrument-cable', name: 'Belden instrument cable', image: '/images/cables/belden-instrument-cable.jpg',
    alt: 'Coiled charcoal guitar cable with two nickel straight jack plugs',
    config: { ...base, kind: 'instrument', cable: 'belden', length: 5, ends: 'ss', finish: 'nickel', sleeve: 'black' },
    views: { sr: '/images/cables/belden-instrument-cable-sr.jpg', rr: '/images/cables/belden-instrument-cable-rr.jpg' },
    summary: 'A workhorse cable with a solid, substantial feel and plain nickel plugs.',
    body: ['Belden has made cable for broadcast and industry for over a century, and its instrument cable is built in the same spirit: thick, plain and hard to kill.', 'We fit it with nickel Neutrik plugs, the finish that hides scratches best.'],
    bestFor: 'Rehearsal rooms, backline, bass players',
    specs: [['Cable', 'Belden instrument cable'], ['Connectors', `${jack}, nickel`], ['Lengths', '1 to 10 metres, or any length you ask for'], workmanship],
    faqs: [['Which Belden cable do you use?', 'We confirm the exact Belden part number with your order, because availability in India varies. If you need a specific one, ask before you pay.']],
  },
  {
    slug: 'spectra-instrument-cable', name: 'Spectra instrument cable', image: '/images/cables/spectra-instrument-cable.jpg',
    alt: 'Slim black guitar cable with two crossed nickel jack plugs',
    config: { ...base, kind: 'instrument', cable: 'spectra', length: 3, ends: 'ss', finish: 'nickel', sleeve: 'black' },
    views: { sr: '/images/cables/spectra-instrument-cable-sr.jpg', rr: '/images/cables/spectra-instrument-cable-rr.jpg' },
    summary: 'Nickel Neutrik plugs and the same soldering, with cable that costs less.',
    body: ['Most cables fail at the plug, so that is the wrong place to save money. This one pairs Neutrik connectors with Spectra cable to keep the price down.', 'It is the one we suggest for a first proper cable, or as the spare that lives in your gig bag.'],
    bestFor: 'First upgrade, practice, a dependable spare',
    specs: [['Cable', 'Spectra instrument cable'], ['Connectors', `${jack}, nickel`], ['Lengths', '1 to 10 metres, or any length you ask for'], workmanship],
    faqs: [['What is the difference between this and the Mogami cable?', 'The cable and the plug finish. Mogami has a published low capacitance and an extra noise-draining layer, and we fit it with black and gold Neutrik plugs. This one has nickel Neutrik plugs and the same soldering. If you play through buffered pedals or at home, Spectra is the better value.']],
  },
  {
    slug: 'mogami-2319-flat-patch-cables', name: 'Mogami 2319 flat-back patch cables', image: '/images/cables/mogami-2319-flat-patch-cables.jpg',
    alt: 'Three short black patch cables with flat chrome pancake jack plugs and red sleeves',
    config: { ...base, kind: 'patch', cable: 'mogami-2319', length: 0.15, ends: 'ff', finish: 'nickel', pack: 3 },
    summary: 'Flat pancake plugs at both ends, so pedals can sit closer together.',
    body: ['The body of a flat-back plug lies against the side of the pedal instead of sticking out from it. On a full board that wins back space at every connection.', 'We pair them with Mogami 2319, a slim 5 mm cable that turns easily in the gap that is left.'],
    bestFor: 'Tightly packed pedalboards',
    specs: [['Cable', 'Mogami W2319, 23 AWG copper core'], ['Outer diameter', '5 mm'], ['Capacitance', '155 pF per metre'], ['Connectors', flat], workmanship],
    faqs: [['Are flat-back plugs the same as pancake plugs?', 'Yes. Flat back, pancake and low profile are all names for the same kind of plug, with a thin body and the jack at a right angle.'], ['Are these Neutrik connectors?', 'No. These use a flat metal plug that is not made by Neutrik. If you want Neutrik, choose our right-angle patch cables, which need a little more room.']],
  },
  {
    slug: 'spectra-flat-patch-cable', name: 'Spectra flat-back patch cable', image: '/images/cables/spectra-flat-patch-cable.jpg',
    alt: 'Single short black patch cable with a flat chrome pancake jack plug at each end',
    config: { ...base, kind: 'patch', cable: 'spectra', length: 0.2, ends: 'ff', finish: 'nickel', sleeve: 'black' },
    summary: 'The space-saving flat plug at our lowest patch cable price.',
    body: ['The same flat pancake plugs as our Mogami patch cables, soldered to Spectra cable to keep the price down.', 'Buy one for a tight spot, or a pack of five to redo the board.'],
    bestFor: 'Tight boards on a budget',
    specs: [['Cable', 'Spectra instrument cable'], ['Connectors', flat], ['Lengths', '10 cm to 1 metre'], workmanship],
    faqs: [['Will a flat-back plug fit my pedal?', 'It fits any standard 6.35 mm jack. Check that nothing next to the jack, such as a knob or a raised edge, is in the way of the flat body.']],
  },
  {
    slug: 'mogami-2319-patch-cables', name: 'Mogami 2319 patch cables', image: '/images/cables/mogami-2319-patch-cables.jpg',
    alt: 'Three short black pedal patch cables with right-angle black jack plugs',
    config: { ...base, kind: 'patch', cable: 'mogami-2319', length: 0.15, ends: 'rr', pack: 3 },
    views: { sr: '/images/cables/mogami-2319-patch-cables-sr.jpg', ss: '/images/cables/mogami-2319-patch-cables-ss.jpg' },
    summary: 'Slim 5 mm cable and right-angle plugs, for boards where every centimetre counts.',
    body: ['Mogami 2319 is the thinner sibling of 2524. At 5 mm it bends around tight corners between pedals without pushing them apart.', 'At patch lengths its 155 pF per metre hardly matters. Ten 15 cm cables add up to 1.5 metres in total.'],
    bestFor: 'Pedalboards, tight layouts',
    specs: [['Cable', 'Mogami W2319, 23 AWG copper core'], ['Outer diameter', '5 mm'], ['Capacitance', '155 pF per metre'], ['Connectors', `${jack}, right angle`], workmanship],
    faqs: [['What length patch cable do I need between pedals?', 'For pedals side by side with jacks on the sides, 15 cm is usually right. Use 30 cm to move between rows, and 45 to 60 cm to reach across the board.'], ['Can I mix lengths in a pack?', 'Yes. Order the pack, then send us the lengths you want. If a longer length changes the price we will tell you first.']],
  },
  {
    slug: 'spectra-patch-cable', name: 'Spectra patch cable', image: '/images/cables/spectra-patch-cable.jpg',
    alt: 'Single short black patch cable with two nickel right-angle jack plugs',
    config: { ...base, kind: 'patch', cable: 'spectra', length: 0.2, ends: 'rr', finish: 'nickel', sleeve: 'black' },
    views: { sr: '/images/cables/spectra-patch-cable-sr.jpg', ss: '/images/cables/spectra-patch-cable-ss.jpg' },
    summary: 'A soldered patch cable you can trust, one at a time.',
    body: ['When a pedalboard goes silent, the usual cause is a moulded patch cable. These are soldered and tested one by one, and can be opened and repaired.', 'Buy one to replace a bad link, or a pack of five to redo the board.'],
    bestFor: 'Replacing moulded patch cables',
    specs: [['Cable', 'Spectra instrument cable'], ['Connectors', `${jack}, right angle, nickel`], ['Lengths', '10 cm to 1 metre'], workmanship],
    faqs: [['Are soldered patch cables better than solderless ones?', 'They are generally more reliable, because the joint cannot work loose. Solderless kits are quicker to resize, but their screw or crimp contacts need re-tightening over time.']],
  },
  {
    slug: 'mogami-2534-xlr-cable', name: 'Mogami 2534 XLR cable', image: '/images/cables/mogami-2534-xlr-cable.jpg',
    alt: 'Coiled black microphone cable with black female and male XLR connectors',
    config: { ...base, kind: 'microphone', cable: 'mogami-2534', length: 5, ends: 'xx' },
    summary: 'Four-core microphone cable that rejects hum in difficult rooms.',
    body: ['Mogami 2534 twists four conductors where most cables have two. Each pair picks up the same interference, so the balanced input cancels it.', 'Choose it for quiet sources, condenser microphones, and rooms full of dimmers and power supplies.'],
    bestFor: 'Vocals, condenser microphones, studios',
    specs: [['Cable', 'Mogami W2534 quad, 4 × 24 AWG'], ['Outer diameter', 'About 6 mm'], ['Connectors', 'Neutrik 3-pin XLR, female to male'], ['Phantom power', 'Works with 48 V'], workmanship],
    faqs: [['Is quad cable worth it for a home studio?', 'It helps when you hear hum or buzz from lighting, chargers or mains wiring. In an electrically quiet room, a good two-conductor cable will sound the same.']],
  },
  {
    slug: 'klotz-my206-xlr-cable', name: 'Klotz MY206 XLR cable', image: '/images/cables/klotz-my206-xlr-cable.jpg',
    alt: 'Coiled red microphone cable with nickel XLR connectors',
    config: { ...base, kind: 'microphone', cable: 'klotz-my206', length: 5, ends: 'xx', finish: 'nickel', sleeve: 'black' },
    summary: 'Flexible German stage cable that Klotz makes in six colours.',
    body: ['Klotz MY206 has a rubber-like jacket that stays flexible in the cold, and cotton padding inside that cuts handling noise.', 'Keep one colour per musician and you will never trace a cable across the stage again.'],
    bestFor: 'Live sound, touring, location recording',
    specs: [['Cable', 'Klotz MY206, 2 × 24 AWG'], ['Capacitance', '60 pF per metre between conductors'], ['Outer diameter', '6.15 mm'], ['Connectors', 'Neutrik 3-pin XLR, nickel, female to male'], ['Phantom power', 'Works with 48 V'], workmanship],
    faqs: [['Which colours can I get?', 'Klotz makes MY206 in black, blue, red, green, yellow and grey. We confirm which are in stock before building.']],
  },
  {
    slug: 'belden-8412-xlr-cable', name: 'Belden 8412 XLR cable', image: '/images/cables/belden-8412-xlr-cable.jpg',
    alt: 'Coiled black microphone cable with nickel XLR connectors',
    config: { ...base, kind: 'microphone', cable: 'belden-8412', length: 5, ends: 'xx', finish: 'nickel', sleeve: 'black' },
    summary: 'A heavy, braided-shield microphone cable for permanent studio and stage wiring.',
    body: ['Belden 8412 uses two thick 20 AWG conductors under a tinned copper braid. It is stiffer than most stage cable and takes a lot of punishment.', 'Choose it for cables that stay plugged in for years. If you coil and uncoil every night, Klotz MY206 is easier to handle.'],
    bestFor: 'Studio wiring, broadcast, backline',
    specs: [['Cable', 'Belden 8412, 2 × 20 AWG'], ['Shield', 'Tinned copper braid'], ['Connectors', 'Neutrik 3-pin XLR, nickel, female to male'], ['Phantom power', 'Works with 48 V'], workmanship],
    faqs: [['Is Belden 8412 good for microphones?', 'Yes. It is a two-conductor shielded cable, so it carries a balanced microphone signal and 48 V phantom power.']],
  },
  {
    slug: 'spectra-xlr-cable', name: 'Spectra XLR cable', image: '/images/cables/spectra-xlr-cable.jpg',
    alt: 'Slim black microphone cable with nickel XLR connectors',
    config: { ...base, kind: 'microphone', cable: 'spectra', length: 5, ends: 'xx', finish: 'nickel', sleeve: 'black' },
    summary: 'A straightforward balanced microphone cable with Neutrik XLRs at both ends.',
    body: ['For dynamic microphones, DI boxes and powered speakers, a well-made two-conductor cable does everything you need.', 'Order several at once in different lengths and label them with sleeve colours.'],
    bestFor: 'Rehearsal rooms, small venues, podcasts',
    specs: [['Cable', 'Spectra balanced microphone cable'], ['Connectors', 'Neutrik 3-pin XLR, nickel, female to male'], ['Phantom power', 'Works with 48 V'], workmanship],
    faqs: [['Will this work with an audio interface?', 'Yes. It connects any XLR microphone to any interface or mixer with an XLR or combo input.']],
  },
  {
    slug: 'mogami-2549-trs-cable-pair', name: 'Mogami 2549 TRS cable pair', image: '/images/cables/mogami-2549-trs-cable-pair.jpg',
    alt: 'Matched pair of black balanced cables with TRS jack plugs',
    config: { ...base, kind: 'balanced', cable: 'mogami-2549', length: 1.5, ends: 'tt', pack: 2 },
    summary: 'Two matched balanced cables, to connect your interface to your monitors.',
    body: ['Most interfaces send audio to monitors on balanced TRS jacks. Using mono guitar cables there works, but gives up the noise rejection you paid for.', 'Both cables are cut from the same reel to the same length.'],
    bestFor: 'Audio interface to studio monitors, outboard gear',
    specs: [['Cable', 'Mogami W2549, 2 × 22 AWG'], ['Capacitance', '76 pF per metre'], ['Outer diameter', '6 mm'], ['Connectors', 'Neutrik 6.35 mm balanced (TRS)'], ['Sold as', 'Pair or single'], workmanship],
    faqs: [['Do I need TRS or TS cables for studio monitors?', 'Use TRS if both your interface and your monitors have balanced jacks, which most do. TS cables will pass sound, but they lose balanced noise rejection.']],
  },
  {
    slug: 'mogami-2549-trs-to-xlr-cable', name: 'Mogami 2549 TRS to XLR cable', image: '/images/cables/mogami-2549-trs-to-xlr-cable.jpg',
    alt: 'Black balanced cable with a TRS jack at one end and a male XLR at the other',
    config: { ...base, kind: 'balanced', cable: 'mogami-2549', length: 3, ends: 'tx' },
    summary: 'For monitors that only take XLR when your interface only has jacks.',
    body: ['A TRS jack goes into your interface or mixer, and a male XLR goes into the speaker. The signal stays balanced all the way.', 'You need one per speaker. Choose Pair to get two of the same length.'],
    bestFor: 'Interfaces and mixers to XLR monitors or PA speakers',
    specs: [['Cable', 'Mogami W2549, 2 × 22 AWG'], ['Capacitance', '76 pF per metre'], ['Connectors', 'Neutrik TRS jack to Neutrik male XLR'], workmanship],
    faqs: [['Can I use this cable for a microphone?', 'No. Microphones need a female XLR at their end. Choose one of our XLR cables instead.']],
  },
];

/** The picture for a plug choice, or the main picture when there is only one. */
export const viewsOf = (p: Product): { ends: Ends; image: string; alt: string }[] => [
  { ends: p.config.ends, image: p.image, alt: p.alt },
  ...(Object.entries(p.views ?? {}) as [Ends, string][]).map(([ends, image]) => ({ ends, image, alt: `${p.name}, ${endLabels[ends].toLowerCase()}, ${p.config.finish} connectors` })),
];
/** The name for headings: keeps hyphenated words such as flat-back on one line. */
export const headingOf = (p: Product) => p.name.replace(/-/g, '-\u2060');
export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const productPrice = (p: Product) => priceOf(p.config)!;

export const categories: { kind: Kind; slug: string; title: string; metaTitle: string; intro: string; answer: string; faqs: [string, string][] }[] = [
  {
    kind: 'instrument', slug: 'guitar-cables', title: 'Guitar and instrument cables', metaTitle: 'Guitar cables in India with Neutrik connectors',
    intro: 'Mono jack cables for guitar, bass and keyboards. Neutrik plugs and the same soldering on each one. The cable inside is what changes.',
    answer: 'For most guitarists a 3 metre cable is enough at home and 5 or 6 metres suits rehearsal and small stages. Pick Mogami 2524 for recording, Klotz AC110 to keep the most treble over long runs, or Spectra for value.',
    faqs: [['Which guitar cable should I buy?', 'If you play a passive guitar straight into an amp, choose Mogami 2524, or Klotz AC110 for runs over 6 metres. If your first pedal is buffered or your guitar is active, cable type matters less and Spectra is good value.'], ['Do expensive guitar cables sound better?', 'Only in ways you can measure. Capacitance changes the treble of passive guitars, and shielding changes noise. Beyond that you are paying for reliable connectors and careful soldering.'], ['What is the maximum length for a guitar cable?', 'Keep a passive guitar under about 6 metres before the first buffer. With active pickups or a buffered pedal up front you can run 10 metres or more.']],
  },
  {
    kind: 'patch', slug: 'patch-cables', title: 'Pedalboard patch cables', metaTitle: 'Patch cables in India, flat-back or Neutrik',
    intro: 'Short, soldered links between pedals. Choose flat-back plugs for the tightest fit or Neutrik right-angle plugs, in any length from 10 cm to 1 metre.',
    answer: 'Use 15 cm patch cables between neighbouring pedals, 30 cm between rows and 45 to 60 cm to cross the board. A board with six pedals normally needs five patch cables. Flat-back plugs let pedals sit closest together.',
    faqs: [['Should I choose flat-back or right-angle plugs?', 'Choose flat-back (pancake) plugs when space is tight, because the body lies against the pedal. Choose Neutrik right-angle plugs when you have a little more room and want a bigger body to grip.'], ['How many patch cables do I need?', 'One fewer than the number of pedals in a simple chain. Six pedals need five patch cables, plus your two long cables for the guitar and the amp.'], ['Why did my pedalboard stop working?', 'Patch cables are the most common cause. Bypass pedals one at a time, and swap each patch cable with one you know works until the sound returns.']],
  },
  {
    kind: 'microphone', slug: 'xlr-cables', title: 'XLR microphone cables', metaTitle: 'XLR microphone cables in India',
    intro: 'Balanced cables with a female XLR at the microphone end and a male XLR at the desk. Two-conductor or star quad.',
    answer: 'Any well-made XLR cable suits most microphones. Choose star quad cable, such as Mogami 2534, when there is hum from lighting, power supplies or long parallel runs beside mains cable.',
    faqs: [['What is star quad cable?', 'Microphone cable with four conductors wired as two twisted pairs. Interference reaches both sides of the signal equally, so the balanced input cancels more of it.'], ['Does XLR cable length affect sound?', 'Not at normal lengths. Microphones have low output impedance, so runs of 30 metres or more are routine on stage.']],
  },
  {
    kind: 'balanced', slug: 'balanced-cables', title: 'Balanced studio cables', metaTitle: 'Balanced TRS and XLR studio cables in India',
    intro: 'TRS and TRS to XLR cables for interfaces, monitors and outboard gear. Sold singly or as matched pairs.',
    answer: 'To connect an audio interface to studio monitors, use two TRS to TRS cables if the monitors have jack inputs, or two TRS to XLR male cables if they only have XLR inputs.',
    faqs: [['What is the difference between TS and TRS?', 'A TS plug has one black ring and carries an unbalanced signal, as from a guitar. A TRS plug has two rings and carries a balanced mono signal or unbalanced stereo.'], ['Can I use a TRS cable for guitar?', 'It usually works, but use a TS cable. Some pedals and amps use the ring contact for other jobs, such as switching on a battery or stereo input.'], ['Can I get an XLR female to TRS cable?', 'Yes. Open the cable builder, choose XLR female for one end and TRS for the other, then pick the cable and length. It carries a balanced signal, for example from a preamp or mixer output to a TRS line input.']],
  },
];
