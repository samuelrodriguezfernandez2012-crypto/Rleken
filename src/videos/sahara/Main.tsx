import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, Stars, ramp, easeOut} from '../futuro/vkit';
import {SerieTag, FollowCard} from '../serie/kit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

export const DURATION_S = 61;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|sáhara|calor|arena|sudar|litro|agua|días|noche|grados|verde|lagos|hipopótamos|cocodrilos|polvo|amazonas/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';

const EST = T('es'), P1 = T('paso'), AIRE = T('aire') - 0.1, SUD = T('puedes'), P2 = T('paso', 2), P3 = T('paso', 3), PERO = T('pero'), HAB = T('había'), POL = T('hoy') - 0.1, END = T('tú'), MAN = T('mañana');

/** desierto: night 0..1, green 0..1 */
const Desert: React.FC<{t: number; night?: number; green?: number}> = ({t, night = 0, green = 0}) => (
  <g>
    <rect width={1920} height={1080} fill={night > 0.5 ? '#0b1030' : green > 0.5 ? '#8ecae6' : '#f6bd60'} />
    {night > 0.5 ? <><Stars t={t} n={140} /><circle cx={1180} cy={220} r={70} fill="#f1f3f5" /><circle cx={1210} cy={200} r={62} fill="#0b1030" /></> : <circle cx={1120} cy={230} r={110} fill={green > 0.5 ? '#fff3b0' : '#fff'} opacity={0.95} />}
    {night < 0.5 && green < 0.5 && Array.from({length: 8}).map((_, i) => <path key={i} d={`M 0 ${520 + i * 40} ${Array.from({length: 12}).map((_, j) => `Q ${j * 160 + 80} ${520 + i * 40 + Math.sin(t * 6 + j + i) * 8} ${(j + 1) * 160} ${520 + i * 40}`).join(' ')}`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.12} />)}
    <path d={`M 0 ${GY - 120} Q 400 ${GY - 260} 760 ${GY - 120} Q 1100 ${GY - 20} 1400 ${GY - 180} Q 1700 ${GY - 280} 1920 ${GY - 140} L 1920 1080 L 0 1080 Z`} fill={night > 0.5 ? '#3d3a5c' : green > 0.5 ? '#74c69d' : '#e09f3e'} />
    <path d={`M 0 ${GY + 10} Q 500 ${GY - 70} 960 ${GY + 10} Q 1400 ${GY + 70} 1920 ${GY - 10} L 1920 1080 L 0 1080 Z`} fill={night > 0.5 ? '#2b2840' : green > 0.5 ? '#52b788' : '#d68c45'} />
    {green > 0.5 && <g>
      <ellipse cx={960} cy={GY + 120} rx={420} ry={60} fill="#3a86ff" opacity={0.9} />
      {[700, 1240].map((x) => <g key={x} transform={`translate(${x} ${GY + 10})`}><rect x={-10} y={-240} width={20} height={240} fill="#7f5539" />{[-60, -20, 20, 60].map((a, i) => <path key={i} d={`M 0 -240 q ${a} -40 ${a * 2} 10`} stroke="#2d6a4f" strokeWidth={20} fill="none" strokeLinecap="round" />)}</g>)}
      <g transform={`translate(900 ${GY + 110})`}><ellipse rx={90} ry={34} fill="#7a6c5d" /><ellipse cx={70} cy={-14} rx={40} ry={26} fill="#7a6c5d" /><circle cx={92} cy={-24} r={5} fill="#111" /></g>
      <g transform={`translate(${1060 + Math.sin(t) * 20} ${GY + 125})`}><path d="M -110 0 L 110 0 L 150 -8 L 110 -16 L -110 -16 Z" fill="#386641" /><circle cx={120} cy={-14} r={4} fill="#ff0" /></g>
    </g>}
  </g>
);
/** termometros aire y arena */
const Thermo2: React.FC<{air: number; sand: number}> = ({air, sand}) => (
  <g fontFamily={F} fontWeight={900}>
    {[[860, air, 'AIRE'], [1060, sand, 'ARENA']].map(([x, v, l], i) => { const k = Math.max(0, Math.min(1, (v as number) / 90)); return (
      <g key={i} transform={`translate(${x} 0)`}>
        <rect x={-38} y={300} width={76} height={340} rx={38} fill="#fff" stroke="#111" strokeWidth={7} />
        <circle cy={670} r={62} fill="#E63946" stroke="#111" strokeWidth={7} />
        <rect x={-20} y={320 + 320 * (1 - k)} width={40} height={320 * k + 40} rx={20} fill="#E63946" />
        <text y={850} textAnchor="middle" fontSize={64} fill="#fff" stroke="#111" strokeWidth={7} paintOrder="stroke">{Math.round(v as number)}°</text>
        <text y={900} textAnchor="middle" fontSize={34} fill="#fff" stroke="#111" strokeWidth={5} paintOrder="stroke">{l}</text>
      </g>
    ); })}
  </g>
);
/** botella que se vacia */
const Bottle: React.FC<{k: number}> = ({k}) => (
  <g transform="translate(1150 470)" fontFamily={F} fontWeight={900}>
    <rect x={-50} y={-170} width={100} height={260} rx={24} fill="rgba(255,255,255,0.35)" stroke="#111" strokeWidth={6} />
    <rect x={-22} y={-205} width={44} height={40} fill="#4361ee" stroke="#111" strokeWidth={5} />
    <rect x={-44} y={-164 + 248 * (1 - k)} width={88} height={248 * k} rx={20} fill="#4CC9F0" />
  </g>
);
/** gotas de sudor */
const Sweat: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g>{Array.from({length: 6}).map((_, i) => { const p = (t * 0.9 + i / 6) % 1; return <path key={i} d={`M ${x - 60 + i * 24} ${y + p * 260} q 8 14 0 22 q -8 -8 0 -22 Z`} fill="#4CC9F0" opacity={1 - p} />; })}</g>
);
/** reloj de dias */
const Days: React.FC<{k: number}> = ({k}) => (
  <g transform="translate(960 400)" fontFamily={F} fontWeight={900}>
    <rect x={-210} y={-90} width={420} height={170} rx={30} fill="#0B0620" stroke="#FF4D6D" strokeWidth={8} />
    <text y={25} textAnchor="middle" fontSize={90} fill="#FF4D6D">DÍA {k < 0.5 ? 1 : 2}</text>
    <rect x={-180} y={50} width={360 * k} height={14} rx={7} fill="#FF4D6D" />
  </g>
);
/** mapa del polvo del Sahara al Amazonas */
const Dust: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#1d6fa3" />
    <path d="M 600 400 Q 700 360 800 420 Q 840 560 770 720 Q 690 800 600 760 Z" fill="#2d6a4f" />
    <path d="M 1320 320 Q 1160 300 1100 380 Q 1060 520 1140 600 Q 1240 640 1320 620 Z" fill="#e09f3e" />
    {Array.from({length: 60}).map((_, i) => { const p = ((t * 0.3 + rnd(i)) % 1); if (p > k) return null; const x = 1130 - p * 380, y = 470 - Math.sin(p * Math.PI) * 140 + rnd(i + 3) * 70; return <circle key={i} cx={x} cy={y} r={5 + rnd(i) * 7} fill="#f4d58d" opacity={0.9} />; })}
    <text x={730} y={600} textAnchor="middle" fontSize={40} fill="#fff" stroke="#111" strokeWidth={6} paintOrder="stroke">AMAZONAS</text>
    <text x={1190} y={500} textAnchor="middle" fontSize={40} fill="#fff" stroke="#111" strokeWidth={6} paintOrder="stroke">SÁHARA</text>
  </g>
);
const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.5, 1.2, 0.6, 960, 600)} bg={<Desert t={t} />} hero={<><Hero x={960} y={GY + 20} s={1.4} t={t} pose={POSES.headHold} eyes="wide" mouth="o" /><Sweat t={t} x={960} y={GY - 300} /></>} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.3, 1.1, 0.6)} bg={<Desert t={t} green={1} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.0, 1.3, 0.6)} bg={<Desert t={t} night={1} />} hero={<Hero x={960} y={GY + 20} s={1.3} t={t} pose={POSES.scared} eyes="wide" mouth="o" />} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.2, 1.0, 0.6)} bg={<Dust t={t} k={1} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.1, 1.3, EST - 2.4, 960, 600)} bg={<Desert t={t} />} hero={<Hero x={960} y={GY + 20} s={1.3} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [EST, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.4, 1.0, P1 - EST, 960, 500)} bg={<Desert t={t} />} hero={<><Hero x={960} y={GY + 20} s={0.5} t={t} pose={POSES.idle} eyes="wide" /><text x={960} y={420} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#fff" stroke="#111" strokeWidth={9} paintOrder="stroke">{(Math.round(9200000 * easeOut(ramp(t, T('9') - 0.4, T('cuadrados'))))).toLocaleString('es-ES')}</text><text x={960} y={490} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill="#fff" stroke="#111" strokeWidth={7} paintOrder="stroke">KM²</text></>} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.0, 1.2, AIRE - P1, 960, 600)} bg={<Desert t={t} />} hero={<Hero x={960} y={GY + 20} s={1.3} t={t} pose={POSES.headHold} eyes="closed" mouth="frown" />} /></V>],
  [AIRE, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.0, 1.15, SUD - AIRE)} bg={<Desert t={t} />} hero={<Thermo2 air={50 * easeOut(ramp(t, T('50') - 0.5, T('grados') + 0.3))} sand={80 * easeOut(ramp(t, T('80') - 0.6, T('80') + 0.4))} />} /></V>],
  [SUD, (lt, t) => <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.0, 1.15, P2 - SUD)} bg={<Desert t={t} />} hero={<><Hero x={860} y={GY + 20} s={1.2} t={t} pose={POSES.headHold} eyes="closed" mouth="frown" /><Sweat t={t} x={860} y={GY - 280} /><Bottle k={1 - ramp(lt, 0, 2)} /></>} /></V>],
  [P2, (lt, t) => { const k = ramp(t, T('uno', 2) - 0.2, T('fallar') + 0.4); return <V><Cine t={t} blur={1.5} mood="red" cam={kbV(lt, 1.0, 1.2, P3 - P2, 960, 600)} bg={<Desert t={t} />} hero={<><g style={{filter: `saturate(${1 - k * 0.7})`}}><Hero x={960} y={GY + 20} s={1.2} t={t} pose={k > 0.7 ? POSES.kneel : POSES.headHold} eyes="closed" mouth="frown" /></g><Days k={k} /></>} /></V>; }],
  [P3, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.0, 1.15, PERO - P3)} bg={<Desert t={t} night={1} />} hero={<><Hero x={900 + Math.sin(t * 40) * 3} y={GY + 20} s={1.2} t={t} pose={POSES.scared} eyes="wide" mouth="o" /><text x={1130} y={460} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill="#7FD3FF" stroke="#111" strokeWidth={8} paintOrder="stroke">{Math.round(50 - 50 * easeOut(ramp(t, T('temperatura'), T('grados', 2) + 0.3)))}°</text></>} /></V>],
  [PERO, (lt, t) => { const g = easeOut(ramp(t, T('verde') - 0.3, T('verde') + 0.2)); return <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.2, HAB - PERO, 960, 600)} bg={<Desert t={t} green={g} />} hero={<text x={960} y={430} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill="#fff" stroke="#111" strokeWidth={9} paintOrder="stroke">-{Math.round(8000 * easeOut(ramp(t, T('8.000') - 0.4, T('años') + 0.2))).toLocaleString('es-ES')} AÑOS</text>} /></V>; }],
  [HAB, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.3, POL - HAB, 960, 820)} bg={<Desert t={t} green={1} />} /></V>],
  [POL, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, END - POL)} bg={<Dust t={t} k={easeOut(ramp(t, T('polvo'), T('amazonas') + 0.4))} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.2, 2, 960, 600)} bg={<Desert t={t} />} hero={<Hero x={960} y={GY + 20} s={1.3} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(sáhara|calor|50|80|sudar|agua|noche|verde|hipopótamos|cocodrilos|amazonas)/i), P1, P2, P3];
const IMPACT = [0, T('80'), T('fallar'), T('verde')];
const STICK = [{at: 0.2, e: '🥵', x: 120, y: 620}, {at: T('80'), e: '🔥', x: 780, y: 1180, s: 0.8}, {at: SUD + 0.6, e: '💦', x: 120, y: 1180, s: 0.8}, {at: P3 + 1.4, e: '🥶', x: 780, y: 620},
  {at: T('verde'), e: '🌴', x: 120, y: 620}, {at: T('hipopótamos'), e: '🦛', x: 780, y: 1180, s: 0.8}, {at: T('cocodrilos'), e: '🐊', x: 120, y: 1180, s: 0.8}];

export const SaharaShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('sahara/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#FFB703">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={EST - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN EL SÁHARA?" size={95} color2="#FFB703" />
        <VBig t={t} at={EST} until={P1 - 0.05} a="CASI COMO" b="EE. UU. ENTERO" size={125} color2="#FFB703" />
        <VBig t={t} at={P1} until={SUD - 0.05} a="PASO 1" b="EL CALOR" size={150} color2="#FF4D6D" />
        <VBig t={t} at={SUD} until={P2 - 0.05} a="SUDAS" b="+1 LITRO / HORA" size={125} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={P3 - 0.05} a="SIN AGUA" b="1-2 DÍAS" size={150} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={PERO - 0.05} a="DE NOCHE" b="CASI 0 °C" size={150} color2="#7FD3FF" />
        <VBig t={t} at={PERO} until={HAB - 0.05} a="HACE 8.000 AÑOS" b="ERA VERDE" size={120} color2="#52B788" />
        <VBig t={t} at={HAB} until={POL - 0.05} a="LAGOS" b="HIPOS Y COCODRILOS" size={110} color2="#52B788" />
        <VBig t={t} at={POL} until={END - 0.05} a="SU POLVO ABONA" b="EL AMAZONAS" size={115} color2="#52B788" />
        <VBig t={t} at={END} until={MAN - 0.05} a="¿TÚ CUÁNTO" b="DURARÍAS?" size={140} color2="#FFB703" />
        <SerieTag t={t} ep={11} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={11} next="¿DENTRO DE UN AGUJERO NEGRO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#05050f" />{Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={380} cy={280} rx={300 - i * 30} ry={70 - i * 6} fill="none" stroke={['#ffb703', '#fb8500', '#ffd166'][i % 3]} strokeWidth={10} opacity={0.8} transform={`rotate(${-12 + Math.sin(t + i) * 2} 380 280)`} />)}<circle cx={380} cy={280} r={90} fill="#000" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const SaharaThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1.5} mood="day" cam={kbV(0, 1.4, 1.4, 1, 960, 600)} bg={<Desert t={1} />} hero={<Hero x={960} y={GY + 20} s={1.4} t={1} pose={POSES.headHold} eyes="wide" mouth="o" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS" b="EN EL SÁHARA? #11" size={92} y={180} color2="#FFB703" />
    </AbsoluteFill>
  );
};
