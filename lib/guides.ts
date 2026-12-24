import type { Kind } from './catalog';
import { resonance, toneCables } from './tone';

export type Block = { h?: string; p?: string; ul?: string[]; table?: { head: string[]; rows: string[][] }; link?: [string, string] };
export type Guide = { slug: string; title: string; description: string; answer: string; date: string; image: string; blocks: Block[]; faqs: [string, string][] };

const khz = (pf: number, m: number) => `${(resonance(pf, m).peak / 1000).toFixed(1)} kHz`;
const date = '2026-12-24';

export const guides: Guide[] = [
  {
    slug: 'guitar-cable-length-and-tone', date, image: '/images/cables/mogami-2524-instrument-cable.jpg', title: 'How long should a guitar cable be?',
    description: 'How cable length changes the tone of a passive guitar, with treble peak figures from 1 to 10 metres for Mogami and Klotz cable.',
    answer: 'Use 3 metres at home and 5 to 6 metres for rehearsal and small stages. With passive pickups, stay under about 6 metres before your first buffered pedal, because longer cable audibly reduces treble.',
    blocks: [
      { h: 'Why length changes the sound', p: 'A guitar pickup is a coil, and a coil connected to a cable forms a filter. The cable stores a small charge between its core and its shield, called capacitance, and every metre adds more. More capacitance moves the pickup’s natural treble peak lower, so the guitar sounds darker.' },
      { p: 'This is ordinary electronics. It works the same way for a cheap cable and an expensive one. What differs is how much capacitance each metre adds.' },
      { h: 'Treble peak by cable length', table: { head: ['Length', ...toneCables.filter((c) => c.id !== 'mogami-patch').map((c) => `${c.label} (${c.pf} pF/m)`)], rows: [1, 3, 5, 6, 10].map((m) => [`${m} m`, khz(130, m), khz(65, m)]) } },
      { p: 'These figures are calculated for a typical single-coil pickup (2.4 H, 6 kΩ) with 250k controls into a 1 MΩ amp. Your pickup will give different numbers, but the pattern holds.' },
      { link: ['Hear the difference in the tone tool', '/#tone'] },
      { h: 'When length stops mattering', ul: ['Your guitar has active pickups or a built-in preamp.', 'The first pedal in your chain is buffered and always on.', 'You use a wireless system.', 'You are running balanced microphone or line signals over XLR or TRS.'] },
      { h: 'How to choose', ul: ['Home practice or recording: 3 metres.', 'Rehearsal room and small stage: 5 or 6 metres.', 'Bigger stage: 6 metres to a buffered pedal, then up to 10 metres to the amp.', 'Seated beside an interface: 1 to 3 metres.'] },
    ],
    faqs: [['Is a 10 metre guitar cable too long?', 'For a passive guitar straight into an amp, 10 metres noticeably reduces treble. After a buffered pedal or with active pickups it is fine.'], ['Does a shorter cable always sound better?', 'It sounds brighter, which is not always better. Some players use long or higher-capacitance cable on purpose to soften a bright guitar.']],
  },
  {
    slug: 'mogami-vs-klotz-vs-belden-vs-spectra', date, image: '/images/cables/klotz-ac110-instrument-cable.jpg', title: 'Mogami, Klotz, Belden or Spectra?',
    description: 'A plain comparison of four cable brands for guitar, microphones and studio wiring in India, from the people who solder them.',
    answer: 'Choose Mogami for studio work and star quad microphone cable, Klotz for the lowest capacitance and flexible stage cable, Belden for a heavy, hard-wearing feel, and Spectra for the best price. With the same connectors and good soldering, all four are reliable.',
    blocks: [
      { h: 'Instrument cable compared', table: { head: ['Cable', 'Capacitance', 'Core', 'Suits'], rows: [['Mogami 2524', '130 pF/m', '20 AWG', 'Recording, passive guitars'], ['Klotz AC110', '65 pF/m', '24 AWG', 'Long runs, passive guitars, big stages'], ['Belden', 'Depends on part number', 'Depends on part number', 'Rehearsal rooms, bass, backline'], ['Spectra', 'Not published', 'Not published', 'First upgrade, spares, buffered rigs']] } },
      { h: 'What you will actually hear', p: 'At 5 metres, Mogami 2524 adds about 325 pF more than Klotz AC110. With a passive single coil that moves the treble peak down. It is a small change, easiest to hear when you swap cables back to back.' },
      { p: 'Handling noise is easier to notice. Mogami 2524, Mogami 2319 and Klotz AC110 have a conductive plastic layer that drains static, so they stay quiet when stepped on or moved.' },
      { h: 'For microphones', p: 'Mogami 2534 uses four conductors to cancel hum. Klotz MY206 has two, in a softer jacket that suits the stage, and Belden 8412 has two thick ones under a braided shield. Mogami 2549 uses two thicker conductors with lower capacitance, which suits line-level studio connections. In a quiet room you will struggle to tell any of them apart.' },
      { h: 'Where cables really fail', p: 'Cables rarely fail in the middle. They fail at the plug, where bending breaks strands or a weak solder joint lets go. That is why we use Neutrik connectors on every guitar cable, including the least expensive.' },
      { link: ['Compare all guitar cables', '/cables/guitar-cables'] },
    ],
    faqs: [['Is Mogami worth the extra money?', 'For recording and a quiet, well-shielded cable, yes. If low capacitance is all you want, Klotz AC110 is lower and costs less. For buffered pedalboards and short runs, the cheaper cables do the same job.']],
  },
  {
    slug: 'ts-trs-xlr-difference', date, image: '/images/cables/mogami-2549-trs-to-xlr-cable.jpg', title: 'TS, TRS and XLR: which one do you need?',
    description: 'How to tell TS, TRS and XLR cables apart, what balanced means, and which cable connects a guitar, microphone, interface or monitor.',
    answer: 'Guitars and pedals use TS cables. Microphones use XLR cables. Audio interfaces to studio monitors use balanced TRS or TRS to XLR cables. Count the black rings on a jack plug: one ring is TS, two rings is TRS.',
    blocks: [
      { h: 'Which cable connects what', table: { head: ['From', 'To', 'Cable'], rows: [['Guitar or bass', 'Pedal or amp', 'TS to TS'], ['Pedal', 'Pedal', 'TS patch cable'], ['Microphone', 'Interface or mixer', 'XLR female to XLR male'], ['Interface', 'Monitor with jack input', 'TRS to TRS, one per speaker'], ['Interface', 'Monitor with XLR input', 'TRS to XLR male, one per speaker'], ['Amp head', 'Speaker cabinet', 'Speaker cable, never an instrument cable']] } },
      { h: 'What balanced means', p: 'A balanced cable carries the signal twice, once inverted, on two conductors. Noise lands on both equally. The receiving input subtracts one from the other, which removes the noise and keeps the music.' },
      { p: 'It only works when both ends are balanced. Plugging a TRS cable into a guitar does not make the guitar balanced.' },
      { h: 'One safety note', p: 'Never use an instrument cable between an amp head and its speaker cabinet. The core is too thin for that power, and a failure can damage a valve amp.' },
      { link: ['See balanced studio cables', '/cables/balanced-cables'] },
    ],
    faqs: [['How can I tell TS from TRS?', 'Look at the metal plug. One black ring means TS, with two contacts. Two black rings means TRS, with three contacts.'], ['Are TRS cables stereo or balanced?', 'They can be either. The same cable carries balanced mono between studio gear or unbalanced stereo to headphones.']],
  },
  {
    slug: 'pedalboard-patch-cable-guide', date, image: '/images/cables/mogami-2319-patch-cables.jpg', title: 'How to choose patch cables for a pedalboard',
    description: 'Work out how many patch cables you need, which lengths, and which plugs, before you order for your pedalboard.',
    answer: 'You need one fewer patch cable than you have pedals. Order 15 cm cables for neighbouring pedals, 30 cm between rows and 45 to 60 cm to cross the board. Flat-back plugs save the most space.',
    blocks: [
      { h: 'Measure first', ul: ['Place the pedals where you want them, with room for the plugs.', 'Measure from jack to jack along the path the cable will take, including bends.', 'Add 3 to 5 cm so nothing is under tension.', 'Round up to the next length.'] },
      { h: 'Typical lengths', table: { head: ['Connection', 'Length'], rows: [['Pedals side by side', '10 to 15 cm'], ['Pedals with top-mounted jacks', '15 to 20 cm'], ['One row to the next', '30 cm'], ['Across the board', '45 to 60 cm'], ['Effects loop to the board edge', '1 m']] } },
      { h: 'Flat back, right angle or straight', p: 'Flat-back plugs, also called pancake plugs, have a thin body that lies against the pedal, so they need the least room. Right-angle plugs sit close to the pedal and suit side-mounted jacks. Straight plugs are easier when jacks are on the top edge or very close together. You can have one right-angle and one straight.' },
      { h: 'Does patch cable affect tone?', p: `Hardly. Ten 15 cm patch cables add up to 1.5 metres, about ${Math.round(155 * 1.5)} pF in Mogami 2319. That is less than your main guitar cable, and a buffered pedal at the front removes the effect completely.` },
      { link: ['Build a patch cable to length', '/build'] },
    ],
    faqs: [['How many patch cables for 8 pedals?', 'Seven, for a simple chain. Add two more if some pedals run in your amp’s effects loop.']],
  },
];
export const guideBySlug = (s: string) => guides.find((g) => g.slug === s);
const guideOf: Record<Kind, string> = { instrument: 'guitar-cable-length-and-tone', patch: 'pedalboard-patch-cable-guide', microphone: 'ts-trs-xlr-difference', balanced: 'ts-trs-xlr-difference' };
export const guideFor = (kind: Kind) => guideBySlug(guideOf[kind])!;
