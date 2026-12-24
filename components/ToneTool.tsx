'use client';
import { useEffect, useRef, useState } from 'react';
import { response, resonance, toneCables } from '@/lib/tone';
import { Options } from './OptionPickers';

const W = 720, H = 300, F0 = 500, F1 = 12000, TOP = 8, BOTTOM = -20;
const x = (f: number) => (Math.log(f / F0) / Math.log(F1 / F0)) * W;
const y = (db: number) => ((TOP - Math.max(BOTTOM - 4, Math.min(TOP, db))) / (TOP - BOTTOM)) * H;
const curve = (r: ReturnType<typeof resonance>) =>
  Array.from({ length: 91 }, (_, i) => { const f = F0 * (F1 / F0) ** (i / 90); return `${i ? 'L' : 'M'}${x(f).toFixed(1)} ${y(response(f, r)).toFixed(1)}`; }).join('');

/** Six plucked strings, synthesised (Karplus-Strong), so no recording is needed. */
function strum(ctx: AudioContext) {
  const sr = ctx.sampleRate, buf = ctx.createBuffer(1, sr * 3, sr), out = buf.getChannelData(0);
  [82.41, 123.47, 164.81, 207.65, 246.94, 329.63].forEach((hz, s) => {
    const n = Math.round(sr / hz), ring = Float32Array.from({ length: n }, () => Math.random() * 2 - 1);
    const start = Math.floor(s * 0.028 * sr);
    for (let i = 0, p = 0; start + i < out.length; i++) {
      const q = (p + 1) % n, v = ring[p];
      ring[p] = 0.997 * (0.82 * v + 0.18 * ring[q]);
      out[start + i] += v * 0.13;
      p = q;
    }
  });
  const fade = sr * 0.4;
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return buf;
}

export function ToneTool() {
  const [cable, setCable] = useState<string>('mogami');
  const [metres, setMetres] = useState(3);
  const audio = useRef<{ ctx: AudioContext; filter: BiquadFilterNode; buf: AudioBuffer; src?: AudioBufferSourceNode } | null>(null);
  const spec = toneCables.find((c) => c.id === cable)!;
  const now = resonance(spec.pf, metres);
  const short = resonance(spec.pf, 1);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.filter.frequency.setTargetAtTime(now.freq, a.ctx.currentTime, 0.02);
    a.filter.Q.setTargetAtTime(20 * Math.log10(now.q), a.ctx.currentTime, 0.02);
  }, [now.freq, now.q]);
  useEffect(() => () => { audio.current?.ctx.close(); audio.current = null; }, []);

  function play() {
    if (!audio.current) {
      const ctx = new AudioContext();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = now.freq;
      filter.Q.value = 20 * Math.log10(now.q);
      filter.connect(ctx.destination);
      audio.current = { ctx, filter, buf: strum(ctx) };
    }
    const a = audio.current;
    a.ctx.resume();
    a.src?.stop();
    a.src = new AudioBufferSourceNode(a.ctx, { buffer: a.buf });
    a.src.connect(a.filter);
    a.src.start();
  }

  return (
    <div className="on-dark grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
      <div className="space-y-8">
        <Options legend="Cable" name="tone-cable" value={cable} options={toneCables.map((c) => ({ value: c.id as string, label: c.label }))} onChange={setCable} />
        <div>
          <label htmlFor="tone-length" className="flex items-baseline justify-between font-semibold">Length<output className="num text-4xl">{metres} m</output></label>
          <input id="tone-length" type="range" min={1} max={15} step={1} value={metres} onChange={(e) => setMetres(+e.target.value)} />
        </div>
        <button className="btn btn-red w-full sm:w-auto" onClick={play}>Strum the guitar</button>
        <p className="text-white/80">Strum, then drag the length while it rings. Headphones or good speakers help.</p>
      </div>
      <figure>
        <svg viewBox={`0 -30 ${W} ${H + 62}`} className="w-full overflow-visible" role="img" aria-label={`Frequency response. With ${metres} metres of ${spec.label}, the pickup’s treble peak sits at ${(now.peak / 1000).toFixed(1)} kilohertz.`}>
          {[1000, 2000, 5000, 10000].map((f) => <g key={f}><line x1={x(f)} x2={x(f)} y1={0} y2={H} stroke="#fff" strokeOpacity=".16" /><text x={x(f)} y={H + 24} fill="#fff" fillOpacity=".8" fontSize="15" textAnchor="middle">{f / 1000} kHz</text></g>)}
          <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="#fff" strokeOpacity=".16" />
          <path d={curve(short)} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="5 6" />
          <path d={curve(now)} fill="none" stroke="var(--color-signal)" strokeWidth="5" strokeLinejoin="round" />
          <circle cx={x(now.peak)} cy={y(response(now.peak, now))} r="8" fill="var(--color-signal)" />
          <text x={Math.min(x(now.peak), W - 40)} y={y(response(now.peak, now)) - 20} fill="#fff" fontSize="21" fontWeight="600" textAnchor="middle">{(now.peak / 1000).toFixed(1)} kHz</text>
        </svg>
        <figcaption className="mt-3 max-w-[62ch] text-white/80">
          The red line is your cable. The dashed line is 1 metre of the same cable. As length grows, the pickup’s treble peak slides down and the guitar sounds darker. Modelled on a typical single-coil pickup with 250k controls into a 1 megohm amp.
        </figcaption>
      </figure>
    </div>
  );
}
