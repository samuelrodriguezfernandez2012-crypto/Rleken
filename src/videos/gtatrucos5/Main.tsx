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

const T = makeT(words as any);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const Arrow: React.FC<{t: number; at: number}> = ({t, at}) => t < at ? null : <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - at) * 8) * 18, fontSize: 150, opacity: ramp(t, at, at + 0.3)}}>👇</div>;
export const DURATION_S = 80;
const Caps = makeCaps(words as any, /\d|gta|trucos?|l1|r1|lb|rb|focus|infinito|coche|boomazoom|calor|cataclismo|película|arriba|abajo|derecha|izquierda/i);

const REC = T('recuerda'), U1 = T('truco'), DES = T('se'), U2 = T('truco', 2), U3 = T('truco', 3), U4 = T('truco', 4), CAT = T('y', 3), OLD = T('y', 4), END = T('cuál');

/** balas lentas + heroe esquivando (Focus) */
const Focus: React.FC<{t: number; lt: number}> = ({t, lt}) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1d3a" />
    {Array.from({length: 14}).map((_, i) => <line key={i} x1={0} y1={80 + i * 70} x2={1920} y2={80 + i * 70} stroke="#3DF5FF" strokeWidth={2} opacity={0.08} />)}
    <g transform="translate(1260 250) scale(0.7)">
      <circle r={150} fill="none" stroke="#3DF5FF" strokeWidth={12} opacity={0.8} />
      <line x1={0} y1={0} x2={0} y2={-110} stroke="#fff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${lt * 12})`} />
      <line x1={0} y1={0} x2={70} y2={0} stroke="#fff" strokeWidth={12} strokeLinecap="round" transform={`rotate(${lt * 2})`} />
    </g>
    {[0, 1, 2, 3].map((i) => { const x = 1450 - ((lt * 60 + i * 200) % 900); const y = 380 + i * 110; return <g key={i}><line x1={x} y1={y} x2={x + 260} y2={y} stroke="#fff" strokeWidth={4} opacity={0.35} /><ellipse cx={x} cy={y} rx={26} ry={11} fill="#FFD166" stroke="#111" strokeWidth={4} /></g>; })}
  </g>
);
const FocusHero: React.FC<{t: number; lt: number}> = ({t, lt}) => <Hero x={960} y={GY + 60 + Math.sin(lt * 1.5) * 15} s={1.1} t={t} pose={POSES.fists} eyes="angry" mouth="grin" glow />;
/** coche que manda a volar a la gente */
const CarForce: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const cx = -300 + ((lt * 900) % 2600);
  return (
    <g>
      <Sunset t={t} scroll={t * 60} />
      {[0, 1, 2].map((i) => { const px = 700 + i * 380; const hit = cx + 250 > px; const k = hit ? Math.min(2, (cx + 250 - px) / 500) : 0;
        return <Hero key={i} x={px + k * 260} y={GY + 20 - (hit ? Math.sin(Math.min(k, 1.6) * 1.9) * 620 : 0)} s={0.9} t={t} pose={hit ? POSES.fly : POSES.idle} eyes={hit ? 'wide' : 'normal'} mouth={hit ? 'o' : 'flat'} rotate={hit ? k * 360 : 0} />; })}
      <Car x={cx} t={t} color="#FFD23F" />
    </g>
  );
};
/** Boomazoom a toda velocidad */
const Zoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sunset t={t} scroll={t * 900} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={((i * 330 - t * 3000) % 2200 + 2200) % 2200 - 100} y1={GY - 300 + (i % 5) * 50} x2={((i * 330 - t * 3000) % 2200 + 2200) % 2200 + 200} y2={GY - 300 + (i % 5) * 50} stroke="#fff" strokeWidth={6} opacity={0.5} />)}
    <g transform={`translate(0 ${Math.sin(t * 30) * 4})`}><Car x={960} t={t * 2} color="#7BF59A" /></g>
  </g>
);
/** mapa con el calor subiendo */
const HeatMap: React.FC<{t: number; lt: number}> = ({t, lt}) => (
  <g>
    <rect width={1920} height={1080} fill="#16213e" />
    <path d="M 0 700 Q 400 640 800 760 T 1920 720 L 1920 1080 L 0 1080 Z" fill="#0f3460" />
    {Array.from({length: 9}).map((_, i) => <line key={'v' + i} x1={200 + i * 190} y1={120} x2={160 + i * 200} y2={700} stroke="#e9ecef" strokeWidth={5} opacity={0.35} />)}
    {Array.from({length: 6}).map((_, i) => <line key={'h' + i} x1={120} y1={150 + i * 100} x2={1800} y2={130 + i * 105} stroke="#e9ecef" strokeWidth={5} opacity={0.35} />)}
    {Array.from({length: 10}).map((_, i) => { const on = lt > i * 0.35; const p = (t * 1.5 + rnd(i)) % 1; const x = 250 + rnd(i + 3) * 1400, y = 180 + rnd(i + 7) * 480;
      return on ? <g key={i}><circle cx={x} cy={y} r={40 + p * 160} fill="none" stroke="#FF4D6D" strokeWidth={10} opacity={1 - p} /><circle cx={x} cy={y} r={34} fill="#FF4D6D" /></g> : null; })}
    <rect x={0} y={0} width={1920} height={1080} fill={Math.floor(t * 4) % 2 ? '#FF0040' : '#0050FF'} opacity={0.12} />
  </g>
);
/** cataclismo: cielo rojo y meteoritos */
const Cataclysm: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sunset t={t} scroll={t * 30} night />
    <rect width={1920} height={1080} fill="#ff1a00" opacity={0.35} style={{mixBlendMode: 'multiply'}} />
    {Array.from({length: 7}).map((_, i) => { const p = (t * 0.6 + rnd(i)) % 1; const x = 200 + rnd(i + 11) * 1700 - p * 600, y = -100 + p * (GY + 100);
      return <g key={i} transform={`translate(${x} ${y})`}><path d={`M 0 0 L 260 -260`} stroke="#FF7A1A" strokeWidth={30} strokeLinecap="round" opacity={0.6} /><circle r={36} fill="#FFD166" stroke="#FF7A1A" strokeWidth={10} /></g>; })}
    <Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.headHold} eyes="wide" mouth="o" />
  </g>
);

const PUNCH = [...wordTimes(words as any, /^(focus|infinito|coche|boomazoom|calor|cataclismo|película|loco)/i), U1, U2, U3, U4, CAT];
const IMPACT = [0, 0.4, 1.6, U1 + 0.2, U2 + 0.2, U2 + 2.5, U3 + 0.3, U4 + 0.3, CAT + 0.2, CAT + 1.0, END + 0.2];
const STICK = [
  {at: 0.2, e: '☄️', x: 700, y: 640}, {at: 0.9, e: '🚗', x: 160, y: 560, s: 0.8}, {at: 1.8, e: '⏱️', x: 760, y: 560, s: 0.8},
  {at: U1 + 0.3, e: '🎯', x: 780, y: 1180, s: 0.8}, {at: U2 + 0.3, e: '💥', x: 120, y: 1180, s: 0.8}, {at: U3 + 0.3, e: '🏎️', x: 760, y: 1180},
  {at: U4 + 0.3, e: '🚨', x: 120, y: 1180, s: 0.8}, {at: CAT + 0.4, e: '🌋', x: 760, y: 560}, {at: OLD + 0.3, e: '🎞️', x: 120, y: 1180, s: 0.8}, {at: END + 0.3, e: '🤔', x: 120, y: 1180, s: 0.8},
];

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} mood="red" cam={{...kbV(lt, 1.5, 1.2, 0.8), ...shake(t, 10 - lt * 10)}} bg={<Cataclysm t={t + 2} />} /></V>],
  [0.8, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.3, 1.1, 0.8), ...shake(t, 4)}} bg={<CarForce t={t} lt={lt + 0.9} />} /></V>],
  [1.6, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={kbV(lt, 1.2, 1.4, REC - 1.6)} bg={<Focus t={t} lt={lt} />} hero={<FocusHero t={t} lt={lt} />} /></V>],
  [REC, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.15, U1 - REC)} bg={DARK} hero={<Pad t={t} up={t > T('móvil') - 0.2} l1={t > T('l1') - 0.1} r1={t > T('r1') - 0.1} labels={t > T('lb') - 0.1 ? ['LB', 'RB'] : ['L1', 'R1']} />} /></V>],
  [U1, (lt, t) => <V><Cine t={t} mood="day" blur={1.5} cam={kbV(lt, 1.0, 1.15, U2 - U1)} bg={<Focus t={t} lt={lt} />} hero={<FocusHero t={t} lt={lt} />} /></V>],
  [U2, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, U3 - U2), ...shake(t, (lt * 0.35) % 1 > 0.55 ? 5 : 0)}} bg={<CarForce t={t} lt={lt * 0.35} />} /></V>],
  [U3, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, U4 - U3), ...shake(t, 3)}} bg={<Zoom t={t} />} /></V>],
  [U4, (lt, t) => <V><Cine t={t} mood="night" blur={1.5} cam={kbV(lt, 1.0, 1.2, CAT - U4)} bg={<HeatMap t={t} lt={lt} />} /></V>],
  [CAT, (lt, t) => <V><Cine t={t} mood="red" blur={1.5} cam={{...kbV(lt, 1.0, 1.15, OLD - CAT), ...shake(t, 3)}} bg={<Cataclysm t={t} />} /></V>],
  [OLD, (lt, t) => <div style={{position: 'absolute', inset: 0, filter: 'sepia(0.9) contrast(1.15) brightness(0.95)'}}><V><Cine t={t} mood="dusk" blur={1.5} cam={kbV(lt, 1.0, 1.15, END - OLD)} bg={<Zoom t={t * 0.3} />} /></V>
    <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(90deg, transparent 0 ${180 + (Math.floor(t * 12) % 5) * 40}px, rgba(0,0,0,0.25) ${182 + (Math.floor(t * 12) % 5) * 40}px ${184 + (Math.floor(t * 12) % 5) * 40}px)`, opacity: 0.7}} /></div>],
  [END, (lt, t) => <V><Cine t={t} mood="dusk" blur={1.5} cam={kbV(lt, 1.0, 1.2, 6)} bg={<CarForce t={t} lt={lt * 0.4} />} /></V>],
];

export const GtaTrucos5Short: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('gtatrucos5/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((x) => x[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK}>
      {pick(t, SHOTS)}
      {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.12} max={0.5} />)}
      <VBig t={t} at={0.03} until={1.55} a="TRUCOS #5" b="GTA 6" size={150} color="#FFD23F" color2="#FF4FA3" />
      <VBig t={t} at={1.6} until={REC - 0.05} a="NADIE TE LOS" b="HA CONTADO" size={130} color2="#3DF5FF" />
      <VBig t={t} at={REC} until={U1 - 0.05} a="MÓVIL +" b={t > T('lb') - 0.1 ? 'LB + RB' : 'L1 + R1'} size={150} color2="#FF4FA3" />
      <VBig t={t} at={U1} until={DES - 0.05} a="TRUCO 1" b="FOCUS INFINITO" size={130} color="#FFD23F" color2="#3DF5FF" />
      <VBig t={t} at={DES} until={U2 - 0.05} a="🔓 AL TERMINAR" b="LA HISTORIA" size={110} color="#fff" color2="#7BF59A" />
      <VBig t={t} at={U2} until={U3 - 0.05} a="TRUCO 2" b="FUERZA DE COCHE" size={120} color="#FFD23F" color2="#FF7A1A" />
      <VBig t={t} at={U3} until={U4 - 0.05} a="TRUCO 3" b="BOOMAZOOM" size={140} color="#FFD23F" color2="#7BF59A" />
      <VBig t={t} at={U4} until={CAT - 0.05} a="TRUCO 4" b="CALOR EN EL MAPA" size={115} color="#FFD23F" color2="#FF4D6D" />
      <VBig t={t} at={CAT} until={OLD - 0.05} a="EL MÁS LOCO" b="CATACLISMO" size={130} color="#FF4D6D" color2="#FFD23F" />
      <VBig t={t} at={OLD} until={END - 0.05} a="ÚLTIMAS ← →" b="PELÍCULA ANTIGUA" size={110} color2="#E9C46A" />
      <VBig t={t} at={END} a="¿CUÁL VAS" b="A PROBAR?" size={135} color2="#FF4FA3" />
      <ArrowPanel t={t} words={words as any} from={T('infinito') + 0.3} to={DES - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('gente') + 0.2} to={U3 - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('boomazoom') + 0.2} to={U4 - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('mapa') + 0.2} to={CAT - 0.05} />
      <ArrowPanel t={t} words={words as any} from={T('acabara') + 0.2} to={OLD - 0.05} />
      </Dopa>
      <Arrow t={t} at={END + 1} />
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const GtaTrucos5Thumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={3} mood="red" cam={kbV(0, 1.25, 1.25, 1)} bg={<Cataclysm t={3.3} />} /></V>
      <VBig t={1} at={0} a="TRUCOS #5" b="GTA 6" size={180} y={150} color="#FFD23F" color2="#FF4FA3" />
    </AbsoluteFill>
  );
};
