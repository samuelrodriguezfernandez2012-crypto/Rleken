import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «¿Cuánto aguantarías? #21» — en un terremoto (datos reales: ondas P ~6 km/s llegan antes que las S, más lentas y destructivas;
 *  la alerta temprana de Japón avisa en ese hueco; cada punto de magnitud ≈ 32 veces más energía (9 ≈ 1000 × 7); la mayoría de
 *  heridos son por objetos y edificios que caen → agáchate, cúbrete, agárrate; licuefacción: Niigata 1964, edificios tumbados enteros;
 *  Tōhoku 2011 (M9): Honshu se desplazó ~2,4 m y el día se acortó ~1,8 µs; el tsunami causó la mayoría de las muertes; temblor ~6 min) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|terremoto|onda|ondas|aviso|fuerza|energía|mata|muebles|cristal|edificios|mesa|fachadas|líquido|arenas|niigata|japón|tsunami|minutos|segundo|meteorito/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;
const shk = (t: number, a: number) => ({x: Math.sin(t * 61) * a + Math.sin(t * 37) * a * 0.5, y: Math.cos(t * 53) * a * 0.6});

const CRU = T('cruje'), CUANTO = T('cuánto'), P1 = T('paso'), ONDAS = T('un', 2), OS = T('la', 3), JAP = T('en', 2), P2 = T('paso', 2), CADA = T('cada'),
  NUEVE = T('un', 3), P3 = T('paso', 3), NOMATA = T('no', 2), AGA = T('agáchate'), SAL = T('y', 6), P4 = T('paso', 4), CON = T('con'),
  NII = T('niigata'), J11 = T('japón', 2), PERO = T('pero'), DURA = T('un', 6), SAB = T('sabrías'), MAN = T('mañana');

/** ciudad que tiembla */
const City: React.FC<{t: number; a: number; dark?: boolean; crack?: number}> = ({t, a, dark, crack = 0}) => (
  <g>
    <rect width={1920} height={1080} fill={dark ? '#334155' : '#a5d8f3'} />
    {[[600, 300, '#f4a261'], [700, 420, '#e2e8f0'], [820, 260, '#4CC9F0'], [930, 380, '#e63946'], [1040, 300, '#a78bfa'], [1150, 440, '#fde68a'], [1260, 320, '#7BF59A']].map(([x, h, c], i) => (
      <g key={i} transform={`rotate(${Math.sin(t * 9 + i) * a * 0.12} ${x as number + 50} ${SY})`}>
        <rect x={x as number} y={SY - (h as number)} width={100} height={h as number} fill={c as string} stroke="#111" strokeWidth={5} />
        {Array.from({length: Math.floor((h as number) / 60)}).map((_, j) => <g key={j}><rect x={(x as number) + 16} y={SY - (h as number) + 20 + j * 60} width={24} height={30} fill="#fef9c3" stroke="#111" strokeWidth={3} /><rect x={(x as number) + 60} y={SY - (h as number) + 20 + j * 60} width={24} height={30} fill="#fef9c3" stroke="#111" strokeWidth={3} /></g>)}
      </g>))}
    <rect y={SY} width={1920} height={400} fill="#57534e" />
    {crack > 0 && <path d={`M 700 ${SY} L 760 ${SY + 60 * crack} L 820 ${SY + 30 * crack} L 900 ${SY + 120 * crack} L 980 ${SY + 70 * crack} L 1100 ${SY + 160 * crack} L 1240 ${SY + 90 * crack}`} stroke="#111" strokeWidth={10} fill="none" />}
    {a > 0 && Array.from({length: 14}).map((_, i) => <circle key={i} cx={640 + rnd(i) * 640} cy={SY - 10 - ((t * 140 + rnd(i + 3) * 300) % 300)} r={4 + rnd(i + 5) * 6} fill="#a8a29e" opacity={0.7} />)}
  </g>
);
/** habitación: lámpara que oscila, estantería, grietas */
const Room: React.FC<{t: number; a: number; crack?: number; fall?: number}> = ({t, a, crack = 0, fall = 0}) => (
  <g>
    <rect width={1920} height={1080} fill="#fde7c4" />
    <rect y={SY} width={1920} height={400} fill="#a16207" />
    <rect x={1100} y={260} width={150} height={180} fill="#bae6fd" stroke="#7c5a3a" strokeWidth={10} />
    <line x1={1175} y1={260} x2={1175} y2={440} stroke="#7c5a3a" strokeWidth={6} />
    <g transform={`rotate(${Math.sin(t * 7) * a * 1.6} 960 0)`}><line x1={960} y1={0} x2={960} y2={220} stroke="#111" strokeWidth={5} /><path d="M 910 260 L 1010 260 L 985 215 L 935 215 Z" fill="#facc15" stroke="#111" strokeWidth={4} /></g>
    <rect x={690} y={320} width={170} height={14} fill="#7c5a3a" />
    {[0, 1, 2, 3, 4].map((i) => { const fy = fall > 0 ? Math.min(SY - 40, 300 + fall * (380 + i * 40)) : 300; const r = fall > 0 ? fall * (60 + i * 30) : Math.sin(t * 12 + i) * a * 0.6;
      return <rect key={i} x={700 + i * 30} y={fy - 50} width={24} height={50} fill={['#e63946', '#4CC9F0', '#7BF59A', '#f4a261', '#a78bfa'][i]} stroke="#111" strokeWidth={3} transform={`rotate(${r} ${712 + i * 30} ${fy})`} />; })}
    {crack > 0 && <path d={`M 860 120 L ${880 + 20 * crack} ${200 * crack + 120} L ${850} ${300 * crack + 120} L ${900 + 30 * crack} ${420 * crack + 120}`} stroke="#4b2e1a" strokeWidth={6} fill="none" />}
    {crack > 0.5 && <path d="M 1110 270 L 1160 330 L 1140 380 L 1200 430" stroke="#fff" strokeWidth={5} fill="none" />}
  </g>
);
/** corte de la Tierra: hipocentro, onda P (rápida) y onda S (lenta) hacia la casa */
const Section: React.FC<{t: number; k: number; sHit?: boolean}> = ({t, k, sHit}) => (
  <g fontFamily={F} fontWeight={900}>
    <defs><clipPath id="under"><rect y={420} width={1920} height={700} /></clipPath></defs>
    <rect width={1920} height={1080} fill="#bfe3f7" />
    <rect y={420} width={1920} height={660} fill="#a16207" />
    <rect y={600} width={1920} height={480} fill="#78350f" />
    <rect y={820} width={1920} height={260} fill="#451a03" />
    <g clipPath="url(#under)">
      <circle cx={760} cy={900} r={k * 900} fill="none" stroke="#4CC9F0" strokeWidth={10} strokeDasharray="30 14" />
      <circle cx={760} cy={900} r={k * 560} fill="none" stroke="#FF4D6D" strokeWidth={16} />
    </g>
    <circle cx={760} cy={900} r={18} fill="#FFD23F" stroke="#111" strokeWidth={4} />
    <g transform={`translate(${1150 + (sHit ? Math.sin(t * 60) * 14 : 0)} 420)`}><rect x={-60} y={-110} width={120} height={110} fill="#f1f5f9" stroke="#111" strokeWidth={5} /><polygon points="-75,-110 75,-110 0,-170" fill="#e63946" stroke="#111" strokeWidth={5} /><rect x={-15} y={-60} width={30} height={60} fill="#7c5a3a" /></g>
    {k > 0.05 && <text x={760 + k * 620} y={560} textAnchor="middle" fontSize={44} fill="#4CC9F0" stroke="#111" strokeWidth={8} paintOrder="stroke">P</text>}
    {k > 0.05 && <text x={760 + k * 400} y={700} textAnchor="middle" fontSize={54} fill="#FF4D6D" stroke="#111" strokeWidth={8} paintOrder="stroke">S</text>}
  </g>
);
/** móvil con la alerta de terremoto */
const Phone: React.FC<{t: number; n: number}> = ({t, n}) => (
  <g fontFamily={F} fontWeight={900} transform={`translate(1120 420) rotate(${Math.sin(t * 40) * 3})`}>
    <rect x={-110} y={-200} width={220} height={400} rx={30} fill="#111" />
    <rect x={-95} y={-170} width={190} height={340} rx={14} fill={Math.sin(t * 14) > 0 ? '#dc2626' : '#991b1b'} />
    <text y={-90} textAnchor="middle" fontSize={70}>⚠️</text>
    <text y={-10} textAnchor="middle" fontSize={28} fill="#fff">TERREMOTO</text>
    <text y={110} textAnchor="middle" fontSize={110} fill="#fff">{n}</text>
  </g>
);
/** barras de magnitud: cada punto x32 */
const Bars: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0f1d33" />
    {[5, 6, 7, 8, 9].map((m, i) => { const h = Math.max(6, (Math.pow(32, i) / Math.pow(32, 4)) * 460) * easeOut(ramp(k, i * 0.15, i * 0.15 + 0.3));
      return <g key={m}><rect x={720 + i * 100} y={SY - h} width={70} height={h} fill={m === 9 ? '#FF4D6D' : m === 7 ? '#FFD23F' : '#4CC9F0'} stroke="#fff" strokeWidth={3} /><text x={755 + i * 100} y={SY + 50} textAnchor="middle" fontSize={40} fill="#fff">{m}</text></g>; })}
  </g>
);
/** mesa: el héroe debajo, agarrado a la pata */
const Table: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(${Math.sin(t * 60) * 6} 0)`}>
    <rect x={780} y={SY - 190} width={380} height={30} rx={6} fill="#92400e" stroke="#111" strokeWidth={5} />
    <rect x={800} y={SY - 160} width={24} height={160} fill="#92400e" stroke="#111" strokeWidth={4} /><rect x={1116} y={SY - 160} width={24} height={160} fill="#92400e" stroke="#111" strokeWidth={4} />
  </g>
);
/** calle: la fachada suelta ladrillos */
const Facade: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <rect width={1920} height={1080} fill="#a5d8f3" />
    <rect x={640} y={120} width={640} height={SY - 120} fill="#e2a06b" stroke="#111" strokeWidth={6} />
    {Array.from({length: 4}).map((_, j) => [0, 1, 2].map((i) => <rect key={`${i}${j}`} x={700 + i * 200} y={160 + j * 130} width={110} height={90} fill="#bae6fd" stroke="#111" strokeWidth={4} />))}
    <rect y={SY} width={1920} height={400} fill="#57534e" />
    {Array.from({length: 16}).map((_, i) => { const p = ramp(k, rnd(i) * 0.6, rnd(i) * 0.6 + 0.4); const x = 680 + rnd(i + 2) * 560; const y = 200 + rnd(i + 4) * 200 + p * p * 500;
      return p > 0 && <rect key={i} x={x} y={Math.min(SY - 20, y)} width={40} height={22} fill="#b45309" stroke="#111" strokeWidth={3} transform={`rotate(${p * 300 * (rnd(i + 7) - 0.5)} ${x + 20} ${y})`} />; })}
  </g>
);
/** licuefacción: el suelo ondula y el héroe se hunde */
const Liquefy: React.FC<{t: number; k: number}> = ({t, k}) => {
  const yA = (x: number) => SY + Math.sin(x / 60 + t * 8) * 12 * k;
  return <g>
    <rect width={1920} height={1080} fill="#bfe3f7" />
    <Hero x={960} y={SY + k * 150} s={0.7} t={t} pose={k > 0.4 ? POSES.armsUp : POSES.scared} eyes="scared" mouth="o" />
    <path d={`M 0 1080 L 0 ${yA(0)} ${Array.from({length: 49}).map((_, i) => `L ${i * 40} ${yA(i * 40)}`).join(' ')} L 1920 1080 Z`} fill="#c9a46a" />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={640 + rnd(i) * 640} cy={SY + 40 + rnd(i + 3) * 300} r={6 + rnd(i + 6) * 8} fill="#3b82f6" opacity={0.5 * k} />)}
  </g>;
};
/** Niigata: bloques de pisos tumbados enteros */
const Niigata: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#d6d3d1" />
    <rect y={SY} width={1920} height={400} fill="#a8a29e" />
    {[[760, -1], [1000, 1], [1180, -1]].map(([x, d], i) => <g key={i} transform={`rotate(${d * k * (55 + i * 15)} ${x as number + (d === 1 ? 90 : 0)} ${SY})`}>
      <rect x={x as number} y={SY - 360} width={90} height={360} fill={['#e2e8f0', '#cbd5e1', '#f1f5f9'][i]} stroke="#111" strokeWidth={5} />
      {Array.from({length: 5}).map((_, j) => <rect key={j} x={(x as number) + 20} y={SY - 340 + j * 70} width={50} height={36} fill="#94a3b8" stroke="#111" strokeWidth={3} />)}
    </g>)}
  </g>
);
/** Japón que se desplaza */
const Japan: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#1f5f8f" />
    <path d="M 900 160 L 960 200 L 980 300 L 1020 380 L 1000 480 L 940 560 L 860 620 L 800 640 L 820 590 L 900 520 L 940 440 L 920 340 L 880 260 Z" fill="#7aa35a" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={0.4} />
    <g transform={`translate(${k * 50} 0)`}><path d="M 900 160 L 960 200 L 980 300 L 1020 380 L 1000 480 L 940 560 L 860 620 L 800 640 L 820 590 L 900 520 L 940 440 L 920 340 L 880 260 Z" fill="#7aa35a" stroke="#111" strokeWidth={5} /></g>
    {k > 0.2 && <><line x1={1040} y1={400} x2={1040 + k * 120} y2={400} stroke="#FFD23F" strokeWidth={10} /><polygon points={`${1040 + k * 120},382 ${1072 + k * 120},400 ${1040 + k * 120},418`} fill="#FFD23F" /></>}
  </g>
);
/** la ola oscura que llega después */
const Tsu: React.FC<{t: number; k: number}> = ({t, k}) => {
  const h = 260 + k * 300, x = 1300 - k * 420;
  return <g>
    <City t={t} a={0} dark />
    <path d={`M ${x} ${SY} Q ${x - 40} ${SY - h} ${x + 120} ${SY - h - 20} L 1920 ${SY - h} L 1920 ${SY} Z`} fill="#1e3a5f" stroke="#e8f6ff" strokeWidth={10} />
    {Array.from({length: 10}).map((_, i) => <circle key={i} cx={x + 40 + rnd(i) * 140 + Math.sin(t * 8 + i) * 8} cy={SY - h + 20 + rnd(i + 2) * h * 0.5} r={10 + rnd(i + 4) * 14} fill="#fff" opacity={0.85} />)}
  </g>;
};

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.5, 1.3, CRU, 960, 520), ...shk(t, 16)}} bg={<City t={t} a={1} crack={easeOut(ramp(t, 0, 1.2))} />} hero={<Hero x={960} y={SY + 20} s={0.8} t={t * 3} pose={POSES.scared} eyes="scared" mouth="teeth" rotate={Math.sin(t * 20) * 10} />} /></V>],
  [CRU, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.3, 1.15, CUANTO - CRU, 960, 480), ...shk(t, 12)}} bg={<Room t={t} a={1} crack={easeOut(ramp(t, CRU, CRU + 0.4))} />} mid={<Hero x={980} y={SY} s={0.75} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P1 - CUANTO, 960, 520)} bg={<City t={t} a={0.3} />} mid={<Hero x={960} y={SY} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.35, ONDAS - P1)} bg={<g><rect width={1920} height={1080} fill="#0f1d33" /><path d={`M 600 560 ${Array.from({length: 40}).map((_, i) => `L ${600 + i * 18} ${560 + Math.sin(i * 1.7 + t * 20) * (i > 20 ? 120 * lt : 10)}`).join(' ')}`} stroke="#7BF59A" strokeWidth={6} fill="none" /></g>} /></V>],
  [ONDAS, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.12, OS - ONDAS, 960, 600)} bg={<Section t={t} k={ramp(t, ONDAS, OS + 1.2) * 0.75} />} hero={t > T('6') ? <Num v="6 KM/S" size={86} y={200} c="#4CC9F0" /> : null} /></V>],
  [OS, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.1, 1.25, JAP - OS, 1100, 520), ...(t > T('destroza') ? shk(t, 10) : {})}} bg={<Section t={t} k={0.75 + ramp(t, OS, JAP) * 0.3} sHit={t > T('destroza')} />} hero={t > T('destroza') ? <Num v="ONDA S 💥" size={80} y={200} c="#FF4D6D" /> : null} /></V>],
  [JAP, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, P2 - JAP, 1000, 480)} bg={<Room t={t} a={0} />} mid={<Hero x={880} y={SY} s={0.75} t={t} pose={POSES.phone} eyes="wide" mouth="o" />} hero={<Phone t={t} n={Math.max(1, 5 - Math.floor(Math.max(0, t - T('tienes')) * 2.2))} />} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.35, CADA - P2)} bg={<Bars k={0.15} />} /></V>],
  [CADA, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.1, P3 - CADA, 960, 520)} bg={<Bars k={ramp(t, CADA, T('1000') + 0.3)} />} hero={<g>{t > T('32') && t < NUEVE && <Num v="x32" size={130} y={230} c="#FFD23F" />}{t > NUEVE && <Num v="9 = 1.000 × 7" size={84} y={230} c="#FF4D6D" />}</g>} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.2, 1.35, NOMATA - P3), ...shk(t, 8)}} bg={<Room t={t} a={1} crack={1} />} /></V>],
  [NOMATA, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.0, 1.2, AGA - NOMATA, 900, 480), ...shk(t, 10)}} bg={<Room t={t} a={1.4} crack={1} fall={easeOut(ramp(t, T('muebles'), T('muebles') + 0.8))} />} mid={<Hero x={1000} y={SY} s={0.72} t={t} pose={POSES.headHold} eyes="scared" mouth="teeth" />} fx={t > T('cristal') ? <g>{Array.from({length: 12}).map((_, i) => <polygon key={i} points="0,0 18,6 6,20" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth={2} transform={`translate(${1100 + rnd(i) * 160 - (t - T('cristal')) * 120 * rnd(i + 1)} ${300 + (t - T('cristal')) * 400 * (0.5 + rnd(i + 3))}) rotate(${t * 300 * rnd(i)})`} />)}</g> : null} /></V>],
  [AGA, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.15, SAL - AGA, 960, 560), ...shk(t, 6)}} bg={<Room t={t} a={1} crack={1} />} mid={<g><Hero x={940} y={SY} s={0.5} t={t} pose={POSES.kneel} eyes="wide" mouth="flat" /><Table t={t} /></g>} hero={<g>{[['AGÁCHATE', T('agáchate')], ['CÚBRETE', T('cúbrete')], ['AGÁRRATE', T('agárrate')]].map(([w, at], i) => t > (at as number) && <Num key={i} v={`${i + 1}. ${w}`} size={58} y={170 + i * 70} c="#7BF59A" />)}</g>} /></V>],
  [SAL, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.0, 1.15, P4 - SAL, 960, 520), ...shk(t, 8)}} bg={<Facade t={t} k={ramp(t, T('fachadas') - 0.3, P4)} />} mid={<g><Hero x={1080} y={SY} s={0.6} t={t * 3} pose={POSES.fly} eyes="scared" mouth="o" /><g stroke="#e63946" strokeWidth={14} opacity={t > T('fachadas') ? 1 : 0}><line x1={980} y1={420} x2={1180} y2={640} /><line x1={1180} y1={420} x2={980} y2={640} /></g></g>} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.35, CON - P4)} bg={<Liquefy t={t} k={0.15} />} /></V>],
  [CON, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.0, 1.2, NII - CON, 960, 600), ...shk(t, 5)}} bg={<Liquefy t={t} k={easeOut(ramp(t, T('temblor'), T('movedizas') + 0.5))} />} hero={t > T('arenas') ? <Num v="¿ARENAS MOVEDIZAS?" size={64} y={200} c="#FFD23F" /> : null} /></V>],
  [NII, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, J11 - NII, 960, 540)} bg={<Niigata k={easeOut(ramp(t, T('edificios', 2), T('romperse') + 0.3))} />} hero={<Num v="NIIGATA · 1964" size={66} y={180} c="#FFD23F" />} /></V>],
  [J11, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, PERO - J11)} bg={<Japan k={easeOut(ramp(t, T('movió'), T('m') + 0.3))} />} hero={<g><Num v="JAPÓN · 2011 · M9" size={58} y={150} c="#FFD23F" />{t > T('2') && <Num v="+2 M →" size={80} y={560} x={1110} c="#7BF59A" />}{t > T('acortó') && <Num v="DÍA MÁS CORTO" size={58} y={240} c="#FF4D6D" />}</g>} /></V>],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.1, 1.3, DURA - PERO, 960, 520), ...shk(t, 4)}} bg={<Tsu t={t} k={easeOut(ramp(t, PERO, DURA))} />} hero={t > T('tsunami') ? <Num v="EL TSUNAMI" size={96} y={200} c="#4CC9F0" /> : null} /></V>],
  [DURA, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.0, 1.2, SAB - DURA), ...shk(t, 10)}} bg={<City t={t} a={1} crack={1} />} hero={<g><circle cx={960} cy={360} r={150} fill="#0B1a30" stroke="#fff" strokeWidth={10} /><line x1={960} y1={360} x2={960 + Math.sin(lt * 9) * 120} y2={360 - Math.cos(lt * 9) * 120} stroke="#FF4D6D" strokeWidth={12} strokeLinecap="round" />{t > T('6', 2) && <Num v="6 MIN" size={110} y={620} c="#FFD23F" />}</g>} /></V>],
  [SAB, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.15, 1.3, 3, 960, 520), ...shk(t, 8)}} bg={<Room t={t} a={1} crack={0.3} />} mid={<Hero x={980} y={SY} s={0.75} t={t} pose={POSES.scared} eyes="scared" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(ola|cruje|terremoto|6|destroza|segundos|32|1000|mata|muebles|cristal|agáchate|cúbrete|agárrate|fachadas|líquido|movedizas|1964|2011|tsunami|minutos)/i), P1, P2, P3, P4];
const IMPACT = [0, CRU, T('destroza'), T('32'), T('1000'), T('muebles'), T('fachadas'), T('movedizas'), T('romperse'), T('tsunami'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '🌋', x: 120, y: 620}, {at: T('móviles'), e: '📱', x: 780, y: 1180, s: 0.8}, {at: T('32'), e: '💥', x: 120, y: 1180, s: 0.8},
  {at: T('muebles'), e: '🪑', x: 780, y: 620}, {at: T('mesa'), e: '🛡️', x: 120, y: 1180, s: 0.8}, {at: T('movedizas'), e: '🫠', x: 780, y: 1180, s: 0.8},
  {at: T('2011'), e: '🗾', x: 120, y: 620}, {at: T('tsunami'), e: '🌊', x: 780, y: 1180, s: 0.8}];

export const TerremotoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#a5d8f3', overflow: 'hidden'}}>
      <Audio src={staticFile('terremoto/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#FFD23F">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={CRU - 0.05} a="TERREMOTO" b="MAGNITUD 9" size={120} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UN TERREMOTO?" size={84} color2="#FFD23F" />
        <VBig t={t} at={P1} until={ONDAS - 0.05} a="PASO 1" b="EL AVISO" size={125} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={CADA - 0.05} a="PASO 2" b="LA FUERZA" size={125} color2="#FFD23F" />
        <VBig t={t} at={P3} until={NOMATA - 0.05} a="PASO 3" b="LO QUE MATA" size={115} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={CON - 0.05} a="PASO 4" b="EL SUELO LÍQUIDO" size={100} color2="#7BF59A" />
        <VBig t={t} at={SAB} until={MAN - 0.05} a="¿SABRÍAS QUÉ HACER" b="EN EL PRIMER SEGUNDO?" size={78} color2="#7BF59A" />
        <SerieTag t={t} ep={21} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={21} next="¿SI CAE UN METEORITO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#1e1b4b" />
        {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i) * 760} cy={rnd(i + 3) * 380} r={2 + rnd(i + 5) * 2} fill="#fff" />)}
        <rect y={440} width={760} height={120} fill="#365314" />
        <g transform={`translate(${520 - ((t * 60) % 120)} ${140 + ((t * 40) % 80)})`}><path d="M 0 0 L 220 -120 L 200 -80 L 240 -100 Z" fill="#f97316" opacity={0.8} /><circle r={46} fill="#78716c" stroke="#111" strokeWidth={5} /><circle cx={-12} cy={-10} r={10} fill="#57534e" /></g>
        <g transform="translate(240 500)"><circle cy={-120} r={26} fill="#111" /><rect x={-24} y={-96} width={48} height={60} fill="#1d4ed8" /><line x1={-14} y1={-36} x2={-20} y2={0} stroke="#111" strokeWidth={10} /><line x1={14} y1={-36} x2={20} y2={0} stroke="#111" strokeWidth={10} /></g></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const TerremotoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="red" cam={kbV(0, 1.5, 1.5, 1, 960, 520)} bg={<City t={1} a={1} crack={1} />} hero={<Hero x={960} y={SY + 20} s={0.8} t={1} pose={POSES.scared} eyes="scared" mouth="teeth" rotate={8} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UN" b="TERREMOTO? #21" size={70} y={180} color2="#FF4D6D" />
    </AbsoluteFill>
  );
};
