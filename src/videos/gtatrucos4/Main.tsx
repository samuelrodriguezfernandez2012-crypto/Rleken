import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {Sunset} from '../gta19/Main';
import {PINK, YEL, F, DARK, shake, ArrowPanel, Pad, Lock} from '../gtakit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

const T = makeT(words as any);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const Arrow: React.FC<{t: number; at: number}> = ({t, at}) => t < at ? null : <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - at) * 8) * 18, fontSize: 150, opacity: ramp(t, at, at + 0.3)}}>👇</div>;
export const DURATION_S = 78;
const Caps = makeCaps(words as any, /\d|gta|trucos?|l1|r1|lb|rb|tanque|rhino|lazer|avión|caída|paracaídas|lanzacohetes|flamenco|retos|arriba|abajo|derecha|izquierda/i);

const REC = T('recuerda'), U1 = T('truco'), U2 = T('truco', 2), OJO = T('pero'), U3 = T('truco', 3), U4 = T('truco', 4), LZ = T('y', 4), FL = T('y', 5), END = T('cuál');

/** tanque */
const Tank: React.FC<{t: number; x: number; fire?: number}> = ({t, x, fire = -1}) => {
  const f = fire >= 0 ? (t - fire) % 1.4 : -1;
  return (
    <g transform={`translate(${x} ${GY})`}>
      <rect x={-260} y={-90} width={520} height={90} rx={45} fill="#2f3e1f" stroke="#111" strokeWidth={6} />
      {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-210 + i * 70} cy={-45} r={28} fill="#4a5a32" stroke="#111" strokeWidth={4} transform={`rotate(${t * 300} ${-210 + i * 70} -45)`} />)}
      <path d="M -220 -90 L -180 -170 L 200 -170 L 240 -90 Z" fill="#556b2f" stroke="#111" strokeWidth={6} />
      <path d="M -110 -170 Q -100 -260 20 -260 Q 130 -255 130 -170 Z" fill="#6b8e23" stroke="#111" strokeWidth={6} />
      <rect x={110} y={-232} width={300 - (f >= 0 && f < 0.15 ? 40 : 0)} height={30} rx={8} fill="#556b2f" stroke="#111" strokeWidth={5} />
      {f >= 0 && f < 0.35 && <g transform={`translate(${420 + f * 300} -217) scale(${1 + f * 3})`} opacity={1 - f * 2.5}><circle r={50} fill="#FF7A1A" /><circle r={30} fill={YEL} /></g>}
    </g>
  );
};
/** caza Lazer */
const Jet: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300 0 L -380 -20 L -380 20 Z" fill="#FF7A1A" opacity={0.7 + 0.3 * Math.sin(t * 40)} />
    <path d="M -320 -12 L 220 -18 Q 320 0 220 18 L -320 12 Z" fill="#8d99ae" stroke="#111" strokeWidth={6} />
    <path d="M -60 -12 L -200 -150 L -140 -150 L 40 -12 Z" fill="#6c7a89" stroke="#111" strokeWidth={6} />
    <path d="M -60 12 L -200 150 L -140 150 L 40 12 Z" fill="#5c6a79" stroke="#111" strokeWidth={6} />
    <path d="M -300 -12 L -340 -90 L -290 -90 L -240 -12 Z" fill="#6c7a89" stroke="#111" strokeWidth={6} />
    <path d="M 120 -16 Q 170 -42 210 -14 Z" fill="#4CC9F0" stroke="#111" strokeWidth={4} />
  </g>
);
const Sky: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#4ea8de" />
    {Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={((i * 400 - t * 900) % 2400 + 2400) % 2400 - 240} cy={150 + rnd(i) * 700} rx={180} ry={50} fill="#fff" opacity={0.8} />)}
  </g>
);
/** paracaidas */
const Chute: React.FC<{t: number; y: number}> = ({t, y}) => (
  <g transform={`translate(${960 + Math.sin(t * 2) * 30} ${y}) rotate(${Math.sin(t * 2) * 6})`}>
    <path d="M -260 -300 Q 0 -480 260 -300 Q 130 -320 0 -300 Q -130 -320 -260 -300 Z" fill={PINK} stroke="#111" strokeWidth={6} />
    {[-260, -90, 90, 260].map((x) => <line key={x} x1={x} y1={-300} x2={0} y2={-60} stroke="#111" strokeWidth={3} />)}
    <Hero x={0} y={140} s={0.8} t={t} pose={POSES.armsUp} eyes="happy" mouth="grin" />
  </g>
);
/** lanzacohetes */
const Rpg: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const p = (lt * 0.7) % 1;
  return (
    <g>
      <Hero x={760} y={GY + 20} s={1.1} t={t} pose={POSES.point} eyes="angry" mouth="grin" />
      <rect x={720} y={GY - 260} width={230} height={40} rx={10} fill="#3a5a40" stroke="#111" strokeWidth={5} />
      {p < 0.6 ? <g transform={`translate(${960 + p * 700} ${GY - 240})`}><path d="M 0 -12 L 60 0 L 0 12 Z" fill="#adb5bd" stroke="#111" strokeWidth={4} /><circle cx={-20} r={14 + Math.sin(t * 40) * 4} fill="#FF7A1A" /></g>
        : <g transform={`translate(1380 ${GY - 240}) scale(${0.5 + (p - 0.6) * 4})`} opacity={1.6 - p * 1.6}><circle r={140} fill="#FF7A1A" /><circle r={90} fill={YEL} /></g>}
    </g>
  );
};
/** flamenco hinchable */
const Flamingo: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#7cc7ff" />
    <rect y={620} width={1920} height={460} fill="#1d8fd1" />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M ${i * 200 - ((t * 60) % 200)} ${700 + (i % 3) * 90} q 50 -16 100 0`} stroke="#bde0fe" strokeWidth={6} fill="none" />)}
    <g transform={`translate(960 ${690 + Math.sin(t * 2.5) * 12}) rotate(${Math.sin(t * 2) * 4})`}>
      <ellipse rx={260} ry={80} fill="#ff8fab" stroke="#111" strokeWidth={8} />
      <ellipse rx={150} ry={40} fill="#ffc2d1" />
      <path d="M 200 -30 Q 300 -200 230 -330 Q 210 -390 270 -400" stroke="#ff8fab" strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M 200 -30 Q 300 -200 230 -330 Q 210 -390 270 -400" stroke="#111" strokeWidth={6} fill="none" opacity={0.2} />
      <path d="M 290 -410 L 360 -380 L 300 -370 Z" fill="#111" />
      <circle cx={270} cy={-415} r={8} fill="#111" />
      <Hero x={-40} y={-30} s={0.8} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />
    </g>
  </g>
);
/** edificio y caida */
const Fall: React.FC<{t: number; k: number}> = ({t, k}) => {
  const y = 180 + (GY - 160) * Math.min(1, k * k);
  const land = k >= 1;
  return (
    <g>
      <rect x={560} y={150} width={240} height={GY - 140} fill="#495057" stroke="#111" strokeWidth={6} />
      {Array.from({length: 16}).map((_, i) => <rect key={i} x={590 + (i % 3) * 70} y={190 + Math.floor(i / 3) * 110} width={45} height={60} fill="#ffd166" opacity={0.7} />)}
      <Hero x={1000} y={land ? GY + 20 : y} s={1.0} t={t} pose={land ? POSES.cheer : POSES.fly} eyes={land ? 'happy' : 'wide'} mouth={land ? 'grin' : 'o'} rotate={land ? 0 : 160} />
      {land && <text x={1000} y={GY - 260} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={80} fill="#7BF59A" stroke="#111" strokeWidth={8} paintOrder="stroke">0 DAÑO</text>}
    </g>
  );
};
/** panel con un codigo fijo y tiempos de encendido */
const CodePanel: React.FC<{t: number; code: string[]; times: number[]; from: number; to: number}> = ({t, code, times, from, to}) => {
  if (t < from || t > to) return null;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 640, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18}}>
      {code.map((d, i) => { const on = t >= times[i]; return <div key={i} style={{width: 150, height: 150, borderRadius: 30, background: on ? PINK : 'rgba(20,8,38,0.85)', border: `6px solid ${on ? '#fff' : '#5a3a7a'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: '#fff', fontFamily: F}}>{on ? d : ''}</div>; })}
    </div>
  );
};
/** dos codigos que solo cambian al final */
const Compare: React.FC<{t: number; hl: number; a: string[]; b: string[]; la: string; lb: string}> = ({t, hl, a, b, la, lb}) => {
  const on = t > hl;
  const row = (arr: string[], label: string, i: number) => (
    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 6, marginBottom: 26}}>
      <div style={{width: 110, fontSize: 64, textAlign: 'center'}}>{label}</div>
      {arr.map((d, j) => { const last = j === arr.length - 1; return <div key={j} style={{width: 92, height: 92, borderRadius: 16, background: last && on ? (i ? '#7BF59A' : '#FF4D6D') : 'rgba(20,8,38,0.9)', border: `4px solid ${last && on ? '#fff' : PINK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#fff', opacity: on && !last ? 0.35 : 1, transform: `scale(${last && on ? 1.2 : 1})`}}>{d}</div>; })}
    </div>
  );
  return <div style={{position: 'absolute', left: 10, right: 10, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{row(a, la, 0)}{row(b, lb, 1)}</div>;
};

const CHUTE = ['→', '↑', '←', '↑', '→', '↑', '←', '↑', '→'], HAT = [...CHUTE.slice(0, 8), '↑'];
const FALL = ['↓', '↑', '↑', '↑', '↑', '↑', '↑', '↑', '↓'];
const A3 = T('abajo', 4), UP3 = T('arriba', 6), V3 = T('veces'), B3 = T('abajo', 5);
const FALL_T = [A3, ...Array.from({length: 7}).map((_, i) => UP3 + (V3 + 0.4 - UP3) * (i / 6)), B3];

const PUNCH = [...wordTimes(words as any, /^(tanque|rhino|lazer|caída|paracaídas|lanzacohetes|flamenco|bestias|retos|ojo)/i), U1, U2, U3, U4, FL];
const IMPACT = [0, 0.3, 2.9, U1 + 0.2, U1 + 1.6, U1 + 3.0, OJO, LZ + 0.9, LZ + 2.3, END + 0.2];
const STICK = [
  {at: 0.2, e: '💥', x: 700, y: 640}, {at: 0.7, e: '✈️', x: 160, y: 560, s: 0.8}, {at: 1.3, e: '🦩', x: 760, y: 560, s: 0.8}, {at: 2.95, e: '🔥', x: 160, y: 600},
  {at: U1 + 0.3, e: '💣', x: 780, y: 1180, s: 0.8}, {at: U2 + 0.3, e: '🛩️', x: 120, y: 1180, s: 0.8}, {at: OJO + 0.1, e: '😱', x: 760, y: 1180},
  {at: U3 + 1.9, e: '😎', x: 760, y: 1180, s: 0.8}, {at: LZ + 0.9, e: '💥', x: 760, y: 560}, {at: FL + 0.2, e: '🤣', x: 120, y: 1180, s: 0.8}, {at: END + 0.3, e: '🤔', x: 120, y: 1180, s: 0.8},
];

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} mood="dusk" cam={{...kbV(lt, 1.5, 1.2, 0.6), ...shake(t, 9 - lt * 10)}} bg={<Sunset t={t} scroll={t * 40} />} hero={<Tank t={t} x={900} fire={0} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={{...kbV(lt, 1.3, 1.1, 0.6), ...shake(t, 4)}} bg={<Sky t={t} />} hero={<Jet t={t} x={700 + lt * 900} y={500} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.2, 1.4, 0.6)} bg={<Flamingo t={t} />} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.2, 0.6)} bg={<Sky t={t} />} hero={<Chute t={t} y={480 + lt * 80} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} mood="dusk" cam={{...kbV(lt, 1.1, 1.3, REC - 2.4), ...shake(t, lt > 0.5 ? 6 : 0)}} bg={<Sunset t={t} scroll={t * 40} />} hero={<Rpg t={t} lt={lt + 0.2} />} /></V>],
  [REC, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.15, U1 - REC)} bg={DARK} hero={<Pad t={t} up={t > T('móvil') - 0.2} l1={t > T('l1') - 0.1} r1={t > T('r1') - 0.1} labels={t > T('lb') - 0.1 ? ['LB', 'RB'] : ['L1', 'R1']} />} /></V>],
  [U1, (lt, t) => <V><Cine t={t} mood="dusk" cam={{...kbV(lt, 1.0, 1.15, U2 - U1), ...shake(t, (t - U1) % 1.4 < 0.2 ? 5 : 0)}} bg={<Sunset t={t} scroll={t * 30} />} hero={<g transform="translate(0 60)"><Tank t={t} x={900} fire={U1} /></g>} /></V>],
  [U2, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, OJO - U2)} bg={<Sky t={t} />} hero={<Jet t={t} x={960 + Math.sin(lt * 0.8) * 120} y={520 + Math.sin(lt * 1.3) * 40} s={0.9} />} /></V>],
  [OJO, (lt, t) => <V><Cine t={t} mood="red" cam={{...kbV(lt, 1.2, 1.0, U3 - OJO), ...shake(t, lt < 0.4 ? 6 : 0)}} bg={DARK} hero={<Lock k={easeOut(ramp(lt, 0, 0.4))} />} /></V>],
  [U3, (lt, t) => <V><Cine t={t} mood="dusk" cam={kbV(lt, 1.0, 1.15, U4 - U3)} bg={<Sunset t={t} scroll={0} />} hero={<g transform="translate(0 -20)"><Fall t={t} k={ramp(lt, 0.2, 1.8)} /></g>} /></V>],
  [U4, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, LZ - U4)} bg={<Sky t={t} />} hero={<Chute t={t} y={560 + lt * 20} />} /></V>],
  [LZ, (lt, t) => <V><Cine t={t} mood="dusk" cam={{...kbV(lt, 1.0, 1.15, FL - LZ), ...shake(t, (lt * 0.7) % 1 > 0.6 ? 6 : 0)}} bg={<Sunset t={t} scroll={t * 30} />} hero={<g transform="translate(0 -40)"><Rpg t={t} lt={lt} /></g>} /></V>],
  [FL, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, END - FL, 960, 420)} bg={<Flamingo t={t} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} mood="dusk" cam={kbV(lt, 1.0, 1.2, 6)} bg={<Sunset t={t} scroll={t * 40} />} hero={<Tank t={t} x={900} fire={END} />} /></V>],
];

export const GtaTrucos4Short: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('gtatrucos4/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((x) => x[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK}>
      {pick(t, SHOTS)}
      {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.12} max={0.5} />)}
      <VBig t={t} at={0.03} until={1.75} a="TANQUE, AVIÓN" b="Y MÁS · GTA 6" size={120} color="#FFD23F" color2="#FF4FA3" />
      <VBig t={t} at={1.8} until={REC - 0.05} a="LOS TRUCOS" b="MÁS BESTIAS" size={140} color2="#3DF5FF" />
      <VBig t={t} at={REC} until={U1 - 0.05} a="MÓVIL +" b={t > T('lb') - 0.1 ? 'LB + RB' : 'L1 + R1'} size={150} color2="#FF4FA3" />
      <VBig t={t} at={U1} until={U2 - 0.05} a="TRUCO 1" b="TANQUE RHINO" size={130} color="#FFD23F" color2="#7BF59A" />
      <VBig t={t} at={U2} until={OJO - 0.05} a="TRUCO 2" b="CAZA LAZER" size={140} color="#FFD23F" color2="#3DF5FF" />
      <VBig t={t} at={OJO} until={U3 - 0.05} a="OJO" b="TODOS LOS RETOS" size={120} color="#FF4D6D" />
      <VBig t={t} at={U3} until={U4 - 0.05} a="TRUCO 3" b="SIN DAÑO POR CAÍDA" size={110} color="#FFD23F" color2="#7BF59A" />
      <VBig t={t} at={U4} until={LZ - 0.05} a="TRUCO 4" b="PARACAÍDAS" size={140} color="#FFD23F" color2="#FF4FA3" />
      <VBig t={t} at={LZ} until={FL - 0.05} a="ÚLTIMA ↑ =" b="LANZACOHETES" size={108} color2="#FF7A1A" />
      <VBig t={t} at={FL} until={END - 0.05} a="TRUCO 5" b="FLAMENCO HINCHABLE" size={110} color="#FFD23F" color2="#FF8FAB" />
      <VBig t={t} at={END} a="¿CUÁL VAS" b="A PROBAR?" size={135} color2="#FF4FA3" />
      <ArrowPanel t={t} words={words as any} from={T('izquierda')} to={U2 - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('izquierda', 4)} to={OJO - 0.05} />
      <CodePanel t={t} code={FALL} times={FALL_T} from={A3 - 0.05} to={U4 - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('derecha', 4)} to={LZ - 0.05} />
      {t >= LZ && t < FL && <Compare t={t} hl={T('arriba', 11)} a={CHUTE} b={HAT} la="🪂" lb="🚀" />}
      <ArrowPanel t={t} words={words as any} from={T('izquierda', 8)} to={END - 0.05} />
      </Dopa>
      <Arrow t={t} at={END + 1} />
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const GtaTrucos4Thumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} mood="dusk" cam={kbV(0, 1.25, 1.25, 1)} bg={<Sunset t={1} scroll={40} />} hero={<Tank t={1.05} x={900} fire={1} />} /></V>
      <VBig t={1} at={0} a="TRUCOS #4" b="GTA 6" size={180} y={150} color="#FFD23F" color2="#FF4FA3" />
    </AbsoluteFill>
  );
};
