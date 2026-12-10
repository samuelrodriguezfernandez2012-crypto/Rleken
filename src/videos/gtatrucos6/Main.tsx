import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp} from '../futuro/vkit';
import {Sunset, Car} from '../gta19/Main';
import {DARK, shake, ArrowPanel, Pad} from '../gtakit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** GTA 6 — trucos #6 (dinero, municion infinita, pelotas explosivas, flamenco hinchable, Lazer) */
const T = makeT(words as any);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const Arrow: React.FC<{t: number; at: number}> = ({t, at}) => t < at ? null : <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - at) * 8) * 18, fontSize: 150, opacity: ramp(t, at, at + 0.3)}}>👇</div>;
export const DURATION_S = 74;
const Caps = makeCaps(words as any, /\d|gta|trucos?|l1|r1|lb|rb|munición|infinita|pelotas|explosivas|flamenco|lazer|arriba|abajo|derecha|izquierda/i);

const PARA = T('para'), U1 = T('truco'), DES = T('se'), U2 = T('truco', 2), ANT = T('antes'), U3 = T('truco', 3), U4 = T('truco', 4), PERO = T('pero'), LAZ = T('y', 3), SOLO = T('solo'), END = T('cuál');

/** lluvia de billetes sobre el heroe */
const Money: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sunset t={t} scroll={t * 40} />
    {Array.from({length: 28}).map((_, i) => { const p = (t * 0.45 + rnd(i)) % 1; const x = 300 + rnd(i + 5) * 1320 + Math.sin(t * 3 + i) * 40; const y = -80 + p * (GY + 120);
      return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 4 + i) * 40})`}><rect x={-46} y={-22} width={92} height={44} rx={6} fill="#7BC67B" stroke="#1d5c2e" strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill="#1d5c2e">$</text></g>; })}
  </g>
);
/** disparos sin fin */
const Ammo: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#1b1b2f" />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={0} y={i * 108} width={1920} height={54} fill="#232342" />)}
    {Array.from({length: 9}).map((_, i) => { const p = (t * 3 + i / 9) % 1; return <g key={i}><line x1={1080 + p * 900} y1={GY - 300} x2={1180 + p * 900} y2={GY - 300} stroke="#FFD166" strokeWidth={10} strokeLinecap="round" /></g>; })}
    {Array.from({length: 12}).map((_, i) => { const p = (t * 2 + i / 12) % 1; return <rect key={'c' + i} x={980 - p * 200} y={GY - 290 + p * p * 300} width={16} height={34} rx={4} fill="#E9C46A" transform={`rotate(${p * 720} ${988 - p * 200} ${GY - 273 + p * p * 300})`} />; })}
    <rect x={900} y={GY - 330} width={200} height={50} rx={10} fill="#333" stroke="#111" strokeWidth={6} />
    <circle cx={1110} cy={GY - 305} r={30 + 14 * Math.abs(Math.sin(t * 40))} fill="#FFB703" opacity={0.85} />
    <Hero x={860} y={GY + 20} s={1.1} t={t} pose={POSES.point} eyes="angry" mouth="grin" />
    <text x={960} y={260} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={170} fill="#fff" stroke="#111" strokeWidth={12} paintOrder="stroke">∞</text>
  </g>
);
/** balon que explota al tocar algo */
const Ball: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const p = (lt * 0.55) % 1;
  const boom = p > 0.62;
  const bx = 860 + p * 330, by = GY - 200 - Math.sin(Math.min(p / 0.62, 1) * Math.PI) * 260;
  return (
    <g>
      <Sunset t={t} scroll={t * 20} />
      <Hero x={790} y={GY + 20} s={0.9} t={t} pose={p < 0.15 ? POSES.reach : POSES.cheer} eyes="happy" mouth="grin" />
      <rect x={1090} y={GY - 140} width={140} height={140} fill="#8d6e63" stroke="#111" strokeWidth={6} opacity={boom ? 0 : 1} />
      {!boom && <g transform={`translate(${bx} ${by}) rotate(${t * 400})`}><circle r={38} fill="#ff7b00" stroke="#111" strokeWidth={5} /><path d="M -38 0 H 38 M 0 -38 V 38" stroke="#111" strokeWidth={4} /></g>}
      {boom && <g transform={`translate(1160 ${GY - 110})`}>{Array.from({length: 10}).map((_, i) => { const a = i / 10 * Math.PI * 2; const r = 50 + (p - 0.62) * 600;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.7} r={70 - (p - 0.62) * 120} fill={['#FFD166', '#FF7A1A', '#FF4D6D'][i % 3]} opacity={1 - (p - 0.62) / 0.38} />; })}<circle r={120 * (1 - (p - 0.62) / 0.38)} fill="#fff" /></g>}
    </g>
  );
};
/** flamenco hinchable gigante */
const Flamingo: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
  <g>
    <Sunset t={t} scroll={t * 30} />
    <rect y={GY + 40} width={1920} height={200} fill="#2ec4b6" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${i * 260 - (t * 80) % 260} ${GY + 70} q 60 -24 120 0 t 120 0`} fill="none" stroke="#cbf3f0" strokeWidth={6} />)}
    <g transform={`translate(960 ${GY - 60 + Math.sin(t * 2) * 14}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={240} ry={120} fill="#ff70a6" stroke="#9d0b52" strokeWidth={8} />
      <path d="M 150 -40 C 230 -200 120 -330 60 -320 C 0 -310 30 -250 80 -260" fill="none" stroke="#ff70a6" strokeWidth={60} strokeLinecap="round" />
      <circle cx={70} cy={-330} r={58} fill="#ff70a6" stroke="#9d0b52" strokeWidth={6} />
      <path d="M 20 -330 L -40 -300 L 20 -305 Z" fill="#222" />
      <circle cx={84} cy={-345} r={10} fill="#111" />
      <ellipse cx={-60} cy={-60} rx={90} ry={26} fill="#fff" opacity={0.35} />
    </g>
    <Hero x={880} y={GY - 140 + Math.sin(t * 2) * 14} s={0.8} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />
  </g>
);
/** caza Lazer cruzando el cielo */
const Jet: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const x = 560 + ((lt * 200) % 900);
  return (
    <g>
      <Sunset t={t} scroll={t * 200} />
      {Array.from({length: 10}).map((_, i) => <line key={i} x1={x - 200 - i * 120} y1={360 + Math.sin(i) * 10} x2={x - 260 - i * 120} y2={360 + Math.sin(i) * 10} stroke="#fff" strokeWidth={14} opacity={0.5 - i * 0.04} strokeLinecap="round" />)}
      <g transform={`translate(${x} 360) rotate(-6)`}>
        <path d="M 200 0 L 40 -26 L -160 -20 L -200 -70 L -230 -70 L -210 -14 L -230 0 L -210 14 L -230 70 L -200 70 L -160 20 L 40 26 Z" fill="#9aa5b1" stroke="#111" strokeWidth={6} />
        <path d="M 20 -20 L -80 -110 L -130 -110 L -80 -20 Z" fill="#7b8794" stroke="#111" strokeWidth={5} />
        <path d="M 20 20 L -80 110 L -130 110 L -80 20 Z" fill="#7b8794" stroke="#111" strokeWidth={5} />
        <ellipse cx={90} cy={-14} rx={50} ry={14} fill="#3DF5FF" stroke="#111" strokeWidth={4} />
        <circle cx={-240} cy={0} r={26 + 8 * Math.sin(t * 40)} fill="#FFB703" />
      </g>
    </g>
  );
};

const PUNCH = [...wordTimes(words as any, /^(250|munición|infinita|pelotas|explosivas|explota|flamenco|hinchable|lazer|locura)/i), U1, U2, U3, U4, LAZ];
const IMPACT = [0, 0.8, U1 + 0.2, U2 + 0.2, T('explota'), U4 + 0.3, LAZ + 0.2, END + 0.2];
const STICK = [
  {at: 0.2, e: '✈️', x: 700, y: 640}, {at: 0.9, e: '💸', x: 160, y: 560, s: 0.8}, {at: 1.8, e: '🦩', x: 760, y: 560, s: 0.8},
  {at: U1 + 0.3, e: '💰', x: 780, y: 1180, s: 0.8}, {at: U2 + 0.3, e: '🔫', x: 120, y: 1180, s: 0.8}, {at: T('explota'), e: '💥', x: 760, y: 1180},
  {at: U4 + 0.3, e: '🦩', x: 120, y: 1180, s: 0.8}, {at: LAZ + 0.4, e: '✈️', x: 760, y: 560}, {at: END + 0.3, e: '🤔', x: 120, y: 1180, s: 0.8},
];

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.5, 1.2, 0.8), ...shake(t, 8 - lt * 8)}} bg={<Jet t={t} lt={lt + 1.2} />} /></V>],
  [0.8, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={{...kbV(lt, 1.3, 1.1, 0.8), ...shake(t, 3)}} bg={<Money t={t} />} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />} /></V>],
  [1.6, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={kbV(lt, 1.3, 1.1, 0.8)} bg={<Flamingo t={t} s={1.1} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={kbV(lt, 1.2, 1.0, PARA - 2.4)} bg={<Ball t={t} lt={lt + 0.8} />} /></V>],
  [PARA, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.15, U1 - PARA)} bg={DARK} hero={<Pad t={t} up={t > T('arriba') - 0.2} l1={t > T('l1') - 0.1} r1={t > T('r1') - 0.1} labels={t > T('lb') - 0.1 ? ['LB', 'RB'] : ['L1', 'R1']} />} /></V>],
  [U1, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={kbV(lt, 1.0, 1.15, U2 - U1)} bg={<Money t={t} />} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />} /></V>],
  [U2, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, U3 - U2), ...shake(t, 2)}} bg={<Ammo t={t} />} /></V>],
  [U3, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, U4 - U3), ...shake(t, ((lt * 0.55) % 1) > 0.62 ? 6 : 0)}} bg={<Ball t={t} lt={lt} />} /></V>],
  [U4, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={kbV(lt, 1.0, 1.2, LAZ - U4)} bg={<Flamingo t={t} s={0.6 + 0.4 * ramp(lt, 0, 1.5)} />} /></V>],
  [LAZ, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, END - LAZ), ...shake(t, 3)}} bg={<Jet t={t} lt={lt} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={kbV(lt, 1.0, 1.2, 6)} bg={<Money t={t} />} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.shrug} eyes="happy" mouth="grin" />} /></V>],
];

export const GtaTrucos6Short: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('gtatrucos6/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((x) => x[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK}>
      {pick(t, SHOTS)}
      {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.12} max={0.5} />)}
      <VBig t={t} at={0.03} until={2.35} a="TRUCOS #6" b="GTA 6" size={150} color="#FFD23F" color2="#FF4FA3" />
      <VBig t={t} at={2.4} until={PARA - 0.05} a="EL ÚLTIMO ES" b="UNA LOCURA" size={130} color2="#3DF5FF" />
      <VBig t={t} at={PARA} until={U1 - 0.05} a="MÓVIL +" b={t > T('lb') - 0.1 ? 'LB + RB' : 'L1 + R1'} size={150} color2="#FF4FA3" />
      <VBig t={t} at={U1} until={DES - 0.05} a="TRUCO 1" b="250.000 $" size={140} color="#FFD23F" color2="#7BF59A" />
      <VBig t={t} at={DES} until={U2 - 0.05} a="🔓 AL TERMINAR" b="LA HISTORIA" size={110} color="#fff" color2="#7BF59A" />
      <VBig t={t} at={U2} until={ANT - 0.05} a="TRUCO 2" b="MUNICIÓN ∞" size={135} color="#FFD23F" color2="#FF7A1A" />
      <VBig t={t} at={ANT} until={U3 - 0.05} a="🔓 25 MEDALLAS" b="DE PLATA" size={110} color="#fff" color2="#C0C0C0" />
      <VBig t={t} at={U3} until={U4 - 0.05} a="TRUCO 3" b="PELOTAS EXPLOSIVAS" size={100} color="#FFD23F" color2="#FF4D6D" />
      <VBig t={t} at={U4} until={PERO - 0.05} a="TRUCO 4" b="FLAMENCO HINCHABLE" size={100} color="#FFD23F" color2="#FF70A6" />
      <VBig t={t} at={PERO} until={LAZ - 0.05} a="🔓 DESTRUYE" b="50 FLAMENCOS" size={110} color="#fff" color2="#FF70A6" />
      <VBig t={t} at={LAZ} until={SOLO - 0.05} a="EL ÚLTIMO" b="CAZA LAZER" size={130} color="#FF4D6D" color2="#FFD23F" />
      <VBig t={t} at={SOLO} until={END - 0.05} a="🔓 LOS 80" b="DESAFÍOS" size={120} color="#fff" color2="#3DF5FF" />
      <VBig t={t} at={END} a="¿CUÁL VAS" b="A PROBAR?" size={135} color2="#FF4FA3" />
      <ArrowPanel t={t} words={words as any} from={T('250.000$') + 0.3} to={DES - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('infinita') + 0.2} to={ANT - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('explosivas') + 0.2} to={T('cualquier') - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('hinchable') + 0.2} to={PERO - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('lazer') + 0.2} to={SOLO - 0.05} />
      </Dopa>
      <Arrow t={t} at={END + 1} />
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const GtaTrucos6Thumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={3} mood="day" cam={kbV(0, 1.25, 1.25, 1)} bg={<Flamingo t={3} s={1.1} />} /></V>
      <VBig t={1} at={0} a="TRUCOS #6" b="GTA 6" size={180} y={150} color="#FFD23F" color2="#FF4FA3" />
    </AbsoluteFill>
  );
};
