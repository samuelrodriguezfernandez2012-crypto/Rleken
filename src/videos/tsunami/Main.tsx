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

/** «¿Cuánto aguantarías? #19» — en un tsunami (datos reales: en mar abierto ~800 km/h y <1 m de altura; al llegar a la costa frena
 *  y crece (hasta ~30 m en Aceh, 2004); el mar suele retirarse antes (aviso natural); ~30 cm de corriente tumban a un adulto;
 *  evacuación vertical (colina o 4.ª planta); Índico 26-12-2004 ~230.000 muertos; Tilly Smith (10 años) salvó a ~100 personas en
 *  la playa de Mai Khao, Phuket, gracias a una clase de geografía) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|tsunami|mar|ola|avión|muro|aviso|fuerza|océano|sube|colina|planta|tilly|geografía|playa|saber/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const DES = T('desaparecer'), CAM = T('camina'), ERR = T('error'), TIEN = T('tienes'), CUANTO = T('cuánto'), P1 = T('paso'), BARCO = T('barco'),
  P2 = T('paso', 2), ANTES = T('pero'), P3 = T('paso', 3), CON = T('con'), P4 = T('paso', 4), Y04 = T('el', 7), PHU = T('pero', 2),
  GEO = T('geografía'), GRI = T('gritó'), MATO = T('lo'), PREG = T('tú'), MAN = T('mañana');

/** costa: retreat 0 = mar normal, 1 = el mar se ha ido dejando el fondo al aire */
const Coast: React.FC<{t: number; retreat?: number; dark?: boolean}> = ({t, retreat = 0, dark}) => {
  const shore = 640 - retreat * 230;
  return <g>
    <rect width={1920} height={1080} fill={dark ? '#7a8fa3' : '#9fd3f0'} />
    {!dark && <circle cx={1320} cy={180} r={64} fill="#fff3b0" opacity={0.9} />}
    <rect y={380} width={1920} height={shore - 380} fill="#3a8fc4" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${(i * 300 + t * 50) % 2100 - 100} ${shore - 14} q 30 -12 60 0`} stroke="#d6f0ff" strokeWidth={5} fill="none" />)}
    <rect y={shore} width={1920} height={640 - shore + 2} fill="#8d7a5a" />
    {retreat > 0.3 && Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={720 + rnd(i) * 480} cy={shore + 20 + rnd(i + 4) * Math.max(10, 600 - shore)} rx={18} ry={8} fill={i % 2 ? '#f97316' : '#cbd5e1'} transform={`rotate(${Math.sin(t * 9 + i) * 30} ${720 + rnd(i) * 480} ${shore + 20})`} />)}
    <rect y={640} width={1920} height={440} fill="#e6c98f" />
    {[600, 1340].map((x, i) => <g key={x} transform={`translate(${x} ${SY - 40})`}><rect x={-8} y={-220} width={16} height={240} fill="#7c5a3a" transform="rotate(6)" />{[0, 1, 2, 3, 4].map((j) => <ellipse key={j} cx={Math.cos(j * 1.3) * 70 + 20} cy={-220 + Math.sin(j * 1.3) * 20} rx={80} ry={18} fill="#2f855a" transform={`rotate(${j * 72 + Math.sin(t * 2 + i) * 4} 20 -220)`} />)}</g>)}
  </g>;
};
/** el muro de agua: h = altura en px, x = posición del frente */
const Wave: React.FC<{t: number; h: number; x?: number; base?: number}> = ({t, h, x = 960, base = 640}) => (
  <g>
    <path d={`M ${x - 1200} ${base} L ${x - 1200} ${base - h} Q ${x - 300} ${base - h - 40} ${x + 40} ${base - h + 20} Q ${x + 160} ${base - h + 60} ${x + 90} ${base - h + 150} Q ${x + 40} ${base - h * 0.55} ${x + 200} ${base} Z`} fill="#1f6fa8" stroke="#0b3a5c" strokeWidth={6} />
    <path d={`M ${x - 1200} ${base - h} Q ${x - 300} ${base - h - 40} ${x + 40} ${base - h + 20} Q ${x + 160} ${base - h + 60} ${x + 90} ${base - h + 150}`} fill="none" stroke="#e8f6ff" strokeWidth={22} strokeLinecap="round" />
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={x + 60 + rnd(i) * 160 + Math.sin(t * 8 + i) * 10} cy={base - h + 40 + rnd(i + 2) * h * 0.8} r={10 + rnd(i + 5) * 18} fill="#ffffff" opacity={0.85} />)}
  </g>
);
/** corte del océano: el bulto de la ola cruza rápido; un avión encima y un barco que ni lo nota */
const Ocean: React.FC<{t: number; k: number; boat?: boolean; plane?: boolean}> = ({t, k, boat, plane}) => {
  const bx = 720 + ((k * 520) % 520);
  const yAt = (x: number) => 520 - 26 * Math.exp(-(((x - bx) / 70) ** 2));
  return <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#bfe3f7" />
    <path d={`M 0 1080 L 0 520 ${Array.from({length: 49}).map((_, i) => `L ${i * 40} ${yAt(i * 40)}`).join(' ')} L 1920 520 L 1920 1080 Z`} fill="#1f6fa8" />
    <rect y={900} width={1920} height={180} fill="#3b3024" />
    <text x={960} y={760} textAnchor="middle" fontSize={34} fill="#bfe3f7" opacity={0.8}>4.000 M DE PROFUNDIDAD</text>
    {plane && <g transform={`translate(${bx - 10} ${240 + Math.sin(t * 3) * 6})`}><rect x={-90} y={-16} width={180} height={32} rx={16} fill="#f1f5f9" stroke="#111" strokeWidth={4} /><polygon points="-20,-10 30,-10 0,-70" fill="#cbd5e1" stroke="#111" strokeWidth={4} /><polygon points="-90,-14 -70,-14 -95,-50" fill="#cbd5e1" stroke="#111" strokeWidth={4} /></g>}
    {boat && <g transform={`translate(1000 ${yAt(1000) - 8}) rotate(${(yAt(1010) - yAt(990)) * 0.8})`}><polygon points="-80,0 80,0 60,30 -60,30" fill="#e63946" stroke="#111" strokeWidth={4} /><rect x={-6} y={-90} width={8} height={90} fill="#5c3d2e" /><polygon points="2,-86 2,-14 60,-20" fill="#fff" stroke="#111" strokeWidth={3} /></g>}
  </g>;
};
/** perfil de la costa: el fondo sube y la ola frena y crece */
const Shoal: React.FC<{t: number; k: number}> = ({t, k}) => {
  const wx = 600 + k * 480, h = 20 + k * k * 380;
  return <g>
    <rect width={1920} height={1080} fill="#bfe3f7" />
    <rect y={560} width={1920} height={520} fill="#1f6fa8" />
    <path d={`M ${wx - 160} 560 Q ${wx - 40} ${560 - h} ${wx + 30} ${560 - h} Q ${wx + 70} ${560 - h + 40} ${wx + 40} 560 Z`} fill="#1f6fa8" stroke="#e8f6ff" strokeWidth={8} />
    <polygon points="0,1080 0,980 900,900 1240,600 1920,520 1920,1080" fill="#c9a46a" />
    <line x1={1180} y1={560} x2={1180} y2={560 - 400} stroke="#FFD23F" strokeWidth={6} strokeDasharray="20 12" opacity={k > 0.85 ? 1 : 0} />
  </g>;
};
/** inundación: el océano entra con coches y troncos */
const Flood: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <Coast t={t} />
    <rect y={640 - k * 160} width={1920} height={600} fill="#2b6f9e" opacity={0.92} />
    {Array.from({length: 6}).map((_, i) => { const x = ((t * 260 + i * 330) % 1500) + 400 - 300; const y = 640 - k * 160 + 10 + (i % 2) * 40;
      return i % 2 ? <rect key={i} x={1920 - x} y={y} width={120} height={22} rx={11} fill="#7c5a3a" transform={`rotate(${Math.sin(t * 3 + i) * 15} ${1920 - x} ${y})`} /> :
        <g key={i} transform={`translate(${1920 - x} ${y}) rotate(${Math.sin(t * 2 + i) * 20})`}><rect x={-60} y={-30} width={120} height={36} rx={10} fill={['#e63946', '#f4a261', '#4CC9F0'][i % 3]} stroke="#111" strokeWidth={4} /><circle cx={-35} cy={8} r={12} fill="#222" /><circle cx={35} cy={8} r={12} fill="#222" /></g>; })}
    {Array.from({length: 20}).map((_, i) => <circle key={'f' + i} cx={(rnd(i) * 1920 - t * 300 * (1 + rnd(i + 1))) % 1920 + 1920} cy={640 - k * 160 + rnd(i + 3) * 20} r={8 + rnd(i + 6) * 10} fill="#e8f6ff" opacity={0.8} />)}
  </g>
);
/** edificio con plantas: el héroe sube a la 4.ª */
const Tower: React.FC<{t: number; k: number; water: number}> = ({t, k, water}) => {
  const fl = (n: number) => 640 - n * 90;
  const fy = fl(Math.min(4, k * 4));
  return <g fontFamily={F} fontWeight={900}>
    <Coast t={t} />
    <rect x={1010} y={fl(5)} width={200} height={640 - fl(5)} fill="#e2e8f0" stroke="#111" strokeWidth={6} />
    {[1, 2, 3, 4].map((n) => <g key={n}><line x1={1010} y1={fl(n)} x2={1210} y2={fl(n)} stroke="#111" strokeWidth={4} /><text x={1180} y={fl(n) + 40} textAnchor="end" fontSize={30} fill={n === 4 ? '#e63946' : '#64748b'}>{n}ª</text></g>)}
    <rect y={640 - water} width={1920} height={water + 10} fill="#2b6f9e" opacity={0.85} />
    <Hero x={960 + (k > 0.05 ? 110 : 0)} y={fy} s={0.36} t={t * 3} pose={k > 0.98 ? POSES.armsUp : POSES.fly} eyes="wide" mouth="o" />
  </g>;
};
/** mapa del Índico con las ondas del terremoto */
const Indico: React.FC<{t: number; k: number; n: number}> = ({t, k, n}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#1f5f8f" />
    <path d="M 640 0 L 900 0 L 930 260 L 860 420 L 780 360 Z" fill="#7aa35a" stroke="#111" strokeWidth={4} />
    <path d="M 1000 0 L 1300 0 L 1280 200 L 1160 260 L 1080 330 L 1040 260 Z" fill="#7aa35a" stroke="#111" strokeWidth={4} />
    <path d="M 1050 380 L 1150 460 L 1250 560 L 1230 590 L 1120 500 Z" fill="#7aa35a" stroke="#111" strokeWidth={4} />
    <ellipse cx={850} cy={520} rx={34} ry={52} fill="#7aa35a" stroke="#111" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => { const r = ((k * 700 + i * 170) % 700); return <circle key={i} cx={1110} cy={470} r={r} fill="none" stroke="#e8f6ff" strokeWidth={8} opacity={1 - r / 700} />; })}
    <circle cx={1110} cy={470} r={14} fill="#FF4D6D" stroke="#fff" strokeWidth={4} />
    <Num v="26 DIC 2004" size={52} y={160} x={960} c="#FFD23F" />
    {n > 0 && <Num v={n.toLocaleString('es-ES')} size={120} y={960} c="#FF4D6D" />}
  </g>
);
/** Tilly: la niña en la playa señalando el mar que se va */
const Tilly: React.FC<{t: number; retreat: number; shout?: boolean}> = ({t, retreat, shout}) => (
  <g>
    <Coast t={t} retreat={retreat} />
    <g transform={`translate(${1040} ${SY})`}><Hero x={0} y={0} s={0.62} t={t} pose={shout ? POSES.shout : POSES.point} eyes="wide" mouth="o" flip /><polygon points="-34,-112 34,-112 46,-60 -46,-60" fill="#f472b6" stroke="#111" strokeWidth={4} /></g>
    <Hero x={850} y={SY} s={0.85} t={t} pose={shout ? POSES.scared : POSES.idle} eyes={shout ? 'wide' : 'normal'} mouth={shout ? 'o' : 'flat'} />
  </g>
);
/** pizarra de la clase de geografía */
const Board: React.FC<{k: number}> = ({k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#d9c7a3" />
    <rect x={700} y={250} width={520} height={420} rx={10} fill="#1f3b2d" stroke="#7c5a3a" strokeWidth={18} />
    <text x={960} y={330} textAnchor="middle" fontSize={44} fill="#f8fafc">TSUNAMI</text>
    <path d={`M 740 560 Q 860 ${560 - 140 * k} 940 520 Q 1000 500 1180 560`} stroke="#93c5fd" strokeWidth={8} fill="none" />
    <text x={960} y={410} textAnchor="middle" fontSize={30} fill="#fde68a" opacity={k}>1. EL MAR SE RETIRA</text>
    <text x={960} y={460} textAnchor="middle" fontSize={30} fill="#fde68a" opacity={ramp(k, 0.5, 1)}>2. ¡CORRE ARRIBA!</text>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.6, 1.35, 0.8, 960, 560), x: Math.sin(t * 70) * 14}} bg={<g><Coast t={t} /><Wave t={t} h={460 + lt * 60} x={860 + lt * 60} base={640} /></g>} hero={<Hero x={1090} y={SY + 40} s={0.9} t={t * 3} pose={POSES.fly} eyes="scared" mouth="teeth" />} /></V>],
  [DES, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.3, 1.1, CAM - DES, 960, 520)} bg={<Coast t={t} retreat={easeOut(ramp(t, DES - 0.2, CAM))} />} mid={<Hero x={960} y={SY} s={0.7} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [CAM, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.3, ERR - CAM, 960, 520)} bg={<Coast t={t} retreat={1} />} mid={<Hero x={900 + lt * 80} y={SY - 10 - lt * 60} s={0.6} t={t * 3} pose={POSES.wave} eyes="normal" mouth="smile" />} /></V>],
  [ERR, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.0, 1.25, TIEN - ERR, 960, 420), x: Math.sin(t * 60) * 8}} bg={<Coast t={t} retreat={1} />} mid={<Wave t={t} h={60 + lt * 60} x={1500} base={410} />} hero={<Hero x={960} y={SY - 60} s={0.6} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} /></V>],
  [TIEN, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, CUANTO - TIEN)} bg={<rect width={1920} height={1080} fill="#0f1d33" />} hero={<g fontFamily={F} fontWeight={900}><circle cx={960} cy={500} r={210} fill="#0B1a30" stroke="#fff" strokeWidth={10} /><line x1={960} y1={500} x2={960 + Math.sin(-lt * 6) * 160} y2={500 - Math.cos(-lt * 6) * 160} stroke="#FF4D6D" strokeWidth={12} strokeLinecap="round" /><Num v={`${9 - Math.floor(lt * 2)}:${String(59 - (Math.floor(lt * 40) % 60)).padStart(2, '0')}`} size={110} y={720} c="#fff" /></g>} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, P1 - CUANTO, 960, 520)} bg={<Coast t={t} />} mid={<Hero x={960} y={SY} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.2, 1.35, T('en', 2) - P1)} bg={<Ocean t={t} k={lt * 0.15} plane />} /></V>],
  [T('en', 2), (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, BARCO - T('en', 2))} bg={<Ocean t={t} k={ramp(t, T('en', 2), BARCO) * 0.6} plane />} hero={<g>{t > T('800') && <Num v="800 KM/H" size={84} y={170} c="#FFD23F" />}{t > T('menos') && <Num v="< 1 M" size={70} y={430} x={1100} c="#fff" />}</g>} /></V>],
  [BARCO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.3, P2 - BARCO, 1000, 520)} bg={<Ocean t={t} k={0.25 + ramp(t, BARCO, P2) * 0.3} boat />} hero={t > T('nota') ? <Num v="¿OLA? ¿QUÉ OLA?" size={52} y={300} c="#fff" /> : null} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, ANTES - P2)} bg={<Shoal t={t} k={easeOut(ramp(t, T('llegar'), T('30') + 0.4))} />} hero={t > T('30') ? <Num v="30 M" size={110} y={200} c="#FF4D6D" /> : null} /></V>],
  [ANTES, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, P3 - ANTES, 960, 480)} bg={<Coast t={t} retreat={easeOut(ramp(t, T('retira'), T('metros') + 0.4))} />} hero={t > T('aviso') ? <g><Num v="⚠ AVISO" size={90} y={300} c="#FFD23F" /></g> : null} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.2, 1.4, T('no') - P3, 960, 520), x: Math.sin(t * 50) * 8}} bg={<Coast t={t} />} mid={<Wave t={t} h={300} x={700 + lt * 300} />} /></V>],
  [T('no'), (lt, t) => <V><Cine t={t} blur={1} mood="cold" cam={{...kbV(lt, 1.0, 1.2, CON - T('no'), 960, 560), x: Math.sin(t * 40) * 6}} bg={<Flood t={t} k={easeOut(ramp(t, T('no'), T('entrando') + 0.5))} />} /></V>],
  [CON, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.2, 1.4, P4 - CON, 960, 600)} bg={<Coast t={t} />} mid={<g><rect y={SY - 40} width={1920} height={500} fill="#2b6f9e" opacity={0.9} /><Hero x={960} y={SY + 20} s={0.8} t={t} pose={t > T('tumba') ? POSES.fly : POSES.scared} eyes="scared" mouth="o" rotate={t > T('tumba') ? -80 * easeOut(ramp(t, T('tumba'), T('tumba') + 0.4)) : 0} /><rect x={1160} y={SY - 40} width={24} height={80} fill="#FFD23F" stroke="#111" strokeWidth={4} /></g>} hero={t > T('30', 2) ? <Num v="30 CM" size={90} y={420} c="#FFD23F" /> : null} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, T('sube') - P4, 960, 520)} bg={<Coast t={t} />} mid={<g><Hero x={960} y={SY} s={0.8} t={t} pose={POSES.fists} eyes="wide" mouth="flat" />{t > T('playa') && <g stroke="#e63946" strokeWidth={14}><line x1={800} y1={400} x2={1120} y2={640} /><line x1={1120} y1={400} x2={800} y2={640} /></g>}</g>} /></V>],
  [T('sube'), (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, Y04 - T('sube'), 1040, 420)} bg={<Tower t={t} k={easeOut(ramp(t, T('sube'), T('edificio') + 0.3))} water={ramp(t, T('cuarta'), Y04) * 120} />} hero={t > T('cuarta') ? <Num v="4ª PLANTA" size={64} y={150} c="#7BF59A" /> : null} /></V>],
  [Y04, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, PHU - Y04)} bg={<Indico t={t} k={ramp(t, Y04, PHU)} n={Math.round(230000 * easeOut(ramp(t, T('murieron'), T('personas') + 0.3)) / 1000) * 1000} />} /></V>],
  [PHU, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.1, 1.3, GEO - PHU, 960, 520)} bg={<Tilly t={t} retreat={easeOut(ramp(t, T('vio'), T('retirarse') + 0.6))} />} hero={t > T('tilly') ? <Num v="TILLY · 10 AÑOS" size={54} y={300} c="#f472b6" /> : null} /></V>],
  [GEO, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.2, GRI - GEO)} bg={<Board k={ramp(t, GEO, GRI)} />} /></V>],
  [GRI, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={{...kbV(lt, 1.2, 1.0, MATO - GRI, 960, 520), ...(t < T('familia') + 0.4 ? {x: Math.sin(t * 50) * 6} : {})}} bg={<Tilly t={t} retreat={1} shout />} mid={t > T('evacuaron') ? <g>{Array.from({length: 7}).map((_, i) => <Hero key={i} x={((i * 120 + (t - T('evacuaron')) * 260) % 900) + 520} y={SY + 30 + (i % 2) * 20} s={0.32} t={t * 4 + i} pose={POSES.fly} eyes="wide" mouth="o" flip />)}</g> : null} hero={t > T('100') ? <Num v="100 SALVADOS" size={70} y={260} c="#7BF59A" /> : null} /></V>],
  [MATO, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.3, PREG - MATO, 960, 520)} bg={<Coast t={t} retreat={1} dark />} mid={<g>{Array.from({length: 5}).map((_, i) => <Hero key={i} x={760 + i * 100} y={SY - 70 + (i % 2) * 20} s={0.32} t={t + i} pose={POSES.wave} eyes="normal" mouth="smile" />)}</g>} hero={t > T('saber') ? <Num v="NO SABER" size={86} y={300} c="#FF4D6D" /> : null} /></V>],
  [PREG, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.25, 3, 960, 520)} bg={<Coast t={t} retreat={0.6} />} hero={<><Hero x={880} y={SY} s={0.8} t={t} pose={POSES.point} eyes="wide" mouth="o" /><g transform={`translate(1110 ${SY - 10})`}><rect x={-6} y={-200} width={12} height={200} fill="#5c3d2e" /><rect x={-110} y={-260} width={220} height={90} rx={8} fill="#FF4D6D" stroke="#111" strokeWidth={5} /><text y={-222} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill="#fff">SI EL MAR SE VA</text><text y={-190} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#FFD23F">¡SUBE!</text></g></>} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(desaparecer|error|minutos|tsunami|800|avión|muro|30|aviso|océano|tumba|sube|2004|230\.000|tilly|geografía|100|ola\.|saber)/i), P1, P2, P3, P4];
const IMPACT = [0, ERR, T('30') + 0.1, T('entrando'), T('tumba'), T('230.000'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '🌊', x: 120, y: 620}, {at: CAM, e: '🐟', x: 780, y: 1180, s: 0.8}, {at: T('avión'), e: '✈️', x: 120, y: 1180, s: 0.8},
  {at: T('aviso'), e: '⚠️', x: 780, y: 620}, {at: T('tumba'), e: '😵', x: 120, y: 1180, s: 0.8}, {at: T('edificio'), e: '🏢', x: 780, y: 1180, s: 0.8},
  {at: T('geografía'), e: '📚', x: 120, y: 620}, {at: T('100'), e: '🦸‍♀️', x: 780, y: 1180, s: 0.8}];

export const TsunamiShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#9fd3f0', overflow: 'hidden'}}>
      <Audio src={staticFile('tsunami/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#4CC9F0">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={DES - 0.05} a="UN TSUNAMI" b="VA A POR TI" size={115} color2="#4CC9F0" />
        <VBig t={t} at={TIEN} until={CUANTO - 0.05} a="TIENES" b="10 MINUTOS" size={120} color2="#FF4D6D" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UN TSUNAMI?" size={84} color2="#FFD23F" />
        <VBig t={t} at={P1} until={T('en', 2) - 0.05} a="PASO 1" b="EL AVIÓN INVISIBLE" size={100} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={T('al') - 0.05} a="PASO 2" b="EL MURO" size={130} color2="#FF4D6D" />
        <VBig t={t} at={P3} until={T('no') - 0.05} a="PASO 3" b="LA FUERZA" size={125} color2="#FFD23F" />
        <VBig t={t} at={P4} until={T('no', 2) - 0.05} a="PASO 4" b="LA HUIDA" size={125} color2="#7BF59A" />
        <VBig t={t} at={PREG} until={MAN - 0.05} a="¿TÚ LO" b="HABRÍAS SABIDO?" size={105} color2="#7BF59A" />
        <SerieTag t={t} ep={19} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={19} next="¿EN UN INCENDIO FORESTAL?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#3b1d12" /><rect y={430} width={760} height={130} fill="#4a3326" />
        {Array.from({length: 7}).map((_, i) => <g key={i} transform={`translate(${60 + i * 105} 430)`}><polygon points="-40,0 40,0 0,-170" fill="#1f4d2b" /><polygon points="-30,0 30,0 0,-110" fill="#2f6b3a" />
          <path d={`M -36 0 Q -40 ${-80 - Math.sin(t * 8 + i) * 20} 0 ${-150 - Math.sin(t * 6 + i) * 30} Q 40 -80 36 0 Z`} fill="#f97316" opacity={0.9} /><path d={`M -18 0 Q -20 -50 0 ${-90 - Math.sin(t * 9 + i) * 15} Q 20 -50 18 0 Z`} fill="#fde047" /></g>)}
        <g transform="translate(380 470)"><circle cy={-120} r={26} fill="#111" /><rect x={-24} y={-96} width={48} height={60} fill="#1d4ed8" /><line x1={-14} y1={-36} x2={-20} y2={0} stroke="#111" strokeWidth={10} /><line x1={14} y1={-36} x2={20} y2={0} stroke="#111" strokeWidth={10} /></g></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const TsunamiThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="cold" cam={kbV(0, 1.5, 1.5, 1, 960, 520)} bg={<g><Coast t={1} /><Wave t={1} h={480} x={880} base={640} /></g>} hero={<Hero x={1090} y={SY + 40} s={0.9} t={1} pose={POSES.fly} eyes="scared" mouth="teeth" />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UN" b="TSUNAMI? #19" size={70} y={180} color2="#4CC9F0" />
    </AbsoluteFill>
  );
};
