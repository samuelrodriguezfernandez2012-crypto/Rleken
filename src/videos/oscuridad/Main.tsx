import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, rnd} from '../futuro/kit';
import {Hero, NPC, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #24» — en la oscuridad total (datos reales: Merabet et al. 2004, J Neuro-Ophthalmol: 13 personas sanas con los ojos
 *  tapados 96 h, 10 (77 %) con alucinaciones visuales, en general tras el primer día: luces, caras, paisajes; Michel Siffre, 1962, cueva de
 *  Scarasson, del 16 jul al 14 sep sin reloj y con una bombilla: tardó 5 min en contar hasta 120 y creía que era 20 ago; en otros
 *  experimentos, ciclos de 36 h despiertos + 12-14 h de sueño. Fuente: entrevista en Cabinet Magazine n.º 30) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|apaga|luz|ojos|nada|existen|oscuridad|pupilas|mano|visiones|diez|caras|paisajes|cerebro|inventa|tiempo|siffre|cueva|reloj|bombilla|cinco|despierta|terminado|agosto|septiembre|borrado|hoy|selva/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;
const shk = (t: number, a: number) => ({x: Math.sin(t * 61) * a + Math.sin(t * 37) * a * 0.5, y: Math.cos(t * 53) * a * 0.6});

const ABR = T('abres'), UND = T('en'), CUANTO = T('cuánto'), P1 = T('paso'), TUS = T('tus'), NOV = T('no', 4), P2 = T('paso', 2), EST = T('en', 3), DIEZ = T('diez'),
  LUC = T('luces'), CAR = T('caras'), PAI = T('y', 2), INV = T('tu', 2), P3 = T('paso', 3), SIF = T('en', 4), SIN = T('sin'), CON = T('intentó'), TAR = T('tardó'),
  P4 = T('paso', 4), OTR = T('en', 6), AVI = T('y', 5), CRE = T('él'), ERA = T('era', 2), BOR = T('su'), TU = T('y', 6), MAN = T('mañana');

/** cueva: lit 0 (violeta oscuro, siempre legible) → 1 (lámpara encendida) */
const Cave: React.FC<{lit?: number; lx?: number; ly?: number}> = ({lit = 0, lx = 960, ly = 330}) => (
  <g>
    <defs><radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r={620}><stop offset="0" stopColor="#ffe9a8" stopOpacity={0.95} /><stop offset="0.45" stopColor="#f59e0b" stopOpacity={0.45} /><stop offset="1" stopColor="#f59e0b" stopOpacity={0} /></radialGradient></defs>
    <rect width={1920} height={1080} fill={lit > 0 ? '#5b4a6b' : '#3d3a78'} />
    <path d="M 560 0 V 420 Q 640 380 660 520 Q 700 600 640 720 H 480 V 0 Z M 1360 0 V 380 Q 1270 400 1262 540 Q 1220 620 1290 720 H 1440 V 0 Z" fill={lit > 0 ? '#443552' : '#2b2960'} />
    <path d={`M 0 0 H 1920 V 90 ${Array.from({length: 19}).map((_, i) => `L ${1330 - i * 42} ${i % 2 ? 90 : 130 + rnd(i) * 130}`).join(' ')} L 0 90 Z`} fill={lit > 0 ? '#2f2540' : '#1c1a48'} />
    <path d={`M 0 ${SY} H 1920 V 1080 H 0 Z`} fill={lit > 0 ? '#6b5344' : '#26245a'} />
    {[650, 1235, 1190].map((x, i) => <polygon key={i} points={`${x - 34},${SY + 6} ${x + 34},${SY + 6} ${x + 4},${SY - 90 - i * 24}`} fill={lit > 0 ? '#57435f' : '#1c1a48'} />)}
    {lit > 0 && <rect width={1920} height={1080} fill="url(#lamp)" opacity={lit} />}
  </g>
);
const Bulb: React.FC<{x?: number; y?: number; on?: boolean; s?: number}> = ({x = 960, y = 330, on, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><line y1={-600} y2={-58} stroke="#111" strokeWidth={6} /><rect x={-17} y={-60} width={34} height={34} rx={6} fill="#64748b" stroke="#111" strokeWidth={5} /><path d="M -20 -28 Q -50 0 -38 30 Q -20 58 0 58 Q 20 58 38 30 Q 50 0 20 -28 Z" fill={on ? '#fff3b0' : '#475569'} stroke="#111" strokeWidth={6} />{on && <circle r={90} fill="#ffe9a8" opacity={0.35} />}<path d="M -14 24 L -6 -8 L 6 -8 L 14 24" stroke={on ? '#f59e0b' : '#111'} strokeWidth={5} fill="none" /></g>
);
const Glass: React.FC<{k: number}> = ({k}) => k <= 0 ? null : <g>{Array.from({length: 22}).map((_, i) => { const a = (i / 22) * Math.PI * 2; const r = k * (180 + rnd(i) * 330); return <polygon key={i} points="0,-16 14,10 -12,8" fill="#fff3b0" stroke="#111" strokeWidth={3} transform={`translate(${960 + Math.cos(a) * r} ${330 + Math.sin(a) * r + k * k * 260}) rotate(${k * 600 * rnd(i + 2)})`} />; })}</g>;
/** dos ojos en la negrura; o = apertura */
const Eyes: React.FC<{x: number; y: number; s?: number; o?: number; look?: number; c?: string}> = ({x, y, s = 1, o = 1, look = 0, c = '#fff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[-105, 105].map((d) => <g key={d} transform={`translate(${d} 0)`}>{o > 0.12 ? <g transform={`scale(1 ${o})`}><ellipse rx={78} ry={92} fill={c} stroke="#111" strokeWidth={6} /><circle cx={look * 24} r={40} fill="#111" /><circle cx={look * 24 + 13} cy={-15} r={11} fill="#fff" /></g> : <path d="M -76 0 Q 0 44 76 0" stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" />}</g>)}</g>
);
/** visiones de colores */
const Visions: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g opacity={k}>{Array.from({length: 26}).map((_, i) => { const c = ['#4CC9F0', '#FF4D6D', '#FFD23F', '#7BF59A', '#c77dff'][i % 5]; const x = 700 + rnd(i) * 520 + Math.sin(t * 2 + i) * 22, y = 180 + rnd(i + 4) * 440 + Math.cos(t * 1.7 + i) * 22, r = 10 + rnd(i + 8) * 24; return i % 3 ? <circle key={i} cx={x} cy={y} r={r * (0.8 + 0.3 * Math.sin(t * 6 + i))} fill={c} opacity={0.85} /> : <path key={i} d={`M ${x} ${y} m ${-r} 0 a ${r} ${r} 0 1 1 ${r * 2} 0 a ${r * 0.6} ${r * 0.6} 0 1 1 ${-r * 1.2} 0`} stroke={c} strokeWidth={8} fill="none" />; })}</g>
);
const Ghost: React.FC<{x: number; y: number; s: number; c: string; t: number}> = ({x, y, s, c, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3 + x) * 10}) scale(${s})`} opacity={0.92}><path d={`M -90 110 Q -120 -120 0 -130 Q 120 -120 90 110 Q 60 ${80 + Math.sin(t * 6) * 14} 30 110 Q 0 ${80 - Math.sin(t * 6) * 14} -30 110 Q -60 ${80 + Math.sin(t * 6) * 14} -90 110 Z`} fill={c} stroke="#111" strokeWidth={7} /><ellipse cx={-36} cy={-34} rx={17} ry={25} fill="#111" /><ellipse cx={36} cy={-34} rx={17} ry={25} fill="#111" /><ellipse cy={36} rx={22} ry={30} fill="#111" /></g>
);
/** ojo gigante; p = dilatación 0..1 */
const BigEye: React.FC<{p: number; t: number}> = ({p, t}) => (
  <g><rect width={1920} height={1080} fill="#3d3a78" /><path d="M 660 420 Q 960 150 1260 420 Q 960 690 660 420 Z" fill="#fff" stroke="#111" strokeWidth={12} />
    <g transform={`translate(${Math.sin(t * 2.4) * 10 * (p > 0.9 ? 1 : 0)} 0)`}><circle cx={960} cy={420} r={128} fill="#3b82f6" stroke="#111" strokeWidth={8} />{Array.from({length: 18}).map((_, i) => <line key={i} x1={960} y1={300} x2={960} y2={330} stroke="#93c5fd" strokeWidth={6} transform={`rotate(${i * 20} 960 420)`} />)}<circle cx={960} cy={420} r={32 + p * 80} fill="#0a0a14" /><circle cx={1000} cy={372} r={18} fill="#fff" /></g></g>
);
/** 13 voluntarios con los ojos tapados; los `on` primeros ven cosas */
const Volunteers: React.FC<{t: number; on: number; n: number}> = ({t, on, n}) => (
  <g><rect width={1920} height={1080} fill="#cfe3f2" /><rect y={SY + 20} width={1920} height={400} fill="#94a9bb" />
    {Array.from({length: 13}).map((_, i) => { const row = i < 4 ? 0 : i < 8 ? 1 : 2, c = i < 4 ? i : i < 8 ? i - 4 : i - 8, m = row === 2 ? 5 : 4; const x = 960 + (c - (m - 1) / 2) * (row === 2 ? 108 : 128), y = 445 + row * 148, s = 0.4; if (i >= n) return null; const see = i < on;
      return <g key={i}><NPC x={x} y={y} s={s} color={see ? '#7B2CBF' : '#64748b'} pose={POSES.idle} eyes="normal" mouth={see ? 'o' : 'flat'} t={t} /><rect x={x - 21} y={y - 308 * s} width={42} height={15} rx={4} fill="#fff" stroke="#111" strokeWidth={2.5} />{see && <text x={x + 34} y={y - 128 + Math.sin(t * 7 + i) * 4} fontSize={32} textAnchor="middle">{['✨', '👁️', '🌈'][i % 3]}</text>}</g>; })}
  </g>
);
const Landscape: React.FC<{t: number}> = ({t}) => (
  <g><rect width={1920} height={1080} fill="#ff9ecb" /><circle cx={1090} cy={330} r={90} fill="#FFD23F" /><path d="M 500 640 L 760 330 L 930 560 L 1070 400 L 1400 660 Z" fill="#7B2CBF" /><path d={`M 500 620 ${Array.from({length: 24}).map((_, i) => `L ${500 + i * 40} ${620 + Math.sin(i * 0.7 + t * 4) * 22}`).join(' ')} V 1080 H 500 Z`} fill="#06d6a0" />{[720, 860, 1170].map((x, i) => <g key={i}><rect x={x - 9} y={540} width={18} height={110} fill="#5a189a" /><circle cx={x} cy={520} r={52 + Math.sin(t * 5 + i) * 6} fill={['#4CC9F0', '#FFD23F', '#FF4D6D'][i]} /></g>)}</g>
);
const Brain: React.FC<{y?: number; s?: number}> = ({y = 420, s = 1}) => (
  <g transform={`translate(960 ${y}) scale(${s})`}><path d="M -10 -130 Q -70 -170 -110 -120 Q -170 -110 -160 -50 Q -200 0 -150 50 Q -140 110 -80 105 Q -40 140 -8 100 Z M 10 -130 Q 70 -170 110 -120 Q 170 -110 160 -50 Q 200 0 150 50 Q 140 110 80 105 Q 40 140 8 100 Z" fill="#f9a8d4" stroke="#111" strokeWidth={8} /><path d="M -110 -60 Q -70 -80 -50 -40 M -140 10 Q -90 -10 -60 30 M 110 -60 Q 70 -80 50 -40 M 140 10 Q 90 -10 60 30" stroke="#be185d" strokeWidth={8} fill="none" /></g>
);
const Tent: React.FC = () => <g><polygon points={`1000,${SY + 6} 1270,${SY + 6} 1135,${SY - 200}`} fill="#e63946" stroke="#111" strokeWidth={7} /><polygon points={`1095,${SY + 6} 1175,${SY + 6} 1135,${SY - 110}`} fill="#7f1d1d" stroke="#111" strokeWidth={5} /></g>;
const Dial: React.FC<{x: number; y: number; r: number; a: number; c?: string}> = ({x, y, r, a, c = '#FF4D6D'}) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} fill="#fff" stroke="#111" strokeWidth={10} />{Array.from({length: 12}).map((_, i) => <line key={i} y1={-r * 0.78} y2={-r * 0.9} stroke="#111" strokeWidth={6} transform={`rotate(${i * 30})`} />)}<line y2={-r * 0.72} stroke={c} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a})`} /><line y2={-r * 0.45} stroke="#111" strokeWidth={11} strokeLinecap="round" transform={`rotate(${a / 12})`} /><circle r={9} fill="#111" /></g>
);
const Cross: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g stroke="#FF4D6D" strokeWidth={20} strokeLinecap="round"><line x1={x - r} y1={y - r} x2={x + r} y2={y + r} /><line x1={x + r} y1={y - r} x2={x - r} y2={y + r} /></g>;
/** hoja de calendario */
const Cal: React.FC<{d: string; m: string; c: string; x?: number; y?: number; s?: number; rot?: number}> = ({d, m, c, x = 960, y = 400, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fontFamily={F} fontWeight={900} textAnchor="middle"><rect x={-170} y={-190} width={340} height={380} rx={26} fill="#fff" stroke="#111" strokeWidth={10} /><path d="M -170 -100 V -164 Q -170 -190 -144 -190 H 144 Q 170 -190 170 -164 V -100 Z" fill={c} stroke="#111" strokeWidth={10} /><text y={-122} fontSize={50} fill="#fff">{m}</text><text y={118} fontSize={210} fill="#111">{d}</text></g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => { const off = t > 0.5; return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.6, 1.2, ABR, 960, 420), ...shk(t, off ? 14 : 5)}} bg={<Cave lit={off ? 0 : 0.85 + 0.15 * Math.sin(t * 60)} />} mid={<g><Bulb on={!off} /><Hero x={960} y={SY + 20} s={0.72} t={t} pose={POSES.scared} eyes="scared" mouth={off ? 'teeth' : 'o'} /></g>} fx={<Glass k={ramp(t, 0.5, 1.5)} />} /></V>; }],
  [ABR, (lt, t) => { const o = t < T('cierras') ? easeOut(ramp(t, ABR, ABR + 0.3)) : 1 - ramp(t, T('cierras') + 0.1, T('cierras') + 0.25); return <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.4, UND - ABR, 960, 420)} bg={<rect width={1920} height={1080} fill="#1d1b4a" />} hero={<g><Eyes x={960} y={430} s={1.15} o={t > T('nada') ? (Math.sin(t * 16) > 0 ? 1 : 0) : o} look={Math.sin(t * 5)} />{t > T('cambia') && <Num v="= IGUAL" size={84} y={225} c="#FFD23F" />}</g>} /></V>; }],
  [UND, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.25, CUANTO - UND, 960, 480), ...shk(t, 4)}} bg={<g><Cave /><Visions t={t} k={ramp(t, T('empezarás'), T('ver') + 0.3)} />{t > T('cosas') && <g><Ghost x={760} y={380} s={0.75} c="#4CC9F0" t={t} /><Ghost x={1165} y={340} s={0.85} c="#FF4D6D" t={t} /></g>}</g>} mid={<Hero x={960} y={SY + 20} s={0.7} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} hero={t < T('ver') ? <Num v="DÍA 1" size={120} y={230} c="#FFD23F" /> : null} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P1 - CUANTO, 960, 520)} bg={<Cave />} mid={<Hero x={960} y={SY + 20} s={0.78} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, TUS - P1, 960, 480)} bg={<BigEye p={0} t={t} />} /></V>],
  [TUS, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.3, NOV - TUS, 960, 420)} bg={<BigEye p={easeOut(ramp(t, T('abren'), T('máximo') + 0.4))} t={t} />} hero={t > T('pero') ? <Num v="LUZ: 0 %" size={96} y={215} c="#FF4D6D" /> : t > T('abren') ? <Num v="PUPILA AL MÁXIMO" size={46} y={210} c="#FFD23F" /> : null} /></V>],
  [NOV, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.1, 1.3, P2 - NOV, 960, 420)} bg={<rect width={1920} height={1080} fill="#1d1b4a" />} hero={<g><Eyes x={960} y={330} s={0.8} look={Math.sin(t * 7)} /><g transform={`translate(${960 + Math.sin(t * 5) * 50} 600) scale(0.72)`} fill="none" stroke="#a5b4fc" strokeWidth={8} strokeDasharray="18 13">{[-60, -22, 18, 56].map((x, i) => <rect key={x} x={x - 17} y={-190 + Math.abs(i - 1.5) * 16} width={34} height={150} rx={17} />)}<rect x={-80} y={-60} width={156} height={150} rx={40} /><rect x={84} y={-90} width={34} height={110} rx={17} transform="rotate(28 100 -20)" /></g></g>} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, EST - P2, 960, 480)} bg={<g><Cave /><Visions t={t} k={1} /></g>} /></V>],
  [EST, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.1, DIEZ - EST, 960, 480)} bg={<Volunteers t={t} on={0} n={Math.ceil(ramp(t, EST, T('13')) * 13)} />} hero={t > T('cuatro') ? <Num v="4 DÍAS A CIEGAS" size={60} y={205} c="#FF4D6D" /> : t > T('13') ? <Num v="13 PERSONAS" size={72} y={205} c="#FFD23F" /> : <Num v="ESTUDIO REAL" size={66} y={205} />} /></V>],
  [DIEZ, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.12, LUC - DIEZ, 960, 480)} bg={<Volunteers t={t} on={Math.ceil(ramp(t, DIEZ, DIEZ + 0.6) * 10)} n={13} />} hero={<Num v="10 DE 13" size={96} y={215} c="#7BF59A" />} /></V>],
  [LUC, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.4, CAR - LUC)} bg={<g><rect width={1920} height={1080} fill="#1d1b4a" /><Visions t={t * 1.6} k={1} /></g>} hero={<Num v="LUCES" size={110} y={215} c="#FFD23F" />} /></V>],
  [CAR, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={{...kbV(lt, 1.0, 1.6, PAI - CAR, 960, 440), ...shk(t, 8)}} bg={<g><rect width={1920} height={1080} fill="#1d1b4a" /><Ghost x={960} y={450} s={1.7} c="#FF4D6D" t={t} /><Ghost x={735} y={330} s={0.5} c="#4CC9F0" t={t} /><Ghost x={1190} y={350} s={0.55} c="#c77dff" t={t} /></g>} hero={<Num v="CARAS" size={110} y={205} c="#fff" />} /></V>],
  [PAI, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.3, 1.0, INV - PAI)} bg={<Landscape t={t} />} hero={<Num v="PAISAJES" size={96} y={205} c="#fff" />} /></V>],
  [INV, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.25, P3 - INV, 960, 420)} bg={<g><rect width={1920} height={1080} fill="#3d3a78" /><Visions t={t} k={ramp(t, T('y', 3), T('inventa') + 0.2)} /></g>} hero={<g><Brain y={440} s={1 + Math.sin(t * 9) * 0.03} />{t > T('inventa') ? <Num v="¡SE LA INVENTA!" size={54} y={205} c="#7BF59A" /> : <Num v="¿NADA? ¡NO!" size={72} y={205} c="#FF4D6D" />}</g>} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, SIF - P3, 960, 480)} bg={<Cave />} hero={<Dial x={960} y={470} r={150} a={t * 700} />} /></V>],
  [SIF, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, SIN - SIF, 960, 520)} bg={<Cave lit={0.8} lx={900} ly={390} />} mid={<g><Tent /><Bulb x={900} y={390} on s={0.7} /><NPC x={830} y={SY + 20} s={0.68} color="#e63946" pose={POSES.idle} eyes="normal" mouth="flat" t={t} /></g>} hero={<g><Num v="1962" size={120} y={220} c="#FFD23F" />{t > T('siffre') && <Num v="MICHEL SIFFRE" size={48} y={290} />}</g>} /></V>],
  [SIN, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.12, CON - SIN, 960, 440)} bg={<Cave lit={t > T('bombilla') ? 0.9 : 0} lx={960} ly={520} />} hero={<g><g transform="translate(820 290)"><circle r={62} fill="#FFD23F" stroke="#111" strokeWidth={8} />{Array.from({length: 8}).map((_, i) => <line key={i} y1={-78} y2={-104} stroke="#FFD23F" strokeWidth={13} strokeLinecap="round" transform={`rotate(${i * 45 + t * 20})`} />)}</g>{t > T('sol') && <Cross x={820} y={290} r={80} />}{t > T('sin', 2) && <Dial x={1100} y={290} r={88} a={t * 200} />}{t > T('reloj') && <Cross x={1100} y={290} r={80} />}{t > T('con') && <Bulb x={960} y={560} on={t > T('bombilla')} s={1.2} />}</g>} /></V>],
  [CON, (lt, t) => { const k = ramp(t, CON, TAR); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, TAR - CON, 960, 480)} bg={<Cave lit={0.7} />} mid={<NPC x={960} y={SY + 20} s={0.68} color="#e63946" pose={POSES.idle} eyes="closed" mouth="o" t={t} />} hero={<g><Num v={`${1 + Math.floor(k * 119)}…`} size={130} y={250} c="#FFD23F" /><Num v="CUENTA HASTA 120" size={44} y={320} /></g>} /></V>; }],
  [TAR, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.3, 1.5, P4 - TAR, 960, 440), ...shk(t, 10)}} bg={<Cave lit={0.7} />} hero={<g><Dial x={960} y={490} r={150} a={easeOut(ramp(lt, 0, 0.5)) * 1800} /><Num v="5 MINUTOS" size={74} y={250} c="#FF4D6D" /></g>} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.2, 1.35, OTR - P4, 960, 480)} bg={<Cave />} hero={<g>{[0, 1, 2].map((i) => <Cal key={i} d="?" m="DÍA" c="#4CC9F0" x={830 + i * 130} y={480 + Math.sin(t * 6 + i) * 14} s={0.5} rot={(i - 1) * 9} />)}</g>} /></V>],
  [OTR, (lt, t) => { const h = Math.round(36 * easeOut(ramp(t, T('pasó'), T('horas') + 0.2))); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, AVI - OTR, 960, 480)} bg={<Cave lit={0.6} lx={960} ly={420} />} mid={<Hero x={960} y={SY + 20} s={0.62} t={t} pose={t > T('sin', 3) ? POSES.shrug : POSES.idle} eyes="wide" mouth="flat" />} hero={<g><Num v={t > T('pasó') ? `${h} HORAS` : 'OTROS CASOS'} size={t > T('pasó') ? 86 : 60} y={230} c="#FFD23F" /><rect x={720} y={275} width={480} height={44} rx={22} fill="#111" /><rect x={726} y={281} width={Math.max(32, (468 * h) / 48)} height={32} rx={16} fill="#FF4D6D" /><text x={720} y={362} fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">DESPIERTO</text></g>} /></V>; }],
  [AVI, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.2, CRE - AVI, 960, 480), ...(t > T('avisaron') && t < T('había') ? shk(t, 6) : {})}} bg={<g><Cave lit={0.5} lx={960} ly={200} /><polygon points="900,0 1020,0 1180,720 740,720" fill="#fffbe0" opacity={0.75 * easeOut(ramp(t, T('compañeros'), T('avisaron')))} /></g>} mid={<NPC x={960} y={SY + 20} s={0.7} color="#e63946" pose={t > T('había') ? POSES.scared : POSES.idle} eyes="wide" mouth="o" t={t} />} hero={t > T('había') ? <Num v="«YA ESTÁ. SAL»" size={56} y={235} c="#7BF59A" /> : <Num v="☎ RIIING" size={76} y={235} c="#FFD23F" />} /></V>],
  [CRE, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, ERA - CRE, 960, 440)} bg={<Cave lit={0.6} />} hero={<g><Num v="ÉL CREÍA" size={70} y={190} /><Cal d="20" m="AGOSTO" c="#4CC9F0" y={430} /></g>} /></V>],
  [ERA, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.4, 1.2, BOR - ERA, 960, 440), ...shk(t, 12 * (1 - ramp(lt, 0.2, 0.9)))}} bg={<Cave lit={0.6} />} hero={<g><Num v="REALIDAD" size={70} y={190} c="#FF4D6D" /><Cal d="14" m="SEPT." c="#FF4D6D" y={430} rot={-4 + 4 * easeOut(ramp(lt, 0, 0.3))} /></g>} /></V>],
  [BOR, (lt, t) => { const g = Math.floor(ramp(t, T('borrado'), T('días', 3)) * 25); return <V><Cine t={t} blur={0} mood="day" cam={kbV(lt, 1.0, 1.15, TU - BOR, 960, 460)} bg={<rect width={1920} height={1080} fill="#3d3a78" />} hero={<g><Num v={`−${Math.max(1, g)} DÍAS`} size={96} y={210} c="#FF4D6D" />{Array.from({length: 25}).map((_, i) => { const x = 730 + (i % 5) * 96, y = 260 + Math.floor(i / 5) * 90, gone = i < g; return <g key={i} opacity={gone ? 0.18 : 1}><rect x={x} y={y} width={80} height={74} rx={12} fill={gone ? '#1d1b4a' : '#fff'} stroke="#111" strokeWidth={5} /><text x={x + 40} y={y + 50} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#111">{i < 11 ? 21 + i : i - 10}</text></g>; })}</g>} /></V>; }],
  [TU, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.7, MAN - TU, 960, 430)} bg={<Cave />} mid={<Hero x={960} y={SY + 20} s={0.8} t={t} pose={POSES.idle} eyes="wide" mouth="flat" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(apaga|nada|existen|total|máximo|ninguna|mano|13|diez|luces|caras|paisajes|inventa|1962|cueva|cinco|36|avisaron|terminado|agosto|septiembre|25|hoy)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.5, T('cosas'), T('pero'), T('diez'), CAR, T('inventa'), TAR, T('36'), ERA, T('borrado'), P1, P2, P3, P4];
const STICK = [{at: 0.55, e: '💥', x: 120, y: 620}, {at: T('ver'), e: '👻', x: 780, y: 1180, s: 0.8}, {at: T('mano'), e: '🖐️', x: 780, y: 1180, s: 0.8}, {at: T('taparon'), e: '🙈', x: 780, y: 1180, s: 0.8},
  {at: T('cueva'), e: '🦇', x: 120, y: 1180, s: 0.8}, {at: T('contar'), e: '🤔', x: 780, y: 1180, s: 0.8}, {at: T('despierta'), e: '😵‍💫', x: 780, y: 1180, s: 0.8}, {at: T('septiembre'), e: '🤯', x: 780, y: 1180, s: 0.8}];

export const OscuridadShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#1d1b4a', overflow: 'hidden'}}>
      <Audio src={staticFile('oscuridad/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#c77dff">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={ABR - 0.05} a="SIN LUZ" b="¿QUÉ VES?" size={125} color2="#FFD23F" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN LA OSCURIDAD TOTAL?" size={78} color2="#FFD23F" />
        <VBig t={t} at={P1} until={TUS - 0.05} a="PASO 1" b="LOS OJOS" size={125} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={EST - 0.05} a="PASO 2" b="LAS VISIONES" size={115} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={SIF - 0.05} a="PASO 3" b="EL TIEMPO" size={125} color2="#FFD23F" />
        <VBig t={t} at={P4} until={OTR - 0.05} a="PASO 4" b="LOS DÍAS" size={125} color2="#7BF59A" />
        <VBig t={t} at={TU} until={MAN - 0.05} a="SIN RELOJ, ¿SABRÍAS" b="QUÉ DÍA ES HOY?" size={84} color2="#FF4D6D" />
        <SerieTag t={t} ep={24} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={24} next="¿PERDIDO EN LA SELVA?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#14532d" /><circle cx={560} cy={110} r={60} fill="#fef08a" opacity={0.8} />
        {[60, 210, 400, 560, 700].map((x, i) => <g key={i}><rect x={x - 20} y={0} width={40} height={500} fill="#713f12" /><circle cx={x} cy={40 + (i % 2) * 40} r={100} fill={i % 2 ? '#22c55e' : '#16a34a'} /></g>)}<rect y={450} width={760} height={110} fill="#3f6212" />
        <g transform="translate(330 480)"><circle cy={-150} r={34} fill="#111" /><rect x={-28} y={-118} width={56} height={76} rx={10} fill="#1d4ed8" /><line x1={-13} y1={-42} x2={-20} y2={0} stroke="#111" strokeWidth={13} /><line x1={13} y1={-42} x2={20} y2={0} stroke="#111" strokeWidth={13} /></g>
        {[[620, 380], [120, 330]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(1 ${Math.sin(t * 2 + i * 2) > 0.92 ? 0.1 : 1})`}><ellipse cx={-20} rx={14} ry={11} fill="#facc15" /><ellipse cx={20} rx={14} ry={11} fill="#facc15" /><rect x={-22} y={-10} width={4} height={20} fill="#111" /><rect x={18} y={-10} width={4} height={20} fill="#111" /></g>)}
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M ${i * 70 - 10} 560 q 10 -${70 + rnd(i) * 60} ${40 * (rnd(i + 2) - 0.5)} -${110 + rnd(i) * 60} q 30 60 30 ${110 + rnd(i) * 60} Z`} fill={i % 2 ? '#4ade80' : '#22c55e'} />)}</svg></FollowCard>
    </AbsoluteFill>
  );
};

export const OscuridadThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={0} mood="day" cam={kbV(0, 1.3, 1.3, 1, 960, 480)} bg={<g><Cave /><Visions t={1} k={0.9} /><Ghost x={770} y={420} s={0.8} c="#4CC9F0" t={1} /><Ghost x={1160} y={400} s={0.9} c="#FF4D6D" t={1} /></g>} mid={<Hero x={960} y={SY + 30} s={0.85} t={1} pose={POSES.headHold} eyes="scared" mouth="teeth" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN LA" b="OSCURIDAD TOTAL? #24" size={72} y={180} color2="#FFD23F" />
    </AbsoluteFill>
  );
};
