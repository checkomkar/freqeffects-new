/**
 * A passive guitar pickup and its cable form a resonant low-pass filter.
 * Pickup: typical single coil (2.4 H, 6 kOhm, 110 pF). Load: 250k volume,
 * 250k tone and a 1M amp input in parallel, plus 20 pF at the amp.
 */
const L = 2.4, R = 6000, C0 = 130e-12, LOAD = 1 / (1 / 250e3 + 1 / 250e3 + 1 / 1e6);

export const toneCables = [
  { id: 'mogami', label: 'Mogami 2524', pf: 130 },
  { id: 'mogami-patch', label: 'Mogami 2319', pf: 155 },
  { id: 'klotz', label: 'Klotz AC110', pf: 65 },
] as const;

export function resonance(pfPerMetre: number, metres: number) {
  const c = C0 + pfPerMetre * metres * 1e-12;
  const w0 = Math.sqrt((1 + R / LOAD) / (L * c));
  const q = (w0 * L * c) / (L / LOAD + R * c);
  const freq = w0 / (2 * Math.PI);
  // the loudest point sits a little below the resonance because the circuit is damped
  return { freq, q, peak: freq * Math.sqrt(Math.max(0, 1 - 1 / (2 * q * q))) };
}
/** Level in dB relative to the low notes. */
export function response(f: number, r: { freq: number; q: number }) {
  const x = f / r.freq;
  return -10 * Math.log10((1 - x * x) ** 2 + (x / r.q) ** 2);
}
