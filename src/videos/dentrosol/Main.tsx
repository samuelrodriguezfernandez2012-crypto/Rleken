import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, Stars, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #13» — dentro del Sol */
export const DURATION_S = 61;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|sol|grados|millones|escudo|evaporarías|corona|millón|gravedad|toneladas|núcleo|hidrógeno|luz|años|neutrones/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/** cifra grande centrada (cabe en el marco vertical) */
const Num: React.FC<{v: string; size?: number; y?: number; x?: number}> = ({v, size = 96, y = 330, x = 960}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill="#fff" stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const SUP = T('su'), RARO = T('pero'), P1 = T('paso'), TU = T('tú'), P2 = T('paso', 2), P3 = T('paso', 3), PESA = T('si'), P4 = T('paso', 4), CADA = T('cada'),
  PERO = T('pero', 2), END = T('tú', 2), MAN = T('mañana');

/** el Sol: disco con granulacion que hierve y protuberancias */
const Sun: React.FC<{t: number; x?: number; y?: number; r?: number}> = ({t, x = 960, y = 480, r = 260}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="sunG"><stop offset="0" stopColor="#fff6c2" /><stop offset="0.55" stopColor="#ffb703" /><stop offset="0.9" stopColor="#fb5607" /><stop offset="1" stopColor="#d62828" /></radialGradient>
      <radialGradient id="sunGlow"><stop offset="0.4" stopColor="#ffb703" stopOpacity="0.55" /><stop offset="1" stopColor="#ff5400" stopOpacity="0" /></radialGradient>
    </defs>
    <circle r={r * 2.3} fill="url(#sunGlow)" />
    {Array.from({length: 7}).map((_, i) => { const a = i / 7 * Math.PI * 2 + t * 0.15; const h = r * (0.35 + 0.2 * Math.sin(t * 1.3 + i * 2));
      return <path key={i} d={`M ${Math.cos(a - 0.12) * r} ${Math.sin(a - 0.12) * r} Q ${Math.cos(a) * (r + h * 1.6)} ${Math.sin(a) * (r + h * 1.6)} ${Math.cos(a + 0.12) * r} ${Math.sin(a + 0.12) * r}`} fill="none" stroke="#ff7b00" strokeWidth={r * 0.05} opacity={0.85} />; })}
    <circle r={r} fill="url(#sunG)" />
    {Array.from({length: 26}).map((_, i) => { const a = i * 2.39996; const d = r * 0.85 * Math.sqrt((i + 0.5) / 26); const p = (t * 0.7 + i * 0.37) % 1;
      return <circle key={'g' + i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * (0.05 + 0.05 * Math.sin(p * Math.PI))} fill="#fff3b0" opacity={0.35 * Math.sin(p * Math.PI)} />; })}
  </g>
);
const Space: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g><rect width={1920} height={1080} fill="#07030a" /><Stars t={t} n={160} />{children}</g>
);
/** sonda solar con escudo termico al rojo */
const Probe: React.FC<{t: number; x?: number; y?: number; heat?: number}> = ({t, x = 960, y = 760, heat = 1}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 8}) rotate(-12)`}>
    <rect x={-40} y={-10} width={80} height={150} rx={10} fill="#d9d9e3" stroke="#222" strokeWidth={6} />
    <rect x={-170} y={60} width={120} height={50} fill="#1d3557" stroke="#222" strokeWidth={5} /><rect x={50} y={60} width={120} height={50} fill="#1d3557" stroke="#222" strokeWidth={5} />
    <ellipse cx={0} cy={-20} rx={150} ry={34} fill={heat > 0.5 ? '#ffb703' : '#f1f1f1'} stroke="#222" strokeWidth={7} />
    <ellipse cx={0} cy={-26} rx={140} ry={24} fill="#ff5400" opacity={heat * (0.6 + 0.3 * Math.sin(t * 9))} />
  </g>
);
/** corona: rayos largos que se retuercen */
const Corona: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(960 560)">
    {Array.from({length: 22}).map((_, i) => { const a = i / 22 * Math.PI * 2; const L = 520 + 160 * Math.sin(t * 1.4 + i * 1.7);
      return <path key={i} d={`M ${Math.cos(a) * 200} ${Math.sin(a) * 200} Q ${Math.cos(a + 0.25 * Math.sin(t + i)) * L * 0.6} ${Math.sin(a + 0.25 * Math.sin(t + i)) * L * 0.6} ${Math.cos(a + 0.1) * L} ${Math.sin(a + 0.1) * L}`} fill="none" stroke={['#ffd6a5', '#ffadad', '#fdffb6'][i % 3]} strokeWidth={22} strokeLinecap="round" opacity={0.45} />; })}
  </g>
);
/** nucleo: corte del Sol con capas y destellos de fusion */
const Core: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(960 540)">
    {[[470, '#d62828'], [380, '#f77f00'], [270, '#fcbf49'], [150, '#fff3b0']].map(([r, c], i) => <circle key={i} r={r as number} fill={c as string} />)}
    {Array.from({length: 16}).map((_, i) => { const p = (t * 1.6 + i * 0.29) % 1; const a = i * 2.4; const d = 120 * Math.sqrt((i + 0.5) / 16);
      return <g key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d})`}>
        <circle cx={-40 * (1 - p)} r={10} fill="#3a86ff" opacity={p < 0.7 ? 1 : 0} /><circle cx={40 * (1 - p)} r={10} fill="#3a86ff" opacity={p < 0.7 ? 1 : 0} />
        {p >= 0.7 && <circle r={40 * (p - 0.7) / 0.3 + 6} fill="#fff" opacity={1 - (p - 0.7) / 0.3} />}
      </g>; })}
  </g>
);
/** foton atrapado: camino en zigzag desde el nucleo hasta la superficie */
const walk = (() => { const pts: [number, number][] = [[0, 0]]; let x = 0, y = 0, s = 7; for (let i = 0; i < 140; i++) { s = (s * 9301 + 49297) % 233280; const a = s / 233280 * Math.PI * 2; x += Math.cos(a) * 34 + 3; y += Math.sin(a) * 34 - 2.2; pts.push([x, y]); } return pts; })();
const Photon: React.FC<{t: number; k: number}> = ({t, k}) => {
  const n = Math.max(2, Math.floor(walk.length * k));
  const pts = walk.slice(0, n);
  const [lx, ly] = pts[pts.length - 1];
  return <g transform="translate(1010 700)">
    <circle r={560} fill="#f77f00" opacity={0.35} /><circle r={260} fill="#fcbf49" opacity={0.6} />
    <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
    <circle cx={lx} cy={ly} r={16 + 4 * Math.sin(t * 12)} fill="#fff" />
  </g>;
};

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.6, 1.2, 0.6)} bg={<Space t={t}><Sun t={t} r={330} y={430} /></Space>} hero={<Hero x={960} y={GY + 30} s={1.2} t={t} pose={POSES.scared} eyes="wide" mouth="o" rotate={lt * 40} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.4, 1.1, 0.6)} bg={<Space t={t}><Sun t={t} r={420} y={470} /></Space>} hero={<Hero x={960} y={GY + 10} s={1.0} t={t} pose={POSES.headHold} eyes="scared" mouth="teeth" />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.3, SUP - 1.2)} bg={<Space t={t}><Sun t={t} r={150} y={360} /></Space>} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.fly} eyes="wide" mouth="o" rotate={Math.sin(t * 2) * 15} />} /></V>],
  [SUP, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.25, RARO - SUP)} bg={<Space t={t}><Sun t={t} r={300} /></Space>} hero={<Num v={fmt(5500 * easeOut(ramp(t, SUP + 0.3, T('grados') + 0.2))) + ' °C'} size={110} y={900} />} /></V>],
  [RARO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, P1 - RARO)} bg={<Space t={t}><Sun t={t} r={90} y={330} x={1150} /></Space>} hero={<Hero x={880} y={GY + 20} s={1.15} t={t} pose={POSES.fly} eyes="normal" mouth="flat" rotate={Math.sin(t) * 10} />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, TU - P1)} bg={<Space t={t}><Sun t={t} r={240} y={330} x={760} /></Space>} hero={<Probe t={t} x={1060} y={760} heat={ramp(t, T('soporta') - 0.5, T('soporta'))} />} /></V>],
  [TU, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.25, P2 - TU)} bg={<Space t={t}><Sun t={t} r={260} y={330} /></Space>} hero={<g opacity={1 - ramp(t, T('evaporarías'), T('segundos') + 0.3)}><Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.scared} eyes="scared" mouth="teeth" /></g>} fx={<g>{Array.from({length: 14}).map((_, i) => <circle key={i} cx={900 + (i * 37) % 140} cy={GY - 150 - ((t * 300 + i * 70) % 400)} r={10} fill="#ddd" opacity={0.6 * ramp(t, T('evaporarías'), T('evaporarías') + 0.3)} />)}</g>} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, P3 - P2)} bg={<Space t={t}><Corona t={t} /><circle cx={960} cy={560} r={210} fill="#000" /><circle cx={960} cy={560} r={214} fill="none" stroke="#ffe8a8" strokeWidth={8} /></Space>} hero={t > T('más', 2) - 0.2 ? <Num v={fmt(1000000 * easeOut(ramp(t, T('más', 2) - 0.2, T('grados', 3) + 0.3))) + ' °C'} size={82} y={920} /> : null} /></V>],
  [P3, (lt, t) => { const k = easeOut(ramp(t, T('veces') - 0.3, T('veces') + 0.3)); return <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, P4 - P3)} bg={<Space t={t}><Sun t={t} r={520} y={1200} /></Space>} hero={<g transform={`translate(960 ${GY + 40}) scale(${1 + k * 0.35} ${1 - k * 0.45}) translate(-960 ${-GY - 40})`}><Hero x={960} y={GY + 40} s={1.1} t={t} pose={POSES.kneel} eyes="scared" mouth="teeth" /></g>} fx={t > PESA ? <g fontFamily={F} fontWeight={900}><rect x={760} y={480} width={400} height={170} rx={20} fill="#222" stroke="#fff" strokeWidth={8} /><text x={960} y={592} textAnchor="middle" fontSize={78} fill="#FFD23F">{fmt(70 + 1890 * easeOut(ramp(t, T('pesarías'), T('toneladas') + 0.3)))} kg</text></g> : null} /></V>; }],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.3, PERO - P4)} bg={<Space t={t}><Core t={t} /></Space>} hero={t > CADA ? <g><Num v="600.000.000 t" size={64} y={880} /><Num v="CADA SEGUNDO" size={56} y={950} /></g> : <Num v={fmt(15000000 * easeOut(ramp(t, P4 + 1.2, P4 + 2.6))) + ' °C'} size={74} y={900} />} /></V>],
  [PERO, (lt, t) => { const k = ramp(t, T('nació'), T('salir') + 0.4); return <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.15, END - PERO)} bg={<Space t={t}><Photon t={t} k={0.05 + 0.95 * k} /></Space>} hero={<Num v={fmt(100000 * easeOut(k)) + ' años'} size={70} y={940} />} /></V>; }],
  [END, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, 3)} bg={<Space t={t}><Sun t={t} r={200} y={330} /></Space>} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(sol|5\.500|evaporarías|corona|millón|gravedad|toneladas|núcleo|hidrógeno|100\.000)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, T('evaporarías'), T('toneladas'), T('100.000')];
const STICK = [{at: 0.2, e: '☀️', x: 120, y: 620}, {at: T('grados'), e: '🔥', x: 780, y: 1180, s: 0.8}, {at: T('escudo'), e: '🛰️', x: 120, y: 1180, s: 0.8},
  {at: T('evaporarías'), e: '💨', x: 780, y: 620}, {at: T('toneladas'), e: '🏋️', x: 120, y: 1180, s: 0.8}, {at: T('hidrógeno'), e: '💥', x: 780, y: 1180, s: 0.8}, {at: T('años'), e: '🤯', x: 120, y: 620}];

export const DentroSolShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#0a0505', overflow: 'hidden'}}>
      <Audio src={staticFile('dentrosol/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#FFB703">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={SUP - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="DENTRO DEL SOL?" size={95} color2="#FFB703" />
        <VBig t={t} at={SUP} until={RARO - 0.05} a="SUPERFICIE" b="5.500 °C" size={130} color2="#FF7B00" />
        <VBig t={t} at={P1} until={P2 - 0.05} a="PASO 1" b="TE EVAPORAS" size={125} color2="#FF4D6D" />
        <VBig t={t} at={P2} until={P3 - 0.05} a="PASO 2" b="LA CORONA" size={130} color2="#FFD166" />
        <VBig t={t} at={P3} until={P4 - 0.05} a="PASO 3" b="PESAS x28" size={130} color2="#4CC9F0" />
        <VBig t={t} at={P4} until={PERO - 0.05} a="PASO 4" b="EL NÚCLEO" size={130} color2="#FF7B00" />
        <VBig t={t} at={PERO} until={END - 0.05} a="SU LUZ TARDA" b="100.000 AÑOS EN SALIR" size={92} color2="#7BF59A" />
        <VBig t={t} at={END} until={MAN - 0.05} a="¿TÚ TE" b="ACERCARÍAS?" size={140} color2="#FFB703" />
        <SerieTag t={t} ep={13} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={13} next="¿EN UNA ESTRELLA DE NEUTRONES?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#05050f" />{Array.from({length: 2}).map((_, i) => <path key={i} d={`M 380 280 L ${380 + (i ? -1 : 1) * 360} ${280 + (i ? 1 : -1) * 250}`} stroke="#9bf6ff" strokeWidth={30} opacity={0.5 + 0.3 * Math.sin(t * 8)} />)}<circle cx={380} cy={280} r={90} fill="#caf0f8" /><circle cx={380} cy={280} r={60} fill="#fff" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const DentroSolThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="dusk" cam={kbV(0, 1.3, 1.3, 1)} bg={<Space t={1}><Sun t={1} r={330} y={470} /></Space>} hero={<Hero x={960} y={GY + 30} s={1.2} t={1} pose={POSES.scared} eyes="wide" mouth="o" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS" b="DENTRO DEL SOL? #13" size={88} y={180} color2="#FFB703" />
    </AbsoluteFill>
  );
};
