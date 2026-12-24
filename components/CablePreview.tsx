import { lengthLabel, plugsOf, sleeves, type Config, type Plug as PlugName } from '@/lib/catalog';

const JACKET: Record<string, string> = { 'klotz-my206': '#b3141c' };

function Plug({ type, body, metal, sleeve }: { type: 'jack' | 'trs' | 'angle' | 'flat' | 'xlrf' | 'xlrm'; body: string; metal: string; sleeve: string }) {
  // drawn pointing left, cable leaves from (0,0) to the right
  const edge = 'rgb(0 0 0 / .35)';
  const shaft = (x: number, rings: number) => (
    <g>
      <rect x={x - 62} y={-7} width={62} height={14} fill={metal} stroke={edge} />
      <path d={`M${x - 62} -8 h-6 l-5 3 l-13 5 l13 5 l5 3 h6z`} fill={metal} stroke={edge} />
      {Array.from({ length: rings }, (_, i) => <rect key={i} x={x - 60 + i * 13} y={-7.5} width={4} height={15} fill="#111" />)}
    </g>
  );
  return (
    <g>
      {type === 'angle' ? (
        <g><g transform="translate(-62 14) rotate(-90)">{shaft(0, 1)}</g><rect x={-80} y={-17} width={36} height={34} rx={5} fill={body} stroke={edge} /><rect x={-46} y={-13} width={32} height={26} rx={3} fill={body} stroke={edge} /></g>
      ) : type === 'flat' ? (
        <g><g transform="translate(-66 7) rotate(-90)">{shaft(0, 1)}</g><path d="M-14 -9 H-74 q-14 0 -14 9 t14 9 H-14z" fill={body} stroke={edge} /><path d="M-86 0H-14" stroke={edge} /></g>
      ) : type.startsWith('xlr') ? (
        <g>
          <rect x={-112} y={-24} width={type === 'xlrm' ? 46 : 40} height={48} rx={4} fill={body} stroke={edge} />
          {type === 'xlrf' ? <rect x={-98} y={-30} width={22} height={9} rx={2} fill={metal} stroke={edge} /> : <g stroke={metal} strokeWidth={4}><path d="M-126 -11h14M-126 0h14M-126 11h14" /></g>}
          <path d="M-72 -21 h34 l24 7 v28 l-24 7 h-34z" fill={body} stroke={edge} />
        </g>
      ) : (
        <g>{shaft(-66, type === 'trs' ? 2 : 1)}<path d="M-68 -15 q0 -2 3 -2 h26 l12 3 v28 l-12 3 h-26 q-3 0 -3 -2z" fill={body} stroke={edge} /><path d="M-27 -14 L-12 -9 V9 L-27 14z" fill="#2b2b2b" stroke={edge} /><path d="M-40 -8v16M-36 -8v16M-32 -8v16" stroke="rgb(255 255 255 / .25)" strokeWidth={1.5} /></g>
      )}
      <rect x={-15} y={-10} width={26} height={20} rx={2} fill={sleeve} stroke={edge} />
    </g>
  );
}

const SHAPE = { straight: 'jack', angle: 'angle', flat: 'flat', trs: 'trs', xlrFemale: 'xlrf', xlrMale: 'xlrm' } as const;

export function CablePreview({ config: c, plugs = plugsOf[c.ends] }: { config: Config; plugs?: [PlugName, PlugName] }) {
  const body = c.finish === 'black' ? '#1b1b1b' : '#bdbdbd';
  const metal = c.finish === 'black' ? '#dba94a' : '#dedede';
  const [a, b] = plugs.map((p) => SHAPE[p]);
  const jacket = JACKET[c.cable] ?? '#1b1b1b';
  const loops = c.length <= 1 ? 0 : c.length <= 3 ? 2 : c.length <= 6 ? 3 : 4;
  const wire = loops === 0
    ? ['M170 250 C 300 250 330 130 400 130 S 500 250 630 250']
    : [`M170 250 C 300 250 260 ${200 + loops * 4} 400 ${200 + loops * 4} S 500 250 630 250`];
  return (
    <svg viewBox="0 0 800 340" className="w-full" role="img" aria-label={`Drawing of your cable, ${lengthLabel(c.length)} long`}>
      <g fill="none" stroke={jacket} strokeWidth="12" strokeLinecap="round">
        {Array.from({ length: loops }, (_, i) => <ellipse key={i} cx="400" cy={122 + i * 3} rx={150 - i * 17} ry={86 - i * 13} />)}
        {wire.map((d) => <path key={d} d={d} />)}
      </g>
      <g transform="translate(170 250)"><Plug type={a} body={body} metal={metal} sleeve={sleeves[c.sleeve]} /></g>
      <g transform="translate(630 250) scale(-1 1)"><Plug type={b} body={body} metal={metal} sleeve={sleeves[c.sleeve]} /></g>
      <text x="400" y="315" textAnchor="middle" fontSize="26" fontWeight="600" className="num">{lengthLabel(c.length)}{c.pack > 1 ? ` × ${c.pack}` : ''}</text>
    </svg>
  );
}
