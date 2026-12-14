import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #16» — si te cae un rayo (datos reales: NWS/NOAA ~30.000 °C, 300 M voltios, 30.000 A, ~44 rayos/s,
 *  ~90 % sobreviven, figuras de Lichtenberg, Roy Sullivan 7 rayos 1942-1977, «rayo del cielo azul» hasta 16 km) */
export const DURATION_S = 62;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|rayo|calor|sol|corriente|voltios|amperios|corazón|explosión|trueno|marcas|lichtenberg|sobreviven|sullivan|azul|árbol|km/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const CUANTO = T('cuánto'), TIERRA = T('en'), ESTE = T('este'), P1 = T('paso'), CINCO = T('el', 2), PERO1 = T('pero'), P2 = T('paso', 2), V300 = T('300'),
  CORA = T('tu', 3), P3 = T('paso', 3), AIRE = T('aire'), P4 = T('paso', 4), PIEL = T('en', 3), PERO = T('pero', 2), RESB = T('porque'), ROY = T('roy'),
  PEOR = T('peor') - 0.3, PREG = T('tú'), MAN = T('mañana');

/** cielo de tormenta azul oscuro con nubes y lluvia; flash = iluminación del relámpago */
const Storm: React.FC<{t: number; flash?: number; rain?: number}> = ({t, flash = 0, rain = 1}) => (
  <g>
    <rect width={1920} height={1080} fill="#1b2238" />
    <rect width={1920} height={1080} fill="#cfe3ff" opacity={flash * 0.55} />
    {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={((i * 300 + t * 90) % 2400) - 240} cy={80 + rnd(i) * 160} rx={300} ry={90} fill={flash > 0.3 ? '#6c7a99' : '#121829'} opacity={0.9} />)}
    <rect y={GY + 10} width={1920} height={200} fill="#2f4a2f" />
    {Array.from({length: Math.round(60 * rain)}).map((_, i) => { const x = ((rnd(i) * 2300 + t * 500) % 2300) - 190; const y = (rnd(i + 3) * 1080 + t * 1400) % 1080; return <line key={i} x1={x} y1={y} x2={x + 14} y2={y + 44} stroke="#cfe3ff" strokeWidth={3} opacity={0.45} />; })}
  </g>
);
/** rayo en zigzag con brillo (seed cambia la forma) */
const Bolt: React.FC<{x1?: number; y1?: number; x2: number; y2: number; seed?: number; k?: number; w?: number}> = ({x1 = 960, y1 = 0, x2, y2, seed = 1, k = 1, w = 1}) => {
  if (k <= 0) return null;
  const n = 11; const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const f = i / n; const j = i === 0 || i === n ? 0 : (rnd(seed * 31 + i) - 0.5) * 160 * w; pts.push([x1 + (x2 - x1) * f + j, y1 + (y2 - y1) * f]); }
  const m = Math.max(1, Math.ceil(k * n)); const d = pts.slice(0, m + 1).map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const br = pts.slice(2, 7).map((p, i) => <path key={i} d={`M ${p[0]} ${p[1]} l ${(rnd(seed + i) - 0.5) * 220} ${80 + rnd(seed + i + 9) * 90} l ${(rnd(seed + i + 4) - 0.5) * 80} 60`} stroke="#fff" strokeWidth={5 * w} fill="none" opacity={k >= 1 ? 0.8 : 0} />);
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d={d} stroke="#7fb8ff" strokeWidth={46 * w} fill="none" opacity={0.35} />
    <path d={d} stroke="#bfe0ff" strokeWidth={20 * w} fill="none" opacity={0.7} />
    {br}
    <path d={d} stroke="#fff" strokeWidth={9 * w} fill="none" />
  </g>;
};
/** destello en zona de impacto */
const Glow: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 220, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill="#bfe0ff" opacity={0.35} /><circle cx={x} cy={y} r={r * 0.5} fill="#fff" opacity={0.6} /></g>
);
/** chispas que salen del impacto */
const Sparks: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g>{Array.from({length: 18}).map((_, i) => { const a = i * 0.35 + rnd(i) * 0.3; const r = 40 + k * (200 + rnd(i + 2) * 160); return <line key={i} x1={x + Math.cos(a) * r * 0.6} y1={y - Math.abs(Math.sin(a)) * r * 0.6} x2={x + Math.cos(a) * r} y2={y - Math.abs(Math.sin(a)) * r} stroke="#FFD23F" strokeWidth={6} opacity={1 - k} strokeLinecap="round" />; })}</g>
);
/** termómetro del rayo frente al Sol */
const Thermo: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#14102a" />
    {[{x: 830, v: 30000, c: '#bfe0ff', l: 'RAYO'}, {x: 1090, v: 5500, c: '#FFB703', l: 'SOL'}].map((b) => { const h = (b.v / 30000) * 560 * k; return <g key={b.l}>
      <rect x={b.x - 70} y={GY - 600} width={140} height={600} rx={20} fill="#222" stroke="#fff" strokeWidth={6} />
      <rect x={b.x - 60} y={GY - 10 - h} width={120} height={h} rx={14} fill={b.c} />
      <text x={b.x} y={GY + 70} textAnchor="middle" fontSize={50} fill="#fff">{b.l}</text>
      <text x={b.x} y={GY - 30 - h} textAnchor="middle" fontSize={44} fill={b.c} stroke="#111" strokeWidth={6} paintOrder="stroke">{Math.round(b.v * k).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}°</text>
    </g>; })}
    <circle cx={1090} cy={GY - 700} r={70} fill="#FFB703" opacity={0.9} />
    <g transform="translate(830 280) scale(0.35)"><Bolt x1={0} y1={-200} x2={0} y2={200} seed={4} /></g>
  </g>
);
/** cronómetro: menos de 0,001 s */
const Clock: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g transform="translate(960 520)" fontFamily={F} fontWeight={900}>
    <circle r={250} fill="#0B0620" stroke="#fff" strokeWidth={12} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-220} x2={0} y2={-190} stroke="#fff" strokeWidth={8} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-200} stroke="#FF4D6D" strokeWidth={10} strokeLinecap="round" transform={`rotate(${k * 4})`} />
    <circle r={20} fill="#FF4D6D" />
    <text y={120} textAnchor="middle" fontSize={78} fill="#FFD23F">0,001 s</text>
  </g>
);
/** voltímetro que se dispara */
const Volt: React.FC<{k: number; t: number}> = ({k, t}) => {
  const a = -120 + 240 * Math.min(1, k) + (k >= 1 ? Math.sin(t * 60) * 4 : 0);
  return (
    <g transform="translate(960 500)" fontFamily={F} fontWeight={900}>
      <circle r={240} fill="#0B0620" stroke="#FFD23F" strokeWidth={10} />
      <path d="M -208 120 A 240 240 0 1 1 208 120" fill="none" stroke="#FF4D6D" strokeWidth={14} opacity={0.4} />
      <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 200} y2={-Math.cos((a * Math.PI) / 180) * 200} stroke="#bfe0ff" strokeWidth={14} strokeLinecap="round" />
      <circle r={22} fill="#bfe0ff" />
      <text y={130} textAnchor="middle" fontSize={64} fill="#fff">{Math.round(300 * k)} MILLONES</text>
      <text y={185} textAnchor="middle" fontSize={40} fill="#aaa">VOLTIOS</text>
      <text y={-280} textAnchor="middle" fontSize={50} fill="#FFD23F" stroke="#111" strokeWidth={8} paintOrder="stroke">{Math.round(30000 * k).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} AMPERIOS</text>
    </g>
  );
};
/** electrocardiograma que se queda plano */
const Ecg: React.FC<{t: number; k: number}> = ({t, k}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) { const x = 660 + i * 5; const ph = ((i / 120) * 3 + t * 1.2) % 1; const flat = i / 120 > 1 - k;
    const y = flat ? 0 : ph > 0.45 && ph < 0.5 ? -160 : ph > 0.5 && ph < 0.55 ? 90 : ph > 0.3 && ph < 0.36 ? -24 : 0; pts.push(`${x},${560 + y}`); }
  return <g>
    <rect width={1920} height={1080} fill="#06140c" />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={640} y1={300 + i * 45} x2={1280} y2={300 + i * 45} stroke="#0f3a22" strokeWidth={2} />)}
    <polyline points={pts.join(' ')} fill="none" stroke={k > 0.6 ? '#FF4D6D' : '#7BF59A'} strokeWidth={8} strokeLinejoin="round" />
    <g transform={`translate(960 ${300 - (k < 0.5 ? Math.abs(Math.sin(t * 8)) * 16 : 0)})`}><path d="M 0 40 C -120 -40 -60 -130 0 -70 C 60 -130 120 -40 0 40 Z" fill={k > 0.6 ? '#555' : '#e63946'} stroke="#111" strokeWidth={6} /></g>
    {k > 0.6 && <Num v="0 LATIDOS" size={64} y={940} c="#FF4D6D" />}
  </g>;
};
/** onda expansiva: zapatos saliendo volando */
const Blast: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <Storm t={t} flash={k > 0 && k < 0.3 ? 1 : 0} />
    {k > 0 && [0, 0.15, 0.3].map((d) => { const kk = Math.max(0, k - d); return <circle key={d} cx={960} cy={GY - 200} r={kk * 900} fill="none" stroke="#fff" strokeWidth={24 * (1 - kk)} opacity={1 - kk} />; })}
    {k > 0 && [-1, 1].map((s) => { const x = 960 + s * k * 420, y = GY - 30 - Math.sin(Math.min(1, k) * Math.PI) * 420; return <g key={s} transform={`translate(${x} ${y}) rotate(${k * 600 * s})`}><path d="M -50 0 L -50 -40 L 0 -40 L 20 -16 L 60 -10 L 60 14 L -50 14 Z" fill="#8d6e63" stroke="#111" strokeWidth={6} /></g>; })}
  </g>
);
/** brazo con figuras de Lichtenberg que crecen */
const Fern: React.FC<{k: number}> = ({k}) => {
  const out: React.ReactNode[] = [];
  const grow = (x: number, y: number, a: number, len: number, d: number, id: string) => {
    if (d > 5 || len < 10) return; const f = Math.min(1, Math.max(0, k * 6 - d)); if (f <= 0) return;
    const x2 = x + Math.cos(a) * len * f, y2 = y + Math.sin(a) * len * f;
    out.push(<line key={id} x1={x} y1={y} x2={x2} y2={y2} stroke="#d62839" strokeWidth={Math.max(2, 12 - d * 2)} strokeLinecap="round" opacity={0.85} />);
    if (f < 1) return; const r = rnd(id.length * 13 + d);
    grow(x2, y2, a - 0.5 - r * 0.3, len * 0.72, d + 1, id + 'a'); grow(x2, y2, a + 0.45 + r * 0.3, len * 0.7, d + 1, id + 'b');
  };
  grow(720, 560, -0.1, 130, 0, 'r'); grow(720, 560, 0.35, 110, 1, 's');
  return <g>
    <rect width={1920} height={1080} fill="#2a1d2e" />
    <path d="M 600 440 Q 960 400 1320 470 L 1320 650 Q 960 690 600 660 Z" fill="#f1c6a8" stroke="#111" strokeWidth={8} />
    <rect x={560} y={420} width={110} height={260} rx={30} fill="#1d4ed8" stroke="#111" strokeWidth={8} />
    <g clipPath="url(#armclip)">{out}</g>
    <clipPath id="armclip"><path d="M 600 440 Q 960 400 1320 470 L 1320 650 Q 960 690 600 660 Z" /></clipPath>
    {k > 0.5 && <Num v="LICHTENBERG" size={56} y={940} c="#FF4D6D" />}
  </g>;
};
/** 10 personas, 9 sobreviven */
const Ten: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#16213e" />
    {Array.from({length: 10}).map((_, i) => { const col = i % 5, row = Math.floor(i / 5); const on = i / 10 < k; const dead = i === 9;
      return <g key={i} transform={`translate(${720 + col * 120} ${380 + row * 260}) scale(0.9)`} opacity={on ? 1 : 0.25}>
        <circle cy={-70} r={34} fill={on ? (dead ? '#666' : '#7BF59A') : '#aaa'} stroke="#111" strokeWidth={5} />
        <rect x={-34} y={-32} width={68} height={110} rx={24} fill={on ? (dead ? '#666' : '#7BF59A') : '#aaa'} stroke="#111" strokeWidth={5} />
      </g>; })}
    <Num v="9 DE CADA 10" size={84} y={260} c="#7BF59A" />
    <Num v="SOBREVIVEN" size={60} y={950} c="#fff" />
  </g>
);
/** la corriente resbala por fuera de la piel mojada */
const Skin: React.FC<{t: number}> = ({t}) => (
  <g>
    <Storm t={t} flash={Math.sin(t * 30) > 0.7 ? 0.6 : 0} />
    <Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.armsUp} eyes="scared" mouth="teeth" />
    <ellipse cx={960} cy={GY - 260} rx={210} ry={330} fill="none" stroke="#7fdcff" strokeWidth={12} strokeDasharray="40 30" strokeDashoffset={-t * 900} opacity={0.9} />
    <Num v="POR FUERA" size={64} y={GY + 130} c="#4CC9F0" />
  </g>
);
/** Roy Sullivan: contador de rayos 1942 → 1977 */
const Roy: React.FC<{t: number; k: number}> = ({t, k}) => {
  const n = Math.min(7, Math.floor(k * 7.999)); const yr = Math.round(1942 + 35 * Math.min(1, k));
  return <g>
    <Storm t={t} flash={k < 1 && (k * 7) % 1 < 0.2 ? 1 : 0} rain={0.5} />
    {k < 1 && (k * 7) % 1 < 0.25 && <Bolt x1={940 + (n % 3) * 30} y1={0} x2={960} y2={GY - 380} seed={n + 3} />}
    <Hero x={960} y={GY + 20} s={1.1} t={t} pose={k >= 1 ? POSES.cheer : POSES.scared} eyes={k >= 1 ? 'happy' : 'scared'} mouth={k >= 1 ? 'smile' : 'teeth'} />
    <g transform={`translate(960 ${GY - 362})`}><ellipse rx={130} ry={22} fill="#6b4f2a" stroke="#111" strokeWidth={6} /><path d="M -70 0 Q -60 -80 0 -80 Q 60 -80 70 0 Z" fill="#8a6a3a" stroke="#111" strokeWidth={6} /></g>
    <g>{Array.from({length: 7}).map((_, i) => <text key={i} x={720 + i * 80} y={240} textAnchor="middle" fontSize={64} opacity={i < n + (k >= 1 ? 1 : 0) ? 1 : 0.2}>⚡</text>)}</g>
    <Num v={`${yr}`} size={70} y={340} c="#FFD23F" />
  </g>;
};
/** rayo del cielo azul: la tormenta está lejos */
const Blue: React.FC<{t: number; k: number}> = ({t, k}) => {
  const hit = k > 0.55;
  return <g>
    <rect width={1920} height={1080} fill={hit && k < 0.62 ? '#ffffff' : '#7cc6ff'} />
    <circle cx={1180} cy={130} r={60} fill="#FFE066" />
    <g opacity={0.95}>{Array.from({length: 4}).map((_, i) => <ellipse key={i} cx={640 + i * 70} cy={200 + (i % 2) * 40} rx={130} ry={80} fill="#2b2d42" />)}<rect x={600} y={260} width={260} height={GY - 250} fill="#2b2d42" opacity={0.35} /></g>
    <rect y={GY + 10} width={1920} height={200} fill="#6aa84f" />
    {k > 0.25 && <Bolt x1={760} y1={250} x2={1130} y2={GY - 330} seed={8} k={Math.min(1, (k - 0.25) / 0.3)} w={0.8} />}
    <Hero x={1130} y={GY + 20} s={0.9} t={t} pose={hit ? POSES.scared : POSES.wave} eyes={hit ? 'scared' : 'happy'} mouth={hit ? 'o' : 'smile'} />
    {hit && <Glow x={1130} y={GY - 300} r={180} o={Math.max(0, 1 - (k - 0.55) * 3)} />}
    <line x1={720} y1={GY + 70} x2={1130} y2={GY + 70} stroke="#fff" strokeWidth={8} /><Num v="16 KM" size={64} y={GY + 150} x={930} c="#FFD23F" />
  </g>;
};
/** debajo de un árbol en la tormenta */
const Tree: React.FC<{t: number}> = ({t}) => (
  <g>
    <Storm t={t} flash={Math.sin(t * 2.3) > 0.97 ? 1 : 0} />
    <rect x={1010} y={GY - 360} width={60} height={370} fill="#5c3d2e" stroke="#111" strokeWidth={6} />
    <circle cx={1040} cy={GY - 430} r={190} fill="#2d6a4f" stroke="#111" strokeWidth={6} />
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.6, 1.3, 0.6)} bg={<Storm t={t} flash={1 - lt * 1.5} />} mid={<><Bolt x2={960} y2={GY - 380} seed={1} /><Glow x={960} y={GY - 380} /></>} hero={<><Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.armsUp} eyes="scared" mouth="teeth" /><Sparks x={960} y={GY - 380} k={ramp(t, 0, 0.6)} /></>} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.5, 1.2, 0.7)} bg={<Storm t={t} flash={Math.sin(t * 50) > 0 ? 1 : 0.2} />} mid={<Bolt x1={1100} x2={900} y2={GY - 360} seed={2} />} hero={<Hero x={900} y={GY + 20 - lt * 60} s={1.3} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" rotate={-lt * 25} />} /></V>],
  [1.3, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.3, 1.1, 1)} bg={<Thermo k={easeOut(ramp(t, 1.3, 2.0))} />} /></V>],
  [2.3, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, CUANTO - 2.3)} bg={<Storm t={t} flash={0} />} mid={<g opacity={0.6 + 0.4 * Math.sin(t * 20)}><ellipse cx={960} cy={150} rx={320} ry={110} fill="#4c5a80" /></g>} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.25, TIERRA - CUANTO)} bg={<Storm t={t} flash={lt < 0.2 ? 1 : 0} />} mid={lt < 0.35 ? <Bolt x1={1150} x2={760} y2={GY} seed={5} /> : null} hero={<Hero x={960} y={GY + 20} s={0.9} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [TIERRA, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, ESTE - TIERRA)} bg={<g><rect width={1920} height={1080} fill="#05060f" /><circle cx={960} cy={540} r={300} fill="#1d4e89" /><path d="M 780 420 q 80 -60 160 -10 q 40 60 -40 110 q -80 20 -120 -100 Z M 1000 600 q 90 -30 130 40 q -30 90 -120 40 Z" fill="#3a7d44" />
    {Array.from({length: 12}).map((_, i) => { const a = rnd(i) * 6.28, r = rnd(i + 5) * 260; const on = Math.sin(t * 13 + i * 2.1) > 0.6; return on ? <text key={i} x={960 + Math.cos(a) * r} y={540 + Math.sin(a) * r} textAnchor="middle" fontSize={56}>⚡</text> : null; })}
    <Num v="44 RAYOS / SEGUNDO" size={42} y={950} c="#FFD23F" /></g>} /></V>],
  [ESTE, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.4, P1 - ESTE, 960, 400)} bg={<Storm t={t} />} hero={<><Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.idle} eyes="wide" mouth="o" /><g transform={`translate(960 ${GY - 362}) rotate(${t * 90})`}><circle r={110} fill="none" stroke="#FF4D6D" strokeWidth={10} /><line x1={-150} x2={150} stroke="#FF4D6D" strokeWidth={8} /><line y1={-150} y2={150} stroke="#FF4D6D" strokeWidth={8} /></g></>} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, CINCO - P1)} bg={<Storm t={t} flash={lt < 0.25 ? 1 : 0} />} mid={<><Bolt x2={960} y2={GY} seed={6} w={1.2} /><Glow x={960} y={GY} r={300} /></>} /></V>],
  [CINCO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, PERO1 - CINCO)} bg={<Thermo k={easeOut(ramp(t, CINCO, T('sol') + 0.3))} />} hero={t > T('cinco') ? <Num v="x5 EL SOL" size={70} y={200} c="#FFB703" /> : null} /></V>],
  [PERO1, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, P2 - PERO1)} bg={<rect width={1920} height={1080} fill="#14102a" />} mid={<Clock t={t} k={ramp(t, PERO1, T('ceniza'))} />} hero={t > T('así') ? <Num v="NO TE QUEMA ENTERO" size={40} y={930} c="#7BF59A" /> : null} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, V300 - P2)} bg={<Storm t={t} flash={lt < 0.25 ? 1 : 0} />} mid={<Bolt x1={800} x2={1100} y2={GY} seed={9} />} /></V>],
  [V300, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={{...kbV(lt, 1.0, 1.15, CORA - V300), ...(t > T('cruzan') ? {x: Math.sin(t * 90) * 10} : {})}} bg={<rect width={1920} height={1080} fill="#1b1030" />} mid={<Volt t={t} k={easeOut(ramp(t, V300, T('amperios') + 0.3))} />} /></V>],
  [CORA, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, P3 - CORA)} bg={<Ecg t={t} k={easeOut(ramp(t, T('para'), T('para') + 0.6))} />} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, AIRE - P3)} bg={<Storm t={t} flash={lt < 0.25 ? 1 : 0} />} mid={<><Bolt x2={1000} y2={GY} seed={11} w={1.1} /><Glow x={1000} y={GY} r={260} /></>} /></V>],
  [AIRE, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.0, 1.2, P4 - AIRE), ...(t > T('estalla') && t < T('estalla') + 0.5 ? {x: Math.sin(t * 90) * 16} : {})}} bg={<Blast t={t} k={ramp(t, T('estalla'), T('ropa') + 0.4)} />} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={t > T('estalla') ? POSES.armsUp : POSES.idle} eyes={t > T('estalla') ? 'scared' : 'wide'} mouth="o" />} fx={t > T('trueno') ? <Num v="¡BUM! = EL TRUENO" size={44} y={260} c="#FFD23F" /> : null} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, PIEL - P4)} bg={<Storm t={t} flash={lt < 0.25 ? 1 : 0} />} mid={<Bolt x1={1100} x2={880} y2={GY} seed={12} />} /></V>],
  [PIEL, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, PERO - PIEL)} bg={<Fern k={ramp(t, T('ramas'), T('lichtenberg') + 0.3)} />} /></V>],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, RESB - PERO)} bg={<Ten t={t} k={ramp(t, PERO, T('sobreviven') + 0.2)} />} /></V>],
  [RESB, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, ROY - RESB)} bg={<Skin t={t} />} /></V>],
  [ROY, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.15, PEOR - ROY)} bg={<Roy t={t} k={ramp(t, T('siete'), T('sobrevivió') - 0.05)} />} hero={<g><Num v="ROY SULLIVAN" size={56} y={140} c="#fff" />{t > T('sobrevivió') && <Num v="¡SOBREVIVIÓ!" size={66} y={440} c="#7BF59A" />}</g>} /></V>],
  [PEOR, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, PREG - PEOR)} bg={<Blue t={t} k={ramp(t, T('rayo', 4), T('ti') + 0.3)} />} hero={t > T('cielo', 1) ? <Num v="CON CIELO AZUL" size={60} y={420} c="#fff" /> : null} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, 3)} bg={<Tree t={t} />} hero={<Hero x={900} y={GY + 20} s={1.0} t={t} pose={POSES.point} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(30\.000|rayo\?|44|calor|cinco|milésima|300|corazón|explosión|estalla|trueno|lichtenberg|sobreviven|siete|16|azul)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, P1, P2, T('para'), T('estalla'), P3, P4, T('ti') - 0.3];
const STICK = [{at: 0.2, e: '⚡', x: 120, y: 620}, {at: T('tierra'), e: '🌍', x: 780, y: 1180, s: 0.8}, {at: T('sol'), e: '☀️', x: 120, y: 1180, s: 0.8},
  {at: T('corazón'), e: '💔', x: 780, y: 620}, {at: T('zapatos'), e: '👟', x: 120, y: 1180, s: 0.8}, {at: T('ramas'), e: '🌿', x: 780, y: 620},
  {at: T('sobreviven'), e: '😮', x: 120, y: 1180, s: 0.8}, {at: T('sobrevivió'), e: '🍀', x: 780, y: 1180, s: 0.8}, {at: T('azul'), e: '😨', x: 120, y: 620}];

export const RayoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#1b2238', overflow: 'hidden'}}>
      <Audio src={staticFile('rayo/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#4CC9F0">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={1.3} a="TE CAE UN RAYO" b="30.000 °C" size={120} color2="#4CC9F0" />
        <VBig t={t} at={2.3} until={CUANTO - 0.05} a="TIENES" b="< 1 SEGUNDO" size={120} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={TIERRA - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="SI TE CAE UN RAYO?" size={80} color2="#FFD23F" />
        <VBig t={t} at={P1} until={CINCO - 0.05} a="PASO 1" b="EL CALOR" size={130} color2="#FFB703" />
        <VBig t={t} at={P2} until={V300 - 0.05} a="PASO 2" b="LA CORRIENTE" size={120} color2="#4CC9F0" />
        <VBig t={t} at={P3} until={AIRE - 0.05} a="PASO 3" b="LA EXPLOSIÓN" size={120} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={PIEL - 0.05} a="PASO 4" b="LAS MARCAS" size={125} color2="#C77DFF" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿TE ESCONDERÍAS" b="BAJO UN ÁRBOL?" size={100} color2="#7BF59A" />
        <SerieTag t={t} ep={16} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={16} next="¿EN UNA AVALANCHA?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#9ad1ff" /><polygon points="0,560 250,120 420,330 560,180 760,560" fill="#e9f5ff" stroke="#fff" strokeWidth={6} />
        {Array.from({length: 14}).map((_, i) => { const y = ((t * 260 + i * 40) % 400) + 160; return <circle key={i} cx={200 + rnd(i) * 360 + y * 0.3} cy={y} r={20 + rnd(i + 1) * 30} fill="#fff" opacity={0.9} />; })}</svg></FollowCard>
    </AbsoluteFill>
  );
};

export const RayoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="cold" cam={kbV(0, 1.3, 1.3, 1)} bg={<Storm t={1} flash={0.6} />} mid={<><Bolt x2={960} y2={GY - 380} seed={1} /><Glow x={960} y={GY - 380} /></>} hero={<Hero x={960} y={GY + 20} s={1.2} t={1} pose={POSES.armsUp} eyes="scared" mouth="teeth" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS SI TE" b="CAE UN RAYO? #16" size={70} y={180} color2="#4CC9F0" />
    </AbsoluteFill>
  );
};
