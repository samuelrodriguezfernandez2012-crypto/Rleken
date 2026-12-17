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

/** «¿Cuánto aguantarías? #20» — en un incendio forestal (datos reales: un fuego de copas avanza hasta ~20 km/h; en pendiente la
 *  velocidad se duplica cada ~10°; las pavesas saltan más de 1 km por delante; el calor radiante quema la piel a ~100 m y el humo
 *  mata antes que las llamas; huir cuesta abajo, de lado al viento, hacia lo ya quemado; Paradise (California) 2018: ~80 campos
 *  de fútbol por minuto; Pedrógão Grande (Portugal) 2017: 66 muertos, muchos en la carretera N-236-1 dentro de sus coches) */
export const DURATION_S = 61.5;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|fuego|incendio|velocidad|cuesta|pavesas|brasas|calor|humo|salida|abajo|quemado|paradise|coches|sube|subes|terremoto/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';
const SY = 700;
const Num: React.FC<{v: string; size?: number; y?: number; x?: number; c?: string}> = ({v, size = 96, y = 330, x = 960, c = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={size} fill={c} stroke="#111" strokeWidth={10} paintOrder="stroke">{v}</text>;

const DET = T('detrás'), CUANTO = T('cuánto'), P1 = T('paso'), COPAS = T('un', 2), CUESTA = T('cuesta', 2), P2 = T('paso', 2), VIENTO = T('viento'),
  APARECE = T('el', 3), P3 = T('paso', 3), CIEN = T('100'), HUMO = T('y', 3), P4 = T('paso', 4), NUNCA = T('nunca'), HUYE = T('huye'),
  HACIA = T('hacia'), PARA = T('en', 3), PEDRO = T('y', 4), AYER = T('ayer'), SAB = T('sabrías'), MAN = T('mañana');

/** llama animada */
const Flame: React.FC<{x: number; y: number; h: number; t: number; i?: number}> = ({x, y, h, t, i = 0}) => {
  const w = h * 0.42, f = Math.sin(t * 9 + i * 1.7) * 0.18 + 1;
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-w} 0 Q ${-w * 1.1} ${-h * 0.5 * f} 0 ${-h * f} Q ${w * 1.1} ${-h * 0.5 * f} ${w} 0 Z`} fill="#f97316" opacity={0.92} />
    <path d={`M ${-w * 0.55} 0 Q ${-w * 0.6} ${-h * 0.35} 0 ${-h * 0.62 * f} Q ${w * 0.6} ${-h * 0.35} ${w * 0.55} 0 Z`} fill="#fde047" />
  </g>;
};
/** pino: burn 0 verde, 1 ardiendo, 2 calcinado */
const Pine: React.FC<{x: number; y: number; s?: number; burn?: number; t: number; i?: number}> = ({x, y, s = 1, burn = 0, t, i = 0}) => {
  const c1 = burn >= 2 ? '#1c1917' : '#1f4d2b', c2 = burn >= 2 ? '#292524' : '#2f6b3a';
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-40} width={16} height={40} fill={burn >= 2 ? '#0c0a09' : '#5c3d2e'} />
    {burn < 2 || true ? <><polygon points="-60,-30 60,-30 0,-170" fill={c1} /><polygon points="-45,-90 45,-90 0,-210" fill={c2} /></> : null}
    {burn === 1 && <><Flame x={0} y={-30} h={200} t={t} i={i} /><Flame x={-30} y={-60} h={110} t={t} i={i + 3} /><Flame x={30} y={-70} h={120} t={t} i={i + 5} /></>}
    {burn >= 2 && Array.from({length: 3}).map((_, k) => <circle key={k} cx={Math.sin(t * 2 + k + i) * 12} cy={-220 - ((t * 60 + k * 50) % 150)} r={10 + k * 4} fill="#57534e" opacity={0.5} />)}
  </g>;
};
/** ladera: el suelo sube hacia la derecha; front = x del frente del fuego (a la izquierda todo arde) */
const gy = (x: number) => 780 - (x - 480) * 0.42;
const Hill: React.FC<{t: number; front: number; burnt?: number; sky?: string}> = ({t, front, burnt = -1e9, sky = '#c2410c'}) => (
  <g>
    <rect width={1920} height={1080} fill={sky} />
    <circle cx={1300} cy={200} r={70} fill="#fca5a5" opacity={0.5} />
    {Array.from({length: 8}).map((_, i) => <circle key={i} cx={(rnd(i) * 1600 + t * 40 * (1 + rnd(i + 2))) % 1920} cy={120 + rnd(i + 5) * 200} r={90 + rnd(i + 1) * 80} fill="#44403c" opacity={0.35} />)}
    <polygon points={`0,${gy(0)} 1920,${gy(1920)} 1920,1080 0,1080`} fill="#65a30d" />
    <polygon points={`0,${gy(0)} ${Math.max(0, front)},${gy(Math.max(0, front))} ${Math.max(0, front)},1080 0,1080`} fill="#292524" />
    {Array.from({length: 16}).map((_, i) => { const x = 400 + i * 70 + (i % 2) * 20; const y = gy(x) + 30 + (i % 3) * 30;
      return <Pine key={i} x={x} y={y} s={0.75} t={t} i={i} burn={x < burnt ? 2 : x < front ? 1 : 0} />; })}
    {Array.from({length: 6}).map((_, i) => <Flame key={'f' + i} x={front - 20 + i * 8} y={gy(front) + 40 + i * 30} h={160 + (i % 2) * 60} t={t} i={i + 20} />)}
  </g>
);
/** pavesas volando del fuego hacia delante */
const Embers: React.FC<{t: number; n?: number; x0?: number; x1?: number; y0?: number}> = ({t, n = 26, x0 = 700, x1 = 1300, y0 = 560}) => <g>
  {Array.from({length: n}).map((_, i) => { const p = (t * 0.6 + rnd(i)) % 1; const x = x0 + (x1 - x0) * p; const y = y0 - Math.sin(p * Math.PI) * (200 + rnd(i + 3) * 200);
    return <circle key={i} cx={x} cy={y} r={5 + rnd(i + 7) * 6} fill={i % 3 ? '#fb923c' : '#fde047'} opacity={1 - p * 0.4} />; })}
</g>;
/** humo que se traga la escena */
const Smoke: React.FC<{t: number; k: number}> = ({t, k}) => <g>
  {Array.from({length: 22}).map((_, i) => <circle key={i} cx={(rnd(i) * 1400 + 260 + Math.sin(t + i) * 30) - (1 - k) * 900} cy={200 + rnd(i + 4) * 700} r={120 + rnd(i + 2) * 120} fill={i % 2 ? '#44403c' : '#57534e'} opacity={0.75 * k} />)}
</g>;
/** cuadrícula de campos de fútbol que se quema */
const Fields: React.FC<{k: number}> = ({k}) => <g fontFamily={F} fontWeight={900}>
  <rect width={1920} height={1080} fill="#1c1917" />
  {Array.from({length: 80}).map((_, i) => { const cx = 700 + (i % 10) * 54, cy = 340 + Math.floor(i / 10) * 44; const on = i < k * 80;
    return <rect key={i} x={cx} y={cy} width={46} height={40} rx={4} fill={on ? '#ea580c' : '#4d7c0f'} stroke={on ? '#fde047' : '#a3e635'} strokeWidth={3} />; })}
</g>;
/** carretera con coches atrapados entre el fuego */
const Road: React.FC<{t: number; k: number}> = ({t, k}) => <g>
  <rect width={1920} height={1080} fill="#7c2d12" />
  <polygon points="760,1080 1160,1080 1000,380 920,380" fill="#3f3f46" />
  {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={955} y={420 + i * 110} width={10} height={50} fill="#fde047" opacity={0.7} />)}
  {Array.from({length: 10}).map((_, i) => <Pine key={i} x={i < 5 ? 600 + i * 60 : 1100 + (i - 5) * 70} y={420 + (i % 5) * 70} s={0.5 + (i % 5) * 0.08} t={t} i={i} burn={rnd(i) < k ? 1 : 0} />)}
  {[0, 1, 2].map((i) => <g key={i} transform={`translate(${960 + (i - 1) * 40} ${500 + i * 120}) scale(${0.7 + i * 0.2})`}><rect x={-60} y={-34} width={120} height={44} rx={12} fill={['#e63946', '#f1f5f9', '#4CC9F0'][i]} stroke="#111" strokeWidth={4} /><rect x={-40} y={-56} width={80} height={26} rx={8} fill="#94a3b8" stroke="#111" strokeWidth={4} /><circle cx={-60} cy={4} r={6} fill="#fde047" opacity={Math.sin(t * 12 + i) > 0 ? 1 : 0.2} /><circle cx={60} cy={4} r={6} fill="#fde047" opacity={Math.sin(t * 12 + i) > 0 ? 1 : 0.2} /></g>)}
  <Smoke t={t} k={0.12 + k * 0.15} />
</g>;
/** pantalla dividida: agua (sube) vs fuego (baja) */
const Split: React.FC<{t: number; k: number}> = ({t, k}) => <g fontFamily={F} fontWeight={900}>
  <rect x={680} width={280} height={1080} fill="#1f6fa8" />
  <rect x={960} width={280} height={1080} fill="#9a3412" />
  <polygon points="700,700 940,420 940,700" fill="#a16207" /><polygon points="980,700 1220,420 1220,700" fill="#a16207" />
  <rect x={680} y={640 - Math.sin(t * 3) * 10} width={280} height={440} fill="#2b6f9e" opacity={0.9} />
  {Array.from({length: 4}).map((_, i) => <Flame key={i} x={1000 + i * 22} y={690 - i * 34} h={90} t={t} i={i} />)}
  <Hero x={880} y={480} s={0.35} t={t} pose={POSES.armsUp} eyes="normal" mouth="smile" />
  <Hero x={1160} y={460} s={0.35} t={t} pose={k > 0 ? POSES.scared : POSES.armsUp} eyes={k > 0 ? 'scared' : 'normal'} mouth={k > 0 ? 'o' : 'smile'} />
  <text x={820} y={250} textAnchor="middle" fontSize={56} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">🌊 ↑</text>
  {k > 0 && <text x={1100} y={250} textAnchor="middle" fontSize={56} fill="#fff" stroke="#111" strokeWidth={8} paintOrder="stroke">🔥 ↓</text>}
  <line x1={960} y1={0} x2={960} y2={1080} stroke="#fff" strokeWidth={8} />
</g>;

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.5, 1.3, DET, 1000, 520), x: Math.sin(t * 70) * 12}} bg={<Hill t={t} front={820 + t * 50} />} hero={<Hero x={1060 + lt * 30} y={gy(1060 + lt * 30) + 30} s={0.8} t={t * 3} pose={POSES.fly} eyes="scared" mouth="teeth" />} /></V>],
  [DET, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.3, 1.1, CUANTO - DET, 900, 480), x: Math.sin(t * 60) * 10}} bg={<Hill t={t} front={1400} />} fx={<g>{[820, 1000, 1160].map((x, i) => t > DET + i * 0.25 && <circle key={x} cx={x} cy={360} r={40 + (t - DET - i * 0.25) * 500} fill="#fde047" opacity={Math.max(0, 0.8 - (t - DET - i * 0.25) * 2)} />)}<Embers t={t} x0={700} x1={1250} y0={500} /></g>} /></V>],
  [CUANTO, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, P1 - CUANTO, 960, 520)} bg={<Hill t={t} front={600} sky="#ea580c" />} mid={<Hero x={1000} y={gy(1000) + 30} s={0.8} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.2, 1.35, COPAS - P1)} bg={<Hill t={t} front={700 + lt * 300} />} /></V>],
  [COPAS, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.15, CUESTA - COPAS, 960, 480)} bg={<Hill t={t} front={640 + ramp(t, COPAS, CUESTA) * 600} burnt={500 + ramp(t, COPAS, CUESTA) * 300} />} mid={<Hero x={1140} y={gy(1140) + 30} s={0.6} t={t * 3} pose={POSES.fly} eyes="scared" mouth="o" />} hero={t > T('20') ? <Num v="20 KM/H" size={110} y={200} c="#FFD23F" /> : null} /></V>],
  [CUESTA, (lt, t) => { const k = ramp(t, T('10'), T('duplica') + 0.4); return <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.15, P2 - CUESTA, 960, 500)} bg={<g fontFamily={F} fontWeight={900}><rect width={1920} height={1080} fill="#fed7aa" /><rect y={640} width={1920} height={440} fill="#78350f" /><polygon points={`600,640 1300,640 1300,${640 - 700 * Math.tan(((10 + k * 20) * Math.PI) / 180)}`} fill="#65a30d" stroke="#111" strokeWidth={6} />
    {Array.from({length: 5}).map((_, i) => { const x = 640 + i * 130 * (0.5 + easeOut(ramp(t, CUESTA, P2)) * 0.6); return <Flame key={i} x={x} y={640 - (x - 600) * Math.tan(((10 + k * 20) * Math.PI) / 180)} h={110} t={t} i={i} />; })}
    {t > T('10') && <Num v={`${Math.round(10 + k * 20)}°`} size={70} y={610} x={780} c="#fff" />}{t > T('duplica') && <Num v="x2 · x4 · x8" size={86} y={260} c="#FF4D6D" />}</g>} /></V>; }],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.35, VIENTO - P2)} bg={<g><rect width={1920} height={1080} fill="#1c1917" /><Embers t={t} n={40} x0={600} x1={1350} y0={700} /></g>} /></V>],
  [VIENTO, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.15, APARECE - VIENTO, 960, 500)} bg={<Hill t={t} front={720} />} fx={<g><Embers t={t} n={30} x0={720} x1={1260} y0={420} />{t > T('1') && <g><line x1={720} y1={250} x2={1230} y2={250} stroke="#FFD23F" strokeWidth={8} markerEnd="" /><polygon points="1230,232 1262,250 1230,268" fill="#FFD23F" /><Num v="+1 KM" size={90} y={220} c="#FFD23F" /></g>}</g>} /></V>],
  [APARECE, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.15, 1.35, P3 - APARECE, 1000, 520), x: Math.sin(t * 40) * 6}} bg={<g><Hill t={t} front={740} />{Array.from({length: 3}).map((_, i) => <Flame key={i} x={1180 + i * 40} y={gy(1180 + i * 40) + 40} h={60 + easeOut(ramp(t, APARECE, APARECE + 0.6)) * 180} t={t} i={i + 9} />)}</g>} mid={<Hero x={980} y={gy(980) + 30} s={0.7} t={t} pose={POSES.headHold} eyes="scared" mouth="o" />} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={{...kbV(lt, 1.2, 1.35, CIEN - P3), x: Math.sin(t * 30) * 4}} bg={<g><rect width={1920} height={1080} fill="#9a3412" />{Array.from({length: 8}).map((_, i) => <Flame key={i} x={700 + i * 75} y={760} h={300 + (i % 3) * 80} t={t} i={i} />)}</g>} /></V>],
  [CIEN, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.15, HUMO - CIEN, 960, 500)} bg={<g><rect width={1920} height={1080} fill="#c2410c" /><rect y={SY} width={1920} height={400} fill="#292524" />{Array.from({length: 5}).map((_, i) => <Flame key={i} x={700 + i * 30} y={SY + 10} h={320} t={t} i={i} />)}
    {Array.from({length: 5}).map((_, i) => <path key={'h' + i} d={`M ${860 + i * 40} ${SY - 40} q 20 -60 0 -120 q -20 -60 0 -120`} stroke="#fde68a" strokeWidth={4} fill="none" opacity={0.5} transform={`translate(${Math.sin(t * 6 + i) * 8} 0)`} />)}
    <line x1={860} y1={SY + 40} x2={1150} y2={SY + 40} stroke="#FFD23F" strokeWidth={6} /></g>} mid={<Hero x={1170} y={SY} s={0.62} t={t} pose={POSES.hands} eyes="scared" mouth="teeth" />} hero={<g><Num v="100 M" size={96} y={300} c="#FFD23F" />{t > T('piel') && <circle cx={1170} cy={SY - 150} r={90} fill="#ef4444" opacity={0.35 + Math.sin(t * 10) * 0.1} />}</g>} /></V>],
  [HUMO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, P4 - HUMO, 960, 520)} bg={<Hill t={t} front={760} sky="#57534e" />} mid={<Hero x={1060} y={gy(1060) + 30} s={0.7} t={t} pose={POSES.kneel} eyes="scared" mouth="o" />} fx={<Smoke t={t} k={easeOut(ramp(t, HUMO, HUMO + 1.2))} />} hero={t > T('mata') ? <Num v="EL HUMO MATA ANTES" size={62} y={300} c="#FF4D6D" /> : null} /></V>],
  [P4, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.2, 1.35, NUNCA - P4)} bg={<Hill t={t} front={620} sky="#ea580c" />} /></V>],
  [NUNCA, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.15, HUYE - NUNCA, 960, 480)} bg={<Hill t={t} front={1500} burnt={0} sky="#ea580c" />} mid={<g><Hero x={900} y={gy(900) + 30} s={0.6} t={t} pose={POSES.point} eyes="wide" mouth="flat" /><path d="M 980 560 L 1200 420" stroke="#fff" strokeWidth={18} strokeLinecap="round" /><polygon points="1200,390 1240,400 1215,440" fill="#fff" /><g stroke="#e63946" strokeWidth={16} strokeLinecap="round"><line x1={1020} y1={380} x2={1180} y2={560} /><line x1={1180} y1={380} x2={1020} y2={560} /></g></g>} /></V>],
  [HUYE, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.2, HACIA - HUYE, 960, 520)} bg={<Hill t={t} front={1600} burnt={0} />} mid={<Hero x={1150 - lt * 200} y={gy(1150 - lt * 200) + 30} s={0.62} t={t * 3} pose={POSES.fly} eyes="wide" mouth="o" flip rotate={10} />} hero={<g>{t > T('abajo') && <Num v="↓ ABAJO" size={70} y={220} x={840} c="#7BF59A" />}{t > T('lado') && <Num v="↔ DE LADO" size={60} y={310} x={1080} c="#4CC9F0" />}</g>} /></V>],
  [HACIA, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.0, 1.2, PARA - HACIA, 960, 500)} bg={<g><Hill t={t} front={1220} burnt={1060} sky="#9a3412" /></g>} mid={<Hero x={880} y={gy(880) + 40} s={0.65} t={t} pose={t > T('volver') ? POSES.cheer : POSES.idle} eyes="normal" mouth={t > T('volver') ? 'smile' : 'flat'} />} hero={t > T('sin') ? <Num v="SIN COMBUSTIBLE" size={64} y={240} c="#7BF59A" /> : null} /></V>],
  [PARA, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, PEDRO - PARA)} bg={<Fields k={easeOut(ramp(t, T('80') - 0.3, PEDRO - 0.2))} />} hero={<g><Num v="PARADISE · 2018" size={58} y={200} c="#FFD23F" />{t > T('80') && <Num v="80 CAMPOS/MIN" size={56} y={290} c="#FF4D6D" />}</g>} /></V>],
  [PEDRO, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.25, AYER - PEDRO, 960, 560)} bg={<Road t={t} k={ramp(t, PEDRO, AYER)} />} hero={<g><Num v="PORTUGAL · 2017" size={58} y={200} c="#FFD23F" />{t > T('66') && <Num v={`${Math.round(66 * easeOut(ramp(t, T('66'), T('66') + 0.6)))}`} size={150} y={360} c="#FF4D6D" />}</g>} /></V>],
  [AYER, (lt, t) => <V><Cine t={t} blur={1} mood="day" cam={kbV(lt, 1.0, 1.15, SAB - AYER)} bg={<Split t={t} k={t > T('hoy') ? 1 : 0} />} /></V>],
  [SAB, (lt, t) => <V><Cine t={t} blur={1} mood="dusk" cam={kbV(lt, 1.15, 1.3, 3)} bg={<Split t={t} k={1} />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(fuego|explotan|incendio|20|10|duplica|brasas|1$|delante|100|piel|humo|nunca|abajo|quemado|2018|80|66|coches|sube|subes|alcanza)/i), P1, P2, P3, P4];
const IMPACT = [0, DET, T('20'), T('duplica'), T('aparece'), CIEN, T('mata'), T('66'), T('alcanza'), P1, P2, P3, P4];
const STICK = [{at: 0.2, e: '🔥', x: 120, y: 620}, {at: T('20'), e: '🏎️', x: 780, y: 1180, s: 0.8}, {at: T('brasas'), e: '✨', x: 120, y: 1180, s: 0.8},
  {at: T('piel'), e: '🥵', x: 780, y: 620}, {at: T('humo'), e: '😶‍🌫️', x: 120, y: 1180, s: 0.8}, {at: T('quemado'), e: '⬛', x: 780, y: 1180, s: 0.8},
  {at: T('2018'), e: '⚽', x: 120, y: 620}, {at: T('coches'), e: '🚗', x: 780, y: 1180, s: 0.8}];

export const IncendioShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#c2410c', overflow: 'hidden'}}>
      <Audio src={staticFile('incendio/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#f97316">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={DET - 0.05} a="EL FUEGO" b="CORRE MÁS QUE TÚ" size={100} color2="#f97316" />
        <VBig t={t} at={CUANTO} until={P1 - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UN INCENDIO?" size={84} color2="#FFD23F" />
        <VBig t={t} at={P1} until={COPAS - 0.05} a="PASO 1" b="LA VELOCIDAD" size={115} color2="#f97316" />
        <VBig t={t} at={P2} until={VIENTO - 0.05} a="PASO 2" b="LAS PAVESAS" size={115} color2="#FFD23F" />
        <VBig t={t} at={P3} until={CIEN - 0.05} a="PASO 3" b="EL CALOR" size={125} color2="#FF4D6D" />
        <VBig t={t} at={P4} until={NUNCA - 0.05} a="PASO 4" b="LA SALIDA" size={125} color2="#7BF59A" />
        <VBig t={t} at={SAB} until={MAN - 0.05} a="¿SABRÍAS" b="CUÁL ES CUÁL?" size={110} color2="#7BF59A" />
        <SerieTag t={t} ep={20} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={20} next="¿EN UN TERREMOTO?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#cbd5e1" /><rect y={430} width={760} height={130} fill="#78716c" />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${110 + i * 180} 430) rotate(${Math.sin(t * 14 + i) * 4})`}><rect x={-60} y={-(160 + (i % 2) * 80)} width={120} height={160 + (i % 2) * 80} fill={['#f4a261', '#e2e8f0', '#4CC9F0', '#e63946'][i]} stroke="#111" strokeWidth={5} />
          {[0, 1, 2].map((j) => <rect key={j} x={-36} y={-(140 + (i % 2) * 80) + j * 50} width={22} height={28} fill="#fef3c7" stroke="#111" strokeWidth={3} />)}</g>)}
        <path d="M 380 440 L 360 480 L 400 500 L 370 560" stroke="#111" strokeWidth={8} fill="none" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const IncendioThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="red" cam={kbV(0, 1.5, 1.5, 1, 1000, 520)} bg={<Hill t={1} front={960} />} hero={<Hero x={1080} y={gy(1080) + 30} s={0.8} t={1} pose={POSES.fly} eyes="scared" mouth="teeth" rotate={-12} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS EN UN" b="INCENDIO? #20" size={70} y={180} color2="#f97316" />
    </AbsoluteFill>
  );
};
