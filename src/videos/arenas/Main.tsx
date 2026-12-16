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

/** «¿Cuánto aguantarías? #18» — en arenas movedizas (datos reales: Bonn et al., Nature 2005: la arena movediza (~2 g/cm³)
 *  es el doble de densa que el cuerpo → flotas hasta la cintura; sacar un pie a 1 cm/s pide ~10⁶ N, como levantar un coche;
 *  se sale moviendo las piernas despacio para que entre agua y flotando de espaldas; bahía de Morecambe, 5-2-2004: 23 mariscadores
 *  murieron rodeados por la marea) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|arena|agua|líquida|trampa|molde|fuerza|millón|coche|densa|cintura|flotando|marea|morecambe|peor/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const MUEV = T('mueves'), TIEN = T('tienes'), CUANTO = T('cuánto'), P1 = T('paso'), PIS = T('al'), P2 = T('paso', 2), P3 = T('paso', 3),
  BUENA = T('pero', 2), P4 = T('paso', 4), MORE = T('pero', 3), PEOR = T('lo', 2), PREG = T('tú') - 0.2, MAN = T('mañana');

const SY = 700;
/** playa: cielo, mar al fondo, arena y la mancha brillante de arena movediza */
const Beach: React.FC<{t: number; sea?: number}> = ({t, sea = 0}) => (
  <g>
    <rect width={1920} height={1080} fill="#9fd3f0" />
    <circle cx={1350} cy={200} r={70} fill="#fff3b0" opacity={0.9} />
    <rect y={400 - sea * 160} width={1920} height={140 + sea * 160} fill="#3a8fc4" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${(i * 260 + t * 60) % 2100 - 100} ${440 - sea * 160} q 30 -14 60 0`} stroke="#d6f0ff" strokeWidth={5} fill="none" />)}
    <rect y={530} width={1920} height={390} fill="#e6c98f" />
    <ellipse cx={960} cy={SY + 10} rx={520} ry={70} fill="#b48d58" />
    <ellipse cx={940} cy={SY} rx={300} ry={26} fill="#c9a46a" opacity={0.7} />
  </g>
);
/** hundido: el héroe metido `depth` px dentro del barro, con el barro por delante */
const Sink: React.FC<{t: number; depth: number; pose?: any; eyes?: any; mouth?: any; x?: number; rot?: number}> = ({t, depth, pose = POSES.reach, eyes = 'scared', mouth = 'teeth', x = 960, rot = 0}) => (
  <g>
    <Hero x={x} y={SY + depth} s={1.0} t={t} pose={pose} eyes={eyes} mouth={mouth} rotate={rot} />
    <path d={`M 420 ${SY + 10} Q 960 ${SY - 30} 1500 ${SY + 10} L 1500 1080 L 420 1080 Z`} fill="#b48d58" />
    <ellipse cx={x} cy={SY + 2} rx={110 + Math.sin(t * 5) * 8} ry={16} fill="#8f6a3c" opacity={0.8} />
    {Array.from({length: 5}).map((_, i) => <circle key={i} cx={x - 90 + i * 45} cy={SY + 20 + ((t * 40 + i * 13) % 50)} r={6} fill="#7d5b33" opacity={0.6} />)}
  </g>
);
/** la marea: el agua sube `lvl` px por encima del suelo */
const Tide: React.FC<{t: number; lvl: number}> = ({t, lvl}) => (
  <g>
    <rect y={SY + 10 - lvl} width={1920} height={400} fill="#2f7fb8" opacity={0.72} />
    <path d={`M 0 ${SY + 10 - lvl} ${Array.from({length: 17}).map((_, i) => `Q ${i * 120 + 60} ${SY - 2 - lvl + Math.sin(t * 6 + i) * 10} ${i * 120 + 120} ${SY + 10 - lvl}`).join(' ')}`} stroke="#e8f6ff" strokeWidth={10} fill="none" />
  </g>
);
/** corte de la arena: granos con agua entre ellos; k=0 sueltos (líquido), k=1 apretados (molde) */
const Grains: React.FC<{t: number; k: number; shake?: number; legs?: boolean}> = ({t, k, shake = 0, legs}) => (
  <g>
    <rect width={1920} height={1080} fill="#5aa6d6" />
    {Array.from({length: 13 * 9}).map((_, i) => { const cx = 700 + (i % 13) * 44, cy = 300 + Math.floor(i / 13) * 62; const loose = 1 - k;
      const jx = (rnd(i) - 0.5) * 18 * loose + Math.sin(t * 30 + i) * shake * 8, jy = (rnd(i + 7) - 0.5) * 18 * loose + Math.cos(t * 27 + i) * shake * 8;
      const pull = legs ? (cx < 960 ? 1 : -1) * k * 10 : 0;
      return <circle key={i} cx={cx + jx + pull} cy={cy * (1 - k * 0.06) + 30 * k + jy} r={19 + k * 4} fill={i % 4 ? '#d9b779' : '#c79f5e'} stroke="#8f6a3c" strokeWidth={3} />; })}
    {legs && <g>{[920, 1000].map((x) => <rect key={x} x={x - 18} y={300} width={36} height={420} rx={18} fill="#1d4ed8" stroke="#111" strokeWidth={6} />)}</g>}
    {legs && k > 0.5 && <rect x={860} y={290} width={200} height={440} rx={30} fill="none" stroke="#FF4D6D" strokeWidth={10} strokeDasharray="30 20" />}
  </g>
);
/** la fuerza: el pie atascado, contador de newtons y el coche que pesaría lo mismo */
const Force: React.FC<{t: number; k: number; car: number}> = ({t, k, car}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    <rect x={700} y={680} width={520} height={260} fill="#b48d58" />
    <rect x={930} y={560} width={60} height={200} rx={26} fill="#1d4ed8" stroke="#111" strokeWidth={6} />
    <line x1={960} y1={540} x2={960} y2={400 - car * 40} stroke="#FFD23F" strokeWidth={16} />
    <polygon points="920,420 960,360 1000,420" fill="#FFD23F" transform={`translate(0 ${-car * 40})`} />
    <text x={960} y={300} textAnchor="middle" fontSize={84} fill="#fff" stroke="#111" strokeWidth={10} paintOrder="stroke">{Math.round(1000000 * easeOut(k)).toLocaleString('es-ES')} N</text>
    {car > 0 && <g transform={`translate(960 ${250 - car * 40}) scale(${car})`} opacity={car}>
      <rect x={-170} y={-150} width={340} height={90} rx={24} fill="#e63946" stroke="#111" strokeWidth={6} />
      <path d="M -100 -150 L -60 -210 L 70 -210 L 110 -150 Z" fill="#e63946" stroke="#111" strokeWidth={6} />
      <rect x={-50} y={-200} width={50} height={40} fill="#bde0fe" /><rect x={12} y={-200} width={50} height={40} fill="#bde0fe" />
      {[-100, 100].map((x) => <circle key={x} cx={x} cy={-60} r={36} fill="#222" stroke="#666" strokeWidth={8} />)}
    </g>}
    <text x={960} y={1000} textAnchor="middle" fontSize={38} fill="#aaa">1 PIE · 1 CM/S</text>
  </g>
);
/** balanza de densidades: arena 2 contra tú 1 */
const Scale: React.FC<{k: number}> = ({k}) => {
  const a = -14 * easeOut(k);
  return <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    <polygon points="960,420 920,800 1000,800" fill="#888" />
    <g transform={`rotate(${a} 960 420)`}>
      <rect x={780} y={410} width={360} height={20} rx={10} fill="#ccc" />
      <g transform="translate(820 430)"><line x1={0} y1={0} x2={0} y2={80} stroke="#ccc" strokeWidth={6} /><rect x={-60} y={80} width={120} height={100} rx={10} fill="#c79f5e" stroke="#111" strokeWidth={5} /><text y={150} textAnchor="middle" fontSize={56} fill="#111">2</text></g>
      <g transform="translate(1100 430)"><line x1={0} y1={0} x2={0} y2={80} stroke="#ccc" strokeWidth={6} /><rect x={-60} y={80} width={120} height={100} rx={10} fill="#1d4ed8" stroke="#111" strokeWidth={5} /><text y={150} textAnchor="middle" fontSize={56} fill="#fff">1</text></g>
    </g>
    <text x={820} y={330} textAnchor="middle" fontSize={40} fill="#e6c98f">ARENA</text>
    <text x={1100} y={330} textAnchor="middle" fontSize={40} fill="#4CC9F0">TÚ</text>
    <text x={960} y={960} textAnchor="middle" fontSize={36} fill="#aaa">g/cm³</text>
  </g>;
};
/** bahía de Morecambe vista desde arriba: la marea entra sobre los bancos de arena */
const Bay: React.FC<{t: number; k: number; n: number}> = ({t, k, n}) => (
  <g>
    <rect width={1920} height={1080} fill="#6f9a52" />
    <path d="M 640 0 L 1280 0 L 1300 300 Q 1200 700 980 1000 Q 760 760 640 360 Z" fill="#e1c48a" />
    <path d={`M 640 0 L 1280 0 L 1290 ${120 + k * 380} Q ${1150 - k * 60} ${260 + k * 520} ${960} ${160 + k * 640} Q ${780 + k * 40} ${240 + k * 480} 640 ${100 + k * 300} Z`} fill="#2f7fb8" />
    {Array.from({length: 23}).map((_, i) => i < n && <circle key={i} cx={880 + (i % 6) * 32 + rnd(i) * 10} cy={420 + Math.floor(i / 6) * 34 + rnd(i + 3) * 10} r={11} fill="#FF4D6D" stroke="#111" strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />)}
    <Num v="MORECAMBE · 2004" size={42} y={150} c="#fff" />
    <Num v="INGLATERRA" size={36} y={210} c="#FFD23F" />
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={{...kbV(lt, 1.7, 1.4, 0.6, 960, 600), x: Math.sin(t * 70) * 12}} bg={<Beach t={t} sea={1} />} mid={<Sink t={t} depth={150} pose={POSES.armsUp} mouth="o" />} hero={<Tide t={t} lvl={60 + lt * 30} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.4, 1.2, MUEV - 0.6, 960, 560)} bg={<Beach t={t} />} mid={<Sink t={t} depth={60 + lt * 80} rot={Math.sin(t * 12) * 8} />} /></V>],
  [MUEV, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.4, TIEN - MUEV, 960, 600), x: Math.sin(t * 60) * 8}} bg={<Beach t={t} />} mid={<Sink t={t} depth={140 + lt * 70} pose={POSES.headHold} />} /></V>],
  [TIEN, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, CUANTO - TIEN, 960, 560)} bg={<Beach t={t} sea={ramp(t, T('marea'), CUANTO)} />} mid={<Sink t={t} depth={200} pose={POSES.scared} />} hero={<Tide t={t} lvl={ramp(t, T('marea'), CUANTO) * 60} />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, P1 - CUANTO, 960, 600)} bg={<Beach t={t} />} mid={<Hero x={960} y={SY} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.4, T('parece') - P1, 960, 800)} bg={<Beach t={t} />} /></V>],
  [T('parece'), (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, PIS - T('parece'))} bg={<Grains t={t} k={0} />} hero={t > T('agua') ? <Num v="ARENA + AGUA" size={64} y={200} c="#fff" /> : null} /></V>],
  [PIS, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.1, 1.3, T('líquida') - PIS, 960, 600), ...(t > T('vibración') ? {x: Math.sin(t * 80) * 10} : {})}} bg={<Beach t={t} />} mid={<Sink t={t} depth={ramp(t, PIS, T('líquida')) * 80} pose={POSES.scared} mouth="o" />} /></V>],
  [T('líquida'), (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.15, P2 - T('líquida'))} bg={<Grains t={t} k={0} shake={1} />} hero={<Num v="¡LÍQUIDA!" size={80} y={200} c="#4CC9F0" />} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.4, T('en', 3) - P2, 960, 600)} bg={<Beach t={t} />} mid={<Sink t={t} depth={160} pose={POSES.idle} eyes="wide" mouth="flat" />} /></V>],
  [T('en', 3), (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, P3 - T('en', 3))} bg={<Grains t={t} k={easeOut(ramp(t, T('compacta'), T('molde') + 0.2))} legs />} hero={t > T('molde') ? <Num v="= MOLDE" size={72} y={200} c="#FF4D6D" /> : null} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.4, T('según') - P3, 960, 600)} bg={<Beach t={t} />} mid={<Sink t={t} depth={170} pose={POSES.tug} mouth="teeth" rot={Math.sin(t * 14) * 4} />} /></V>],
  [T('según'), (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, T('sacar') - T('según'))} bg={<rect width={1920} height={1080} fill="#f3efe6" />} hero={<g fontFamily={F} fontWeight={900}><rect x={760} y={260} width={400} height={540} rx={10} fill="#fff" stroke="#111" strokeWidth={6} /><text x={960} y={360} textAnchor="middle" fontSize={64} fill="#c1121f">nature</text><text x={960} y={430} textAnchor="middle" fontSize={34} fill="#111">QUICKSAND</text>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={800} y={480 + i * 50} width={320 - (i % 2) * 80} height={16} fill="#ccc" />)}<Num v="2005" size={90} y={950} c="#FFD23F" /></g>} /></V>],
  [T('sacar'), (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, BUENA - T('sacar'))} bg={<Force t={t} k={ramp(t, T('exige'), T('newtons') + 0.3)} car={easeOut(ramp(t, T('coche') - 0.4, T('coche') + 0.3))} />} /></V>],
  [BUENA, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, T('la', 8) - BUENA, 960, 560)} bg={<Beach t={t} />} mid={<Sink t={t} depth={170} pose={POSES.armsUp} eyes="wide" mouth="o" />} hero={t > T('tragar') ? <Num v="NO TE TRAGA" size={70} y={260} c="#7BF59A" /> : null} /></V>],
  [T('la', 8), (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, T('así') - T('la', 8))} bg={<Scale k={ramp(t, T('dos', 2), T('densa') + 0.3)} />} /></V>],
  [T('así'), (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P4 - T('así'), 960, 560)} bg={<Beach t={t} />} mid={<Sink t={t} depth={170} pose={POSES.hips} eyes="normal" mouth="smile" />} hero={<g><line x1={760} y1={SY} x2={1160} y2={SY} stroke="#FFD23F" strokeWidth={8} strokeDasharray="24 14" /><Num v="CINTURA" size={56} y={SY - 240} x={1100} c="#FFD23F" /></g>} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.4, T('túmbate') - P4, 960, 600)} bg={<Beach t={t} />} mid={<Sink t={t} depth={170 - ramp(t, T('mueve'), T('túmbate')) * 40} pose={POSES.idle} eyes="normal" mouth="flat" rot={Math.sin(t * 3) * 6} />} hero={t > T('despacio') ? <Num v="DESPACIO" size={64} y={260} c="#7BF59A" /> : null} /></V>],
  [T('túmbate'), (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, MORE - T('túmbate'), 960, 600)} bg={<Beach t={t} />} mid={<Sink t={t} depth={-60 + 40 * (1 - ramp(t, T('túmbate'), T('túmbate') + 0.8))} x={960 - ramp(t, T('sal'), MORE) * 140} pose={POSES.idle} eyes="normal" mouth="smile" rot={-80 * easeOut(ramp(t, T('túmbate'), T('túmbate') + 0.8))} />} hero={t > T('flotando') ? <Num v="¡FUERA!" size={80} y={260} c="#7BF59A" /> : null} /></V>],
  [MORE, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, PEOR - MORE)} bg={<Bay t={t} k={easeOut(ramp(t, T('marea', 2), T('salir') + 0.3))} n={Math.round(23 * ramp(t, T('murieron'), T('mariscadores') + 0.5))} />} hero={t > T('23') ? <Num v={`${Math.round(23 * ramp(t, T('murieron'), T('mariscadores') + 0.5))}`} size={150} y={960} c="#FF4D6D" /> : null} /></V>],
  [PEOR, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.0, 1.35, PREG - PEOR, 960, 560), ...(t > T('quedarte') ? {x: Math.sin(t * 50) * 6} : {})}} bg={<Beach t={t} sea={1} />} mid={<Sink t={t} depth={170} pose={POSES.armsUp} mouth="o" />} hero={<Tide t={t} lvl={easeOut(ramp(t, T('quedarte'), T('agua', 3) + 0.6)) * 220} />} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, 3, 960, 640)} bg={<Beach t={t} />} hero={<><Hero x={880} y={SY} s={1.0} t={t} pose={POSES.point} eyes="wide" mouth="o" /><g transform={`translate(1120 ${SY - 10})`}><rect x={-6} y={-200} width={12} height={200} fill="#5c3d2e" /><rect x={-100} y={-250} width={200} height={80} rx={8} fill="#FF4D6D" stroke="#111" strokeWidth={5} /><text y={-198} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">PELIGRO</text></g></>} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(hundiendo|marea|movedizas|agua|líquida|trampa|molde|fuerza|2005|millón|coche|tragar|densa|cintura|despacio|flotando|2004|23|peor)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, T('vibración'), T('molde'), T('coche'), T('23'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '🌊', x: 120, y: 620}, {at: T('líquida'), e: '💧', x: 780, y: 1180, s: 0.8}, {at: T('molde'), e: '🧱', x: 120, y: 1180, s: 0.8},
  {at: T('coche'), e: '🚗', x: 780, y: 620}, {at: T('cintura'), e: '🛟', x: 120, y: 1180, s: 0.8}, {at: T('flotando'), e: '😮‍💨', x: 780, y: 1180, s: 0.8},
  {at: T('mariscadores'), e: '😨', x: 120, y: 620}, {at: T('agua', 3), e: '⏳', x: 780, y: 1180, s: 0.8}];

export const ArenasShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#9fd3f0', overflow: 'hidden'}}>
      <Audio src={staticFile('arenas/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#e6c98f">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={MUEV - 0.05} a="TE ESTÁS" b="HUNDIENDO" size={120} color2="#e6c98f" />
        <VBig t={t} at={T('marea')} until={CUANTO - 0.05} a="Y LA MAREA" b="YA VIENE" size={115} color2="#4CC9F0" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN ARENAS MOVEDIZAS?" size={74} color2="#FFD23F" />
        <VBig t={t} at={P1} until={T('parece') - 0.05} a="PASO 1" b="EL ENGAÑO" size={125} color2="#e6c98f" />
        <VBig t={t} at={P2} until={T('en', 3) - 0.05} a="PASO 2" b="LA TRAMPA" size={125} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={T('según') - 0.05} a="PASO 3" b="LA FUERZA" size={125} color2="#FFD23F" />
        <VBig t={t} at={P4} until={T('mueve') - 0.05} a="PASO 4" b="LA SALIDA" size={125} color2="#7BF59A" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿CORRERÍAS" b="O TE TUMBARÍAS?" size={100} color2="#7BF59A" />
        <SerieTag t={t} ep={18} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={18} next="¿EN UN TSUNAMI?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#9fd3f0" /><rect y={420} width={760} height={140} fill="#e6c98f" />
        <path d={`M 0 560 L 0 ${300 - Math.sin(t * 2) * 10} Q 180 60 420 120 Q 300 160 330 260 Q 500 200 760 ${260 + Math.sin(t * 2) * 10} L 760 560 Z`} fill="#2f7fb8" stroke="#e8f6ff" strokeWidth={10} />
        <g transform="translate(600 420)"><circle cy={-120} r={26} fill="#111" /><rect x={-24} y={-96} width={48} height={60} fill="#1d4ed8" /><line x1={-14} y1={-36} x2={-20} y2={0} stroke="#111" strokeWidth={10} /><line x1={14} y1={-36} x2={20} y2={0} stroke="#111" strokeWidth={10} /></g></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const ArenasThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="day" cam={kbV(0, 1.6, 1.6, 1, 960, 600)} bg={<Beach t={1} sea={1} />} mid={<Sink t={1} depth={200} pose={POSES.armsUp} mouth="teeth" />} hero={<Tide t={1} lvl={90} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN" b="ARENAS MOVEDIZAS? #18" size={64} y={180} color2="#e6c98f" />
    </AbsoluteFill>
  );
};
