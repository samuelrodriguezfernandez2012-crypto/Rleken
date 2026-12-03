import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, rnd} from '../futuro/kit';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {Dopa, wordTimes} from '../dopa';
import wordsEs from './words.json';

type Wd = {text: string; start_ms: number; end_ms: number};
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const GL = 760; // suelo de bloques
const PX = 60; // pixeles por metro de salto

/** personaje de cuadritos (original) */
export const Blocky: React.FC<{x: number; y: number; s?: number; t: number; air?: number; rot?: number; color?: string; face?: 'happy' | 'wow' | 'scared'}> = ({x, y, s = 1, t, air = 0, rot = 0, color = '#E63946', face = 'happy'}) => {
  const sw = air > 0 ? 0 : Math.sin(t * 8) * 6;
  const arm = air > 0 ? -150 : sw * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <g transform={`rotate(${air > 0 ? -18 : -sw * 1.5} -18 -80)`}><rect x={-34} y={-80} width={32} height={80} fill="#2B2D42" stroke="#111" strokeWidth={4} /></g>
      <g transform={`rotate(${air > 0 ? 18 : sw * 1.5} 18 -80)`}><rect x={2} y={-80} width={32} height={80} fill="#2B2D42" stroke="#111" strokeWidth={4} /></g>
      <rect x={-38} y={-170} width={76} height={92} fill={color} stroke="#111" strokeWidth={4} />
      <rect x={-38} y={-118} width={76} height={10} fill="#111" opacity={0.25} />
      <g transform={`rotate(${arm} -48 -165)`}><rect x={-66} y={-168} width={28} height={84} fill="#F4C095" stroke="#111" strokeWidth={4} /></g>
      <g transform={`rotate(${-arm} 48 -165)`}><rect x={38} y={-168} width={28} height={84} fill="#F4C095" stroke="#111" strokeWidth={4} /></g>
      <rect x={-34} y={-238} width={68} height={68} fill="#F4C095" stroke="#111" strokeWidth={4} />
      <rect x={-34} y={-238} width={68} height={18} fill="#6B4226" />
      <rect x={-20} y={-212} width={10} height={14} fill="#111" />
      <rect x={10} y={-212} width={10} height={14} fill="#111" />
      {face === 'happy' && <path d="M -16 -192 L -16 -186 L 16 -186 L 16 -192" stroke="#111" strokeWidth={5} fill="none" />}
      {face === 'wow' && <rect x={-8} y={-194} width={16} height={16} fill="#111" />}
      {face === 'scared' && <><rect x={-12} y={-192} width={24} height={10} fill="#111" /><rect x={30} y={-230} width={8} height={14} fill="#4CC9F0" /></>}
    </g>
  );
};
/** plataforma de bloques */
const Blocks: React.FC<{x: number; y: number; n: number; top: string; side: string; size?: number}> = ({x, y, n, top, side, size = 80}) => (
  <g>{Array.from({length: n}).map((_, i) => <g key={i} transform={`translate(${x + i * size} ${y})`}>
    <rect width={size} height={size} fill={side} stroke="#111" strokeWidth={3} />
    <rect width={size} height={size * 0.28} fill={top} />
    <rect x={size * 0.15} y={size * 0.45} width={size * 0.18} height={size * 0.18} fill="#000" opacity={0.12} />
  </g>)}</g>
);
type World = 'earth' | 'moon' | 'mars' | 'jupiter' | 'pluto' | 'rock';
const PAL: Record<World, {sky: string; top: string; side: string}> = {
  earth: {sky: '#7cc7ff', top: '#52b788', side: '#8d6e4f'},
  moon: {sky: '#05060f', top: '#c9cdd2', side: '#868b91'},
  mars: {sky: '#d9a066', top: '#c1440e', side: '#8a2f0a'},
  jupiter: {sky: '#e8c39e', top: '#b08968', side: '#7f5539'},
  pluto: {sky: '#0b0f24', top: '#f1e3d3', side: '#b9a48f'},
  rock: {sky: '#02030a', top: '#7d7461', side: '#4a4436'},
};
/** mundo de bloques */
const World: React.FC<{t: number; w: World}> = ({t, w}) => {
  const p = PAL[w];
  return (
    <g>
      <rect width={1920} height={1080} fill={p.sky} />
      {(w === 'moon' || w === 'pluto' || w === 'rock') && Array.from({length: 90}).map((_, i) => <rect key={i} x={rnd(i) * 1920} y={rnd(i + 5) * 700} width={5} height={5} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
      {w === 'earth' && Array.from({length: 5}).map((_, i) => <g key={i} transform={`translate(${((i * 420 + t * 30) % 2300) - 200} ${120 + (i % 3) * 70})`}><rect width={160} height={40} fill="#fff" /><rect x={30} y={-30} width={90} height={30} fill="#fff" /></g>)}
      {w === 'moon' && <g transform="translate(1180 230)"><rect x={-70} y={-70} width={140} height={140} fill="#4361ee" /><rect x={-40} y={-50} width={50} height={40} fill="#52b788" /><rect x={10} y={10} width={50} height={40} fill="#52b788" /></g>}
      {w === 'jupiter' && <g transform="translate(960 150)">{['#d4a373', '#faedcd', '#bc6c25', '#e9edc9', '#a0522d', '#faedcd'].map((c, i) => <rect key={i} x={-600} y={-200 + i * 50} width={1200} height={50} fill={c} />)}<rect x={180} y={60} width={140} height={60} fill="#9c2a15" /></g>}
      {w === 'pluto' && <g transform="translate(1160 260)"><rect x={-60} y={-40} width={50} height={50} fill="#f8f1e7" /><rect x={10} y={-40} width={50} height={50} fill="#f8f1e7" /><rect x={-60} y={10} width={120} height={40} fill="#f8f1e7" /><rect x={-30} y={50} width={60} height={30} fill="#f8f1e7" /></g>}
      {w === 'mars' && Array.from({length: 4}).map((_, i) => <rect key={i} x={i * 520 - 100} y={GL - 160 - (i % 2) * 70} width={420} height={200} fill="#a3471b" opacity={0.6} />)}
      {w === 'rock'
        ? <g><Blocks x={780} y={GL} n={5} top={p.top} side={p.side} /><Blocks x={860} y={GL + 80} n={3} top={p.side} side={p.side} /></g>
        : <Blocks x={0} y={GL} n={25} top={p.top} side={p.side} />}
      {w !== 'rock' && <Blocks x={0} y={GL + 80} n={25} top={p.side} side={p.side} />}
    </g>
  );
};
/** regla de altura */
const Ruler: React.FC<{h: number; max: number; px?: number}> = ({h, max, px: PX = 60}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect x={1040} y={GL - max * PX} width={18} height={max * PX} fill="#fff" opacity={0.5} />
    {Array.from({length: Math.floor(max) + 1}).map((_, i) => <rect key={i} x={1030} y={GL - i * PX - 2} width={38} height={4} fill="#fff" />)}
    <rect x={1020} y={GL - h * PX - 6} width={58} height={12} fill="#FFD23F" />
    <text x={1085} y={GL - h * PX + 18} fontSize={50} fill="#FFD23F" stroke="#111" strokeWidth={6} paintOrder="stroke">{h < 1 ? `${Math.round(h * 100)} cm` : `${h.toFixed(1)} m`}</text>
  </g>
);
/** salto en bucle: h metros, periodo per s */
const jumpY = (t: number, h: number, per = 1.6, PX = 60) => { const p = (t % per) / per; const a = p < 0.85 ? p / 0.85 : 0; return {y: GL - h * PX * 4 * a * (1 - a), air: a > 0.05 && a < 0.95 ? 1 : 0, hNow: h * 4 * a * (1 - a)}; };
const Jumper: React.FC<{t: number; h: number; per?: number; ruler?: boolean; s?: number}> = ({t, h, per = 1.6, ruler = true, s = 1}) => {
  const px = h > 5 ? 38 : 60;
  const j = jumpY(t, h, per, px);
  return <g>{ruler && <Ruler h={j.hNow} max={Math.max(1, h)} px={px} />}<Blocky x={900} y={j.y} s={s} t={t} air={j.air} face={j.air ? 'wow' : 'happy'} /></g>;
};
/** asteroide: el personaje se va flotando */
const Escape: React.FC<{t: number; k: number; robot?: number}> = ({t, k, robot = 0}) => (
  <g>
    <Blocky x={980 + k * 120} y={GL - k * 480} s={1 - k * 0.5} t={t} air={1} rot={k * 220} face="scared" />
    {robot > 0 && <g transform={`translate(${760 + robot * 260} ${GL - 60 - robot * 260}) rotate(${robot * 300}) scale(${1.6 - robot * 0.8})`}>
      <rect x={-40} y={-36} width={80} height={72} fill="#adb5bd" stroke="#111" strokeWidth={4} />
      <rect x={-40} y={-36} width={80} height={14} fill="#4361ee" />
      {[-60, 60].map((x) => <rect key={x} x={x - 6} y={-6} width={12} height={12} fill="#FFD23F" />)}
      <rect x={-4} y={-70} width={8} height={34} fill="#111" />
    </g>}
  </g>
);
/** peso x2,5 */
const Weight: React.FC<{k: number}> = ({k}) => (
  <g transform="translate(960 300)" fontFamily={F} fontWeight={900}>
    <rect x={-170} y={-70} width={340} height={120} fill="#0B0620" stroke="#FF4D6D" strokeWidth={8} />
    <text y={22} textAnchor="middle" fontSize={80} fill="#FF4D6D">PESO x{(1 + 1.5 * k).toFixed(1)}</text>
  </g>
);

export type ObbyTxt = {hook: [string, string]; earth: [string, string]; moon: [string, string]; mars: [string, string]; jup: [string, string]; jup2: [string, string]; pluto: [string, string]; fin: [string, string]; esc: [string, string]; robot: [string, string]; end: [string, string]; thumb: [string, string]};
export type ObbyA = {EAR: number; N1: number; N2: number; N3: number; PES: number; N4: number; N5: number; ALL: number; EST: number; END: number; keys: RegExp};

export const buildObby = (words: Wd[], A: ObbyA, X: ObbyTxt, audio: string, dur: number) => {
  const Caps = makeCaps(words as any, /\d|luna|marte|júpiter|plutón|itokawa|asteroide|espacio|robot|metros?|centímetros|moon|mars|jupiter|pluto|space|meters?|feet/i);
  const {EAR, N1, N2, N3, PES, N4, N5, ALL, EST, END} = A;
  const SHOTS: Shot[] = [
    [0, (lt, t) => <V><Cine t={t} blur={1} mood="future" cam={kbV(lt, 1.4, 1.1, 0.6, 1000, 400)} bg={<World t={t} w="rock" />} hero={<Escape t={t} k={0.25 + lt * 0.8} />} /></V>],
    [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.2, 1.4, 0.6, 960, 650)} bg={<World t={t} w="jupiter" />} hero={<Blocky x={960} y={GL} s={1} t={t} face="scared" />} /></V>],
    [1.2, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.2, 0.6, 960, 420)} bg={<World t={t} w="pluto" />} hero={<Jumper t={t + 0.6} h={7.9} per={1.4} />} /></V>],
    [1.8, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.2, 1.0, 0.6)} bg={<World t={t} w="moon" />} hero={<Jumper t={t + 0.4} h={3} per={1.2} />} /></V>],
    [2.4, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, EAR - 2.4)} bg={<World t={t} w="earth" />} hero={<Blocky x={960} y={GL} t={t} />} /></V>],
    [EAR, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.3, N1 - EAR, 960, 650)} bg={<World t={t} w="earth" />} hero={<Jumper t={lt} h={0.5} per={1.1} />} /></V>],
    [N1, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.15, N2 - N1, 960, 560)} bg={<World t={t} w="moon" />} hero={<Jumper t={lt} h={3} per={2.2} />} /></V>],
    [N2, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, N3 - N2, 960, 620)} bg={<World t={t} w="mars" />} hero={<Jumper t={lt} h={1.3} per={1.4} />} /></V>],
    [N3, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.1, 1.3, PES - N3, 960, 680)} bg={<World t={t} w="jupiter" />} hero={<Jumper t={lt} h={0.2} per={0.9} />} /></V>],
    [PES, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, N4 - PES, 960, 620)} bg={<World t={t} w="jupiter" />} hero={<><g transform={`translate(960 ${GL}) scale(${1 + 0.15 * easeOut(ramp(lt, 0, 0.5))} ${1 - 0.25 * easeOut(ramp(lt, 0, 0.5))}) translate(-960 ${-GL})`}><Blocky x={960} y={GL} t={t} face="scared" /></g></>} /></V>],
    [N4, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.05, N5 - N4, 960, 420)} bg={<World t={t} w="pluto" />} hero={<Jumper t={lt} h={7.9} per={3} s={0.8} />} /></V>],
    [N5, (lt, t) => <V><Cine t={t} blur={1} mood="future" cam={kbV(lt, 1.2, 1.0, ALL - N5, 1000, 640)} bg={<World t={t} w="rock" />} hero={<Blocky x={960} y={GL} t={t} />} /></V>],
    [ALL, (lt, t) => <V><Cine t={t} blur={1} mood="future" cam={kbV(lt, 1.0, 1.1, EST - ALL, 1000, 500)} bg={<World t={t} w="rock" />} hero={<Escape t={t} k={easeOut(ramp(lt, 1.6, EST - ALL))} />} /></V>],
    [EST, (lt, t) => <V><Cine t={t} blur={1} mood="future" cam={kbV(lt, 1.0, 1.2, END - EST, 1000, 500)} bg={<World t={t} w="rock" />} hero={<Escape t={t} k={1} robot={easeOut(ramp(lt, 3.2, END - EST))} />} /></V>],
    [END, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, 6)} bg={<World t={t} w="moon" />} hero={<Jumper t={lt} h={3} per={1.6} ruler={false} />} /></V>],
  ];
  const PUNCH = [...wordTimes(words, /^(luna|moon|marte|mars|júpiter|jupiter|plutón|pluto|itokawa|nunca|never|robot|doble|double)/i), N1, N2, N3, N4, N5];
  const IMPACT = [0, PES + 0.1, ALL + 1.6, EST + 3.2];
  const STICK = [{at: 0.15, e: '😱', x: 120, y: 620}, {at: N1 + 1.2, e: '🌙', x: 780, y: 1180, s: 0.8}, {at: N3 + 1.4, e: '🪨', x: 120, y: 1180, s: 0.8}, {at: PES + 0.3, e: '😵', x: 780, y: 620},
    {at: N4 + 1.4, e: '🚀', x: 120, y: 1180, s: 0.8}, {at: ALL + 2.2, e: '😨', x: 780, y: 620}, {at: EST + 1.2, e: '🤖', x: 120, y: 1180, s: 0.8}, {at: END + 0.3, e: '🤔', x: 780, y: 1180, s: 0.8}];
  const Short: React.FC = () => {
    loadFonts();
    const t = useCurrentFrame() / FPS;
    const big = (at: number, until: number, x: [string, string], size = 130, c = '#fff', c2 = '#FFD23F') => <VBig t={t} at={at} until={until - 0.05} a={x[0]} b={x[1]} size={size} color={c} color2={c2} />;
    return (
      <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
        <Audio src={staticFile(audio)} />
        <Dopa t={t} dur={dur} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#7BF59A">
          {pick(t, SHOTS)}
          {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
          {big(0.03, EAR, X.hook, 135, '#7BF59A', '#FFD23F')}
          {big(EAR, N1, X.earth, 130)}
          {big(N1, N2, X.moon, 140, '#FFD23F', '#fff')}
          {big(N2, N3, X.mars, 140, '#FFD23F', '#FF7A1A')}
          {big(N3, PES, X.jup, 130, '#FFD23F', '#FF4D6D')}
          {big(PES, N4, X.jup2, 130, '#fff', '#FF4D6D')}
          {big(N4, N5, X.pluto, 130, '#FFD23F', '#7FD3FF')}
          {big(N5, ALL, X.fin, 120, '#FF4D6D', '#fff')}
          {big(ALL, EST, X.esc, 120, '#fff', '#FF4D6D')}
          {big(EST, END, X.robot, 120, '#fff', '#FFD23F')}
          {big(END, 1e9, X.end, 125, '#fff', '#7BF59A')}
        </Dopa>
        {t > END + 1 && <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - END) * 8) * 18, fontSize: 150}}>👇</div>}
        <Caps t={t} />
      </AbsoluteFill>
    );
  };
  const Thumb: React.FC = () => {
    loadFonts();
    return (
      <AbsoluteFill>
        <V><Cine t={1} blur={1} mood="future" cam={kbV(0, 1.3, 1.3, 1, 1000, 420)} bg={<World t={1} w="rock" />} hero={<Escape t={1} k={0.6} />} /></V>
        <VBig t={1} at={0} a={X.thumb[0]} b={X.thumb[1]} size={150} y={150} color="#7BF59A" color2="#FFD23F" />
      </AbsoluteFill>
    );
  };
  return {Short, Thumb};
};

const T = makeT(wordsEs as any);
export const DURATION_S = 62;
const R = buildObby(wordsEs as Wd[], {
  EAR: T('tierra') - 0.5, N1: T('nivel'), N2: T('nivel', 2), N3: T('nivel', 3), PES: T('pesas'), N4: T('nivel', 4), N5: T('nivel', 5), ALL: T('allí'), EST: T('esto'), END: T('mundo', 2) - 0.3, keys: /x/,
}, {
  hook: ['OBBY DE', 'GRAVEDAD'], earth: ['TIERRA', 'SALTO: 0,5 M'], moon: ['NIVEL 1 · LUNA', '3 METROS'], mars: ['NIVEL 2 · MARTE', '1,3 METROS'], jup: ['NIVEL 3 · JÚPITER', '20 CM'],
  jup2: ['PESAS', 'x2,5'], pluto: ['NIVEL 4 · PLUTÓN', '8 METROS'], fin: ['NIVEL FINAL', 'ASTEROIDE'], esc: ['SI SALTAS…', 'NO VUELVES'], robot: ['PASÓ DE VERDAD', 'ROBOT JAPONÉS 2005'],
  end: ['¿DÓNDE', 'SALTARÍAS TÚ?'], thumb: ['SALTÉ Y', 'NO VOLVÍ 😱'],
}, 'obby/mezcla.wav', DURATION_S);
export const ObbyShort = R.Short;
export const ObbyThumb = R.Thumb;
