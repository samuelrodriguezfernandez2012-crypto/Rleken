import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {StickmanV2} from '../../StickmanV2';
import {Cine, Flash, kb, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #23» — en un lago helado (datos reales: regla 1-10-1 de Gordon Giesbrecht: ~1 min de choque por frío con jadeo
 *  reflejo, ~10 min de movimiento útil, ~1 h hasta perder el conocimiento; salir por donde se cayó, pataleando en horizontal, y rodar;
 *  Anna Bågenholm, Noruega, 20 may 1999: 80 min atrapada bajo el hielo, parada cardiaca, 13,7 °C, sobrevivió) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|hielo|agua|mata|frío|lago|helado|minuto|minutos|jadeo|ahogas|nades|flota|manos|dedos|salir|patalea|túmbate|rodando|rompe|hora|atrapada|corazón|sobrevivió|cerebro|muerto|oscuridad/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700, WL = 430; // suelo de hielo visto de frente · nivel del agua en corte
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;
const shk = (t: number, a: number) => ({x: Math.sin(t * 61) * a + Math.sin(t * 37) * a * 0.5, y: Math.cos(t * 53) * a * 0.6});

const CAES = T('caes'), LOP = T('y'), CUANTO = T('cuánto'), EXP = T('los'), P1 = T('paso'), JAD = T('tu'), CAB = T('si'), NAD = T('no', 3), FLO = T('flota'),
  P2 = T('paso', 2), SAN = T('la', 2), TIE = T('tienes', 2), VUE = T('vuelve'), PAT = T('patalea'), ROD = T('sal'), PIE = T('si', 2), P3 = T('paso', 3), DES = T('es', 2),
  MUC = T('mucho'), ANNA = T('pero'), COR = T('su'), TEMP = T('su', 2), SOB = T('y', 5), MIS = T('el', 6), ENT = T('entonces'), MAN = T('mañana');

type P = {x: number; y: number; s?: number; t: number; pose?: any; eyes?: any; mouth?: any; rot?: number; color?: string; flip?: boolean};
/** muñeco sin sombra, para el agua */
const Body: React.FC<P> = ({x, y, s = 0.6, pose = POSES.idle, eyes = 'scared', mouth = 'o', rot = 0, color = '#2F6FED', flip}) => <StickmanV2 x={x} y={y} scale={s} color={color} pose={pose} eyes={eyes} mouth={mouth} rotate={rot} flip={flip} />;
const Bubbles: React.FC<{t: number; x: number; y: number; n?: number; w?: number}> = ({t, x, y, n = 16, w = 160}) => (
  <g>{Array.from({length: n}).map((_, i) => { const p = (t * (0.5 + rnd(i) * 0.5) + rnd(i + 3)) % 1; return <circle key={i} cx={x + (rnd(i + 5) - 0.5) * w + Math.sin(t * 5 + i) * 8} cy={Math.max(WL + 8, y - p * (y - WL))} r={5 + rnd(i + 7) * 11} fill="rgba(255,255,255,0.15)" stroke="#e0f7ff" strokeWidth={3} />; })}</g>
);
const Pines: React.FC<{y: number}> = ({y}) => <g>{Array.from({length: 13}).map((_, i) => { const x = 560 + i * 68, h = 120 + rnd(i) * 90; return <g key={i}><polygon points={`${x - 38},${y} ${x + 38},${y} ${x},${y - h}`} fill={i % 2 ? '#2d6a4f' : '#1b4d3e'} /><polygon points={`${x - 16},${y - h * 0.58} ${x + 16},${y - h * 0.58} ${x},${y - h}`} fill="#fff" /></g>; })}</g>;
/** lago en corte: cielo, pinos, placa de hielo con agujero (hx, hw) y agua */
const Cut: React.FC<{t: number; hx?: number; hw?: number; crack?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, hx = 960, hw = 0, crack = 0, children, front}) => (
  <g>
    <rect width={1920} height={WL} fill="#bfe3f7" /><Pines y={WL - 34} />
    <rect y={WL - 6} width={1920} height={1080 - WL + 6} fill="#1273a8" /><rect y={WL + 260} width={1920} height={420} fill="#0b4f7d" />
    {[0, 1, 2, 3].map((i) => <polygon key={i} points={`${640 + i * 180},${WL} ${700 + i * 180},${WL} ${640 + i * 180 + Math.sin(t + i) * 30},1080 ${520 + i * 180},1080`} fill="#fff" opacity={0.06} />)}
    {children}
    {([[0, hx - hw / 2], [hx + hw / 2, 1920]] as number[][]).map(([a, b], i) => <rect key={i} x={a} y={WL - 36} width={Math.max(0, b - a)} height={52} fill="#eefaff" stroke="#7dd3fc" strokeWidth={5} />)}
    {crack > 0 && [-1, 1].map((d) => <path key={d} d={`M ${hx} ${WL - 36} L ${hx + d * 70 * crack} ${WL - 14} L ${hx + d * 120 * crack} ${WL - 30} L ${hx + d * 210 * crack} ${WL + 6} L ${hx + d * 270 * crack} ${WL - 12}`} stroke="#0c4a6e" strokeWidth={8} fill="none" />)}
    {hw > 0 && <path d={`M ${hx - hw / 2} ${WL} ${Array.from({length: 13}).map((_, i) => `L ${hx - hw / 2 + (i * hw) / 12} ${WL + Math.sin(i * 1.3 + t * 7) * 7}`).join(' ')}`} stroke="#e0f7ff" strokeWidth={7} fill="none" />}
    {front}
  </g>
);
/** trozos de hielo saltando */
const Chunks: React.FC<{k: number; x?: number; y?: number}> = ({k, x = 960, y = WL}) => k <= 0 ? null : <g>{Array.from({length: 18}).map((_, i) => { const a = rnd(i + 2) - 0.5; return <polygon key={i} points="-26,-8 6,-20 28,2 4,18 -20,12" fill="#f0fbff" stroke="#38bdf8" strokeWidth={4} transform={`translate(${x + a * 560 * k} ${y - k * (260 + rnd(i) * 260) + k * k * 520}) rotate(${k * 500 * a}) scale(${0.6 + rnd(i + 4)})`} />; })}</g>;
/** superficie del lago vista de frente */
const Lake: React.FC<{hole?: boolean}> = ({hole}) => (
  <g><rect width={1920} height={1080} fill="#bfe3f7" /><path d="M 0 560 L 700 380 L 860 500 L 1060 340 L 1260 520 L 1920 560 Z" fill="#dbeafe" /><Pines y={600} /><rect y={590} width={1920} height={500} fill="#dff4fd" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${600 + i * 190} ${650 + i * 30} l 70 14 l 40 -10 l 60 22`} stroke="#7dd3fc" strokeWidth={5} fill="none" />)}
    {hole && <ellipse cx={960} cy={SY + 10} rx={190} ry={38} fill="#0b4f7d" stroke="#fff" strokeWidth={8} />}</g>
);
/** tarjetas 1 · 10 · 1 */
const Cards: React.FC<{on: number}> = ({on}) => (
  <g fontFamily={F} fontWeight={900} textAnchor="middle"><rect width={1920} height={1080} fill="#0c2a43" />
    {[['1', 'MINUTO', '#4CC9F0'], ['10', 'MINUTOS', '#FFD23F'], ['1', 'HORA', '#FF4D6D']].map(([n, l, c], i) => <g key={i} opacity={i < on ? 1 : 0.15}><rect x={700 + i * 178} y={330} width={164} height={250} rx={22} fill="#12395a" stroke={c} strokeWidth={8} /><text x={782 + i * 178} y={475} fontSize={108} fill={c}>{n}</text><text x={782 + i * 178} y={545} fontSize={27} fill="#fff">{l}</text></g>)}</g>
);
/** mano que se queda sin sangre: k 0 (roja) → 1 (azul), los dedos caen */
const Hand: React.FC<{t: number; k: number; curl: number}> = ({t, k, curl}) => (
  <g><rect width={1920} height={1080} fill="#0c4a6e" />
    <g transform={`translate(${960 + Math.sin(t * 45) * 5 * k} 620)`}>
      <rect x={-62} y={40} width={124} height={420} rx={30} fill="#2F6FED" stroke="#111" strokeWidth={8} />
      {[[-78, -10, -22], [-38, -34, -8], [6, -40, 3], [48, -24, 14]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r + curl * (i % 2 ? 26 : -20)})`}><rect x={-19} y={-190 + curl * 70} width={38} height={210 - curl * 70} rx={19} fill={k > 0.5 ? '#93c5fd' : '#fca5a5'} stroke="#111" strokeWidth={8} /></g>)}
      <g transform={`rotate(${58 + curl * 24})`}><rect x={-12} y={-178} width={40} height={150} rx={20} fill={k > 0.5 ? '#93c5fd' : '#fca5a5'} stroke="#111" strokeWidth={8} /></g>
      <rect x={-100} y={-50} width={180} height={150} rx={52} fill={k > 0.5 ? '#93c5fd' : '#fca5a5'} stroke="#111" strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => { const p = (t * 0.9 + rnd(i)) % 1; return <circle key={i} cx={-50 + rnd(i + 2) * 90} cy={-60 + p * 420} r={12} fill="#dc2626" stroke="#7f1d1d" strokeWidth={3} opacity={k < 1 ? 1 - k * 0.6 : 0.2} />; })}
    </g></g>
);
/** monitor cardiaco: amp 0 = línea plana */
const Ecg: React.FC<{t: number; amp: number; c: string}> = ({t, amp, c}) => (
  <g><rect width={1920} height={1080} fill="#06141f" />{Array.from({length: 12}).map((_, i) => <line key={i} x1={600} x2={1320} y1={160 + i * 50} y2={160 + i * 50} stroke="#123" strokeWidth={3} />)}
    <path d={`M 640 460 ${Array.from({length: 130}).map((_, i) => { const u = (i / 32 - t * 1.4) % 1, v = u < 0 ? u + 1 : u; const h = v > 0.4 && v < 0.46 ? -150 : v >= 0.46 && v < 0.53 ? 90 : 0; return `L ${640 + i * 5} ${460 + h * amp}`; }).join(' ')}`} stroke={c} strokeWidth={11} fill="none" strokeLinejoin="round" /></g>
);
const Thermo: React.FC<{x: number; v: number; label?: boolean}> = ({x, v, label = true}) => { const h = Math.max(20, (v / 40) * 330); return (
  <g><rect x={x - 26} y={200} width={52} height={380} rx={26} fill="#fff" stroke="#111" strokeWidth={7} /><circle cx={x} cy={600} r={46} fill={v < 30 ? '#38bdf8' : '#ef4444'} stroke="#111" strokeWidth={7} /><rect x={x - 13} y={575 - h} width={26} height={h + 10} rx={10} fill={v < 30 ? '#38bdf8' : '#ef4444'} />{label && <Num v={`${v.toFixed(1).replace('.', ',')}°`} x={x} y={175} size={48} c={v < 30 ? '#7dd3fc' : '#fff'} />}</g>); };
const Brain: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(960 400) scale(${1 + Math.sin(t * 5) * 0.02})`}><circle r={230} fill="#38bdf8" opacity={0.25} />
    <path d="M -10 -130 Q -70 -170 -110 -120 Q -170 -110 -160 -50 Q -200 0 -150 50 Q -140 110 -80 105 Q -40 140 -8 100 Z M 10 -130 Q 70 -170 110 -120 Q 170 -110 160 -50 Q 200 0 150 50 Q 140 110 80 105 Q 40 140 8 100 Z" fill="#f9a8d4" stroke="#111" strokeWidth={8} /><path d="M -110 -60 Q -70 -80 -50 -40 M -140 10 Q -90 -10 -60 30 M 110 -60 Q 70 -80 50 -40 M 140 10 Q 90 -10 60 30" stroke="#be185d" strokeWidth={8} fill="none" />
    <polygon points="0,-225 190,-120 215,90 0,215 -215,90 -190,-120" fill="#bae6fd" opacity={0.35} stroke="#e0f7ff" strokeWidth={9} /><path d="M -130 -110 L -70 -145 M -150 -70 L -100 -100" stroke="#fff" strokeWidth={9} /></g>
);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const SHOTS: Shot[] = [
  [0, (lt, t) => { const f = easeOut(ramp(t, 0.55, CAES)); return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.7, 1.4, CAES, 960, 520), ...shk(t, 14)}} bg={<g><rect width={1920} height={1080} fill="#bfe3f7" /><g transform="translate(0 130)"><Cut t={t} hw={f > 0 ? 250 : 0} crack={0.4 + ramp(t, 0, 0.5) * 0.6}><Body t={t} x={960} y={WL - 30 + f * 170} s={0.72} pose={f > 0 ? POSES.armsUp : POSES.scared} mouth="teeth" /></Cut></g></g>} fx={<Chunks y={WL + 130} k={ramp(t, 0.5, 2.1)} />} /></V>; }],
  [CAES, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.25, LOP - CAES, 960, 560), ...shk(t, 6 * (1 - ramp(lt, 0, 1)))}} bg={<Cut t={t} hw={250}><Body t={t} x={960 + Math.sin(t * 6) * 14} y={WL + 230 + easeOut(ramp(lt, 0, 1.5)) * 110} s={0.68} pose={POSES.armsUp} rot={Math.sin(t * 5) * 9} /><Bubbles t={t} x={960} y={WL + 240} n={26} w={260} /></Cut>} hero={t > T('0') ? <Num v="0 °C" size={130} y={250} c="#7dd3fc" /> : null} /></V>],
  [LOP, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.6, 2.2, CUANTO - LOP, 960, 480)} bg={<g><rect width={1920} height={1080} fill="#0b4f7d" /><Body t={t} x={960} y={1010} s={1.7} pose={POSES.headHold} mouth="teeth" /><Bubbles t={t} x={960} y={800} n={20} w={480} /></g>} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, EXP - CUANTO, 960, 520)} bg={<Lake hole />} mid={<Hero x={1130} y={SY + 20} s={0.75} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [EXP, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, P1 - EXP, 960, 450)} bg={<Cards on={t > T('1', 2) ? 3 : t > T('10') ? 2 : t > T('1') ? 1 : 0} />} hero={t < T('1') ? <Num v="LA REGLA" size={84} y={240} c="#fff" /> : <Num v={t > T('1', 2) ? '1 · 10 · 1' : t > T('10') ? '1 · 10' : '1'} size={96} y={240} c="#FFD23F" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.35, JAD - P1), ...shk(t, 5)}} bg={<Cut t={t} hw={320}><Body t={t} x={960} y={WL + 190} s={0.68} pose={POSES.armsUp} mouth="o" /></Cut>} /></V>],
  [JAD, (lt, t) => { const g = Math.abs(Math.sin(t * 7)); return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.5, 1.8, CAB - JAD, 960, 400), ...shk(t, 5)}} bg={<Cut t={t} hw={360}><Body t={t} x={960} y={WL + 205 - g * 14} s={0.78} pose={POSES.scared} mouth="o" />{[0, 1, 2].map((i) => <circle key={i} cx={1040 + i * 46 + g * 26} cy={WL - 90 - i * 26} r={16 + i * 9} fill="#fff" opacity={0.75 - i * 0.18} />)}</Cut>} hero={t > T('jadeo') ? <Num v="¡JADEO!" size={84 + g * 8} y={215} c="#FF4D6D" /> : null} /></V>; }],
  [CAB, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.35, NAD - CAB, 960, 520), ...(t > T('ahogas') ? shk(t, 7) : {})}} bg={<Cut t={t} hw={250}><Body t={t} x={940} y={WL + 330} s={0.72} pose={t > T('ahogas') ? POSES.headHold : POSES.armsUp} eyes={t > T('instante') ? 'closed' : 'scared'} rot={t > T('ahogas') ? 14 : 0} /><Bubbles t={t * (t > T('ahogas') ? 1.6 : 1)} x={940} y={WL + 160} n={t > T('ahogas') ? 34 : 10} w={150} /></Cut>} hero={t > T('ahogas') ? <Num v="TRAGAS AGUA" size={60} y={250} c="#FF4D6D" /> : null} /></V>],
  [NAD, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.3, 1.4, FLO - NAD, 960, 430), ...shk(t, 9)}} bg={<Cut t={t} hw={420}><Body t={t} x={960} y={WL + 190} s={0.68} pose={Math.sin(t * 22) > 0 ? POSES.armsUp : POSES.fly} mouth="teeth" rot={Math.sin(t * 22) * 12} /></Cut>} hero={<g stroke="#FF4D6D" strokeWidth={22} strokeLinecap="round"><line x1={840} y1={260} x2={1080} y2={540} /><line x1={1080} y1={260} x2={840} y2={540} /></g>} /></V>],
  [FLO, (lt, t) => { const b = 0.5 + 0.5 * Math.sin(lt * 3.4); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, P2 - FLO, 960, 420)} bg={<Cut t={t} hw={520}><Body t={t} x={1105} y={WL + 34 + b * 8} s={0.6} pose={POSES.idle} eyes="normal" mouth="flat" rot={-82} /></Cut>} hero={<g><circle cx={960} cy={235} r={52 + b * 44} fill="#7BF59A" opacity={0.35} stroke="#7BF59A" strokeWidth={7} /><Num v={b > 0.5 ? 'INSPIRA' : 'SUELTA'} size={46} y={250} c="#fff" /></g>} /></V>; }],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.35, SAN - P2, 960, 480)} bg={<Hand t={t} k={0} curl={0} />} /></V>],
  [SAN, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, TIE - SAN, 960, 520)} bg={<Hand t={t} k={ramp(t, T('sangre'), T('manos') + 0.2)} curl={easeOut(ramp(t, T('dedos'), T('obedecer')))} />} hero={t > T('dejan') ? <Num v="SIN FUERZA" size={80} y={225} c="#FF4D6D" /> : <Num v="SANGRE ↓" size={80} y={225} c="#fca5a5" />} /></V>],
  [TIE, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.4, VUE - TIE, 960, 420), ...shk(t, 5)}} bg={<Cut t={t} hw={380}><Body t={t} x={960} y={WL + 180} s={0.66} pose={POSES.armsUp} mouth="teeth" /></Cut>} hero={<Num v={clock(600 - lt * 97)} size={130} y={225} c="#FF4D6D" />} /></V>],
  [VUE, (lt, t) => { const go = ramp(t, VUE, T('caíste')); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, PAT - VUE, 960, 430)} bg={<Cut t={t} hx={1010} hw={360}><Body t={t} x={1090 - go * 180} y={WL + 185} s={0.64} pose={POSES.armsUp} eyes="wide" flip />{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={680 + i * 40} cy={WL - 42} rx={14} ry={6} fill="#475569" />)}</Cut>} hero={<g>{t < T('ese', 2) ? <Num v="← POR AQUÍ CAÍSTE" size={48} y={250} x={950} c="#FFD23F" /> : <Num v="✓ AGUANTÓ TU PESO" size={48} y={250} x={955} c="#7BF59A" />}<rect x={650} y={WL - 46} width={176} height={72} fill="none" stroke={t < T('ese', 2) ? '#FFD23F' : '#7BF59A'} strokeWidth={9} rx={10} /></g>} /></V>; }],
  [PAT, (lt, t) => { const k = easeOut(ramp(t, PAT + 0.2, ROD)); return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.4, ROD - PAT, 940, 430), ...shk(t, 5)}} bg={<Cut t={t} hx={1050} hw={340} front={<Body t={t} x={1180 - k * 190} y={WL - 30 + (1 - k) * 60} s={0.62} pose={Math.sin(t * 26) > 0 ? POSES.fly : POSES.idle} mouth="teeth" rot={-80 - (1 - k) * -14} />}>{Array.from({length: 14}).map((_, i) => <circle key={i} cx={1130 + rnd(i) * 110} cy={WL - ((t * 300 + rnd(i + 3) * 160) % 160)} r={7 + rnd(i + 5) * 8} fill="#e0f7ff" />)}</Cut>} hero={<g><Num v="1. PATALEA" size={52} y={170} x={940} c="#7BF59A" />{t > T('túmbate') && <Num v="2. TÚMBATE" size={52} y={235} x={940} c="#7BF59A" />}</g>} /></V>; }],
  [ROD, (lt, t) => { const k = ramp(t, ROD, PIE); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.2, PIE - ROD, 940, 430)} bg={<Cut t={t} hx={1160} hw={240} front={<g transform={`translate(0 ${-34 - Math.abs(Math.sin(k * 12)) * 16})`}><Body t={t} x={1080 - k * 160} y={WL - 6} s={0.6} pose={POSES.idle} eyes="wide" mouth="flat" rot={-90} flip={Math.floor(k * 6) % 2 === 0} /></g>} />} hero={<Num v="3. RUEDA ↺" size={76} y={215} x={950} c="#7BF59A" />} /></V>; }],
  [PIE, (lt, t) => { const R = T('rompe', 2); const f = easeOut(ramp(t, R, P3)); return <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.4, P3 - PIE, 960, 520), ...(t > R ? shk(t, 14) : {})}} bg={<g><rect width={1920} height={1080} fill="#bfe3f7" /><g transform="translate(0 130)"><Cut t={t} hw={f > 0 ? 230 : 0} crack={ramp(t, T('pie'), R)}><Body t={t} x={960} y={WL - 32 + f * 190} s={0.68} pose={f > 0 ? POSES.armsUp : POSES.idle} mouth={f > 0 ? 'teeth' : 'flat'} eyes={f > 0 ? 'scared' : 'normal'} /></Cut></g></g>} hero={t < R ? <Num v="DE PIE ✗" size={86} y={200} c="#FF4D6D" /> : null} fx={<Chunks y={WL + 130} k={ramp(t, R, R + 1.4)} />} /></V>; }],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.35, DES - P3, 960, 480)} bg={<Cut t={t} hw={360}><Body t={t} x={960} y={WL + 190} s={0.66} pose={POSES.shiver ?? POSES.scared} mouth="teeth" /></Cut>} /></V>],
  [DES, (lt, t) => { const k = ramp(t, DES, T('frío', 2)); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, MUC - DES, 960, 430)} bg={<Cut t={t} hw={420}><Body t={t} x={900 + (1 - k) * Math.sin(t * 50) * 4} y={WL + 190 + k * 26} s={0.7} pose={POSES.idle} eyes={k > 0.75 ? 'closed' : 'normal'} mouth="flat" rot={k * 16} /></Cut>} hero={<g><Thermo x={1140} v={37 - k * 8} /><Num v={`${Math.round(k * 60)} MIN`} size={78} y={220} x={880} c="#FFD23F" /></g>} /></V>; }],
  [MUC, (lt, t) => { const k = easeOut(ramp(t, MUC + 0.2, T('cree'))); return <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.12, ANNA - MUC, 960, 460)} bg={<g fontFamily={F} fontWeight={900}><rect width={1920} height={1080} fill="#0c2a43" /><text x={710} y={330} fontSize={38} fill="#cbd5e1">LO QUE CREES</text><rect x={710} y={350} width={50} height={56} rx={12} fill="#FF4D6D" /><text x={710} y={510} fontSize={38} fill="#7BF59A">LA REALIDAD</text><rect x={710} y={530} width={50 + k * 450} height={56} rx={12} fill="#7BF59A" /></g>} hero={<Num v="≈ 1 HORA" size={92} y={240} c="#FFD23F" />} /></V>; }],
  [ANNA, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.3, COR - ANNA, 960, 520)} bg={<Cut t={t}><Body t={t} x={1090} y={WL + 95 + Math.sin(t * 2) * 6} s={0.6} color="#e63946" pose={POSES.idle} eyes={t > T('80') ? 'closed' : 'scared'} mouth="o" rot={-84} /><Bubbles t={t} x={870} y={WL + 90} n={8} w={70} /></Cut>} hero={<g><Num v="NORUEGA · 1999" size={58} y={185} c="#FFD23F" />{t > T('atrapada') && <Num v={`${Math.round(80 * easeOut(ramp(t, T('atrapada'), T('minutos', 2))))} MIN`} size={120} y={320} c="#FF4D6D" />}</g>} /></V>],
  [COR, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, TEMP - COR, 960, 460)} bg={<Ecg t={t} amp={t < T('paró') ? 1 : 0} c={t < T('paró') ? '#7BF59A' : '#FF4D6D'} />} hero={t > T('paró') ? <Num v="♥ 0" size={150} y={300} c="#FF4D6D" /> : null} /></V>],
  [TEMP, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={kbV(lt, 1.0, 1.15, SOB - TEMP, 960, 430)} bg={<rect width={1920} height={1080} fill="#0c4a6e" />} hero={<g><Thermo x={820} v={37 - 23.3 * easeOut(ramp(t, T('bajó'), T('137') + 0.8))} label={false} /><Num v={`${(37 - 23.3 * easeOut(ramp(t, T('bajó'), T('137') + 0.8))).toFixed(1).replace('.', ',')}°`} size={118} x={1050} y={420} c="#7dd3fc" /><Num v="NORMAL: 37°" size={36} x={1050} y={500} /></g>} /></V>],
  [SOB, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.2, MIS - SOB, 960, 460), ...shk(t, 5 * (1 - ramp(lt, 0, 0.6)))}} bg={<Ecg t={t} amp={1} c="#7BF59A" />} hero={<Num v="¡SOBREVIVIÓ!" size={66} y={260} c="#7BF59A" />} /></V>],
  [MIS, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, ENT - MIS, 960, 400)} bg={<rect width={1920} height={1080} fill="#0c4a6e" />} hero={<g><Brain t={t} />{t > T('protegió') && <Num v="FRÍO = PROTEGIDO" size={48} y={685} x={945} c="#7dd3fc" />}</g>} /></V>],
  [ENT, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.4, MAN - ENT, 960, 560)} bg={<Cut t={t}><Body t={t} x={1070} y={WL + 190 + Math.sin(t * 1.6) * 8} s={0.68} pose={POSES.idle} eyes={t > T('muerto') ? 'wide' : 'closed'} mouth="flat" rot={-84} /></Cut>} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(rompe|0|frío|helado|jadeo|ahogas|flota|manos|dedos|salir|patalea|rodando|hora|1999|80|paró|sobrevivió|cerebro|muerto)/i), T('1'), T('10'), T('1', 2), P1, P2, P3];
const IMPACT = [0, 0.55, CAES, T('mata'), T('jadeo'), T('ahogas'), T('rompe', 2), T('80'), T('paró'), T('sobrevivió'), P1, P2, P3];
const STICK = [{at: 0.2, e: '🧊', x: 120, y: 620}, {at: T('0'), e: '🥶', x: 780, y: 1180, s: 0.8}, {at: T('expertos'), e: '🧑‍🔬', x: 780, y: 1180, s: 0.8}, {at: T('respira'), e: '😮‍💨', x: 120, y: 1180, s: 0.8},
  {at: T('dedos'), e: '🖐️', x: 120, y: 1180, s: 0.8}, {at: T('peso'), e: '👣', x: 780, y: 1180, s: 0.8}, {at: T('paró'), e: '💔', x: 780, y: 1180, s: 0.8}, {at: T('sobrevivió'), e: '🙌', x: 120, y: 1180, s: 0.8}];

export const LagoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#0b4f7d', overflow: 'hidden'}}>
      <Audio src={staticFile('lago/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#38bdf8">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={CAES - 0.05} a="¡CRAC!" b="CAES AL AGUA" size={115} color2="#7dd3fc" />
        <VBig t={t} at={LOP} until={CUANTO - 0.05} a="LO QUE TE MATA" b="NO ES EL FRÍO" size={94} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={EXP - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UN LAGO HELADO?" size={82} color2="#FFD23F" />
        <VBig t={t} at={P1} until={JAD - 0.05} a="PASO 1" b="1 MINUTO" size={125} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={SAN - 0.05} a="PASO 2" b="10 MINUTOS" size={118} color2="#FFD23F" />
        <VBig t={t} at={P3} until={DES - 0.05} a="PASO 3" b="1 HORA" size={125} color2="#FF4D6D" />
        <VBig t={t} at={ENT} until={MAN - 0.05} a="¿CUÁNDO ESTÁS" b="MUERTO DE VERDAD?" size={86} color2="#FF4D6D" />
        <SerieTag t={t} ep={23} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={23} next="¿EN LA OSCURIDAD TOTAL?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#050507" />
        <path d="M 0 0 H 760 V 90 L 690 60 L 640 130 L 560 50 L 470 110 L 380 40 L 290 120 L 200 55 L 120 140 L 60 60 L 0 110 Z" fill="#1c1917" /><path d="M 0 560 V 470 L 160 500 L 330 480 L 520 505 L 760 470 V 560 Z" fill="#1c1917" />
        {[[380, 300, 1], [150, 230, 0.55], [620, 250, 0.7], [560, 400, 0.45]].map(([x, y, s], i) => { const b = Math.sin(t * 1.7 + i * 2) > 0.93 ? 0.1 : 1; return <g key={i} transform={`translate(${x} ${y}) scale(${s} ${s * b})`}>{[-42, 42].map((d) => <g key={d}><ellipse cx={d} rx={30} ry={34} fill={i ? '#facc15' : '#fff'} /><circle cx={d + Math.sin(t * 2) * 8} r={12} fill="#000" /></g>)}</g>; })}</svg></FollowCard>
    </AbsoluteFill>
  );
};

export const LagoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="day" cam={kbV(0, 1.6, 1.6, 1, 960, 440)} bg={<Cut t={1} hw={280}><Body t={1} x={960} y={WL + 200} s={0.85} pose={POSES.armsUp} mouth="teeth" /></Cut>} fx={<Chunks k={0.45} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UN" b="LAGO HELADO? #23" size={72} y={180} color2="#FF4D6D" />
    </AbsoluteFill>
  );
};
