import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, NPC, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {Sunset} from '../gta19/Main';
import {PINK, CYAN, YEL, F, DARK, ClubSign} from '../gtakit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

const T = makeT(words as any);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
export const DURATION_S = 60;
const Caps = makeCaps(words as any, /\d|gta|secretos|vice|portal|malibu|playstation|mario|gorras|scarface|little|friend|pizza|tortugas|asesina|karen/i);

const U1 = T('uno'), RES = T('resuelves'), U2 = T('dos'), TE = T('te'), U3 = T('tres'), LIT = T('little'), U4 = T('cuatro'), U5 = T('cinco', 2), LA = T('la', 6), END = T('cuál');

/** 12 subestaciones que se encienden */
const Subs: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    {Array.from({length: 12}).map((_, i) => { const on = i < Math.floor(k * 12.99); const x = 740 + (i % 4) * 150, y = 430 + Math.floor(i / 4) * 150; return (
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect x={-55} y={-55} width={110} height={110} rx={16} fill={on ? '#1b2a4a' : '#151022'} stroke={on ? CYAN : '#444'} strokeWidth={6} style={{filter: on ? `drop-shadow(0 0 14px ${CYAN})` : undefined}} />
        <path d="M 8 -38 L -22 6 L 0 6 L -8 38 L 24 -8 L 2 -8 Z" fill={on ? YEL : '#333'} />
      </g>
    ); })}
    <text x={960} y={930} textAnchor="middle" fontSize={70} fill="#fff" stroke="#111" strokeWidth={7} paintOrder="stroke">{Math.min(12, Math.floor(k * 12.99))}/12</text>
  </g>
);
/** portal */
const Portal: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g transform={`translate(960 520) scale(${0.3 + 0.7 * k})`}>
    {Array.from({length: 8}).map((_, i) => <ellipse key={i} rx={260 - i * 28} ry={330 - i * 36} fill="none" stroke={i % 2 ? PINK : CYAN} strokeWidth={14} opacity={0.85} transform={`rotate(${t * (60 + i * 20) * (i % 2 ? 1 : -1)})`} strokeDasharray="60 30" />)}
    <ellipse rx={60} ry={80} fill="#fff" opacity={0.7 + 0.3 * Math.sin(t * 10)} />
  </g>
);
/** club con graficos de PS2 (pixelado) */
const Ps2Club: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#1b0b3a" />
    <g style={{imageRendering: 'pixelated'}}>
      {Array.from({length: 24}).map((_, i) => <rect key={i} x={Math.floor(rnd(i) * 24) * 80} y={Math.floor(rnd(i + 4) * 6) * 80} width={80} height={80} fill={['#ff4fa3', '#3df5ff', '#ffd23f'][i % 3]} opacity={0.15 + 0.15 * Math.sin(t * 4 + i)} />)}
      <rect x={640} y={GY - 360} width={640} height={360} fill="#2a1450" />
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={640 + i * 80} y={GY - 360} width={80} height={40} fill={i % 2 ? '#ff4fa3' : '#3df5ff'} />)}
      <rect x={880} y={GY - 160} width={160} height={160} fill="#111" />
      <rect y={GY} width={1920} height={200} fill="#3a2a5a" />
    </g>
    <text x={960} y={GY - 230} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={PINK} style={{filter: `drop-shadow(0 0 16px ${PINK})`}}>MALIBU</text>
    {Array.from({length: 40}).map((_, i) => <rect key={i} x={0} y={i * 27} width={1920} height={3} fill="#000" opacity={0.25} />)}
  </g>
);
/** bloque invisible y gorras */
const Block: React.FC<{t: number; hit: number; caps: number}> = ({t, hit, caps}) => {
  const bump = hit > 0 && hit < 1 ? Math.sin(hit * Math.PI) * 40 : 0;
  return (
    <g>
      <rect x={640} y={GY - 40} width={640} height={80} fill="#7d5ba6" />
      <g transform={`translate(960 ${480 - bump})`} opacity={hit > 0 ? 1 : 0.15}>
        <rect x={-70} y={-70} width={140} height={140} rx={14} fill={YEL} stroke="#111" strokeWidth={8} />
        <text y={40} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill="#b5651d">!</text>
      </g>
      {caps > 0 && [['J', '#e63946', -130], ['L', '#2a9d8f', 130]].map(([l, c, dx], i) => <g key={i} transform={`translate(${960 + (dx as number) * caps} ${400 - caps * 60}) scale(${caps})`}>
        <path d="M -70 20 Q -70 -60 0 -60 Q 70 -60 70 20 Z" fill={c as string} stroke="#111" strokeWidth={6} />
        <path d="M -70 20 L 110 20 Q 110 40 -70 38 Z" fill={c as string} stroke="#111" strokeWidth={6} />
        <circle cy={-20} r={26} fill="#fff" /><text y={-8} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={c as string}>{l}</text>
      </g>)}
    </g>
  );
};
/** puerta de motel */
const Motel: React.FC<{t: number; open: number}> = ({t, open}) => (
  <g>
    <rect width={1920} height={1080} fill="#ffd6a5" />
    <rect x={600} y={340} width={720} height={GY - 340} fill="#e76f51" />
    <rect x={640} y={360} width={640} height={100} rx={16} fill="#264653" />
    <text x={960} y={432} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={64} fill={YEL}>SUNLITE MOTEL</text>
    <rect x={860} y={540} width={200} height={GY - 540} fill="#111" />
    <g transform={`translate(860 540) scale(${1 - open * 0.85} 1)`}><rect width={200} height={GY - 540} fill="#f4a261" stroke="#111" strokeWidth={6} /><circle cx={170} cy={(GY - 540) / 2} r={10} fill={YEL} /></g>
    <text x={960} y={520} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#fff" stroke="#111" strokeWidth={6} paintOrder="stroke">12:00</text>
    <rect y={GY} width={1920} height={200} fill="#6c757d" />
  </g>
);
/** arma unica */
const Gun: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g transform={`translate(960 500) scale(${0.4 + 0.6 * k}) rotate(${Math.sin(t * 2) * 6})`} style={{filter: `drop-shadow(0 0 ${30 * k}px ${YEL})`}}>
    <rect x={-260} y={-40} width={420} height={70} rx={10} fill="#343a40" stroke="#111" strokeWidth={6} />
    <rect x={160} y={-30} width={120} height={50} rx={8} fill="#212529" />
    <path d="M -120 30 L -60 30 L -90 170 L -160 170 Z" fill="#7f5539" stroke="#111" strokeWidth={6} />
    <rect x={-40} y={30} width={60} height={110} rx={10} fill="#495057" stroke="#111" strokeWidth={6} />
    <rect x={-240} y={-80} width={160} height={40} rx={8} fill="#495057" />
  </g>
);
/** alcantarilla con pizzas y 4 caparazones */
const Sewer: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#1e2b22" />
    <path d="M 500 1080 L 500 300 Q 960 60 1420 300 L 1420 1080 Z" fill="#2d3a2e" stroke="#111" strokeWidth={10} />
    {Array.from({length: 10}).map((_, i) => <line key={i} x1={500} y1={360 + i * 70} x2={1420} y2={360 + i * 70} stroke="#3b4a3c" strokeWidth={6} />)}
    <rect x={500} y={GY + 40} width={920} height={60} fill="#52b788" opacity={0.7} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${700 + i * 40} ${GY - i * 26}) rotate(${-6 + i * 5})`}><rect width={180} height={26} fill="#f1faee" stroke="#111" strokeWidth={4} /><rect x={50} y={4} width={80} height={18} fill="#e63946" /></g>)}
    {['#457b9d', '#e63946', '#9d4edd', '#f4a261'].map((c, i) => <g key={i} transform={`translate(${1000 + i * 90} ${GY - 10 - Math.abs(Math.sin(t * 4 + i)) * 20 * k}) scale(${k})`}>
      <ellipse rx={40} ry={30} fill="#40916c" stroke="#111" strokeWidth={5} /><path d="M -30 -6 L 30 -6 M -24 8 L 24 8" stroke="#1b4332" strokeWidth={4} /><rect x={-40} y={-30} width={80} height={10} fill={c} />
    </g>)}
  </g>
);
/** vecindario con normas y asesina */
const Hoa: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#8ecae6" />
    <rect y={GY} width={1920} height={200} fill="#52b788" />
    {[640, 1100].map((x, i) => <g key={i}><rect x={x} y={GY - 230} width={220} height={230} fill={i ? '#ffb4a2' : '#f1faee'} stroke="#111" strokeWidth={6} /><path d={`M ${x - 20} ${GY - 230} L ${x + 110} ${GY - 330} L ${x + 240} ${GY - 230} Z`} fill="#6d6875" stroke="#111" strokeWidth={6} /></g>)}
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={600 + i * 50} y={GY - 70} width={14} height={70} fill="#fff" stroke="#111" strokeWidth={3} />)}
    <g transform="translate(960 260)" opacity={k}><rect x={-230} y={-60} width={460} height={110} rx={10} fill="#fff" stroke="#111" strokeWidth={6} /><text y={12} textAnchor="middle" fontSize={40} fill="#E63946">NORMAS DE LA COMUNIDAD</text></g>
    <g style={{filter: `drop-shadow(0 0 ${12 * k}px #ff0000)`}}><NPC x={960} y={GY + 20} s={1.1} t={t} color="#6d597a" hairBun pose={POSES.point} eyes="evil" mouth="grin" /></g>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.5, 1.2, 0.6, 960, 600)}} bg={<Hoa t={t} k={1} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.3, 1.1, 0.6)} bg={DARK} hero={<Portal t={t} k={1} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.3, 0.6)} bg={<Ps2Club t={t} />} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.0, 0.6, 960, 700)} bg={<Sewer t={t} k={1} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} mood="dusk" cam={kbV(lt, 1.1, 1.3, U1 - 2.4)} bg={<Sunset t={t} scroll={t * 40} />} hero={<Block t={t} hit={0.5} caps={1} />} /></V>],
  [U1, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.2, RES - U1)} bg={DARK} hero={<Portal t={t} k={easeOut(ramp(lt, 0.3, 1.5))} />} /></V>],
  [RES, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.15, T('y') - RES)} bg={DARK} hero={<Subs t={t} k={ramp(t, T('12') - 0.2, T('y') - 0.1)} />} /></V>],
  [T('y'), (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, U2 - T('y'))} bg={<Ps2Club t={t} />} hero={<Hero x={960} y={GY + 20} s={1.1} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />} /></V>],
  [U2, (lt, t) => { const h = ramp(t, T('golpea') - 0.1, T('golpea') + 0.4); const jy = t < T('golpea') ? ramp(t, T('salta'), T('golpea')) : 1 - ramp(t, T('golpea'), T('golpea') + 0.5); return <V><Cine t={t} mood="dusk" cam={kbV(lt, 1.0, 1.15, TE - U2)} bg={<Sunset t={t} scroll={0} />} hero={<><Block t={t} hit={h} caps={0} /><Hero x={960} y={GY - 40 - jy * 120} s={0.9} t={t} pose={jy > 0.1 ? POSES.armsUp : POSES.idle} eyes="wide" mouth="o" /></>} /></V>; }],
  [TE, (lt, t) => <V><Cine t={t} mood="dusk" cam={kbV(lt, 1.0, 1.2, U3 - TE)} bg={<Sunset t={t} scroll={0} />} hero={<><Block t={t} hit={1} caps={easeOut(ramp(lt, 0, 0.7))} /><Hero x={960} y={GY - 40} s={0.9} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" /></>} /></V>],
  [U3, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, LIT - U3, 960, 560)} bg={<Motel t={t} open={easeOut(ramp(t, T('entra'), T('entra') + 1))} />} /></V>],
  [LIT, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.15, U4 - LIT)} bg={DARK} hero={<Gun t={t} k={easeOut(ramp(lt, 0, 0.5))} />} /></V>],
  [U4, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, U5 - U4, 960, 700)} bg={<Sewer t={t} k={easeOut(ramp(t, T('tortugas') - 0.6, T('tortugas') + 0.2))} />} /></V>],
  [U5, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, END - U5, 960, 560)} bg={<Hoa t={t} k={easeOut(ramp(t, T('normas') - 0.3, T('normas') + 0.3))} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} mood="future" cam={kbV(lt, 1.0, 1.2, 6)} bg={DARK} hero={<Portal t={t} k={1} />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(portal|2002|12|malibu|playstation|mario|gorras|scarface|little|pizza|tortugas|asesina|karen)/i), U1, U2, U3, U4, U5];
const IMPACT = [0, T('golpea'), LIT, T('karen')];
const STICK = [{at: 0.2, e: '🔪', x: 780, y: 620, s: 0.8}, {at: T('2002'), e: '🕹️', x: 120, y: 1180, s: 0.8}, {at: T('golpea'), e: '⭐', x: 780, y: 620},
  {at: LIT + 0.2, e: '🔥', x: 120, y: 620}, {at: T('pizza'), e: '🍕', x: 780, y: 1180, s: 0.8}, {at: T('tortugas'), e: '🐢', x: 120, y: 1180, s: 0.8}, {at: T('karen'), e: '😱', x: 780, y: 620}];

export const GtaSecretos2Short: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const big = (at: number, until: number, a: string, b: string, size = 130, c = '#FFD23F', c2 = '#FF4FA3') => <VBig t={t} at={at} until={until - 0.05} a={a} b={b} size={size} color={c} color2={c2} />;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('gtasecretos2/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK}>
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        {big(0.03, U1, '5 SECRETOS NUEVOS', 'DE GTA 6', 110)}
        {big(U1, T('y'), 'SECRETO 1', 'PORTAL A 2002', 125, '#FFD23F', '#3DF5FF')}
        {big(T('y'), U2, 'CLUB MALIBU', 'GRÁFICOS DE PS2', 115, '#FF4FA3', '#fff')}
        {big(U2, TE, 'SECRETO 2', 'BLOQUE INVISIBLE', 115)}
        {big(TE, U3, 'GORRAS', 'J Y L', 150, '#fff', '#FFD23F')}
        {big(U3, LIT, 'SECRETO 3', 'GUIÑO A SCARFACE', 115)}
        {big(LIT, U4, 'ARMA ÚNICA', 'LITTLE FRIEND', 125, '#fff', '#FFD23F')}
        {big(U4, U5, 'SECRETO 4', 'PIZZA Y 4 TORTUGAS', 110, '#FFD23F', '#7BF59A')}
        {big(U5, END, 'SECRETO 5', 'KILLER KAREN', 130, '#FFD23F', '#FF4D6D')}
        {big(END, 1e9, '¿CUÁL VAS', 'A BUSCAR?', 135, '#fff', '#FF4FA3')}
      </Dopa>
      {t > END + 1 && <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - END) * 8) * 18, fontSize: 150}}>👇</div>}
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const GtaSecretos2Thumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="night" cam={kbV(0, 1.3, 1.3, 1)} bg={<Ps2Club t={1} />} hero={<Portal t={1} k={0.7} />} /></V>
      <VBig t={1} at={0} a="SECRETOS #2" b="GTA 6" size={170} y={150} color="#FFD23F" color2="#FF4FA3" />
    </AbsoluteFill>
  );
};
