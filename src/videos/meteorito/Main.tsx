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

/** «¿Cuánto aguantarías? #22» — si cae un meteorito (datos reales: Cheliábinsk, 15 feb 2013: ~19 km/s, ~20 m de diámetro, estalló a ~30 km
 *  de altura; la onda expansiva tardó más de un minuto en llegar; ~1.500 heridos, casi todos por cristales; vino desde la dirección del Sol,
 *  sin detectar, el mismo día que se vigilaba el paso de 2012 DA14; Chicxulub: ~10 km, hace 66 M de años, ~75 % de las especies extintas) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|luz|sol|error|meteorito|cheliábinsk|rusia|sonido|edificio|silencio|explotó|golpe|cristales|onda|ventana|ventanas|heridos|destello|suelo|grande|especies|asteroide|nadie|lago|helado/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;
const shk = (t: number, a: number) => ({x: Math.sin(t * 61) * a + Math.sin(t * 37) * a * 0.5, y: Math.cos(t * 53) * a * 0.6});

const TE = T('te'), ACA = T('acabas'), CUANTO = T('cuánto'), P1 = T('paso'), ENT = T('el', 3), MACH = T('más', 2), MED = T('medía'), P2 = T('paso', 2),
  EXP = T('explotó'), DUR = T('durante'), LUZ = T('la', 4), P3 = T('paso', 3), GEN = T('la', 5), REV = T('reventó'), HUBO = T('hubo'), SI = T('si', 2), ALE = T('aléjate'),
  P4 = T('paso', 4), HACE = T('hace'), DES = T('desaparecieron'), PEOR = T('y', 4), RUS = T('el', 9), HAB = T('habrá'), MAN = T('mañana');

/** roca ardiendo con cola: punta en (0,0), viaja hacia abajo-izquierda */
const Fireball: React.FC<{x: number; y: number; s?: number; t: number; rot?: number}> = ({x, y, s = 1, t, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M -10 -46 Q 260 ${-190 + Math.sin(t * 22) * 14} 640 -330 Q 330 ${-70 + Math.cos(t * 19) * 14} 30 42 Z`} fill="#f97316" opacity={0.75} />
    <path d={`M 0 -34 Q 200 ${-140 + Math.cos(t * 25) * 10} 440 -226 Q 230 -60 24 30 Z`} fill="#FFD23F" />
    <circle r={78} fill="#FFF3B0" opacity={0.45 + Math.sin(t * 30) * 0.1} />
    <path d="M -48 -8 L -30 -42 L 10 -50 L 44 -24 L 46 18 L 16 46 L -26 42 Z" fill="#57534e" stroke="#111" strokeWidth={5} />
    <circle cx={-14} cy={-10} r={9} fill="#292524" /><circle cx={16} cy={16} r={7} fill="#292524" />
  </g>
);
/** campo nevado con casas (Urales) y cielo */
const Snow: React.FC<{glow?: number; night?: boolean}> = ({glow = 0, night}) => (
  <g>
    <rect width={1920} height={1080} fill={night ? '#16213e' : '#7fb2d9'} />
    {night && Array.from({length: 60}).map((_, i) => <circle key={i} cx={560 + rnd(i) * 800} cy={rnd(i + 3) * 560} r={2 + rnd(i + 5) * 3} fill="#fff" />)}
    <rect width={1920} height={1080} fill="#fff7d6" opacity={glow} />
    <path d="M 0 600 L 640 520 L 820 590 L 1000 500 L 1180 580 L 1320 520 L 1920 600 L 1920 720 L 0 720 Z" fill={night ? '#33415c' : '#c3d9ea'} />
    {[[640, '#e63946'], [1130, '#f4a261']].map(([x, c], i) => <g key={i}><rect x={x as number} y={SY - 110} width={130} height={110} fill={c as string} stroke="#111" strokeWidth={5} /><polygon points={`${(x as number) - 16},${SY - 110} ${(x as number) + 146},${SY - 110} ${(x as number) + 65},${SY - 180}`} fill="#fff" stroke="#111" strokeWidth={5} /><rect x={(x as number) + 45} y={SY - 80} width={40} height={36} fill="#fef08a" stroke="#111" strokeWidth={4} /></g>)}
    <rect y={SY} width={1920} height={400} fill={night ? '#94a3b8' : '#eef6fb'} />
  </g>
);
/** habitación con ventanal: g = brillo fuera, br = 0..1 cristal reventado */
const Room: React.FC<{t: number; g?: number; br?: number}> = ({t, g = 0, br = 0}) => (
  <g>
    <rect width={1920} height={1080} fill="#d8b98c" />
    <rect y={SY} width={1920} height={400} fill="#8a5a2b" />
    <rect x={990} y={200} width={260} height={340} fill="#7fb2d9" />
    <rect x={990} y={200} width={260} height={340} fill="#fffbe0" opacity={g} />
    <circle cx={1150} cy={280} r={20 + g * 70} fill="#fff" opacity={g} />
    {br === 0 && <path d="M 1010 240 L 1070 210 M 1010 300 L 1120 215" stroke="#fff" strokeWidth={7} opacity={0.7} />}
    {br > 0 && <path d="M 990 200 L 1060 200 L 1030 250 L 1050 300 L 990 320 Z M 1250 540 L 1170 540 L 1200 480 L 1180 430 L 1250 400 Z" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth={3} />}
    <rect x={990} y={200} width={260} height={340} fill="none" stroke="#5b3a1a" strokeWidth={16} />
    {br === 0 && <line x1={1120} y1={200} x2={1120} y2={540} stroke="#5b3a1a" strokeWidth={10} />}
    <polygon points={`990,540 1250,540 ${1130 - 60},${SY + 160} 640,${SY + 160}`} fill="#fff7d6" opacity={g * 0.45} />
    <rect x={690} y={470} width={110} height={230} fill="#7c4a21" stroke="#111" strokeWidth={5} /><rect x={705} y={490} width={80} height={60} fill="#e63946" stroke="#111" strokeWidth={3} /><rect x={705} y={570} width={80} height={60} fill="#4CC9F0" stroke="#111" strokeWidth={3} />
  </g>
);
/** esquirlas que salen de la ventana hacia dentro */
const Shards: React.FC<{k: number; x?: number; y?: number; n?: number; dir?: number}> = ({k, x = 1120, y = 370, n = 34, dir = -1}) => k <= 0 ? null : (
  <g>{Array.from({length: n}).map((_, i) => <polygon key={i} points="0,0 34,10 10,38" fill="#e0f2fe" stroke="#0284c7" strokeWidth={3} transform={`translate(${x + (rnd(i) - 0.5) * 200 + dir * k * (160 + rnd(i + 2) * 480)} ${y + (rnd(i + 4) - 0.5) * 280 + k * (rnd(i + 6) - 0.3) * 220 + k * k * 120}) rotate(${k * 500 * (rnd(i + 8) - 0.5)}) scale(${0.6 + rnd(i + 9)})`} />)}</g>
);
/** carrera: bala, avión y meteorito */
const Race: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    {[['SONIDO', '#7BF59A', 0.02, 330], ['BALA', '#4CC9F0', 0.055, 480], ['METEORITO', '#FF4D6D', 1, 640]].map(([n, c, v, y], i) => (
      <g key={i}><text x={700} y={(y as number) - 34} fontSize={34} fill={c as string}>{n}</text><rect x={700} y={y as number} width={520} height={26} rx={13} fill="#1e3a5f" /><rect x={700} y={y as number} width={Math.max(26, 520 * (v as number) * k)} height={26} rx={13} fill={c as string} /></g>))}
    <Fireball x={712 + 500 * k} y={653} s={0.5} t={t} rot={210} />
  </g>
);
/** edificio de 6 plantas junto a la roca */
const Compare: React.FC<{k: number}> = ({k}) => (
  <g>
    <rect width={1920} height={1080} fill="#a5d8f3" /><rect y={SY} width={1920} height={400} fill="#64748b" />
    <rect x={690} y={SY - 420} width={190} height={420} fill="#f4a261" stroke="#111" strokeWidth={6} />
    {Array.from({length: 6}).map((_, j) => [0, 1, 2].map((i) => <rect key={`${i}${j}`} x={706 + i * 56} y={SY - 60 - j * 68} width={42} height={42} fill={k * 6.2 > j ? '#fef08a' : '#334155'} stroke="#111" strokeWidth={4} />))}
    <g transform={`translate(1085 ${SY - 178 - (1 - k) * 500}) scale(3.8)`}><path d="M -48 -8 L -30 -42 L 10 -50 L 44 -24 L 46 18 L 16 46 L -26 42 Z" fill="#57534e" stroke="#111" strokeWidth={1.5} /><circle cx={-14} cy={-10} r={9} fill="#292524" /><circle cx={16} cy={16} r={7} fill="#292524" /><circle cx={12} cy={-26} r={5} fill="#292524" /></g>
  </g>
);
/** corte de altura: explosión arriba, onda que baja (k 0..1) */
const Altitude: React.FC<{t: number; boom: number; wave: number}> = ({t, boom, wave}) => (
  <g fontFamily={F} fontWeight={900}>
    <defs><linearGradient id="alt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset="0.65" stopColor="#7fb2d9" /></linearGradient></defs>
    <rect width={1920} height={1080} fill="url(#alt)" />
    <rect y={SY} width={1920} height={400} fill="#eef6fb" />
    {[660, 740, 1090, 1170].map((x, i) => <rect key={i} x={x} y={SY - 40 - (i % 2) * 24} width={60} height={40 + (i % 2) * 24} fill={['#e63946', '#f4a261', '#4CC9F0', '#a78bfa'][i]} stroke="#111" strokeWidth={4} />)}
    <line x1={720} y1={230} x2={720} y2={SY - 80} stroke="#fff" strokeWidth={5} strokeDasharray="14 10" />
    {boom < 0.02 ? <Fireball x={960 + (1 - ramp(boom, 0, 0.02)) * 40} y={210} s={0.8} t={t} /> : <g>
      <circle cx={960} cy={230} r={60 + boom * 110} fill="#f97316" opacity={0.85} /><circle cx={960} cy={230} r={40 + boom * 70} fill="#FFD23F" /><circle cx={960} cy={230} r={24 + boom * 34} fill="#fff" />
      {Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2; const r = 120 + boom * 160; return <circle key={i} cx={960 + Math.cos(a) * r} cy={230 + Math.sin(a) * r * 0.7} r={9} fill="#57534e" stroke="#111" strokeWidth={3} />; })}</g>}
    {wave > 0 && [0, 26, 52].map((d) => <circle key={d} cx={960} cy={230} r={Math.max(0, wave * 470 - d)} fill="none" stroke="#fff" strokeWidth={8} opacity={0.75 - d / 100} />)}
  </g>
);
/** fachada: gente asomada; la onda revienta los cristales */
const Block: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#7fb2d9" /><rect x={650} y={110} width={620} height={SY - 110} fill="#c96f4a" stroke="#111" strokeWidth={6} /><rect y={SY} width={1920} height={400} fill="#eef6fb" />
    {[0, 1].map((j) => [0, 1, 2].map((i) => { const x = 690 + i * 190, y = 180 + j * 260, on = (i + j * 3) % 2 === 0; return (
      <g key={`${i}${j}`}><clipPath id={`w${i}${j}`}><rect x={x} y={y} width={150} height={180} /></clipPath><rect x={x} y={y} width={150} height={180} fill="#334155" />
        <g clipPath={`url(#w${i}${j})`}>{on && <NPC x={x + 75} y={y + 300} s={0.72} color={['#e63946', '#7B2CBF', '#2a9d8f'][i]} pose={k > 0 ? POSES.headHold : POSES.idle} eyes={k > 0 ? 'scared' : 'wide'} mouth="o" t={t} />}</g>
        {k <= 0 && <path d={`M ${x + 14} ${y + 60} L ${x + 60} ${y + 14}`} stroke="#fff" strokeWidth={6} opacity={0.7} />}
        <rect x={x} y={y} width={150} height={180} fill={k <= 0 ? '#bae6fd' : 'none'} fillOpacity={0.2} stroke="#fff" strokeWidth={10} />
        <Shards k={k} x={x + 75} y={y + 90} n={8} dir={i - 1 || 0.2} /></g>); }))}
  </g>
);
/** la Tierra y la roca de 10 km */
const Big: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1030" />{Array.from({length: 60}).map((_, i) => <circle key={i} cx={560 + rnd(i) * 800} cy={rnd(i + 3) * 700} r={2 + rnd(i + 5) * 2} fill="#fff" />)}
    <circle cx={860} cy={900} r={420} fill="#2f7fc1" stroke="#9ad7ff" strokeWidth={10} /><path d="M 640 620 L 800 560 L 900 640 L 860 760 L 700 800 Z M 980 660 L 1120 700 L 1160 860 L 1010 880 Z" fill="#6aa84f" />
    {k < 1 ? <Fireball x={1260 - k * 330} y={120 + k * 400} s={1.7} t={t} rot={-24} /> : <g><circle cx={930} cy={520} r={150} fill="#f97316" /><circle cx={930} cy={520} r={100} fill="#FFD23F" /><circle cx={930} cy={520} r={55} fill="#fff" /></g>}
  </g>
);
const Dino: React.FC<{x: number; y: number; c: string; gone: number}> = ({x, y, c, gone}) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - gone * 0.82} style={{filter: gone > 0.5 ? 'grayscale(1)' : undefined}}>
    <path d="M -110 0 Q -60 -20 -40 -70 Q 0 -110 40 -80 L 50 -150 Q 60 -185 100 -178 L 120 -150 L 84 -138 L 76 -60 Q 60 -10 30 -10 L 28 40 L 8 40 L 6 -4 L -20 -4 L -22 40 L -42 40 L -44 -8 Z" fill={c} stroke="#111" strokeWidth={6} strokeLinejoin="round" /><circle cx={86} cy={-162} r={5} fill="#111" />
    {gone > 0.5 && <g stroke="#FF4D6D" strokeWidth={14} strokeLinecap="round"><line x1={-60} y1={-130} x2={70} y2={20} /><line x1={70} y1={-130} x2={-60} y2={20} /></g>}
  </g>
);
/** observatorio mirando al asteroide equivocado */
const Observ: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <Snow night />
    <circle cx={1180 - k * 120} cy={250} r={22} fill="#a8a29e" stroke="#fff" strokeWidth={4} /><circle cx={1180 - k * 120} cy={250} r={54 + Math.sin(t * 8) * 5} fill="none" stroke="#7BF59A" strokeWidth={6} strokeDasharray="20 12" />
    <g transform={`translate(850 ${SY})`}><rect x={-70} y={-120} width={140} height={120} fill="#e2e8f0" stroke="#111" strokeWidth={6} /><path d="M -84 -120 A 84 84 0 0 1 84 -120 Z" fill="#94a3b8" stroke="#111" strokeWidth={6} /><g transform="rotate(38 0 -150)"><rect x={-18} y={-260} width={36} height={120} fill="#f8fafc" stroke="#111" strokeWidth={5} /></g></g>
  </g>
);
/** Sol → meteorito → Tierra: viene tapado por la luz */
const FromSun: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1030" />
    {[230, 190, 150].map((r, i) => <circle key={r} cx={760} cy={330} r={r + Math.sin(t * 5 + i) * 6} fill={['#f97316', '#fbbf24', '#fef08a'][i]} opacity={[0.35, 0.6, 1][i]} />)}
    <polygon points="760,200 760,460 1180,600 1180,560" fill="#fef08a" opacity={0.18} />
    <circle cx={1180} cy={580} r={86} fill="#2f7fc1" stroke="#9ad7ff" strokeWidth={6} /><path d="M 1130 540 L 1190 520 L 1210 580 L 1150 610 Z" fill="#6aa84f" />
    <g transform={`translate(${800 + k * 270} ${345 + k * 160}) rotate(${t * 90}) scale(0.6)`}><path d="M -48 -8 L -30 -42 L 10 -50 L 44 -24 L 46 18 L 16 46 L -26 42 Z" fill="#57534e" stroke="#fff" strokeWidth={5} /></g>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.5, 1.2, TE, 960, 520), ...shk(t, 8)}} bg={<Snow glow={0.25 + 0.4 * ramp(t, 0.3, 1.4)} />} mid={<Fireball x={1220 - ramp(t, 0, TE) * 460} y={250 + ramp(t, 0, TE) * 190} s={1.15} t={t} rot={6} />} hero={<Hero x={960} y={SY + 30} s={0.72} t={t} pose={POSES.scared} eyes="scared" mouth="o" />} /></V>],
  [TE, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.35, ACA - TE, 1080, 420)} bg={<Room t={t} g={0.35 + 0.5 * ramp(t, TE, ACA)} />} mid={<Hero x={780 + easeOut(ramp(t, TE, T('mirar'))) * 130} y={SY} s={0.75} t={t * 2} pose={POSES.idle} eyes="wide" mouth="o" />} /></V>],
  [ACA, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.6, 1.4, CUANTO - ACA, 960, 440), ...shk(t, 16 * (1 - ramp(lt, 0.4, 1.4)))}} bg={<Room t={t} g={0.5} br={1} />} mid={<Hero x={860} y={SY} s={0.75} t={t} pose={POSES.headHold} eyes="scared" mouth="teeth" rotate={-12 * easeOut(ramp(lt, 0, 0.4))} />} fx={<Shards k={easeOut(ramp(lt, 0, 1.5))} />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P1 - CUANTO, 960, 520)} bg={<Snow glow={0.1} />} mid={<Hero x={960} y={SY + 30} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={{...kbV(lt, 1.2, 1.35, ENT - P1), ...shk(t, 5)}} bg={<g><rect width={1920} height={1080} fill="#16213e" /></g>} hero={<Fireball x={900} y={580} s={1.2} t={t} />} /></V>],
  [ENT, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.15, MACH - ENT), ...shk(t, 4)}} bg={<Snow glow={0.3} />} mid={<Fireball x={1250 - ramp(t, ENT, MACH) * 420} y={270 + ramp(t, ENT, MACH) * 190} s={1.1} t={t} rot={4} />} hero={<g><Num v="CHELIÁBINSK · 2013" size={46} y={175} c="#FFD23F" />{t > T('19') && <Num v="19 KM/S" size={120} y={640} c="#FF4D6D" />}</g>} /></V>],
  [MACH, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.1, MED - MACH)} bg={<Race t={t} k={easeOut(ramp(t, MACH, T('sonido')))} />} hero={t > T('50') ? <Num v="+50 VECES" size={92} y={220} c="#FFD23F" /> : null} /></V>],
  [MED, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.12, P2 - MED), ...(lt > 0.5 && lt < 0.9 ? shk(t, 12) : {})}} bg={<Compare k={easeOut(ramp(t, MED, MED + 0.6))} />} hero={t > T('seis') ? <Num v="6 PLANTAS" size={90} y={200} c="#FFD23F" /> : null} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.35, EXP - P2)} bg={<Snow />} /></V>],
  [EXP, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.12, DUR - EXP, 960, 400), ...shk(t, 8 * (1 - ramp(lt, 0.3, 1)))}} bg={<Altitude t={t} boom={easeOut(ramp(t, EXP + 0.15, DUR))} wave={0} />} hero={t > T('30') ? <Num v="30 KM" size={110} y={560} c="#FFD23F" /> : null} /></V>],
  [DUR, (lt, t) => { const s = Math.floor(ramp(t, DUR, T('nada')) * 88); return <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.25, LUZ - DUR, 960, 460)} bg={<Snow glow={0.15} />} mid={<Hero x={960} y={SY + 30} s={0.75} t={t} pose={POSES.idle} eyes="wide" mouth="flat" />} hero={<Num v={`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`} size={150} y={270} c="#4CC9F0" />} /></V>; }],
  [LUZ, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.12, P3 - LUZ, 960, 460), ...(t > T('golpe') ? shk(t, 14) : {})}} bg={<Altitude t={t} boom={1} wave={ramp(t, LUZ, T('golpe') + 0.1)} />} hero={<g><Num v="LUZ: 0 S" size={62} y={520} c="#FFD23F" />{t > T('golpe') && <Num v="¡GOLPE!" size={110} y={630} c="#FF4D6D" />}</g>} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.2, 1.35, GEN - P3, 1100, 420)} bg={<Room t={t} g={0.7} />} /></V>],
  [GEN, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.15, HUBO - GEN, 960, 420), ...(t > REV ? shk(t, 16) : {})}} bg={<Block t={t} k={easeOut(ramp(t, REV, REV + 1.2))} />} /></V>],
  [HUBO, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, SI - HUBO, 960, 480)} bg={<Room t={t} g={0.2} br={1} />} mid={<g><NPC x={770} y={SY} s={0.66} color="#7B2CBF" pose={POSES.headHold} eyes="scared" mouth="o" t={t} /><Hero x={960} y={SY} s={0.72} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" /><NPC x={1150} y={SY} s={0.66} color="#2a9d8f" pose={POSES.headHold} eyes="scared" mouth="o" t={t} /></g>} hero={t > T('1500') ? <Num v={`${Math.round(1500 * easeOut(ramp(t, T('1500'), T('heridos') + 0.2)))} HERIDOS`} size={62} y={230} c="#FF4D6D" /> : null} fx={<Shards k={0.3 + ramp(lt, 0, 3) * 0.7} n={14} />} /></V>],
  [SI, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.3, ALE - SI, 1080, 420)} bg={<Room t={t} g={0.9} />} mid={<Hero x={850} y={SY} s={0.75} t={t} pose={t > T('no', 2) ? POSES.headHold : POSES.idle} eyes="scared" mouth="o" flip={t > T('no', 2)} />} hero={t > T('no', 2) ? <Num v="NO MIRES" size={84} y={190} x={930} c="#FF4D6D" /> : null} /></V>],
  [ALE, (lt, t) => { const d = easeOut(ramp(t, T('tírate'), T('tírate') + 0.35)); return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.15, P4 - ALE, 900, 560), ...(d > 0 ? shk(t, 9) : {})}} bg={<Room t={t} g={0.6} br={d > 0 ? 1 : 0} />} mid={<Hero x={900 - ramp(t, ALE, T('ventana', 2)) * 60 + d * 130} y={SY - d * 24} s={0.66} t={t * 3} pose={d > 0 ? POSES.headHold : POSES.run ?? POSES.fly} eyes="scared" mouth="teeth" rotate={-88 * d} />} hero={<g><Num v="1. LEJOS" size={54} y={165} x={860} c="#7BF59A" />{d > 0 && <Num v="2. AL SUELO" size={54} y={225} x={860} c="#7BF59A" />}</g>} fx={<Shards k={d * 0.4 + ramp(t, T('tírate') + 0.3, P4) * 0.6} y={330} />} /></V>; }],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.2, 1.35, HACE - P4), ...shk(t, 6)}} bg={<Big t={t} k={0.1} />} /></V>],
  [HACE, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.15, DES - HACE), ...(t > T('km', 3) ? shk(t, 18) : {})}} bg={<Big t={t} k={t > T('km', 3) + 0.35 ? 1 : ramp(t, HACE, T('km', 3) + 0.35) * 0.98} />} hero={t > T('10') ? <Num v="10 KM" size={110} y={300} x={900} c="#FFD23F" /> : <Num v="HACE 66 MILLONES DE AÑOS" size={34} y={330} x={955} c="#FFD23F" />} /></V>],
  [DES, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.12, PEOR - DES), ...shk(t, 4)}} bg={<g><rect width={1920} height={1080} fill="#fb923c" /><rect y={SY - 20} width={1920} height={420} fill="#7c2d12" /></g>} mid={<g>{[[790, 400, '#7BF59A'], [1100, 400, '#4CC9F0'], [790, 660, '#a78bfa'], [1100, 660, '#FFD23F']].map(([x, y, c], i) => <Dino key={i} x={x as number} y={y as number} c={c as string} gone={i < 3 ? ramp(t, T('tres', 2) + i * 0.2, T('tres', 2) + i * 0.2 + 0.2) : 0} />)}</g>} hero={t > T('tres', 2) ? <Num v="3 DE CADA 4" size={72} y={175} c="#fff" /> : null} /></V>],
  [PEOR, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.25, RUS - PEOR, 960, 460)} bg={<Observ t={t} k={ramp(t, PEOR, RUS)} />} mid={<NPC x={1080} y={SY + 20} s={0.62} color="#f8fafc" pose={POSES.idle} eyes="wide" mouth="flat" t={t} />} hero={t > T('vigilaban') ? <Num v="← VIGILABAN ESTE" size={46} y={390} x={985} c="#7BF59A" /> : null} /></V>],
  [RUS, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, HAB - RUS, 900, 420)} bg={<FromSun t={t} k={ramp(t, RUS, HAB)} />} hero={t > T('nadie') ? <Num v="NADIE LO VIO" size={68} x={940} y={680} c="#FF4D6D" /> : null} /></V>],
  [HAB, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.3, MAN - HAB, 960, 480)} bg={<Snow night />} mid={<Hero x={960} y={SY + 30} s={0.75} t={t} pose={POSES.idle} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(sol|error|meteorito|19|50|seis|explotó|30|nada|golpe|reventó|1500|heridos|mires|suelo|66|10|especies|sol|nadie)/i), P1, P2, P3, P4];
const IMPACT = [0, ACA, T('19'), MED + 0.55, EXP, T('golpe'), REV, T('tírate'), T('km', 3) + 0.35, T('nadie'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '☄️', x: 120, y: 620}, {at: T('50'), e: '⚡', x: 780, y: 1180, s: 0.8}, {at: T('silencio'), e: '🤫', x: 780, y: 620}, {at: REV, e: '💥', x: 120, y: 620},
  {at: T('heridos'), e: '🩹', x: 780, y: 1180, s: 0.8}, {at: T('suelo'), e: '🛡️', x: 120, y: 1180, s: 0.8}, {at: T('especies'), e: '🦖', x: 780, y: 1180, s: 0.8}, {at: T('astrónomos'), e: '🔭', x: 120, y: 620}];

export const MeteoritoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#7fb2d9', overflow: 'hidden'}}>
      <Audio src={staticFile('meteorito/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#f97316">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={TE - 0.05} a="METEORITO" b="¡NO MIRES!" size={125} color2="#FF4D6D" />
        <VBig t={t} at={T('error')} until={CUANTO - 0.05} a="ERROR" b="MORTAL" size={125} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="SI CAE UN METEORITO?" size={82} color2="#FFD23F" />
        <VBig t={t} at={P1} until={ENT - 0.05} a="PASO 1" b="LA VELOCIDAD" size={115} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={EXP - 0.05} a="PASO 2" b="EL SILENCIO" size={120} color2="#FFD23F" />
        <VBig t={t} at={P3} until={GEN - 0.05} a="PASO 3" b="LOS CRISTALES" size={112} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={HACE - 0.05} a="PASO 4" b="EL GRANDE" size={125} color2="#7BF59A" />
        <VBig t={t} at={HAB} until={MAN - 0.05} a="¿HABRÁ OTRO AHÍ" b="AHORA MISMO?" size={90} color2="#FF4D6D" />
        <SerieTag t={t} ep={22} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={22} next="¿EN UN LAGO HELADO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#0c4a6e" /><rect width={760} height={170} fill="#cfe8f5" />
        <path d="M 0 170 H 270 L 300 210 L 250 230 H 0 Z M 760 170 H 480 L 450 215 L 510 230 H 760 Z" fill="#f1f9ff" stroke="#7dd3fc" strokeWidth={6} />
        <g transform={`translate(380 ${330 + Math.sin(t * 3) * 14})`}><circle cy={-50} r={34} fill="#111" /><rect x={-28} y={-16} width={56} height={80} rx={10} fill="#1d4ed8" /><line x1={-26} y1={0} x2={-70} y2={-70} stroke="#1d4ed8" strokeWidth={16} strokeLinecap="round" /><line x1={26} y1={0} x2={70} y2={-70} stroke="#1d4ed8" strokeWidth={16} strokeLinecap="round" /><line x1={-14} y1={64} x2={-26} y2={120} stroke="#111" strokeWidth={14} /><line x1={14} y1={64} x2={26} y2={120} stroke="#111" strokeWidth={14} /></g>
        {Array.from({length: 14}).map((_, i) => <circle key={i} cx={300 + rnd(i) * 160} cy={520 - ((t * 90 + rnd(i + 3) * 300) % 300)} r={5 + rnd(i + 5) * 9} fill="none" stroke="#bae6fd" strokeWidth={4} />)}</svg></FollowCard>
    </AbsoluteFill>
  );
};

export const MeteoritoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="day" cam={kbV(0, 1.4, 1.4, 1, 960, 520)} bg={<Snow glow={0.3} />} mid={<Fireball x={960} y={330} s={1.6} t={1} rot={4} />} hero={<Hero x={900} y={SY + 40} s={0.8} t={1} pose={POSES.scared} eyes="scared" mouth="teeth" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS SI CAE" b="UN METEORITO? #22" size={70} y={180} color2="#FF4D6D" />
    </AbsoluteFill>
  );
};
