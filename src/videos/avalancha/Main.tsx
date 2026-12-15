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

/** «¿Cuánto aguantarías? #17» — en una avalancha (datos reales: placas a ~130 km/h en ~5 s, aludes de polvo >300 km/h,
 *  nieve que fragua como hormigón, supervivencia ~90 % <15-18 min y ~30 % a 35 min (Brugger et al.), Huascarán–Yungay 31-5-1970,
 *  ~9 de cada 10 accidentes los desencadena la víctima o su grupo) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|avalancha|velocidad|golpe|lavadora|cemento|hormigón|aire|sobreviven|huascarán|yungay|cementerio|pista|km/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const CUANTO = T('cuánto'), LAS = T('las'), P1 = T('paso'), UNOS = T('unos'), P2 = T('paso', 2), TE = T('te'), P3 = T('paso', 3), CUANDO = T('cuando'),
  P4 = T('paso', 4), RESP = T('respiras'), PERO = T('pero'), Y70 = T('1970'), PEOR = T('peor') - 0.3, PREG = T('tú'), MAN = T('mañana');

/** montaña nevada con cielo frío */
const Mount: React.FC<{t: number; crack?: number}> = ({t, crack = 0}) => (
  <g>
    <rect width={1920} height={1080} fill="#9cc7ee" />
    <rect width={1920} height={300} fill="#7fb3e3" />
    <polygon points="300,1080 960,120 1620,1080" fill="#d9e6f2" />
    <polygon points="960,120 1100,330 1010,300 960,360 900,290 830,320" fill="#ffffff" />
    <polygon points="-200,1080 520,380 1150,1080" fill="#c4d6e8" />
    <polygon points="900,1080 1500,420 2200,1080" fill="#cfdeec" />
    {crack > 0 && <path d={`M ${840} 420 l 40 12 l 40 -10 l 40 14 l 40 -8 l 40 10`} stroke="#334" strokeWidth={8} fill="none" strokeDasharray={`${crack * 260} 400`} />}
    <rect y={GY + 10} width={1920} height={200} fill="#eef4fa" />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={(rnd(i) * 1920 + t * 40) % 1920} cy={(rnd(i + 4) * 1080 + t * 90) % 1080} r={4} fill="#fff" opacity={0.8} />)}
  </g>
);
/** nube de nieve de la avalancha: bolas blancas que hierven; front = posición del frente (0 arriba → 1 abajo) */
const Cloud: React.FC<{t: number; front: number; x?: number; w?: number}> = ({t, front, x = 960, w = 1}) => {
  const y = 150 + front * (GY - 150);
  return <g>{Array.from({length: 26}).map((_, i) => { const f = rnd(i); const yy = y - f * 520 * Math.min(1, front + 0.3); const xx = x + (rnd(i + 3) - 0.5) * 900 * w * (0.4 + (1 - f) * 0.6) + Math.sin(t * 3 + i) * 20;
    const r = (70 + rnd(i + 8) * 110) * w * (1 + Math.sin(t * 4 + i) * 0.06); return <circle key={i} cx={xx} cy={yy} r={r} fill={i % 3 ? '#ffffff' : '#e3ecf5'} stroke="#b8c8d8" strokeWidth={4} />; })}</g>;
};
/** velocímetro */
const Gauge: React.FC<{v: number; max?: number; label?: string; c?: string}> = ({v, max = 320, label = 'KM/H', c = '#4CC9F0'}) => {
  const a = -120 + 240 * Math.min(1, v / max);
  return (
    <g transform="translate(960 520)" fontFamily={F} fontWeight={900}>
      <circle r={230} fill="#0B1a30" stroke="#fff" strokeWidth={10} />
      <path d="M -199 115 A 230 230 0 1 1 199 115" fill="none" stroke={c} strokeWidth={14} opacity={0.4} />
      <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 190} y2={-Math.cos((a * Math.PI) / 180) * 190} stroke="#FFD23F" strokeWidth={14} strokeLinecap="round" />
      <circle r={22} fill="#FFD23F" />
      <text y={150} textAnchor="middle" fontSize={96} fill="#fff">{Math.round(v)}</text>
      <text y={200} textAnchor="middle" fontSize={36} fill="#aaa">{label}</text>
    </g>
  );
};
/** carrera: el más rápido del mundo contra la nieve */
const RaceBars: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    {[{l: 'TÚ', v: 20, c: '#4CC9F0'}, {l: 'USAIN BOLT', v: 44, c: '#FFD23F'}, {l: 'AVALANCHA', v: 130, c: '#ffffff'}].map((b, i) => { const w = (b.v / 130) * 520 * k; return <g key={b.l} transform={`translate(700 ${330 + i * 190})`}>
      <text y={-20} fontSize={40} fill="#fff">{b.l}</text>
      <rect width={520} height={70} rx={14} fill="#1d3354" />
      <rect width={w} height={70} rx={14} fill={b.c} />
      <text x={Math.max(80, w) - 12} y={52} textAnchor="end" fontSize={44} fill="#111">{Math.round(b.v * k)}</text>
    </g>; })}
    <Num v="KM/H" size={50} y={930} c="#aaa" />
  </g>
);
/** lavadora: el cuerpo dando vueltas dentro de la nieve */
const Wash: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#dbe7f3" />
    <circle cx={960} cy={520} r={330} fill="#c6d6e6" stroke="#8aa1b8" strokeWidth={22} />
    <circle cx={960} cy={520} r={290} fill="#f4f8fc" />
    {Array.from({length: 12}).map((_, i) => { const a = t * 5 + i * 0.52; const r = 120 + (i % 3) * 60; return <circle key={i} cx={960 + Math.cos(a) * r} cy={520 + Math.sin(a) * r} r={34 + (i % 4) * 10} fill="#fff" stroke="#c0d0e0" strokeWidth={4} />; })}
    <Hero x={960} y={680} s={0.7} t={t} pose={POSES.fly} eyes="scared" mouth="o" rotate={t * 420} />
    <Num v="¿ARRIBA?" size={54} y={150} x={830 + Math.sin(t * 6) * 60} c="#1d4ed8" />
  </g>
);
/** enterrado: nieve dura como hormigón */
const Buried: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#9cc7ee" />
    <rect y={200} width={1920} height={880} fill="#e9f0f7" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={260 + rnd(i + 2) * 800} r={8 + rnd(i + 5) * 16} fill="#d3dfeb" />)}
    <g opacity={0.9}><Hero x={960} y={900} s={1.0} t={0} pose={POSES.reach} eyes="scared" mouth="teeth" rotate={-20} /></g>
    <rect y={200} width={1920} height={880} fill="#b8c6d3" opacity={k * 0.55} />
    {k > 0.5 && Array.from({length: 6}).map((_, i) => <line key={i} x1={720 + i * 90} y1={300} x2={760 + i * 90} y2={1000} stroke="#8796a6" strokeWidth={4} opacity={0.6} />)}
    {k > 0.4 && <Num v="= HORMIGÓN" size={66} y={150} c="#334155" />}
  </g>
);
/** bolsa de aire que se acaba */
const Air: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#d0dce8" />
    <ellipse cx={960} cy={470} rx={240 * (1 - k * 0.6)} ry={170 * (1 - k * 0.6)} fill="#0b1a30" opacity={0.85} />
    <circle cx={960} cy={480} r={70} fill="#111" stroke="#1d4ed8" strokeWidth={8} />
    {[-24, 24].map((x) => <circle key={x} cx={960 + x} cy={470} r={14} fill="#fff" />)}
    <ellipse cx={960} cy={515} rx={14} ry={10 + Math.abs(Math.sin(t * 6)) * 8} fill="#fff" />
    <rect x={700} y={760} width={520} height={60} rx={14} fill="#1d3354" />
    <rect x={700} y={760} width={520 * (1 - k)} height={60} rx={14} fill={k > 0.6 ? '#FF4D6D' : '#7BF59A'} />
    <text x={960} y={880} textAnchor="middle" fontSize={44} fill="#111">OXÍGENO {Math.round(100 * (1 - k))} %</text>
  </g>
);
/** curva de supervivencia: 90 % a los 15 min, 30 % a los 35 */
const Curve: React.FC<{k: number}> = ({k}) => {
  const X = (m: number) => 700 + (m / 40) * 520, Y = (p: number) => 820 - p * 5;
  const pts = [[0, 95], [15, 90], [20, 70], [25, 50], [35, 30], [40, 27]];
  const n = Math.max(2, Math.ceil(k * pts.length));
  return <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    <line x1={700} y1={820} x2={1230} y2={820} stroke="#fff" strokeWidth={5} /><line x1={700} y1={300} x2={700} y2={820} stroke="#fff" strokeWidth={5} />
    <polyline points={pts.slice(0, n).map(([m, p]) => `${X(m)},${Y(p)}`).join(' ')} fill="none" stroke="#7BF59A" strokeWidth={12} strokeLinejoin="round" />
    <circle cx={X(15)} cy={Y(90)} r={16} fill="#7BF59A" /><text x={X(15)} y={Y(90) - 30} textAnchor="middle" fontSize={44} fill="#7BF59A">9/10 · 15 min</text>
    {k > 0.75 && <><circle cx={X(35)} cy={Y(30)} r={16} fill="#FF4D6D" /><text x={X(35) - 20} y={Y(30) - 30} textAnchor="middle" fontSize={44} fill="#FF4D6D">3/10 · 35 min</text></>}
    <text x={960} y={890} textAnchor="middle" fontSize={36} fill="#aaa">MINUTOS ENTERRADO</text>
  </g>;
};
/** Yungay: la avalancha cubre el pueblo; solo queda el cerro del cementerio */
const Yungay: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#a9c4dc" />
    <polygon points="500,1080 900,140 1300,1080" fill="#cbd8e4" /><polygon points="900,140 990,300 860,280" fill="#fff" />
    <rect y={GY + 10} width={1920} height={200} fill="#7d8b5a" />
    <g transform={`translate(${-560 + k * 760} ${(1 - k) * -300})`}><Cloud t={t} front={0.25 + k * 0.75} x={700} w={0.8} /></g>
    {Array.from({length: 6}).map((_, i) => <g key={i} opacity={1 - ramp(k, 0.35 + i * 0.08, 0.5 + i * 0.08)} transform={`translate(${700 + i * 52} ${GY + 10}) scale(0.8)`}><rect x={-28} y={-50} width={56} height={50} fill={['#f2e8cf', '#e9c46a', '#f4a261', '#e5e5e5'][i % 4]} stroke="#111" strokeWidth={4} /><polygon points="-34,-50 0,-80 34,-50" fill="#bc4749" stroke="#111" strokeWidth={4} /></g>)}
    <path d="M 1000 1090 Q 1040 790 1130 790 Q 1220 790 1260 1090 Z" fill="#6a7a48" stroke="#111" strokeWidth={6} />
    {[1090, 1130, 1170].map((x) => <g key={x}><rect x={x - 3} y={730} width={6} height={60} fill="#fff" /><rect x={x - 16} y={744} width={32} height={6} fill="#fff" /></g>)}
    {k > 0.75 && [1085, 1130, 1175].map((x, i) => <Hero key={x} x={x} y={800} s={0.26} t={t + i} pose={POSES.armsUp} eyes="scared" mouth="o" />)}
    <Num v="PERÚ · 1970" size={60} y={150} c="#fff" />
  </g>
);
/** esquiador fuera de pista que corta la placa */
const Skier: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <Mount t={t} crack={Math.min(1, k * 2)} />
    {k > 0.5 && <g transform={`translate(0 ${(k - 0.5) * 300})`}><polygon points="840,430 1080,430 1140,560 780,560" fill="#ffffff" stroke="#b8c8d8" strokeWidth={5} /></g>}
    <Hero x={760 + k * 300} y={560 + k * 200} s={0.6} t={t} pose={k > 0.5 ? POSES.scared : POSES.fists} eyes={k > 0.5 ? 'scared' : 'normal'} mouth={k > 0.5 ? 'o' : 'flat'} rotate={20} />
    <line x1={720 + k * 300} y1={575 + k * 200} x2={830 + k * 300} y2={600 + k * 200} stroke="#e63946" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.6, 1.3, 0.6), x: Math.sin(t * 70) * 12}} bg={<Mount t={t} />} mid={<Cloud t={t} front={0.75 + lt * 0.4} w={1.3} />} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" rotate={-lt * 40} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.4, 1.2, 1.1)} bg={<Mount t={t} />} mid={<Cloud t={t} front={0.3 + lt * 0.4} x={1000} />} hero={<Hero x={900 - lt * 60} y={GY + 20} s={1.0} t={t * 3} pose={POSES.fly} eyes="scared" mouth="o" />} /></V>],
  [T('130'), (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.3, 1.1, 1.7)} bg={<rect width={1920} height={1080} fill="#0f1d33" />} mid={<Gauge v={130 * easeOut(ramp(t, T('130'), T('130') + 0.8))} max={320} />} /></V>],
  [T('y'), (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.3, CUANTO - T('y'))} bg={<Mount t={t} />} mid={<Cloud t={t} front={0.45 + lt * 0.1} />} hero={<><Hero x={960} y={GY + 20} s={1.0} t={t} pose={POSES.headHold} eyes="scared" mouth="o" /><Num v={`${Math.max(1, 5 - Math.floor(lt * 3))}`} size={260} y={480} c="#FF4D6D" /></>} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, LAS - CUANTO, 960, 400)} bg={<Mount t={t} crack={ramp(t, CUANTO, LAS)} />} hero={<Hero x={960} y={GY + 20} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [LAS, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.15, P1 - LAS)} bg={<rect width={1920} height={1080} fill="#0f1d33" />} mid={<Gauge v={300 * easeOut(ramp(t, T('300') - 0.3, T('300') + 0.6))} max={320} c="#FF4D6D" />} hero={<Num v="LAS MÁS GRANDES" size={52} y={200} c="#FFD23F" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, UNOS - P1)} bg={<Mount t={t} />} mid={<Cloud t={t} front={ramp(t, P1, UNOS)} w={0.9} />} /></V>],
  [UNOS, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, P2 - UNOS)} bg={<RaceBars k={easeOut(ramp(t, UNOS, T('130', 2) + 0.4))} />} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.2, 1.5, TE - P2), ...(t > T('golpe') ? {x: Math.sin(t * 80) * 18} : {})}} bg={<Mount t={t} />} mid={<Cloud t={t} front={0.55 + ramp(t, P2, TE) * 0.5} w={1.3} />} hero={<Hero x={960} y={GY + 20} s={1.0} t={t} pose={t > T('golpe') ? POSES.fly : POSES.scared} eyes="scared" mouth="teeth" rotate={t > T('golpe') ? lt * 300 : 0} />} /></V>],
  [TE, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, P3 - TE)} bg={<Wash t={t} />} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, CUANDO - P3)} bg={<Mount t={t} />} mid={<Cloud t={t} front={1} w={1.4} />} /></V>],
  [CUANDO, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, P4 - CUANDO)} bg={<Buried t={t} k={ramp(t, T('endurece'), T('hormigón') + 0.3)} />} hero={t > T('mover') ? <Num v="NI UN DEDO" size={60} y={1000} c="#FF4D6D" /> : null} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.4, RESP - P4)} bg={<Buried t={t} k={1} />} /></V>],
  [RESP, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, PERO - RESP)} bg={<Air t={t} k={easeOut(ramp(t, RESP, T('ahogarte') + 0.4))} />} /></V>],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, Y70 - PERO)} bg={<Curve k={ramp(t, PERO, T('tres', 2) + 0.2)} />} /></V>],
  [Y70, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={{...kbV(lt, 1.0, 1.15, PEOR - Y70), ...(t > T('sepultó') && t < T('sepultó') + 0.5 ? {x: Math.sin(t * 80) * 14} : {})}} bg={<Yungay t={t} k={ramp(t, T('huascarán'), T('yungay') + 0.2)} />} hero={<g>{t > T('280') && <Num v="280 KM/H" size={56} y={250} c="#FFD23F" />}{t > T('salvaron') && <Num v="CEMENTERIO" size={40} y={690} x={1110} c="#7BF59A" />}</g>} /></V>],
  [PEOR, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, PREG - PEOR)} bg={<Skier t={t} k={ramp(t, PEOR + 0.3, T('grupo'))} />} hero={t > T('avalanchas') ? <Num v="9 DE CADA 10" size={70} y={220} c="#FF4D6D" /> : null} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, 3)} bg={<Mount t={t} />} hero={<><Hero x={900} y={GY + 20} s={1.0} t={t} pose={POSES.point} eyes="wide" mouth="o" /><g transform={`translate(1130 ${GY + 10})`}><rect x={-6} y={-200} width={12} height={200} fill="#5c3d2e" /><rect x={-90} y={-240} width={180} height={70} rx={8} fill="#FF4D6D" stroke="#111" strokeWidth={5} /><text y={-194} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">PELIGRO</text></g></>} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(130|avalancha\?|300|velocidad|golpe|lavadora|cemento|hormigón|aire|15|35|1970|280|cementerio|peor)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, T('golpe'), T('hormigón'), T('sepultó'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '🏔️', x: 120, y: 620}, {at: UNOS + 0.5, e: '🏃', x: 780, y: 1180, s: 0.8}, {at: T('lavadora'), e: '🌀', x: 120, y: 1180, s: 0.8},
  {at: T('hormigón'), e: '🧱', x: 780, y: 620}, {at: T('ahogarte'), e: '😵', x: 120, y: 1180, s: 0.8}, {at: T('sobreviven'), e: '⏱️', x: 780, y: 620},
  {at: T('yungay'), e: '😨', x: 120, y: 1180, s: 0.8}, {at: T('grupo'), e: '⛷️', x: 780, y: 1180, s: 0.8}];

export const AvalanchaShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#9cc7ee', overflow: 'hidden'}}>
      <Audio src={staticFile('avalancha/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#4CC9F0">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={T('130') - 0.05} a="UNA AVALANCHA" b="VA A POR TI" size={110} color2="#4CC9F0" />
        <VBig t={t} at={T('y')} until={CUANTO - 0.05} a="TIENES" b="5 SEGUNDOS" size={120} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={LAS - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UNA AVALANCHA?" size={80} color2="#FFD23F" />
        <VBig t={t} at={P1} until={UNOS - 0.05} a="PASO 1" b="LA VELOCIDAD" size={120} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={TE - 0.05} a="PASO 2" b="EL GOLPE" size={130} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={CUANDO - 0.05} a="PASO 3" b="EL CEMENTO" size={125} color2="#FFD23F" />
        <VBig t={t} at={P4} until={RESP - 0.05} a="PASO 4" b="EL AIRE" size={130} color2="#C77DFF" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿ESQUIARÍAS" b="FUERA DE PISTA?" size={105} color2="#7BF59A" />
        <SerieTag t={t} ep={17} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={17} next="¿EN ARENAS MOVEDIZAS?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#f4d58d" /><rect y={300} width={760} height={260} fill="#c9a26b" />
        <ellipse cx={380} cy={360} rx={260} ry={60} fill="#a47a45" /><g transform={`translate(380 ${330 + Math.sin(t * 2) * 10})`}><circle cy={-60} r={40} fill="#111" /><rect x={-50} y={-20} width={100} height={60} fill="#1d4ed8" /></g>
        <ellipse cx={380} cy={380} rx={260} ry={50} fill="#a47a45" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const AvalanchaThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="cold" cam={kbV(0, 1.3, 1.3, 1)} bg={<Mount t={1} />} mid={<Cloud t={1} front={0.8} w={1.3} />} hero={<Hero x={960} y={GY + 20} s={1.2} t={1} pose={POSES.scared} eyes="scared" mouth="teeth" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UNA" b="AVALANCHA? #17" size={70} y={180} color2="#4CC9F0" />
    </AbsoluteFill>
  );
};
