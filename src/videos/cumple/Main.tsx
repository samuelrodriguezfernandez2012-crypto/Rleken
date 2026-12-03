import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {makeCaps, ramp, easeOut} from '../futuro/vkit';
import {rnd} from '../futuro/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** ESTILO PIZARRA: todo dibujado con tiza, sin marco cine */
export const DURATION_S = 66;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|probabilidad|parejas|seguridad|ataque|cumpleaños/i);
const CH = 'Caveat';
const W = 1080, H = 1920;
const chalk = '#f5f3ea';

const CASI = T('casi'), ANO = T('año') - 0.2, PERO = T('pero'), P1 = T('paso'), Y23 = T('y'), P2 = T('paso', 2), P3 = T('paso', 3), Y70 = T('y', 2),
  PERO3 = T('pero', 3), SE = T('se', 3), END = T('clase', 2) - 0.25;

const prob = (n: number) => { let q = 1; for (let i = 0; i < n; i++) q *= (365 - i) / 365; return 1 - q; };

/** pizarra */
const Board: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="#5b3a1e" />
    <rect x={24} y={24} width={W - 48} height={H - 48} fill="#1f3b2f" />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={rnd(i) * W} cy={rnd(i + 3) * H} rx={120 + rnd(i + 1) * 220} ry={40 + rnd(i + 2) * 80} fill="#fff" opacity={0.035} transform={`rotate(${rnd(i + 4) * 40 - 20} ${rnd(i) * W} ${rnd(i + 3) * H})`} />)}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i + 9) * W} cy={(rnd(i + 11) * H + t * 6) % H} r={1.5} fill="#fff" opacity={0.25} />)}
    <rect x={24} y={H - 90} width={W - 48} height={40} fill="#3e2a16" />
    <rect x={160} y={H - 104} width={70} height={18} rx={6} fill={chalk} />
    <rect x={260} y={H - 108} width={120} height={26} rx={4} fill="#c9a27e" />
  </g>
);
/** texto que se escribe con tiza */
const Write: React.FC<{t: number; at: number; txt: string; x: number; y: number; size?: number; color?: string; speed?: number; anchor?: 'start' | 'middle'}> = ({t, at, txt, x, y, size = 90, color = chalk, speed = 22, anchor = 'middle'}) => {
  if (t < at) return null;
  const n = Math.min(txt.length, Math.floor((t - at) * speed) + 1);
  return <text x={x} y={y} textAnchor={anchor} fontFamily={CH} fontWeight={700} fontSize={size} fill={color} opacity={0.93} style={{filter: 'url(#rough)'}}>{txt.slice(0, n)}</text>;
};
/** trazo que se dibuja */
const Stroke: React.FC<{d: string; k: number; color?: string; w?: number; len?: number}> = ({d, k, color = chalk, w = 8, len = 2000}) => k <= 0 ? null : (
  <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, k))} opacity={0.9} style={{filter: 'url(#rough)'}} />
);
/** 23 personas en circulo con las parejas que se van uniendo (k 0..1) */
const Pairs: React.FC<{k: number; n?: number; cy?: number; r?: number; pk?: number}> = ({k, n = 23, cy = 880, r = 330, pk = 1}) => {
  const pts = Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [540 + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  const m = Math.floor(pairs.length * k);
  return (
    <g style={{filter: 'url(#rough)'}}>
      {pairs.slice(0, m).map(([i, j], q) => <line key={q} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={q === m - 1 ? '#FFD23F' : chalk} strokeWidth={q === m - 1 ? 5 : 1.6} opacity={q === m - 1 ? 1 : 0.5} />)}
      {pts.map(([x, y], i) => <g key={i} opacity={Math.min(1, pk * n - i)}><circle cx={x} cy={y} r={20} fill="#1f3b2f" stroke={chalk} strokeWidth={4} /><circle cx={x - 6} cy={y - 3} r={2.5} fill={chalk} /><circle cx={x + 6} cy={y - 3} r={2.5} fill={chalk} /></g>)}
      {k > 0 && <text x={540} y={cy + 30} textAnchor="middle" fontFamily={CH} fontWeight={700} fontSize={120} fill="#FFD23F">{m}</text>}
    </g>
  );
};
/** calendario de 365 dias */
const Cal: React.FC<{k: number; hit?: number}> = ({k, hit = -1}) => (
  <g style={{filter: 'url(#rough)'}}>
    {Array.from({length: 365}).map((_, i) => { const x = 130 + (i % 21) * 39, y = 560 + Math.floor(i / 21) * 39; return i < 365 * k ? <rect key={i} x={x} y={y} width={30} height={30} fill={i === hit ? '#FF4D6D' : 'none'} stroke={chalk} strokeWidth={2} opacity={0.75} /> : null; })}
  </g>
);
/** grafica de la probabilidad */
const Graph: React.FC<{t: number; k: number; mark: number}> = ({t, k, mark}) => {
  const X = (n: number) => 150 + (n / 80) * 800, Y = (p: number) => 1250 - p * 620;
  const d = Array.from({length: 81}).map((_, n) => `${n ? 'L' : 'M'} ${X(n)} ${Y(prob(n))}`).join(' ');
  const pm = prob(mark);
  return (
    <g>
      <Stroke d={`M ${X(0)} ${Y(0)} L ${X(80)} ${Y(0)} M ${X(0)} ${Y(0)} L ${X(0)} ${Y(1) - 20}`} k={1} w={6} />
      <Stroke d={`M ${X(0)} ${Y(0.5)} L ${X(80)} ${Y(0.5)}`} k={1} w={3} color="#8fb8a0" />
      <Stroke d={d} k={k} w={9} color="#FFD23F" len={1600} />
      {mark > 0 && <g><line x1={X(mark)} y1={Y(0)} x2={X(mark)} y2={Y(pm)} stroke="#FF8FAB" strokeWidth={4} strokeDasharray="12 10" /><circle cx={X(mark)} cy={Y(pm)} r={16 + Math.sin(t * 8) * 3} fill="#FF4D6D" />
        <text x={X(mark) + (mark > 60 ? -20 : 30)} y={Y(pm) - 30} textAnchor={mark > 60 ? 'end' : 'start'} fontFamily={CH} fontWeight={700} fontSize={80} fill={chalk}>{mark} → {(pm * 100).toFixed(pm > 0.99 ? 1 : 0)}%</text></g>}
      <text x={X(40)} y={Y(0) + 80} textAnchor="middle" fontFamily={CH} fontWeight={700} fontSize={56} fill={chalk} opacity={0.8}>personas</text>
    </g>
  );
};
/** candado que se rompe */
const Lock: React.FC<{k: number; crack: number}> = ({k, crack}) => (
  <g transform="translate(540 900)">
    <Stroke d="M -120 -60 L -120 -170 Q -120 -290 0 -290 Q 120 -290 120 -170 L 120 -60" k={k} w={14} len={800} />
    <Stroke d="M -190 -60 L 190 -60 L 190 220 L -190 220 Z" k={k} w={12} len={1400} />
    <Stroke d="M 0 40 L 0 120" k={k} w={14} len={200} />
    <Stroke d="M -60 -60 L -20 40 L -70 110 L -10 220" k={crack} w={9} color="#FF4D6D" len={500} />
    <Stroke d="M 80 -60 L 40 30 L 100 120" k={crack} w={9} color="#FF4D6D" len={400} />
  </g>
);

export const CumpleShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const cuts = [0.6, 1.2, 1.8, 2.4, CASI, ANO, PERO, P1, Y23, P2, P3, PERO3, END];
  const scene = (() => {
    if (t < 0.6) return <><Write t={t} at={0} txt="23 personas" x={540} y={700} size={150} speed={60} /><Write t={t} at={0.15} txt="50%" x={540} y={1050} size={330} color="#FFD23F" speed={30} /></>;
    if (t < 1.2) return <Pairs k={0.4 + (t - 0.6) * 1} pk={1} />;
    if (t < 1.8) return <Graph t={t} k={1} mark={23} />;
    if (t < 2.4) return <Lock k={1} crack={1} />;
    if (t < CASI) return <><Write t={t} at={2.4} txt="¿Cumplen el" x={540} y={760} size={120} /><Write t={t} at={2.8} txt="mismo día?" x={540} y={900} size={120} /></>;
    if (t < ANO) return <><Write t={t} at={CASI} txt="«muy poca»" x={540} y={850} size={150} /><Stroke d="M 250 900 Q 540 960 830 880" k={ramp(t, CASI + 0.8, CASI + 1.4)} w={8} /></>;
    if (t < PERO) return <><Cal k={easeOut(ramp(t, ANO, ANO + 2.2))} /><Write t={t} at={T('365')} txt="365 días" x={540} y={1260} size={110} color="#FFD23F" /></>;
    if (t < P1) return <><Write t={t} at={PERO} txt="Respuesta real:" x={540} y={680} size={100} /><Write t={t} at={T('50%') - 0.2} txt="+50%" x={540} y={1030} size={330} color="#FFD23F" speed={12} /><Stroke d="M 240 1100 Q 540 1160 840 1090" k={ramp(t, T('50%') + 0.6, T('50%') + 1.2)} color="#FF4D6D" /></>;
    if (t < Y23) return <Pairs k={easeOut(ramp(t, T('comparas', 2), Y23)) * 0.15} pk={ramp(t, P1, P1 + 1.2)} />;
    if (t < P2) return <Pairs k={0.15 + 0.85 * easeOut(ramp(t, Y23 + 0.3, T('parejas', 2) + 0.3))} />;
    if (t < P3) return <><Pairs k={1} cy={820} r={260} /><Write t={t} at={P2 + 2} txt="253 oportunidades" x={540} y={1260} size={90} color="#FFD23F" /></>;
    if (t < PERO3) return <Graph t={t} k={easeOut(ramp(t, P3, P3 + 1.2))} mark={t > T('99,9%') - 0.2 ? 70 : t > T('97%') - 0.6 ? 50 : 23} />;
    if (t < SE) return <Lock k={easeOut(ramp(t, PERO3 + 0.4, PERO3 + 2.4))} crack={easeOut(ramp(t, T('romper') - 0.1, T('seguridad') + 0.2))} />;
    if (t < END) return <><Lock k={1} crack={1} /><Write t={t} at={SE + 0.2} txt="Ataque de cumpleaños" x={540} y={1260} size={84} color="#FF8FAB" /></>;
    return <><Write t={t} at={END} txt="¿Y en tu clase?" x={540} y={800} size={130} /><Write t={t} at={END + 1} txt="👇 comentarios" x={540} y={1000} size={100} color="#FFD23F" /></>;
  })();
  const title = (a: string, b: string, at: number) => <><Write t={t} at={at} txt={a} x={540} y={280} size={140} speed={40} /><Write t={t} at={at + 0.15} txt={b} x={540} y={420} size={130} color="#FFD23F" speed={40} /></>;
  const tt = t < CASI ? title('La paradoja', 'del cumpleaños', 0.05) : t < PERO ? title('¿Probabilidad?', '', CASI) : t < P1 ? title('Más del', '50%', PERO) : t < P2 ? title('Paso 1', 'Cuenta parejas', P1) : t < P3 ? title('Paso 2', 'Se acumulan', P2) : t < PERO3 ? title('Paso 3', '50 personas = 97%', P3) : t < END ? title('Lo inquietante', 'Hackers', PERO3) : title('Tu turno', '', END);
  const PUNCH = [...wordTimes(words as any, /^(23|50%|365|253|97%|99,9%|romper|ataque)/i), P1, P2, P3];
  return (
    <AbsoluteFill style={{background: '#1f3b2f'}}>
      <Audio src={staticFile('cumple/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={cuts} punches={PUNCH} impacts={[0.15, T('50%'), T('romper')]} stickers={[{at: T('poca'), e: '🤨', x: 760, y: 1180, s: 0.7}, {at: T('50%'), e: '🤯', x: 760, y: 1100, s: 0.8}, {at: T('romper'), e: '🔓', x: 120, y: 1150, s: 0.8}]} bar="#FFD23F">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 8) % 5} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter></defs>
          <Board t={t} />
          {tt}
          {scene}
        </svg>
      </Dopa>
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const CumpleThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#1f3b2f'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter></defs>
        <Board t={1} />
        <Write t={9} at={0} txt="23 personas" x={540} y={420} size={150} />
        <Pairs k={1} cy={950} r={300} />
        <Write t={9} at={0} txt="= 50%  🤯" x={540} y={1480} size={180} color="#FFD23F" />
      </svg>
    </AbsoluteFill>
  );
};
