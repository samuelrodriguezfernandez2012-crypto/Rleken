import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {StickmanV2} from '../../StickmanV2';
import {Cine, Flash, kb, rnd} from '../futuro/kit';
import {Hero, NPC, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #25» — perdido en la selva (datos reales: Juliane Koepcke, vuelo LANSA 508, 24 dic 1971: 17 años, cae ~3.000 m, 11 días
 *  sola, bolsa de caramelos, sigue un arroyo, día 10 no se tiene en pie, saca ~30 gusanos con gasolina, al día siguiente la encuentran unos
 *  hombres; había vivido año y medio con sus padres en la estación de Panguana. Fuentes: BBC 2012 (testimonio) y Wikipedia. Luz en el suelo ~1 %:
 *  Britannica. Círculos: Souman et al. 2009, Current Biology, bosque de Bienwald) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|rompe|selva|sobrevives|peor|luz|sol|aviones|ven|círculo|bosque|árbol|hambre|juliane|koepcke|caramelos|agua|arroyo|gusanos|voces|encontrado|secreto|padres|infierno|casa|hacer|océano/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;
const shk = (t: number, a: number) => ({x: Math.sin(t * 61) * a + Math.sin(t * 37) * a * 0.5, y: Math.cos(t * 53) * a * 0.6});

const CAE = T('caes'), SOB = T('y'), CUANTO = T('cuánto'), P1 = T('paso'), LUZ = T('al'), AVI = T('los'), P2 = T('paso', 2), EXP = T('en', 3), GEN = T('la', 3), CRE = T('crees'),
  P3 = T('paso', 3), JUL = T('a', 2), A71 = T('en', 6), TEN = T('tenía'), P4 = T('paso', 4), ENC = T('encontró'), D10 = T('día'), SAC = T('y', 6), VOC = T('y', 7), HAB = T('la', 4),
  SEC = T('su'), VIV = T('había'), TI = T('para'), ELLA = T('para', 2), TU = T('y', 9), MAN = T('mañana');

/** Juliane: coleta rubia y chaqueta amarilla */
const Juli: React.FC<{x: number; y?: number; s?: number; pose?: any; eyes?: any; mouth?: any; flip?: boolean; t: number}> = ({x, y = SY + 20, s = 0.7, flip, ...p}) => { const f = flip ? 1 : -1; return (
  <g><path d={`M ${x + f * 28 * s} ${y - 330 * s} q ${f * 70 * s} ${20 * s} ${f * 50 * s} ${110 * s}`} stroke="#111" strokeWidth={36 * s} fill="none" strokeLinecap="round" /><path d={`M ${x + f * 28 * s} ${y - 330 * s} q ${f * 70 * s} ${20 * s} ${f * 50 * s} ${110 * s}`} stroke="#fcd34d" strokeWidth={24 * s} fill="none" strokeLinecap="round" />
    <NPC x={x} y={y} s={s} color="#f59e0b" flip={flip} {...p} />
    <path d={`M ${x - 40 * s} ${y - 336 * s} Q ${x} ${y - 382 * s} ${x + 40 * s} ${y - 336 * s}`} stroke="#fcd34d" strokeWidth={18 * s} fill="none" strokeLinecap="round" /></g>); };
const Leaf: React.FC<{x: number; y: number; r: number; s?: number; c: string}> = ({x, y, r, s = 1, c}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M 0 0 Q 60 -70 190 0 Q 60 70 0 0 Z" fill={c} /><path d="M 0 0 H 170" stroke="#14532d" strokeWidth={5} opacity={0.6} /></g>;
/** selva: dk 0 clara → 1 sombría */
const Jungle: React.FC<{t: number; dk?: number; off?: number; canopy?: boolean}> = ({t, dk = 0, off = 0, canopy = true}) => (
  <g>
    <rect width={1920} height={1080} fill={dk > 0.5 ? '#3f7d5c' : '#a7e8a9'} />
    {Array.from({length: 16}).map((_, i) => { const x = ((i * 128 - off * 0.4) % 2048 + 2048) % 2048 - 60; return <rect key={i} x={x} y={0} width={26 + rnd(i) * 22} height={SY} fill={dk > 0.5 ? '#2f6448' : '#6cc282'} />; })}
    {Array.from({length: 9}).map((_, i) => { const x = ((i * 236 + 90 - off) % 2124 + 2124) % 2124 - 100; return <g key={i}><path d={`M ${x} 0 V ${SY - 30} Q ${x - 10} ${SY} ${x - 50} ${SY + 14} H ${x + 116} Q ${x + 76} ${SY} ${x + 66} ${SY - 30} V 0 Z`} fill={dk > 0.5 ? '#5b3a1e' : '#8b5a2b'} stroke="#3b2412" strokeWidth={5} /><path d={`M ${x + 90} 60 Q ${x + 130 + Math.sin(t * 1.5 + i) * 10} 240 ${x + 100} 400`} stroke="#166534" strokeWidth={9} fill="none" /></g>; })}
    <path d={`M 0 ${SY} H 1920 V 1080 H 0 Z`} fill={dk > 0.5 ? '#33552a' : '#5a9a3c'} />
    {Array.from({length: 22}).map((_, i) => { const x = ((i * 92 - off) % 2024 + 2024) % 2024 - 50; return <g key={i}><Leaf x={x} y={SY + 14} r={-60 - rnd(i) * 40 + Math.sin(t * 2 + i) * 4} s={0.42 + rnd(i + 3) * 0.3} c={i % 2 ? '#22c55e' : '#15803d'} /><Leaf x={x} y={SY + 14} r={-120 + rnd(i) * 30} s={0.4} c="#16a34a" /></g>; })}
    {canopy && Array.from({length: 24}).map((_, i) => <circle key={i} cx={i * 84} cy={10 + rnd(i) * 60} r={86 + rnd(i + 5) * 40} fill={['#15803d', '#166534', '#22a04a'][i % 3]} />)}
  </g>
);
const Sky: React.FC<{t: number; storm?: boolean; v?: number}> = ({t, storm, v = 900}) => (
  <g><rect width={1920} height={1080} fill={storm ? '#56678c' : '#7dd3fc'} />{Array.from({length: 11}).map((_, i) => { const y = ((i * 170 - t * v) % 1500 + 1500) % 1500 - 200, x = 640 + rnd(i) * 640; return <g key={i} fill={storm ? '#8a99b8' : '#fff'} opacity={0.9}><circle cx={x} cy={y} r={56} /><circle cx={x + 58} cy={y + 12} r={42} /><circle cx={x - 58} cy={y + 14} r={40} /></g>; })}</g>
);
const Plane: React.FC<{x: number; y: number; s?: number; gap?: number; rot?: number; whole?: boolean}> = ({x, y, s = 1, gap = 0, rot = 0, whole}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#111" strokeWidth={8}>
    <g transform={`translate(${-gap} ${gap * 0.5}) rotate(${-gap * 0.18})`}><path d="M 0 -56 L -190 -44 Q -250 -20 -240 10 L 0 56 L 18 28 L -12 4 L 20 -24 Z" fill="#f1f5f9" /><path d="M -190 -44 L -250 -140 L -200 -140 L -130 -48 Z" fill="#e63946" />{[-160, -110, -60].map((q) => <circle key={q} cx={q} cy={-10} r={13} fill="#38bdf8" strokeWidth={5} />)}</g>
    <g transform={`translate(${gap} ${-gap * 0.2}) rotate(${gap * 0.14})`}><path d="M 0 -56 H 160 Q 270 -40 270 6 Q 260 50 160 56 H 0 L 20 28 L -10 4 L 22 -24 Z" fill="#f1f5f9" /><path d="M 60 20 L -30 150 L 40 150 L 150 22 Z" fill="#cbd5e1" />{[50, 100, 150].map((q) => <circle key={q} cx={q} cy={-14} r={13} fill="#38bdf8" strokeWidth={5} />)}<path d="M 206 -36 Q 246 -24 254 -6 L 214 -6 Z" fill="#38bdf8" strokeWidth={5} /></g>
    {whole && <path d="M -40 -46 H 60 V 14 H 40 L 20 40 H -40 Z" fill="#f1f5f9" stroke="none" />}
  </g>
);
const Bolt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <path d="M 30 -330 L -50 -120 L 6 -120 L -40 60 L 76 -170 L 14 -170 L 70 -330 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#FFE24A" stroke="#111" strokeWidth={8} />;
/** plano cenital del bosque con el camino en círculo */
const Loop: React.FC<{k: number; t: number}> = ({k, t}) => { const N = 90, n = Math.max(2, Math.floor(k * N)); const P = (i: number) => { const a = -Math.PI / 2 + (i / N) * Math.PI * 4; const r = 165 + Math.sin(i * 0.23) * 26; return [960 + Math.cos(a) * r + Math.sin(i * 0.1) * 18, 470 + Math.sin(a) * r * 0.95]; }; const [hx, hy] = P(n - 1); return (
  <g><rect width={1920} height={1080} fill="#4d9b45" />{Array.from({length: 70}).map((_, i) => { const x = 600 + rnd(i) * 720, y = 130 + rnd(i + 90) * 900, d = Math.hypot(x - 960, y - 470); return d > 118 && d < 235 ? null : <g key={i}><circle cx={x + 6} cy={y + 8} r={38} fill="#1f5a2a" opacity={0.5} /><circle cx={x} cy={y} r={32 + rnd(i + 7) * 14} fill={['#15803d', '#22a04a', '#166534'][i % 3]} stroke="#0f3d1e" strokeWidth={4} /></g>; })}
    <path d={Array.from({length: n}).map((_, i) => `${i ? 'L' : 'M'} ${P(i).join(' ')}`).join(' ')} stroke="#FFD23F" strokeWidth={13} strokeDasharray="22 15" fill="none" strokeLinecap="round" />
    <circle cx={hx} cy={hy} r={27 + Math.sin(t * 10) * 3} fill="#1d4ed8" stroke="#fff" strokeWidth={7} /></g>); };
const Candy: React.FC<{x: number; y: number; c: string; r?: number}> = ({x, y, c, r = 0}) => <g transform={`translate(${x} ${y}) rotate(${r})`} stroke="#111" strokeWidth={5}><path d="M -26 0 L -58 -22 V 22 Z M 26 0 L 58 -22 V 22 Z" fill={c} /><circle r={30} fill={c} /><path d="M -14 -14 Q 0 0 -14 14" stroke="#fff" fill="none" /></g>;
const CC = ['#FF4D6D', '#FFD23F', '#4CC9F0', '#7BF59A', '#c77dff', '#fb923c'];
const Hut: React.FC<{x: number}> = ({x}) => <g stroke="#3b2412" strokeWidth={6}><rect x={x - 100} y={SY - 130} width={200} height={140} fill="#b98348" /><rect x={x - 28} y={SY - 90} width={56} height={100} fill="#4a2d14" /><path d={`M ${x - 150} ${SY - 120} L ${x} ${SY - 250} L ${x + 150} ${SY - 120} Z`} fill="#84a83a" /></g>;
/** arroyo en perspectiva */
const Creek: React.FC<{t: number; w?: number}> = ({t, w = 1}) => <g><path d={`M ${960 - 30 * w} ${SY - 4} Q ${900 - 60 * w} 800 ${820 - 160 * w} 1080 H ${1100 + 160 * w} Q ${1010 + 60 * w} 800 ${960 + 30 * w} ${SY - 4} Z`} fill="#38bdf8" stroke="#0369a1" strokeWidth={5} />{Array.from({length: 9}).map((_, i) => { const k = ((i / 9 + t * 0.35) % 1); return <path key={i} d={`M ${960 - (30 + k * 130) * w + rnd(i) * 80 * w} ${SY + k * 330} q ${30 * w} 12 ${60 * w} 0`} stroke="#e0f2fe" strokeWidth={6} fill="none" strokeLinecap="round" />; })}</g>;
const Arm: React.FC<{t: number; n: number}> = ({t, n}) => (
  <g><rect width={1920} height={1080} fill="#a7e8a9" /><path d="M 560 380 H 1200 Q 1330 390 1330 470 Q 1330 560 1200 570 H 560 Z" fill="#f59e0b" stroke="#111" strokeWidth={10} /><ellipse cx={940} cy={474} rx={150} ry={62} fill="#7f1d1d" stroke="#111" strokeWidth={8} />
    {Array.from({length: 7}).map((_, i) => { const out = i < n, k = out ? 1 : 0, x = 830 + i * 38, y = 474 + (i % 2 ? 18 : -16) - k * (150 + rnd(i) * 70); return <path key={i} d={`M ${x} ${y + 22} q ${Math.sin(t * 9 + i) * 16} -14 0 -26 q ${-Math.sin(t * 9 + i) * 16} -12 0 -24`} stroke="#fef9c3" strokeWidth={19} fill="none" strokeLinecap="round" />; })}</g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => { const g = 14 + easeOut(ramp(t, 0.35, 1.6)) * 90; return <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.5, 1.0, CAE, 960, 480), ...shk(t, 14)}} bg={<g><Sky t={t} storm v={260} />{(t < 0.35 || (t > 0.8 && t < 1)) && <Bolt x={900} y={430} s={1.1} />}</g>} hero={<Plane x={960} y={520} s={0.72} gap={g} rot={12 + t * 8} />} fx={<g>{Array.from({length: 14}).map((_, i) => { const a = rnd(i) * 6.28, r = 40 + t * (120 + rnd(i + 3) * 190); return <circle key={i} cx={960 + Math.cos(a) * r} cy={520 + Math.sin(a) * r} r={26 * (1 - t * 0.35)} fill={i % 2 ? '#f59e0b' : '#e63946'} opacity={0.85} />; })}</g>} /></V>; }],
  [CAE, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.3, SOB - CAE, 960, 500), ...shk(t, 7)}} bg={<g><Sky t={t} v={-1300} /><g transform={`translate(0 ${520 * (1 - easeOut(ramp(lt, 0.3, 1.7)))})`}>{Array.from({length: 22}).map((_, i) => <circle key={i} cx={560 + i * 40} cy={860 + rnd(i) * 70} r={90} fill={['#15803d', '#22a04a', '#166534'][i % 3]} />)}</g></g>} hero={<StickmanV2 x={960} y={500 + Math.sin(t * 9) * 12} scale={0.74} pose={POSES.fly as any} eyes="scared" mouth="o" rotate={-160 + lt * 60} />} /></V>],
  [SOB, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.35, 1.0, CUANTO - SOB, 960, 520)} bg={<Jungle t={t} />} mid={<Hero x={960} y={SY + 20} s={0.7} t={t} pose={t > T('ahora') ? POSES.scared : POSES.kneel} eyes="wide" mouth={t > T('ahora') ? 'teeth' : 'o'} />} hero={t > T('sobrevives') && t < T('ahora') ? <Num v="¡VIVO!" size={120} y={260} c="#7BF59A" /> : t > T('ahora') ? <g>{[[760, 520], [1150, 470], [800, 330], [1180, 610]].map(([x, y], i) => t > T('ahora') + i * 0.2 && <g key={i}><circle cx={x - 17} cy={y} r={13} fill="#FFD23F" stroke="#111" strokeWidth={4} /><circle cx={x + 17} cy={y} r={13} fill="#FFD23F" stroke="#111" strokeWidth={4} /><circle cx={x - 17} cy={y} r={5} fill="#111" /><circle cx={x + 17} cy={y} r={5} fill="#111" /></g>)}</g> : null} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P1 - CUANTO, 960, 520)} bg={<Jungle t={t} off={lt * 60} />} mid={<Hero x={960} y={SY + 20} s={0.76} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, LUZ - P1, 960, 480)} bg={<g><Jungle t={t} dk={1} /><polygon points="930,0 990,0 1060,720 860,720" fill="#fffbe0" opacity={0.7} /></g>} /></V>],
  [LUZ, (lt, t) => { const k = easeOut(ramp(t, LUZ + 0.2, T('1'))); return <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.12, AVI - LUZ, 960, 460)} bg={<g><Jungle t={t} dk={1} /><rect width={1920} height={150} fill="#fde047" /><circle cx={960} cy={60} r={0} />{Array.from({length: 11}).map((_, i) => { const x = 700 + i * 52, stop = i === 5 ? 720 : 270 + rnd(i) * 130; return <line key={i} x1={x} y1={140} x2={x} y2={140 + (stop - 140) * k} stroke="#fde047" strokeWidth={i === 5 ? 12 : 20} strokeLinecap="round" opacity={0.9} />; })}{Array.from({length: 12}).map((_, i) => <circle key={i} cx={660 + i * 56} cy={330 + rnd(i) * 50} r={62} fill={['#15803d', '#22a04a', '#166534'][i % 3]} opacity={0.93} />)}</g>} mid={<Hero x={1090} y={SY + 20} s={0.5} t={t} pose={POSES.idle} eyes="wide" mouth="flat" />} hero={t > T('un') ? <Num v="1 % DE LUZ" size={84} y={250} c="#FFD23F" /> : null} /></V>; }],
  [AVI, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.1, P2 - AVI, 960, 460)} bg={<g><Sky t={0.2} v={0} />{Array.from({length: 20}).map((_, i) => <circle key={i} cx={560 + i * 44} cy={480 + rnd(i) * 40} r={74} fill={['#15803d', '#22a04a', '#166534'][i % 3]} />)}<rect x={0} y={490} width={1920} height={600} fill="#2f6448" />{[700, 860, 1080, 1220].map((x) => <rect key={x} x={x} y={500} width={34} height={230} fill="#5b3a1e" />)}<rect y={SY + 14} width={1920} height={400} fill="#33552a" /></g>} mid={<Hero x={960} y={SY + 20} s={0.42} t={t} pose={POSES.armsUp} eyes="wide" mouth="o" />} hero={<g><Plane x={620 + lt * 310} y={300} s={0.36} whole />{t > T('pero') && <Num v="NO TE VEN" size={78} y={215} c="#FF4D6D" />}</g>} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, EXP - P2, 960, 480)} bg={<Loop k={0.35 * ramp(lt, 0, 1.8)} t={t} />} /></V>],
  [EXP, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, GEN - EXP, 960, 500)} bg={<Jungle t={t} off={lt * 150} dk={t > T('sin') ? 1 : 0} />} mid={<g>{[0, 1, 2].map((i) => <NPC key={i} x={800 + i * 160} y={SY + 20 - Math.abs(Math.sin(t * 7 + i)) * 10} s={0.58} color={['#e63946', '#7B2CBF', '#06a77d'][i]} pose={POSES.idle} eyes="normal" mouth="flat" t={t} />)}</g>} hero={t > T('sin') ? <Num v="SIN SOL" size={96} y={230} c="#FF4D6D" /> : <Num v="EXPERIMENTO REAL" size={47} y={220} c="#FFD23F" />} /></V>],
  [GEN, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.15, CRE - GEN, 960, 470)} bg={<Loop k={ramp(t, GEN, CRE)} t={t} />} hero={t > T('círculos') ? <Num v="¡EN CÍRCULOS!" size={62} y={220} c="#FFD23F" /> : null} /></V>],
  [CRE, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.25, P3 - CRE, 960, 500), ...(t > T('mismo') ? shk(t, 6) : {})}} bg={<Jungle t={t} off={Math.min(lt, 1.6) * 330} />} mid={<g><g transform={`translate(${t > T('vuelves') ? 0 : 700} 0)`}><rect x={1080} y={0} width={110} height={SY + 16} fill="#8b5a2b" stroke="#3b2412" strokeWidth={6} /><path d="M 1100 400 L 1170 480 M 1170 400 L 1100 480" stroke="#FF4D6D" strokeWidth={17} strokeLinecap="round" /></g><Hero x={880} y={SY + 20} s={0.7} t={t} pose={t > T('vuelves') ? POSES.headHold : POSES.point} eyes={t > T('vuelves') ? 'scared' : 'normal'} mouth={t > T('vuelves') ? 'teeth' : 'flat'} /></g>} hero={t > T('mismo') ? <Num v="¿OTRA VEZ?" size={70} y={235} c="#FF4D6D" /> : null} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.35, JUL - P3, 960, 480)} bg={<Jungle t={t} />} mid={<Hero x={960} y={SY + 20} s={0.74} t={t} pose={POSES.kneel} eyes="scared" mouth="teeth" />} /></V>],
  [JUL, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, A71 - JUL, 960, 500)} bg={<Jungle t={t} />} mid={<Juli x={960} s={0.8} t={t} pose={POSES.idle} eyes="normal" mouth="flat" />} hero={<g><Num v="JULIANE KOEPCKE" size={50} y={215} c="#FFD23F" />{t > T('de') && <Num v="HISTORIA REAL" size={44} y={275} />}</g>} /></V>],
  [A71, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.15, TEN - A71, 960, 500), ...shk(t, 6)}} bg={<g><Sky t={t} storm v={160} />{Math.sin(t * 13) > 0.75 && <Bolt x={1120} y={420} s={0.8} />}</g>} hero={<g><Plane x={960} y={520} s={0.68} rot={14} gap={6 + ramp(lt, 0.7, 1.6) * 60} /><Num v="1971" size={140} y={270} c="#FFD23F" /></g>} /></V>],
  [TEN, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, P4 - TEN, 960, 500)} bg={<Jungle t={t} />} mid={<Juli x={t > T('solo') ? 820 : 960} s={0.7} t={t} pose={t > T('solo') ? POSES.point : POSES.shrug} eyes="wide" mouth="flat" />} hero={t > T('solo') ? <g><path d="M 1000 470 Q 990 420 1040 420 H 1190 Q 1240 420 1230 470 L 1250 660 H 980 Z" fill="#fff" stroke="#111" strokeWidth={8} />{Array.from({length: 6}).map((_, i) => <Candy key={i} x={1060 + (i % 2) * 110} y={485 + Math.floor(i / 2) * 62} c={CC[i]} r={(i * 37) % 50 - 25 + Math.sin(t * 5 + i) * 6} />)}<Num v="SU COMIDA" size={76} y={235} c="#FFD23F" /></g> : <Num v="17 AÑOS" size={110} y={240} c="#FFD23F" />} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, ENC - P4, 960, 520)} bg={<g><Jungle t={t} /><Creek t={t} /></g>} /></V>],
  [ENC, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.2, D10 - ENC, 960, 520)} bg={<g><Jungle t={t} /><Creek t={t * 1.5} w={1 + lt * 0.3} /></g>} mid={<Juli x={960} y={SY + 34 - Math.abs(Math.sin(t * 8)) * 12} s={0.62} t={t} pose={POSES.idle} eyes="normal" mouth="flat" />} hero={t > T('lo', 2) ? <Num v="ARROYO → RÍO" size={62} y={225} c="#4CC9F0" /> : null} /></V>],
  [D10, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, SAC - D10, 960, 540)} bg={<g><Jungle t={t} dk={1} /></g>} mid={<Juli x={960} s={0.72} t={t} pose={t > T('ya') ? POSES.kneel : POSES.headHold} eyes={t > T('ya') ? 'closed' : 'scared'} mouth="flat" />} hero={<Num v="DÍA 10" size={130} y={250} c="#FF4D6D" />} /></V>],
  [SAC, (lt, t) => { const k = ramp(t, T('saca'), T('brazo')); return <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.15, VOC - SAC, 960, 470), ...shk(t, 4)}} bg={<Arm t={t} n={Math.ceil(k * 6)} />} hero={<Num v={`${Math.max(1, Math.round(k * 30))} GUSANOS`} size={76} y={215} c="#FF4D6D" />} /></V>; }],
  [VOC, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, HAB - VOC, 960, 500)} bg={<g><Jungle t={t} /><Hut x={1130} /></g>} mid={<Juli x={860} s={0.68} t={t} pose={t > T('voces') ? POSES.reach : POSES.idle} eyes="wide" mouth="o" />} hero={t > T('voces') ? <g>{[[815, 330, '¿HOLA?'], [1130, 400, '¡AQUÍ!']].map(([x, y, s], i) => t > T('voces') + i * 0.3 && <g key={i}><rect x={(x as number) - 95} y={(y as number) - 50} width={190} height={80} rx={34} fill="#fff" stroke="#111" strokeWidth={6} /><text x={x as number} y={(y as number) + 5} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill="#111">{s}</text></g>)}</g> : <Num v="…" size={150} y={260} />} /></V>],
  [HAB, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.25, 1.0, SEC - HAB, 960, 520)} bg={<g><Jungle t={t} /><Hut x={960} /></g>} mid={<g><NPC x={760} y={SY + 20} s={0.62} color="#1d6f42" pose={POSES.cheer} eyes="wide" mouth="o" t={t} /><NPC x={1165} y={SY + 20} s={0.62} color="#e63946" pose={POSES.armsUp} eyes="wide" mouth="o" t={t} /><Juli x={960} s={0.66} t={t} pose={POSES.idle} eyes="wide" mouth="flat" /></g>} hero={<Num v="¡A SALVO!" size={92} y={235} c="#7BF59A" />} /></V>],
  [SEC, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.8, VIV - SEC, 960, 480)} bg={<Jungle t={t} />} mid={<Juli x={960} s={0.86} t={t} pose={POSES.idle} eyes="normal" mouth="flat" />} hero={<Num v="¿SU SECRETO?" size={57} y={225} c="#FFD23F" />} /></V>],
  [VIV, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.15, TI - VIV, 960, 500)} bg={<g><Jungle t={t} /><Hut x={1070} /></g>} mid={<g>{t > T('con') && <g><NPC x={735} y={SY + 20} s={0.62} color="#475569" pose={POSES.wave} eyes="normal" mouth="flat" t={t} /><NPC x={1180} y={SY + 20} s={0.6} color="#be185d" pose={POSES.wave} eyes="normal" mouth="flat" t={t} flip /></g>}<Juli x={910} s={0.54} t={t} pose={POSES.cheer} eyes="normal" mouth="flat" /></g>} hero={<Num v="1 AÑO Y MEDIO" size={62} y={225} c="#7BF59A" />} /></V>],
  [TI, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.2, ELLA - TI, 960, 500), ...shk(t, 5)}} bg={<g><Jungle t={t} dk={1} /><rect width={1920} height={1080} fill="#e63946" opacity={0.34} /></g>} mid={<Hero x={960} y={SY + 20} s={0.72} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" />} hero={<g><Num v={t > T('infierno') ? 'INFIERNO' : 'PARA TI…'} size={92} y={235} c="#FF4D6D" />{[[745, 420], [1175, 450], [760, 610], [1185, 640]].map(([x, y], i) => <g key={i}><circle cx={x - 17} cy={y} r={13} fill="#FFD23F" /><circle cx={x + 17} cy={y} r={13} fill="#FFD23F" /><circle cx={x - 17} cy={y} r={5} fill="#111" /><circle cx={x + 17} cy={y} r={5} fill="#111" /></g>)}</g>} /></V>],
  [ELLA, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.0, TU - ELLA, 960, 500)} bg={<g><Jungle t={t} /><Hut x={1100} /></g>} mid={<Juli x={880} s={0.72} t={t} pose={POSES.idle} eyes="normal" mouth="flat" />} hero={<Num v={t > T('casa') ? 'SU CASA' : 'PARA ELLA…'} size={t > T('casa') ? 110 : 78} y={235} c="#7BF59A" />} /></V>],
  [TU, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.7, MAN - TU, 960, 460)} bg={<Jungle t={t} />} mid={<Hero x={960} y={SY + 20} s={0.8} t={t} pose={POSES.idle} eyes="wide" mouth="flat" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(rompe|selva|sobrevives|peor|1%|sol|ven|círculos|árbol|1971|17|caramelos|arroyo|10|30|gusanos|voces|encontrado|secreto|padres|infierno|casa|hacer)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, CAE, T('sobrevives'), T('1'), T('ven'), T('círculos'), T('mismo'), T('1971'), D10, T('30'), HAB, T('infierno'), P1, P2, P3, P4];
const STICK = [{at: 0.35, e: '⚡', x: 120, y: 640}, {at: T('peor'), e: '😱', x: 780, y: 1180, s: 0.8}, {at: T('buscan'), e: '🔎', x: 780, y: 1180, s: 0.8}, {at: T('cuenta'), e: '🌀', x: 780, y: 1180, s: 0.8},
  {at: T('caramelos'), e: '🍬', x: 120, y: 1180, s: 0.8}, {at: T('gusanos'), e: '🤢', x: 780, y: 1180, s: 0.8}, {at: T('encontrado'), e: '🙌', x: 780, y: 1180, s: 0.8}, {at: T('casa'), e: '🏡', x: 780, y: 1180, s: 0.8}];

export const SelvaShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#14532d', overflow: 'hidden'}}>
      <Audio src={staticFile('selva/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#7BF59A">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={CAE - 0.05} a="CAES DESDE" b="3.000 METROS" size={115} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="PERDIDO EN LA SELVA?" size={78} color2="#FFD23F" />
        <VBig t={t} at={P1} until={LUZ - 0.05} a="PASO 1" b="LA LUZ" size={125} color2="#FFD23F" />
        <VBig t={t} at={P2} until={EXP - 0.05} a="PASO 2" b="EL CÍRCULO" size={120} color2="#FFD23F" />
        <VBig t={t} at={P3} until={JUL - 0.05} a="PASO 3" b="EL HAMBRE" size={120} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={ENC - 0.05} a="PASO 4" b="EL AGUA" size={125} color2="#4CC9F0" />
        <VBig t={t} at={TU} until={MAN - 0.05} a="¿Y TÚ? ¿SABRÍAS" b="QUÉ HACER?" size={92} color2="#FFD23F" />
        <SerieTag t={t} ep={25} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={25} next="¿A LA DERIVA EN EL OCÉANO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#7dd3fc" /><circle cx={600} cy={110} r={64} fill="#fde047" />
        <path d={`M 0 330 ${Array.from({length: 20}).map((_, i) => `L ${i * 40} ${330 + Math.sin(i * 0.9 + t * 3) * 14}`).join(' ')} V 560 H 0 Z`} fill="#0284c7" />
        <g transform={`translate(360 ${322 + Math.sin(t * 3) * 10}) rotate(${Math.sin(t * 2.2) * 4})`}><circle cy={-118} r={32} fill="#111" /><rect x={-27} y={-88} width={54} height={74} rx={10} fill="#1d4ed8" /><path d="M -150 -14 H 150 L 110 44 H -110 Z" fill="#b45309" stroke="#111" strokeWidth={7} /></g>
        <path d={`M ${120 + ((t * 60) % 520)} 430 q 26 -74 62 0 Z`} fill="#334155" stroke="#111" strokeWidth={6} /><rect y={428} width={760} height={132} fill="#0369a1" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const SelvaThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={0} mood="day" cam={kbV(0, 1.3, 1.3, 1, 960, 480)} bg={<Jungle t={1} />} mid={<Hero x={960} y={SY + 30} s={0.85} t={1} pose={POSES.headHold} eyes="scared" mouth="teeth" />} hero={<g>{[[760, 440], [1165, 400], [1175, 600], [755, 620]].map(([x, y], i) => <g key={i}><circle cx={x - 22} cy={y} r={18} fill="#FFD23F" stroke="#111" strokeWidth={5} /><circle cx={x + 22} cy={y} r={18} fill="#FFD23F" stroke="#111" strokeWidth={5} /><circle cx={x - 22} cy={y} r={7} fill="#111" /><circle cx={x + 22} cy={y} r={7} fill="#111" /></g>)}</g>} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS" b="PERDIDO EN LA SELVA? #25" size={72} y={180} color2="#FFD23F" />
    </AbsoluteFill>
  );
};
