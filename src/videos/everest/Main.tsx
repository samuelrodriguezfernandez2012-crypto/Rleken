import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import words from './words.json';

export const DURATION_S = 74;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|everest|metros|oxígeno|tercio|minutos|conocimiento|muerte|muriendo|cerebro|pulmones|líquido|frío|viento|personas|fósiles|marinos|mar/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const shake = (t: number, k: number) => ({x: Math.sin(t * 61) * k, y: Math.cos(t * 53) * k * 0.6});
const F = 'Montserrat';

const EST = T('estás'), P1 = T('paso'), SI = T('si'), P2 = T('paso', 2), TU = T('tu'), CER = T('cerebro') - 0.2, P3 = T('paso', 3), MAS = T('más', 2),
  FOS = T('y', 4), FONDO = T('punto', 2), END = T('tú'), MAN = T('mañana');

/** el Everest; storm 0..1, sea 0..1 = el mar cubre la cima (pasado) */
const Peak: React.FC<{t: number; storm?: number; sea?: number; zone?: number; who?: React.ReactNode}> = ({t, storm = 0, sea = 0, zone = 0, who}) => (
  <g>
    <rect width={1920} height={1080} fill={sea > 0.5 ? '#0b4f6c' : storm > 0.5 ? '#3d4a5c' : '#4f7cac'} />
    {sea < 0.5 && Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 9) * 400} r={2} fill="#fff" opacity={0.4} />)}
    <g transform="translate(0 200)"><path d="M 200 1080 L 700 520 L 820 600 L 960 300 L 1100 560 L 1250 470 L 1720 1080 Z" fill="#5b6470" />
    <path d="M 870 500 L 960 300 L 1050 500 L 1010 470 L 960 520 L 920 460 Z" fill="#f8f9fa" />
    <path d="M 640 590 L 700 520 L 760 580 L 720 570 Z" fill="#f8f9fa" />
    <path d="M 1190 540 L 1250 470 L 1320 560 L 1260 540 Z" fill="#f8f9fa" />
    {/* banderas de oracion */}
    <path d={`M 960 300 Q 1040 ${320 + Math.sin(t * 6) * 8} 1110 360`} stroke="#111" strokeWidth={3} fill="none" />
    {['#4361ee', '#fff', '#e63946', '#2a9d8f', '#ffd23f'].map((c, i) => <rect key={i} x={975 + i * 26} y={306 + i * 10 + Math.sin(t * 6 + i) * 4} width={18} height={22} fill={c} transform={`rotate(${Math.sin(t * 8 + i) * 12} ${984 + i * 26} ${306 + i * 10})`} />)}
    </g>
    {who}
    {zone > 0 && <g opacity={zone} transform="translate(0 200)"><path d="M 600 640 L 1320 640" stroke="#FF4D6D" strokeWidth={8} strokeDasharray="30 18" /><rect x={600} y={260} width={720} height={380} fill="#FF4D6D" opacity={0.18} /></g>}
    {storm > 0 && Array.from({length: Math.round(140 * storm)}).map((_, i) => { const x = ((rnd(i) * 2300 + t * 1500) % 2300) - 190; const y = (rnd(i + 3) * 1080 + t * 160) % 1080; return <line key={i} x1={x} y1={y} x2={x + 50 * storm} y2={y + 8} stroke="#fff" strokeWidth={4} opacity={0.8} strokeLinecap="round" />; })}
    {sea > 0 && <g opacity={sea}>
      <rect width={1920} height={1080} fill="#1d6fa3" opacity={0.55} />
      {Array.from({length: 7}).map((_, i) => { const x = ((i * 330 + t * 120 * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 140; const y = 180 + i * 90; return <g key={i} transform={`translate(${x} ${y}) scale(${i % 2 ? 1 : -1} 1)`}><ellipse rx={40} ry={18} fill={['#ffb703', '#fb8500', '#8ecae6'][i % 3]} /><path d="M -38 0 L -66 -18 L -66 18 Z" fill={['#ffb703', '#fb8500', '#8ecae6'][i % 3]} /><circle cx={22} cy={-4} r={4} fill="#111" /></g>; })}
      {Array.from({length: 18}).map((_, i) => { const p = (t * 0.4 + rnd(i)) % 1; return <circle key={i} cx={300 + rnd(i + 2) * 1300} cy={1000 - p * 1000} r={6 + rnd(i) * 8} fill="none" stroke="#bde0fe" strokeWidth={3} opacity={1 - p} />; })}
    </g>}
  </g>
);
/** altimetro */
const Alt: React.FC<{v: number; c?: string}> = ({v, c = '#fff'}) => (
  <g transform="translate(960 950)" fontFamily={F} fontWeight={900}>
    <rect x={-250} y={-80} width={500} height={130} rx={30} fill="#0B0620" stroke={c} strokeWidth={8} />
    <text y={20} textAnchor="middle" fontSize={84} fill={c}>{Math.round(v).toLocaleString('es-ES')} m</text>
  </g>
);
/** pulmones con el oxigeno que queda (k = fraccion) */
const Lungs: React.FC<{k: number; fluid?: number}> = ({k, fluid = 0}) => (
  <g transform="translate(960 560) scale(0.85)" fontFamily={F} fontWeight={900}>
    <rect x={-14} y={-260} width={28} height={140} fill="#e5989b" />
    {[-1, 1].map((s) => <g key={s}>
      <clipPath id={`lu${s}`}><path d={`M ${s * 30} -140 Q ${s * 230} -190 ${s * 230} 40 Q ${s * 220} 230 ${s * 60} 200 Q ${s * 20} 60 ${s * 30} -140 Z`} /></clipPath>
      <path d={`M ${s * 30} -140 Q ${s * 230} -190 ${s * 230} 40 Q ${s * 220} 230 ${s * 60} 200 Q ${s * 20} 60 ${s * 30} -140 Z`} fill="#3a0d14" stroke="#111" strokeWidth={8} />
      <rect clipPath={`url(#lu${s})`} x={s > 0 ? 0 : -260} y={210 - 360 * k} width={260} height={400} fill="#ff8fa3" />
      {fluid > 0 && <rect clipPath={`url(#lu${s})`} x={s > 0 ? 0 : -260} y={210 - 200 * fluid} width={260} height={400} fill="#4CC9F0" opacity={0.85} />}
    </g>)}
    <text y={460} textAnchor="middle" fontSize={90} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">O₂ {Math.round(100 * k)}%</text>
  </g>
);
/** cuenta atras de consciencia */
const Countdown: React.FC<{s: number}> = ({s}) => (
  <g transform="translate(960 540) scale(0.9)" fontFamily={F} fontWeight={900}>
    <circle r={210} fill="#0B0620" stroke="#FF4D6D" strokeWidth={12} />
    <path d={`M 0 -210 A 210 210 0 ${s / 120 > 0.5 ? 1 : 0} 1 ${Math.sin((s / 120) * Math.PI * 2) * 210} ${-Math.cos((s / 120) * Math.PI * 2) * 210}`} stroke="#FFD23F" strokeWidth={18} fill="none" />
    <text y={40} textAnchor="middle" fontSize={130} fill="#fff">{Math.floor(s / 60)}:{String(Math.floor(s % 60)).padStart(2, '0')}</text>
  </g>
);
/** cerebro con liquido */
const BrainFluid: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g transform="translate(960 500)">
    <clipPath id="brc"><path d="M -200 40 Q -230 -150 -60 -180 Q 0 -230 80 -180 Q 230 -160 210 20 Q 220 160 60 150 Q 0 200 -70 150 Q -220 160 -200 40 Z" /></clipPath>
    <path d="M -200 40 Q -230 -150 -60 -180 Q 0 -230 80 -180 Q 230 -160 210 20 Q 220 160 60 150 Q 0 200 -70 150 Q -220 160 -200 40 Z" fill="#ffafcc" stroke="#111" strokeWidth={8} />
    {[-120, -40, 40, 120].map((x, i) => <path key={i} d={`M ${x} -150 q 30 60 -10 120 q -30 60 10 120`} stroke="#c9184a" strokeWidth={6} fill="none" opacity={0.6} />)}
    <rect clipPath="url(#brc)" x={-240} y={200 - 400 * k} width={480} height={400} fill="#4CC9F0" opacity={0.65} />
    {k > 0.2 && Array.from({length: 6}).map((_, i) => { const p = (t * 0.6 + i / 6) % 1; return <circle key={i} cx={-150 + i * 60} cy={160 - p * 300 * k} r={8} fill="#fff" opacity={0.6} clipPath="url(#brc)" />; })}
  </g>
);
/** termometro + viento */
const Cold: React.FC<{v: number; w: number}> = ({v, w}) => (
  <g fontFamily={F} fontWeight={900}>
    <g transform="translate(860 60)">
      <rect x={-45} y={260} width={90} height={380} rx={45} fill="#eef4fa" stroke="#111" strokeWidth={8} />
      <circle cx={0} cy={670} r={72} fill="#4CC9F0" stroke="#111" strokeWidth={8} />
      <rect x={-24} y={280 + 360 * (1 - Math.max(0, (v + 40) / 70))} width={48} height={360 * Math.max(0, (v + 40) / 70) + 40} rx={24} fill="#4CC9F0" />
      <text y={890} textAnchor="middle" fontSize={70} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">{Math.round(v)} °C</text>
    </g>
    <text x={1130} y={500} textAnchor="middle" fontSize={88} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">{Math.round(w)}</text>
    <text x={1130} y={560} textAnchor="middle" fontSize={40} fill="#ddd" stroke="#111" strokeWidth={6} paintOrder="stroke">KM/H</text>
  </g>
);
/** cuadricula de personas */
const People: React.FC<{k: number}> = ({k}) => {
  const n = Math.round(300 * k);
  return (
    <g>
      {Array.from({length: 300}).map((_, i) => { const x = 690 + (i % 25) * 22, y = 330 + Math.floor(i / 25) * 34; return <g key={i} opacity={i < n ? 1 : 0.12} transform={`translate(${x} ${y})`}><circle r={6} fill={i < n ? '#FF4D6D' : '#fff'} /><rect x={-5} y={7} width={10} height={16} rx={3} fill={i < n ? '#FF4D6D' : '#fff'} /></g>; })}
      <text x={960} y={940} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">+{n}</text>
    </g>
  );
};
/** roca con fosiles */
const Fossil: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#8a8172" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M 0 ${120 + i * 80} Q 960 ${100 + i * 80 + Math.sin(i) * 30} 1920 ${130 + i * 80}`} stroke="#6f675b" strokeWidth={10} fill="none" />)}
    <g transform="translate(860 470)" opacity={k} style={{filter: `drop-shadow(0 0 ${20 * k}px #FFD23F)`}}>
      {Array.from({length: 26}).map((_, i) => { const a = i * 0.55, r = 8 + i * 5.5; return <circle key={i} cx={Math.cos(a) * r * 0.6} cy={Math.sin(a) * r * 0.6} r={r * 0.25} fill="none" stroke="#f1e3c8" strokeWidth={6} />; })}
    </g>
    <g transform="translate(1120 560) rotate(-20)" opacity={k} style={{filter: `drop-shadow(0 0 ${20 * k}px #FFD23F)`}}>
      <ellipse rx={70} ry={110} fill="none" stroke="#f1e3c8" strokeWidth={8} />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={-60} y1={-80 + i * 22} x2={60} y2={-80 + i * 22} stroke="#f1e3c8" strokeWidth={5} />)}
      <line x1={0} y1={-110} x2={0} y2={110} stroke="#f1e3c8" strokeWidth={6} />
    </g>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={{...kbV(lt, 1.6, 1.4, 0.6, 960, 520), ...shake(t, 9 - lt * 10)}} bg={<Peak t={t} storm={1} who={<Hero x={960} y={505} s={0.6} t={t} pose={POSES.scared} eyes="wide" mouth="o" />} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.3, 1.1, 0.6)} bg={<Fossil t={t} k={1} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} mood="red" cam={{...kbV(lt, 1.0, 1.3, 0.6), ...shake(t, 4)}} bg={<rect width={1920} height={1080} fill="#14060a" />} hero={<Lungs k={0.33} />} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.2, 1.4, 0.6, 960, 450)} bg={<Peak t={t} zone={1} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.1, 1.3, 1.4)} bg={<Peak t={t} sea={1} />} /></V>],
  [EST, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.0, 1.4, P1 - EST, 960, 520)} bg={<Peak t={t} storm={0.3} who={<Hero x={960} y={505} s={0.6} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" />} />} hero={<><Alt v={8849 * easeOut(ramp(t, EST + 0.2, T('metros') + 0.3))} /></>} /></V>],
  [P1, (lt, t) => <V><Cine t={t} mood="cold" cam={kbV(lt, 1.0, 1.15, SI - P1)} bg={<rect width={1920} height={1080} fill="#14060a" />} hero={<Lungs k={1 - 0.67 * easeOut(ramp(t, T('solo') - 0.2, T('tercio') + 0.4))} />} /></V>],
  [SI, (lt, t) => { const s = 120 - 120 * ramp(t, T('tendrías'), P2 - 0.3); const d = ramp(t, T('perder'), P2); return <V><Cine t={t} mood="red" cam={{...kbV(lt, 1.0, 1.2, P2 - SI), ...shake(t, d * 4)}} bg={<rect width={1920} height={1080} fill="#14060a" />} hero={<Countdown s={s} />} fx={<rect width={1920} height={1080} fill="#000" opacity={d * 0.6} />} /></V>; }],
  [P2, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.0, 1.25, TU - P2, 960, 450)} bg={<Peak t={t} zone={easeOut(ramp(t, T('8.000') - 0.2, T('muerte') + 0.3))} />} hero={<Alt v={8000} c="#FF4D6D" />} /></V>],
  [TU, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.1, 1.3, CER - TU, 960, 600)} bg={<Peak t={t} zone={1} storm={0.3} />} hero={<g style={{filter: `saturate(${1 - lt * 0.25})`}}><Hero x={960} y={GY + 20} s={1.3} t={t} pose={POSES.headHold} eyes="closed" mouth="frown" /></g>} /></V>],
  [CER, (lt, t) => <V><Cine t={t} mood="cold" cam={kbV(lt, 1.0, 1.15, P3 - CER)} bg={<rect width={1920} height={1080} fill="#0a1020" />} hero={t < T('pulmones') ? <BrainFluid t={t} k={easeOut(ramp(t, T('llenar') - 1.2, T('líquido')))} /> : <Lungs k={0.33} fluid={easeOut(ramp(t, T('llenar') - 0.3, T('líquido') + 0.4))} />} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={{...kbV(lt, 1.0, 1.15, MAS - P3), ...shake(t, t > T('viento') ? 5 : 0)}} bg={<Peak t={t} storm={0.4 + 0.6 * ramp(t, T('viento') - 0.3, T('viento') + 0.5)} />} hero={<Cold v={20 - 50 * easeOut(ramp(t, T('30') - 0.6, T('cero') + 0.3))} w={160 * easeOut(ramp(t, T('160') - 0.6, T('hora') + 0.3))} />} /></V>],
  [MAS, (lt, t) => <V><Cine t={t} mood="night" cam={kbV(lt, 1.0, 1.15, FOS - MAS)} bg={<rect width={1920} height={1080} fill="#0a0a14" />} hero={t < T('y', 3) ? <People k={easeOut(ramp(t, T('300') - 0.3, T('subir') + 0.3))} /> : <g><People k={1} /></g>} /></V>],
  [FOS, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.3, FONDO - FOS, 960, 500)} bg={<Fossil t={t} k={easeOut(ramp(t, T('fósiles') - 0.3, T('marinos') + 0.4))} />} /></V>],
  [FONDO, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.0, 1.25, END - FONDO, 960, 400)} bg={<Peak t={t} sea={easeOut(ramp(t, T('fue') - 0.2, T('mar', 2) + 0.4))} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.4, 1.2, 2, 960, 520)} bg={<Peak t={t} storm={0.5} who={<Hero x={960} y={505} s={0.6} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} />} /></V>],
];

export const EverestShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('everest/mezcla.wav')} />
      {pick(t, SHOTS)}
      {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.12} max={0.5} />)}
      <SerieTag t={t} ep={10} />
      <VBig t={t} at={0.03} until={EST - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN LA CIMA DEL EVEREST?" size={88} color2="#7FD3FF" />
      <VBig t={t} at={EST} until={P1 - 0.05} a="8.849 M" b="EL TECHO DEL MUNDO" size={130} color2="#7FD3FF" />
      <VBig t={t} at={P1} until={SI - 0.05} a="PASO 1" b="1/3 DEL OXÍGENO" size={130} color2="#FF8FA3" />
      <VBig t={t} at={SI} until={P2 - 0.05} a="SIN ACLIMATARTE" b="1-2 MINUTOS" size={115} color2="#FF4D6D" />
      <VBig t={t} at={P2} until={TU - 0.05} a="+8.000 M" b="ZONA DE LA MUERTE" size={120} color2="#FF4D6D" />
      <VBig t={t} at={TU} until={CER - 0.05} a="TU CUERPO" b="SE ESTÁ MURIENDO" size={120} color2="#FF4D6D" />
      <VBig t={t} at={CER} until={P3 - 0.05} a={t < T('pulmones') ? 'CEREBRO' : 'PULMONES'} b="SE LLENAN DE LÍQUIDO" size={110} color2="#4CC9F0" />
      <VBig t={t} at={P3} until={MAS - 0.05} a="PASO 3" b={t > T('viento') ? '+160 KM/H' : '-30 °C'} size={140} color2="#7FD3FF" />
      <VBig t={t} at={MAS} until={FOS - 0.05} a="+300 MUERTOS" b={t > T('y', 3) ? 'MUCHOS SIGUEN ARRIBA' : 'INTENTANDO SUBIR'} size={110} color2="#FF4D6D" />
      <VBig t={t} at={FOS} until={FONDO - 0.05} a="LO MÁS RARO:" b="FÓSILES MARINOS" size={120} color2="#FFD23F" />
      <VBig t={t} at={FONDO} until={END - 0.05} a="LA CIMA FUE" b="EL FONDO DEL MAR" size={120} color2="#4CC9F0" />
      <VBig t={t} at={END} until={MAN - 0.05} a="¿TÚ LO" b="INTENTARÍAS?" size={140} color2="#FFD23F" />
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={10} next="¿EN EL DESIERTO DEL SÁHARA?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#f4a261" /><circle cx={560} cy={150} r={80} fill="#ffe8a3" opacity={0.9 + 0.1 * Math.sin(t * 4)} /><path d="M 0 420 Q 200 330 380 420 Q 560 500 760 400 L 760 560 L 0 560 Z" fill="#e9c46a" /><path d="M 0 480 Q 260 420 480 490 Q 640 540 760 480 L 760 560 L 0 560 Z" fill="#d4a373" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const EverestThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1.5} mood="cold" cam={kbV(0, 1.5, 1.5, 1, 960, 520)} bg={<Peak t={1} storm={1} who={<Hero x={960} y={505} s={0.6} t={1} pose={POSES.scared} eyes="wide" mouth="o" />} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS" b="EN EL EVEREST? #10" size={92} y={180} color2="#7FD3FF" />
    </AbsoluteFill>
  );
};
