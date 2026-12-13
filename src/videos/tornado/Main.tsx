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

/** «¿Cuánto aguantarías? #15» — dentro de un tornado (datos reales: Bridge Creek–Moore 1999, Matt Suter 2006, El Reno 2013) */
export const DURATION_S = 61;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|tornado|presión|viento|récord|metralla|madera|pared|caída|suter|samaras|sonda|ancho|km|metros/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const CUANTO = T('¿cuánto'), ES = T('es'), P1 = T('paso'), P2 = T('paso', 2), EN99 = T('1999'), P3 = T('paso', 3), P4 = T('paso', 4), PERO = T('pero'),
  PEOR = T('peor') - 0.2, MURIO = T('murió'), PREG = T('tú'), MAN = T('mañana');

/** cielo de tormenta verdoso con nubes que corren y lluvia inclinada */
const Sky: React.FC<{t: number; k?: number}> = ({t, k = 1}) => (
  <g>
    <rect width={1920} height={1080} fill="#3b4a45" />
    <rect width={1920} height={420} fill="#26302d" />
    {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={((i * 300 + t * 220) % 2400) - 240} cy={90 + rnd(i) * 180} rx={280} ry={80} fill="#1d2523" opacity={0.85} />)}
    <rect y={GY + 10} width={1920} height={200} fill="#4f6b3a" />
    {Array.from({length: Math.round(50 * k)}).map((_, i) => { const x = ((rnd(i) * 2300 + t * 1500) % 2300) - 190; const y = (rnd(i + 3) * 1080 + t * 800) % 1080; return <line key={i} x1={x} y1={y} x2={x + 50} y2={y + 30} stroke="#cfe3ff" strokeWidth={3} opacity={0.5} />; })}
  </g>
);
/** embudo del tornado: anillos que giran y bailan + escombros dando vueltas */
const Funnel: React.FC<{t: number; x?: number; w?: number; debris?: number; base?: number}> = ({t, x = 960, w = 1, debris = 1, base = GY + 10}) => (
  <g>
    {Array.from({length: 18}).map((_, i) => { const f = i / 17; const y = 60 + f * (base - 60); const rx = (380 - f * 300) * w; const cx = x + Math.sin(t * 3 + f * 4) * 60 * f;
      return <ellipse key={i} cx={cx} cy={y} rx={rx} ry={30 + 10 * (1 - f)} fill={i % 2 ? '#7d8a86' : '#6b7773'} opacity={0.92} stroke="#9aa6a2" strokeWidth={4} strokeDasharray="60 40" strokeDashoffset={-t * 600 * (1 + f)} />; })}
    {debris > 0 && Array.from({length: 26}).map((_, i) => { const a = t * (5 + rnd(i) * 4) + i; const f = rnd(i + 7); const y = base - 60 - f * 640; const r = (90 + (1 - f) * 0 + f * 280) * w;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * 40; const s = 14 + rnd(i + 2) * 26;
      return <rect key={i} x={px - s} y={py - s / 3} width={s * 2} height={s * 0.6} fill={['#8d6e63', '#bc4749', '#adb5bd', '#e9c46a'][i % 4]} stroke="#111" strokeWidth={3} transform={`rotate(${a * 60} ${px} ${py})`} opacity={debris} />; })}
    <ellipse cx={x} cy={base} rx={260 * w} ry={50} fill="#8d6e63" opacity={0.6} />
  </g>
);
/** casa a la que se le va el tejado */
const House: React.FC<{k: number; x?: number}> = ({k, x = 1350}) => (
  <g transform={`translate(${x} ${GY + 10})`}>
    <rect x={-160} y={-210} width={320} height={210} fill="#f2e8cf" stroke="#111" strokeWidth={8} />
    <rect x={-35} y={-110} width={70} height={110} fill="#6b4423" stroke="#111" strokeWidth={6} />
    {[-120, 60].map((xx) => <rect key={xx} x={xx} y={-180} width={60} height={50} fill="#9ad1ff" stroke="#111" strokeWidth={5} />)}
    <g transform={`translate(${-k * 700} ${-k * 600}) rotate(${-k * 300})`}><path d="M -200 -210 L 0 -340 L 200 -210 Z" fill="#bc4749" stroke="#111" strokeWidth={8} /></g>
  </g>
);
/** velocímetro */
const Gauge: React.FC<{v: number; max?: number; label?: string}> = ({v, max = 500, label = 'KM/H'}) => {
  const a = -120 + 240 * Math.min(1, v / max);
  return (
    <g transform="translate(960 520)" fontFamily={F} fontWeight={900}>
      <circle r={230} fill="#0B0620" stroke="#fff" strokeWidth={10} />
      <path d="M -199 115 A 230 230 0 1 1 199 115" fill="none" stroke="#FF4D6D" strokeWidth={14} opacity={0.4} />
      <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 190} y2={-Math.cos((a * Math.PI) / 180) * 190} stroke="#FFD23F" strokeWidth={14} strokeLinecap="round" />
      <circle r={22} fill="#FFD23F" />
      <text y={150} textAnchor="middle" fontSize={96} fill="#fff">{Math.round(v)}</text>
      <text y={200} textAnchor="middle" fontSize={36} fill="#aaa">{label}</text>
    </g>
  );
};
/** coche de carreras que se queda atrás frente al viento */
const Race: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#2b3442" /><rect y={GY + 10} width={1920} height={200} fill="#495057" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={((i * 200 - t * 1600) % 2400 + 2400) % 2400 - 240} y={GY + 90} width={110} height={14} fill="#fff" />)}
    <g transform={`translate(${980 - k * 60} ${GY - 10}) scale(0.75)`}>
      <path d="M -170 0 L -150 -50 L -40 -60 L 10 -100 L 60 -60 L 170 -45 L 180 0 Z" fill="#e63946" stroke="#111" strokeWidth={7} />
      {[-110, 120].map((x) => <circle key={x} cx={x} cy={4} r={36} fill="#111" stroke="#666" strokeWidth={6} />)}
      <Num v="F1 · 370 KM/H" size={56} y={-300} x={0} c="#FFD23F" />
    </g>
    <g transform={`translate(${990 + k * 40} ${GY - 520}) scale(0.7)`}>{Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-300 + ((t * 2200 + i * 90) % 600)} ${i * 45} q 120 -40 240 0`} stroke="#cfe3ff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />)}
      <Num v="TORNADO · 480 KM/H" size={56} y={-40} x={0} c="#4CC9F0" /></g>
  </g>
);
/** barómetro que se desploma */
const Baro: React.FC<{k: number}> = ({k}) => (
  <g transform="translate(1140 400) scale(0.8)" fontFamily={F} fontWeight={900}>
    <rect x={-150} y={-230} width={300} height={460} rx={30} fill="#0B0620" stroke="#fff" strokeWidth={8} />
    <rect x={-40} y={-180} width={80} height={360} rx={40} fill="#222" />
    <rect x={-40} y={-180 + k * 300} width={80} height={360 - k * 300} rx={40} fill="#4CC9F0" />
    <text y={210} textAnchor="middle" fontSize={44} fill="#fff">{Math.round(1013 - k * 100)} hPa</text>
  </g>
);
/** tabla de madera atravesando una pared */
const Plank: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#2b3442" /><rect y={GY + 10} width={1920} height={200} fill="#4f6b3a" />
    <rect x={1150} y={GY - 420} width={90} height={430} fill="#e9d8a6" stroke="#111" strokeWidth={8} />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={1150} y1={GY - 400 + i * 52} x2={1240} y2={GY - 400 + i * 52} stroke="#b08968" strokeWidth={4} />)}
    <g transform={`translate(${500 + Math.min(k, 1) * 760} ${GY - 230}) rotate(-3) scale(0.6)`}>
      <rect x={-260} y={-28} width={520} height={56} fill="#b08968" stroke="#111" strokeWidth={7} />
      {[-180, -60, 80, 200].map((x) => <line key={x} x1={x} y1={-20} x2={x + 30} y2={20} stroke="#7f5539" strokeWidth={4} />)}
    </g>
    {k < 0.85 && Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={GY - 300 + i * 30} x2={400 + k * 700} y2={GY - 300 + i * 30} stroke="#cfe3ff" strokeWidth={5} opacity={0.5} />)}
    {k > 0.85 && Array.from({length: 16}).map((_, i) => { const a = i * 0.9; const r = (k - 0.85) * 2600; return <rect key={i} x={1195 + Math.cos(a) * r} y={GY - 230 + Math.sin(a) * r * 0.6} width={22} height={14} fill="#e9d8a6" stroke="#111" strokeWidth={3} />; })}
    <Num v="160 KM/H" size={70} y={GY - 520} x={960} c="#FFD23F" />
  </g>
);
/** arco del vuelo de Matt Suter: 398 m */
const Arc: React.FC<{t: number; k: number}> = ({t, k}) => {
  const x = 800 + k * 320, y = GY - Math.sin(k * Math.PI) * 330;
  return <g>
    <rect width={1920} height={1080} fill="#58687a" /><rect y={GY + 10} width={1920} height={200} fill="#4f6b3a" />
    <Funnel t={t} x={800} w={0.25} debris={0.5} />
    <path d={`M 800 ${GY} Q 960 ${GY - 660} 1120 ${GY}`} stroke="#FFD23F" strokeWidth={8} fill="none" strokeDasharray="30 22" opacity={0.8} />
    <line x1={800} y1={GY + 60} x2={1120} y2={GY + 60} stroke="#fff" strokeWidth={6} /><line x1={800} y1={GY + 40} x2={800} y2={GY + 80} stroke="#fff" strokeWidth={6} /><line x1={1120} y1={GY + 40} x2={1120} y2={GY + 80} stroke="#fff" strokeWidth={6} />
    <Num v="398 METROS" size={60} y={GY + 140} c="#FFD23F" />
    <Hero x={x} y={y} s={0.5} t={t} pose={k < 1 ? POSES.fly : POSES.land} eyes="wide" mouth="o" rotate={k < 1 ? k * 540 : 0} />
  </g>;
};
/** sonda naranja (tortuga) frente a un tornado gigante con regla de 4 km */
const Probe: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <Sky t={t} k={0.6} />
    <Funnel t={t} x={960} w={1.9 * (0.6 + 0.4 * k)} debris={0.5} />
    <g transform={`translate(960 ${GY - 4})`}><path d="M -70 0 Q -60 -60 0 -70 Q 60 -60 70 0 Z" fill="#f77f00" stroke="#111" strokeWidth={6} /><rect x={-80} y={-6} width={160} height={14} fill="#333" /></g>
    {k > 0.3 && <g opacity={ramp(k, 0.3, 0.6)}><line x1={660} y1={GY + 70} x2={1260} y2={GY + 70} stroke="#fff" strokeWidth={8} /><Num v="+4 KM DE ANCHO" size={52} y={GY + 150} c="#FF4D6D" /></g>}
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.6, 1.25, 0.6)} bg={<Sky t={t} />} mid={<Funnel t={t} />} hero={<Hero x={960 + Math.cos(t * 7) * 220} y={520 + Math.sin(t * 7) * 60} s={0.9} t={t} pose={POSES.fly} eyes="wide" mouth="o" rotate={t * 400} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.3, 1.1, 0.6)} bg={<Sky t={t} />} mid={<><Funnel t={t} x={760} w={0.6} /><House k={easeOut(ramp(t, 0.7, 1.4))} x={1120} /></>} /></V>],
  [1.4, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.5, 1.2, 1)} bg={<Sky t={t} />} mid={<Funnel t={t} x={1180} w={0.6} />} hero={<Hero x={760 + lt * 120} y={GY - 300 - lt * 200} s={1.1} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" rotate={-30 + lt * 120} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, CUANTO - 2.4)} bg={<Sky t={t} />} mid={<Funnel t={t} x={1120} w={0.6} />} hero={<Hero x={800} y={GY + 20} s={1.1} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, ES - CUANTO)} bg={<Sky t={t} />} mid={<Funnel t={t} x={960} w={1.1} />} hero={<Hero x={960} y={GY + 30} s={0.8} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} /></V>],
  [ES, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, T('y', 2) - ES)} bg={<Race t={t} k={ramp(t, ES, T('y', 2))} />} /></V>],
  [T('y', 2), (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.2, 1.5, P1 - T('y', 2))} bg={<Sky t={t} />} mid={<Funnel t={t} x={960} w={1.3} />} hero={<Hero x={960 + Math.sin(t * 9) * 40} y={GY - easeOut(lt) * 300} s={1.0} t={t} pose={POSES.reach} eyes="scared" mouth="teeth" rotate={lt * 90} />} /></V>],
  [P1, (lt, t) => { const k = easeOut(ramp(t, T('presión'), T('golpe') + 0.3)); return <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, P2 - P1)} bg={<Sky t={t} k={0.5} />} mid={<Baro k={k} />} hero={<Hero x={820} y={GY + 20} s={1.0} t={t} pose={t > T('duelen') ? POSES.headHold : POSES.scared} eyes="scared" mouth="teeth" />} fx={t > T('casi') ? <Num v="= SUBIR 1 KM EN 1 s" size={44} y={930} c="#4CC9F0" /> : null} /></V>; }],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, EN99 - P2)} bg={<Sky t={t} />} mid={<Funnel t={t} x={960} w={1.0} />} /></V>],
  [EN99, (lt, t) => { const k = easeOut(ramp(t, T('486') - 0.4, T('486') + 1.0)); return <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, P3 - EN99)} bg={<rect width={1920} height={1080} fill="#1b1030" />} mid={<Gauge v={486 * k} />} hero={<g>{t > T('récord') ? <Num v="RÉCORD MUNDIAL" size={52} y={900} c="#FF4D6D" /> : <Num v="OKLAHOMA · 1999" size={52} y={900} c="#FFD23F" />}</g>} /></V>; }],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, T('una', 2) - P3)} bg={<Sky t={t} />} mid={<Funnel t={t} x={960} w={1.0} debris={1} />} /></V>],
  [T('una', 2), (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={{...kbV(lt, 1.0, 1.2, T('vuelan') - T('una', 2)), ...(t > T('atraviesa') && t < T('atraviesa') + 0.4 ? {x: Math.sin(t * 90) * 14} : {})}} bg={<Plank t={t} k={ramp(t, T('tabla'), T('atraviesa') + 0.1)} />} /></V>],
  [T('vuelan'), (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.5, P4 - T('vuelan'))} bg={<Sky t={t} />} mid={<Funnel t={t} x={960} w={1.4} debris={1} />} /></V>],
  [P4, (lt, t) => { const f = ramp(t, T('suelta'), PERO - 0.2); return <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, PERO - P4)} bg={<Sky t={t} />} mid={<Funnel t={t} x={1260} w={0.45} />} hero={<Hero x={930} y={120 + f * f * (GY - 100)} s={1.0} t={t} pose={POSES.fly} eyes="scared" mouth="o" rotate={f * 360} />} fx={<Num v="DECENAS DE METROS" size={42} y={930} c="#FF4D6D" />} /></V>; }],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.15, PEOR - PERO)} bg={<Arc t={t} k={Math.min(1, ramp(t, T('levantó'), T('metros', 2) + 0.2))} />} hero={<g><Num v="MISURI · 2006" size={54} y={170} c="#FFD23F" />{t > T('sobrevivió') ? <Num v="¡SOBREVIVIÓ!" size={66} y={280} c="#7BF59A" /> : <g><Num v="MATT SUTER" size={52} y={250} /><Num v="19 AÑOS" size={44} y={310} /></g>}</g>} /></V>],
  [PEOR, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, MURIO - PEOR)} bg={<Sky t={t} k={0.4} />} mid={<Funnel t={t} x={1150} w={0.55} />} hero={<g><g transform={`translate(${800} ${GY - 4})`}><path d="M -70 0 Q -60 -60 0 -70 Q 60 -60 70 0 Z" fill="#f77f00" stroke="#111" strokeWidth={6} /></g><Num v="TIM SAMARAS" size={58} y={200} c="#FFD23F" /><Num v="METIÓ UNA SONDA" size={40} y={260} /><Num v="EN UN TORNADO" size={40} y={310} /></g>} /></V>],
  [MURIO, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.3, PREG - MURIO)} bg={<Probe t={t} k={ramp(t, MURIO, T('km', 4) + 0.3)} />} hero={<Num v="EL RENO · 2013" size={52} y={170} c="#fff" />} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.25, 3)} bg={<Sky t={t} k={0.3} />} mid={<Funnel t={t} x={1180} w={0.5} />} hero={<Hero x={820} y={GY + 20} s={1.1} t={t} pose={POSES.point} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(480|tornado\?|presión|486|récord|metralla|atraviesa|caída|398|sobrevivió|murió|ancho)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, T('golpe'), T('486'), T('atraviesa'), T('caída'), T('murió')];
const STICK = [{at: 0.2, e: '🌪️', x: 120, y: 620}, {at: T('fórmula'), e: '🏎️', x: 780, y: 1180, s: 0.8}, {at: T('oídos'), e: '👂', x: 120, y: 1180, s: 0.8},
  {at: T('radar'), e: '📡', x: 780, y: 620}, {at: T('tabla'), e: '🪵', x: 120, y: 1180, s: 0.8}, {at: T('caída'), e: '💀', x: 780, y: 620},
  {at: T('sobrevivió'), e: '😮', x: 120, y: 1180, s: 0.8}, {at: T('sonda'), e: '🛰️', x: 780, y: 1180, s: 0.8}, {at: T('ancho'), e: '😨', x: 120, y: 620}];

export const TornadoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#26302d', overflow: 'hidden'}}>
      <Audio src={staticFile('tornado/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#7BF59A">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={1.4} a="VUELAS A" b="480 KM/H" size={130} color2="#FF4D6D" />
        <VBig t={t} at={1.4} until={CUANTO - 0.05} a="Y NO" b="TIENES ALAS" size={120} color2="#FFD23F" />
        <VBig t={t} at={CUANTO} until={ES - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="DENTRO DE UN TORNADO?" size={80} color2="#7BF59A" />
        <VBig t={t} at={P1} until={P2 - 0.05} a="PASO 1" b="LA PRESIÓN" size={130} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={P3 - 0.05} a="PASO 2" b="486 KM/H" size={130} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={P4 - 0.05} a="PASO 3" b="LA METRALLA" size={125} color2="#FFD23F" />
        <VBig t={t} at={P4} until={PERO - 0.05} a="PASO 4" b="LA CAÍDA" size={130} color2="#C77DFF" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿TÚ LO" b="PERSEGUIRÍAS?" size={130} color2="#7BF59A" />
        <SerieTag t={t} ep={15} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={15} next="¿SI TE CAE UN RAYO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#14213d" />{Array.from({length: 5}).map((_, i) => <ellipse key={i} cx={120 + i * 140} cy={70} rx={130} ry={50} fill="#2b2d42" />)}<polygon points="400,90 330,280 390,280 340,480 470,240 405,240 460,90" fill="#FFD23F" stroke="#fff" strokeWidth={6} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 9))} /><rect y={520} width={760} height={40} fill="#3a5a40" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const TornadoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="night" cam={kbV(0, 1.3, 1.3, 1)} bg={<Sky t={1} />} mid={<Funnel t={1.3} x={960} w={1.1} />} hero={<Hero x={1080} y={560} s={1.0} t={1} pose={POSES.fly} eyes="wide" mouth="o" rotate={40} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS DENTRO" b="DE UN TORNADO? #15" size={70} y={180} color2="#7BF59A" />
    </AbsoluteFill>
  );
};
