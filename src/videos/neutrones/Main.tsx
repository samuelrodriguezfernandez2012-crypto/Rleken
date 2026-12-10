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

/** «¿Cuánto aguantarías? #14» — en una estrella de neutrones */
export const DURATION_S = 60;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|neutrones|toneladas|sol|ciudad|magnético|átomos|gravedad|tierra|montañas|oro|anillo|chocaron|tornado/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const CUANTO = T('¿cuánto'), ES = T('es'), MAS = T('más'), P1 = T('paso'), MORIR = T('morirías'), P2 = T('paso', 2), P3 = T('paso', 3), CAES = T('si'),
  P4 = T('paso', 4), PERO = T('pero'), EN17 = T('2017'), TU = T('tú'), PREG = T('tú', 2), MAN = T('mañana');

const Space: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g><rect width={1920} height={1080} fill="#03040c" /><Stars t={t} n={170} />{children}</g>
);
/** estrella de neutrones: bola azul-blanca con halo, haces de pulsar y lineas de campo */
const NStar: React.FC<{t: number; x?: number; y?: number; r?: number; spin?: number; beams?: boolean; field?: number; id?: string}> = ({t, x = 960, y = 470, r = 90, spin = 1, beams = true, field = 0, id = 'a'}) => {
  const a = t * spin * 360;
  return <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id={'ns' + id}><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#caf0f8" /><stop offset="1" stopColor="#48cae4" /></radialGradient>
      <radialGradient id={'nh' + id}><stop offset="0.2" stopColor="#90e0ef" stopOpacity="0.7" /><stop offset="1" stopColor="#0077b6" stopOpacity="0" /></radialGradient>
      <linearGradient id={'nb' + id} x1="0" x2="1"><stop offset="0" stopColor="#e0fbfc" stopOpacity="0.9" /><stop offset="1" stopColor="#e0fbfc" stopOpacity="0" /></linearGradient>
    </defs>
    {field > 0 && Array.from({length: 8}).map((_, i) => { const s = 1 + i * 0.45; return <g key={i} opacity={field * (0.55 - i * 0.05)}>
      <ellipse cx={r * 1.3 * s} cy={0} rx={r * 1.3 * s} ry={r * 0.9 * s} fill="none" stroke="#c77dff" strokeWidth={5} strokeDasharray="30 18" strokeDashoffset={-t * 120} />
      <ellipse cx={-r * 1.3 * s} cy={0} rx={r * 1.3 * s} ry={r * 0.9 * s} fill="none" stroke="#c77dff" strokeWidth={5} strokeDasharray="30 18" strokeDashoffset={t * 120} /></g>; })}
    <circle r={r * 3.2} fill={`url(#nh${id})`} />
    {beams && <g transform={`rotate(${a})`}>
      <polygon points={`0,0 ${r * 9},${-r * 0.7} ${r * 9},${r * 0.7}`} fill={`url(#nb${id})`} />
      <polygon points={`0,0 ${-r * 9},${-r * 0.7} ${-r * 9},${r * 0.7}`} fill={`url(#nb${id})`} transform="scale(-1 1) rotate(180)" />
    </g>}
    <circle r={r} fill={`url(#ns${id})`} />
    <ellipse rx={r} ry={r * 0.25} fill="none" stroke="#48cae4" strokeWidth={3} opacity={0.5} transform={`rotate(${a * 0.2})`} />
  </g>;
};
/** supernova que se encoge en una estrella de neutrones */
const Nova: React.FC<{t: number; k: number}> = ({t, k}) => {
  const boom = easeOut(ramp(k, 0, 0.5)), shrink = ramp(k, 0.45, 1);
  return <g transform="translate(960 500)">
    <circle r={60 + boom * 900} fill="none" stroke="#ffb703" strokeWidth={60 * (1 - boom) + 6} opacity={1 - boom * 0.7} />
    <circle r={40 + boom * 600} fill="#ff5400" opacity={0.35 * (1 - shrink)} />
    <circle r={(1 - shrink) * 330 + shrink * 70} fill={shrink > 0.5 ? '#caf0f8' : '#ffd166'} />
    {shrink > 0.9 && <NStar t={t} x={0} y={0} r={70} id="nv" />}
  </g>;
};
/** perfil de ciudad con la estrella encima para comparar tamaños */
const City: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#0b1026" /><Stars t={t} n={80} />
    {Array.from({length: 16}).map((_, i) => { const h = 140 + ((i * 97) % 200); return <g key={i}><rect x={620 + i * 44} y={GY - h} width={40} height={h} fill="#1b263b" stroke="#415a77" strokeWidth={3} />
      {Array.from({length: Math.floor(h / 40)}).map((__, j) => <rect key={j} x={630 + i * 44} y={GY - h + 14 + j * 38} width={8} height={12} fill="#ffd166" opacity={(i + j) % 3 ? 0.8 : 0.2} />)}</g>; })}
    <rect x={0} y={GY} width={1920} height={400} fill="#0d1b2a" />
    <g opacity={k}><NStar t={t} x={960} y={GY - 200} r={170} beams={false} id="ct" />
      <line x1={790} y1={GY - 420} x2={1130} y2={GY - 420} stroke="#fff" strokeWidth={6} /><line x1={790} y1={GY - 440} x2={790} y2={GY - 400} stroke="#fff" strokeWidth={6} /><line x1={1130} y1={GY - 440} x2={1130} y2={GY - 400} stroke="#fff" strokeWidth={6} />
      <Num v="20 km" size={70} y={GY - 450} /></g>
  </g>
);
/** cucharadita aplastando una bascula */
const Spoon: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#101425" />
    <g transform={`translate(960 ${300 + easeOut(k) * 330})`}>
      <ellipse cx={0} cy={0} rx={110} ry={50} fill="#adb5bd" stroke="#222" strokeWidth={7} />
      <rect x={90} y={-14} width={300} height={28} rx={14} fill="#adb5bd" stroke="#222" strokeWidth={7} transform="rotate(-8)" />
      <ellipse cx={0} cy={-8} rx={80} ry={30} fill="#caf0f8" /><ellipse cx={0} cy={-8} rx={80} ry={30} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 14)} />
    </g>
    <g transform={`translate(960 ${GY - 60}) scale(1 ${1 - k * 0.7})`}>
      <rect x={-260} y={-30} width={520} height={130} rx={18} fill="#e63946" stroke="#222" strokeWidth={8} />
      <rect x={-150} y={10} width={300} height={60} rx={8} fill="#111" />
    </g>
    {k > 0.5 && Array.from({length: 18}).map((_, i) => <line key={i} x1={960} y1={GY - 40} x2={960 + Math.cos(i) * 600} y2={GY - 40 + Math.sin(i * 1.7) * 200} stroke="#222" strokeWidth={5} opacity={0.7} />)}
  </g>
);
/** dos estrellas de neutrones en espiral que chocan y sueltan oro */
const Merge: React.FC<{t: number; k: number}> = ({t, k}) => {
  const d = 420 * (1 - easeOut(ramp(k, 0, 0.75))); const a = t * (3 + 14 * k);
  const boom = ramp(k, 0.75, 1);
  return <g>
    {boom < 0.3 && <><NStar t={t} x={960 + Math.cos(a) * d} y={520 + Math.sin(a) * d * 0.5} r={55} beams={false} id="m1" /><NStar t={t} x={960 - Math.cos(a) * d} y={520 - Math.sin(a) * d * 0.5} r={55} beams={false} id="m2" /></>}
    {boom > 0 && <g><circle cx={960} cy={520} r={100 + boom * 700} fill="#ffd60a" opacity={0.5 * (1 - boom)} /><circle cx={960} cy={520} r={70 + boom * 120} fill="#fff" opacity={1 - boom * 0.6} />
      {Array.from({length: 40}).map((_, i) => { const an = i * 2.4; const rr = boom * (300 + (i * 53) % 500); return <circle key={i} cx={960 + Math.cos(an) * rr} cy={520 + Math.sin(an) * rr} r={14} fill="#FFD23F" stroke="#b08900" strokeWidth={4} />; })}</g>}
  </g>;
};
/** lluvia de monedas de oro */
const Gold: React.FC<{t: number}> = ({t}) => (
  <g>{Array.from({length: 30}).map((_, i) => { const y = ((t * 380 + i * 137) % 1300) - 100; const x = 600 + (i * 89) % 720;
    return <ellipse key={i} cx={x} cy={y} rx={26 * Math.abs(Math.cos(t * 4 + i))} ry={26} fill="#FFD23F" stroke="#b08900" strokeWidth={5} />; })}</g>
);
/** suelo de la estrella con regla de 1 cm */
const Ruler: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#050816" /><Stars t={t} n={60} />
    <path d={`M 0 ${GY} ${Array.from({length: 25}).map((_, i) => `L ${i * 80} ${GY - (i % 3 === 1 ? 22 : 0)}`).join(' ')} L 1920 ${GY} L 1920 1080 L 0 1080 Z`} fill="#90e0ef" stroke="#caf0f8" strokeWidth={5} />
    <g opacity={k}><rect x={1020} y={GY - 330} width={70} height={330} fill="#FFD23F" stroke="#222" strokeWidth={6} />
      {Array.from({length: 11}).map((_, i) => <line key={i} x1={1020} y1={GY - i * 30} x2={i % 5 ? 1045 : 1065} y2={GY - i * 30} stroke="#222" strokeWidth={4} />)}
      <Num v="1 cm" size={64} x={1220} y={GY - 140} c="#FFD23F" /></g>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.7, 1.2, 0.6)} bg={<Space t={t}><NStar t={t} y={760} r={200} id="h0" /></Space>} hero={<Hero x={960} y={330 + lt * 500} s={1.0} t={t} pose={POSES.scared} eyes="wide" mouth="o" rotate={lt * 200} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.4, 1.1, 0.6)} bg={<Space t={t}><NStar t={t} y={1150} r={520} beams={false} id="h1" /></Space>} hero={<g transform={`translate(960 ${GY}) scale(1.5 0.3) translate(-960 ${-GY})`}><Hero x={960} y={GY} s={1.1} t={t} pose={POSES.kneel} eyes="scared" mouth="teeth" /></g>} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, CUANTO - 1.2)} bg={<Spoon t={t} k={ramp(t, 1.6, 2.2)} />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, ES - CUANTO)} bg={<Space t={t}><NStar t={t} x={960} y={380} r={80} spin={0.6} id="c" /></Space>} hero={<Hero x={960} y={GY + 20} s={1.15} t={t} pose={POSES.fly} eyes="wide" mouth="o" rotate={Math.sin(t * 2) * 15} />} /></V>],
  [ES, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, MAS - ES)} bg={<Space t={t}><Nova t={t} k={ramp(t, ES, MAS - 0.2)} /></Space>} /></V>],
  [MAS, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, P1 - MAS)} bg={<City t={t} k={easeOut(ramp(t, T('bola') - 0.2, T('bola') + 0.3))} />} hero={t < T('bola') ? <g><Num v="MÁS MASA" size={64} y={260} c="#FFB703" /><Num v="QUE EL SOL" size={64} y={340} c="#FFB703" /></g> : null} /></V>],
  [P1, (lt, t) => { const w = ramp(t, T('deformaría'), MORIR); return <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, MORIR - P1)} bg={<Space t={t}><NStar t={t} x={1250} y={420} r={70} spin={0.4} field={easeOut(ramp(t, P1 + 0.5, P1 + 1.5))} id="p1" /></Space>} hero={<g transform={`translate(800 ${GY}) skewX(${Math.sin(t * 9) * 25 * w}) scale(${1 + 0.3 * w * Math.sin(t * 7)} 1) translate(-800 ${-GY})`}><Hero x={800} y={GY + 20} s={1.1} t={t} pose={POSES.headHold} eyes="scared" mouth="teeth" /></g>} fx={t > T('1.000') ? <Num v="a 1.000 km" size={70} y={920} c="#c77dff" /> : null} /></V>; }],
  [MORIR, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.1, 1.3, P2 - MORIR)} bg={<Space t={t}><NStar t={t} x={1250} y={420} r={70} spin={0.4} field={1} id="mo" /></Space>} hero={<g opacity={1 - ramp(t, MORIR + 0.3, P2 - 0.2)}><Hero x={800} y={GY + 20} s={1.1} t={t} pose={POSES.scared} eyes="scared" mouth="o" /></g>} fx={<g>{Array.from({length: 24}).map((_, i) => <circle key={i} cx={800 + Math.cos(i) * (lt * 300 + (i * 13) % 80)} cy={GY - 200 + Math.sin(i * 1.3) * (lt * 300)} r={8} fill="#c77dff" opacity={ramp(t, MORIR + 0.2, MORIR + 0.5)} />)}</g>} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, P3 - P2)} bg={<Space t={t}><NStar t={t} x={960} y={500} r={110} spin={3 + 20 * ramp(t, P2, T('716') + 0.6)} id="p2" /></Space>} hero={t > T('716') - 0.2 ? <Num v={fmt(716 * easeOut(ramp(t, T('716') - 0.2, T('716') + 0.8))) + ' vueltas/s'} size={76} y={920} /> : null} /></V>],
  [P3, (lt, t) => { const k = easeOut(ramp(t, T('gravedad'), T('200.000') + 0.2)); return <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, CAES - P3)} bg={<Space t={t}><NStar t={t} y={1300} r={700} beams={false} id="p3" /></Space>} hero={<g transform={`translate(960 ${GY + 40}) scale(${1 + k * 0.8} ${1 - k * 0.85}) translate(-960 ${-GY - 40})`}><Hero x={960} y={GY + 40} s={1.1} t={t} pose={POSES.kneel} eyes="scared" mouth="teeth" /></g>} fx={t > T('200.000') - 0.1 ? <g><Num v="x200.000 MILLONES" size={46} y={920} c="#4CC9F0" /></g> : null} /></V>; }],
  [CAES, (lt, t) => { const f = ramp(t, T('chocas') - 0.3, T('chocas')); return <V><Cine t={t} blur={1} mood="night" cam={{...kbV(lt, 1.0, 1.2, P4 - CAES), ...(t > T('chocas') && t < T('chocas') + 0.4 ? {x: Math.sin(t * 90) * 14} : {})}} bg={<Space t={t}><NStar t={t} y={1300} r={700} beams={false} id="ca" /></Space>} hero={f < 1 ? <Hero x={960} y={GY - 200 + f * 200} s={1.0} t={t} pose={POSES.fly} eyes="wide" mouth="o" /> : <g><circle cx={960} cy={GY} r={60 + (t - T('chocas')) * 400} fill="#fff" opacity={Math.max(0, 1 - (t - T('chocas')) * 2)} /></g>} fx={<g><Num v="1 m" size={60} x={1180} y={GY - 100} c="#FFD23F" />{t > T('chocas') ? <Num v={fmt(7000000 * easeOut(ramp(t, T('chocas'), T('km/h') + 0.2))) + ' km/h'} size={58} y={920} c="#FF4D6D" /> : null}</g>} /></V>; }],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, PERO - P4)} bg={<Ruler t={t} k={ramp(t, T('1', 2) - 0.2, T('1', 2) + 0.3)} />} hero={<Hero x={760} y={GY + 6} s={0.9} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, EN17 - PERO)} bg={<Space t={t}><Merge t={t} k={ramp(t, PERO + 0.2, T('chocaron') + 0.3)} /></Space>} /></V>],
  [EN17, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, TU - EN17)} bg={<Space t={t}><circle cx={960} cy={500} r={260 + Math.sin(t * 3) * 20} fill="#ffd60a" opacity={0.25} /><Gold t={t} /></Space>} hero={<g><Num v="AÑO 2017" size={96} y={330} c="#FFD23F" />{t > T('varias') ? <Num v="🌍🌍🌍 DE ORO" size={70} y={930} /> : null}</g>} /></V>],
  [TU, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.3, PREG - TU)} bg={<Space t={t}><NStar t={t} x={1300} y={330} r={50} id="tu" /></Space>} hero={<Hero x={900} y={GY + 20} s={1.2} t={t} pose={POSES.point} eyes="wide" mouth="o" />} fx={<g transform={`translate(1100 ${GY - 280}) scale(${1 + 0.06 * Math.sin(t * 6)})`}><circle r={70} fill="none" stroke="#FFD23F" strokeWidth={22} /><polygon points="-25,-80 25,-80 0,-120" fill="#caf0f8" stroke="#fff" strokeWidth={4} /></g>} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, 3)} bg={<Space t={t}><NStar t={t} x={960} y={360} r={80} id="pr" /></Space>} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(toneladas|neutrones|explota|ciudad|átomos|716|200\.000|chocas|montañas|oro|chocaron|2017)/i), P1, P2, P3, P4];
const IMPACT = [0, 0.6, T('toneladas'), T('explota'), T('chocas'), T('chocaron')];
const STICK = [{at: 0.2, e: '💫', x: 120, y: 620}, {at: T('toneladas'), e: '🏋️', x: 780, y: 1180, s: 0.8}, {at: T('explota'), e: '💥', x: 120, y: 1180, s: 0.8},
  {at: T('átomos'), e: '🧲', x: 780, y: 620}, {at: T('716'), e: '🌀', x: 120, y: 1180, s: 0.8}, {at: T('chocas'), e: '💀', x: 780, y: 620},
  {at: T('oro'), e: '🪙', x: 120, y: 1180, s: 0.8}, {at: T('anillo'), e: '💍', x: 780, y: 1180, s: 0.8}, {at: T('trocito'), e: '🤯', x: 120, y: 620}];

export const NeutronesShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#03040c', overflow: 'hidden'}}>
      <Audio src={staticFile('neutrones/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#4CC9F0">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={1.2} a="CHOCAS A" b="7.000.000 KM/H" size={110} color2="#FF4D6D" />
        <VBig t={t} at={1.2} until={CUANTO - 0.05} a="UNA CUCHARADITA" b="PESA UNA MONTAÑA" size={92} color2="#FFD23F" />
        <VBig t={t} at={CUANTO} until={MAS - 0.05} a="¿CUÁNTO AGUANTARÍAS EN" b="UNA ESTRELLA DE NEUTRONES?" size={78} color2="#4CC9F0" />
        <VBig t={t} at={P1} until={P2 - 0.05} a="PASO 1" b="IMÁN MORTAL" size={130} color2="#C77DFF" />
        <VBig t={t} at={P2} until={P3 - 0.05} a="PASO 2" b="716 VUELTAS/S" size={120} color2="#4CC9F0" />
        <VBig t={t} at={P3} until={P4 - 0.05} a="PASO 3" b="GRAVEDAD BRUTAL" size={115} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={PERO - 0.05} a="PASO 4" b="MONTAÑAS DE 1 CM" size={110} color2="#7BF59A" />
        <VBig t={t} at={PERO} until={EN17 - 0.05} a="LO MÁS LOCO" b="FABRICAN ORO" size={125} color2="#FFD23F" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿TÚ TE" b="ACERCARÍAS?" size={140} color2="#4CC9F0" />
        <SerieTag t={t} ep={14} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={14} next="¿DENTRO DE UN TORNADO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#5c677d" />{Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={380 + Math.sin(t * 4 + i) * (10 + i * 6)} cy={60 + i * 55} rx={230 - i * 22} ry={26} fill="none" stroke="#e9ecef" strokeWidth={18} opacity={0.8} />)}<rect y={520} width={760} height={40} fill="#3a5a40" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const NeutronesThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="night" cam={kbV(0, 1.3, 1.3, 1)} bg={<Space t={1}><NStar t={1.3} y={470} r={120} id="th" /></Space>} hero={<Hero x={960} y={GY + 30} s={1.2} t={1} pose={POSES.scared} eyes="wide" mouth="o" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UNA" b="ESTRELLA DE NEUTRONES? #14" size={70} y={180} color2="#4CC9F0" />
    </AbsoluteFill>
  );
};
