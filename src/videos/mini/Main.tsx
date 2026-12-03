import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {makeT} from '../../kitV2';
import {Cine, Flash, kb, GY, rnd} from '../futuro/kit';
import {Hero, POSES} from '../futuro/props';
import {V, VBig, makeCaps, pick, Shot, ramp, easeOut} from '../futuro/vkit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

export const DURATION_S = 70;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|pequeño|centímetros|milímetros|micras|gato|mesa|gota|agua|aire|miel|ácaro|borroso|bacteria|luz|ciego|billones/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';

const D1 = T('día', 2), PERO = T('pero'), CUAN = T('cuanto'), D2 = T('día', 3), D3 = T('día', 4), EL = T('el'), D4 = T('día', 5), D5 = T('día', 6), MIS = T('mis'),
  D6 = T('día', 7), LAS = T('las'), Y = T('y', 2), END = T('hasta');

/** etiqueta de tamaño */
const Size: React.FC<{txt: string}> = ({txt}) => (
  <g transform="translate(960 960)" fontFamily={F} fontWeight={900}>
    <rect x={-220} y={-70} width={440} height={110} rx={28} fill="#0B0620" stroke="#7BF59A" strokeWidth={7} />
    <text y={12} textAnchor="middle" fontSize={70} fill="#7BF59A">{txt}</text>
  </g>
);
/** mesa y gato gigante */
const Room: React.FC<{t: number; cat?: number}> = ({t, cat = 1}) => (
  <g>
    <rect width={1920} height={1080} fill="#f2cc8f" />
    <rect y={860} width={1920} height={220} fill="#9c6644" />
    <rect x={420} y={420} width={760} height={40} fill="#7f5539" stroke="#111" strokeWidth={6} />
    <rect x={460} y={460} width={30} height={400} fill="#7f5539" /><rect x={1110} y={460} width={30} height={400} fill="#7f5539" />
    {cat > 0 && <g transform={`translate(1500 ${560 + Math.sin(t * 2) * 6})`} opacity={cat}>
      <path d="M -200 300 Q -220 -80 0 -100 Q 220 -80 200 300 Z" fill="#6c757d" stroke="#111" strokeWidth={8} />
      <path d="M -150 -60 L -170 -200 L -60 -100 Z M 150 -60 L 170 -200 L 60 -100 Z" fill="#6c757d" stroke="#111" strokeWidth={8} />
      <ellipse cx={-70} cy={0} rx={40} ry={50} fill="#ffd23f" /><ellipse cx={70} cy={0} rx={40} ry={50} fill="#ffd23f" />
      <ellipse cx={-70} cy={0} rx={10 + Math.abs(Math.sin(t)) * 8} ry={44} fill="#111" /><ellipse cx={70} cy={0} rx={10 + Math.abs(Math.sin(t)) * 8} ry={44} fill="#111" />
      <path d="M -20 70 L 20 70 L 0 92 Z" fill="#ff8fab" />
    </g>}
  </g>
);
/** gota gigante con el heroe dentro */
const Drop: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#a8dadc" />
    <rect y={820} width={1920} height={260} fill="#457b9d" />
    <Hero x={960 + Math.sin(t * 6) * 14} y={760} s={0.9} t={t} pose={POSES.scared} eyes="wide" mouth="o" />
    <path d={`M 960 ${260 + Math.sin(t * 3) * 10} C 1180 420 1260 600 1240 700 A 280 ${170 + Math.sin(t * 4) * 8} 0 1 1 680 700 C 660 600 740 420 960 ${260 + Math.sin(t * 3) * 10} Z`} fill="#4cc9f0" opacity={0.45} stroke="#fff" strokeWidth={8} />
    <ellipse cx={860} cy={480} rx={40} ry={90} fill="#fff" opacity={0.5} transform="rotate(25 860 480)" />
  </g>
);
/** aire espeso como miel */
const Honey: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#f4a261" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M 0 ${120 + i * 80} ${Array.from({length: 10}).map((_, j) => `Q ${j * 200 + 100} ${120 + i * 80 + Math.sin(t * 0.8 + j + i) * 30} ${(j + 1) * 200} ${120 + i * 80}`).join(' ')}`} stroke="#ffd166" strokeWidth={10} fill="none" opacity={0.5} />)}
    <g transform={`translate(${880 + Math.sin(t * 0.7) * 60} ${520 + Math.sin(t * 1.1) * 30}) rotate(-10)`}>
      <Hero x={0} y={180} s={0.8} t={t * 0.3} pose={POSES.fly} eyes="closed" mouth="frown" />
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 70} cy={-20} rx={70} ry={24} fill="#fff" opacity={0.6} transform={`rotate(${s * (20 + Math.sin(t * 2) * 10)} ${s * 30} -20)`} />)}
    </g>
  </g>
);
/** acaro gigante */
const Mite: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#e9d8a6" />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 3) * 1080} r={6 + rnd(i + 1) * 20} fill="#ccb98a" />)}
    <g transform={`translate(1060 ${560 + Math.sin(t * 3) * 6})`}>
      {Array.from({length: 8}).map((_, i) => { const s = i < 4 ? -1 : 1, k = i % 4; return <path key={i} d={`M ${s * 80} ${-40 + k * 40} q ${s * 140} ${-60 + Math.sin(t * 6 + i) * 20} ${s * 220} ${60 + k * 20}`} stroke="#b08968" strokeWidth={18} fill="none" strokeLinecap="round" />; })}
      <ellipse rx={190} ry={150} fill="#ddb892" stroke="#111" strokeWidth={8} />
      <ellipse cx={0} cy={-150} rx={70} ry={50} fill="#ddb892" stroke="#111" strokeWidth={8} />
      {Array.from({length: 10}).map((_, i) => <line key={i} x1={-150 + i * 33} y1={-100} x2={-160 + i * 33} y2={-170} stroke="#7f5539" strokeWidth={4} />)}
    </g>
    <Hero x={800} y={GY + 20} s={0.55} t={t} pose={POSES.scared} eyes="wide" mouth="o" />
  </g>
);
/** ondas de luz y bacterias */
const Micro: React.FC<{t: number; blind?: number}> = ({t, blind = 0}) => (
  <g>
    <rect width={1920} height={1080} fill="#14213d" />
    {Array.from({length: 7}).map((_, i) => { const x = rnd(i) * 1920, y = 200 + rnd(i + 2) * 700; return <g key={i} transform={`translate(${x} ${y}) rotate(${rnd(i + 5) * 180 + t * 10})`}><rect x={-80} y={-30} width={160} height={60} rx={30} fill="#7bf59a" opacity={0.55} />{Array.from({length: 6}).map((_, j) => <line key={j} x1={-70 + j * 28} y1={-30} x2={-74 + j * 28} y2={-50} stroke="#7bf59a" strokeWidth={4} />)}</g>; })}
    {Array.from({length: 4}).map((_, i) => <path key={i} d={`M 0 ${300 + i * 150} ${Array.from({length: 12}).map((_, j) => `Q ${j * 160 + 40 - (t * 300) % 160} ${300 + i * 150 + (j % 2 ? -70 : 70)} ${(j + 1) * 160 - (t * 300) % 160} ${300 + i * 150}`).join(' ')}`} stroke={['#ff4d6d', '#ffd23f', '#4cc9f0', '#b983ff'][i]} strokeWidth={8} fill="none" opacity={0.75} />)}
    <Hero x={960} y={620} s={0.5} t={t} pose={POSES.reach} eyes={blind > 0.5 ? 'closed' : 'wide'} mouth="o" />
    <rect width={1920} height={1080} fill="#000" opacity={blind * 0.75} />
  </g>
);
/** cuerpo con bacterias */
const Body: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g fontFamily={F} fontWeight={900}>
    <rect width={1920} height={1080} fill="#0a0a14" />
    <g transform="translate(960 520)">
      <circle cy={-300} r={80} fill="#1d3557" stroke="#4cc9f0" strokeWidth={6} />
      <path d="M -110 -210 L 110 -210 L 140 120 L 60 120 L 50 380 L -50 380 L -60 120 L -140 120 Z" fill="#1d3557" stroke="#4cc9f0" strokeWidth={6} />
      {Array.from({length: 120}).map((_, i) => { if (i / 120 > k) return null; const x = (rnd(i) - 0.5) * 220, y = -180 + rnd(i + 7) * 520; return <circle key={i} cx={x} cy={y} r={4 + Math.sin(t * 6 + i) * 1.5} fill="#7bf59a" opacity={0.9} />; })}
    </g>
    <text x={960} y={980} textAnchor="middle" fontSize={50} fill="#7BF59A" stroke="#111" strokeWidth={7} paintOrder="stroke">{Math.round(38 * k)}.000.000.000.000</text>
  </g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.5, 1.2, 0.6, 960, 560)} bg={<Drop t={t} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.3, 1.1, 0.6, 980, 560)} bg={<Mite t={t} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.3, 0.6, 960, 620)} bg={<Room t={t} />} hero={<Hero x={1000} y={440 + lt * 500} s={0.35} t={t} pose={POSES.fly} eyes="wide" mouth="o" rotate={lt * 200} />} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1.5} mood="future" cam={kbV(lt, 1.2, 1.0, 0.6)} bg={<Micro t={t} />} /></V>],
  [2.4, (lt, t) => <V><Cine t={t} blur={1.5} mood="future" cam={kbV(lt, 1.1, 1.3, D1 - 2.4)} bg={<Body t={t} k={1} />} /></V>],
  [D1, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.25, PERO - D1, 1000, 420)} bg={<Room t={t} cat={ramp(t, T('gato') - 0.3, T('gato') + 0.2)} />} hero={<><Hero x={1000} y={420} s={0.35} t={t} pose={POSES.idle} eyes="wide" /><Size txt="17 cm" /></>} /></V>],
  [PERO, (lt, t) => { const k = ramp(t, T('caigo'), CUAN); return <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, CUAN - PERO, 1000, 640)} bg={<Room t={t} />} hero={<Hero x={1060} y={420 + 440 * k} s={0.35} t={t} pose={k >= 1 ? POSES.cheer : POSES.fly} eyes={k >= 1 ? 'happy' : 'wide'} mouth={k >= 1 ? 'grin' : 'o'} rotate={k >= 1 ? 0 : k * 160} />} /></V>; }],
  [CUAN, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.0, 1.15, D2 - CUAN, 1000, 640)} bg={<Room t={t} />} hero={<><Hero x={1060} y={860} s={0.35} t={t} pose={POSES.cheer} eyes="happy" mouth="grin" /><text x={1060} y={720} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill="#2a9d8f" stroke="#111" strokeWidth={7} paintOrder="stroke">0 DAÑO</text></>} /></V>],
  [D2, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.0, 1.2, D3 - D2, 960, 560)} bg={<Drop t={t} />} hero={<Size txt="1,7 cm" />} /></V>],
  [D3, (lt, t) => <V><Cine t={t} blur={1.5} mood="dusk" cam={kbV(lt, 1.0, 1.2, D4 - D3)} bg={<Honey t={t} />} hero={<Size txt="1,7 mm" />} /></V>],
  [D4, (lt, t) => <V><Cine t={t} blur={1.5} mood="day" cam={kbV(lt, 1.2, 1.0, D5 - D4, 980, 560)} bg={<Mite t={t} />} hero={<Size txt="0,17 mm" />} /></V>],
  [D5, (lt, t) => { const b = easeOut(ramp(t, T('borroso') - 0.3, T('borroso') + 0.5)); return <V><Cine t={t} blur={1.5 + b * 10} mood="future" cam={kbV(lt, 1.0, 1.15, D6 - D5)} bg={<Micro t={t} />} hero={<Size txt="17 µm" />} /></V>; }],
  [D6, (lt, t) => <V><Cine t={t} blur={1.5} mood="future" cam={kbV(lt, 1.0, 1.2, Y - D6, 960, 600)} bg={<Micro t={t} blind={easeOut(ramp(t, T('ciego') - 0.3, T('ciego') + 0.4))} />} hero={<Size txt="1,7 µm" />} /></V>],
  [Y, (lt, t) => <V><Cine t={t} blur={1.5} mood="future" cam={kbV(lt, 1.0, 1.2, END - Y, 960, 500)} bg={<Body t={t} k={easeOut(ramp(t, T('38') - 0.6, T('bacterias') + 0.3))} />} /></V>],
  [END, (lt, t) => <V><Cine t={t} blur={1.5} mood="cold" cam={kbV(lt, 1.2, 1.0, 6, 960, 560)} bg={<Drop t={t} />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(17|1,7|0,17|2|gato|mesa|gota|miel|ácaro|borroso|bacteria|ciego|38)/i), D1, D2, D3, D4, D5, D6];
const IMPACT = [0, T('gato'), T('nada'), T('atrapa'), D4 + 0.6, T('ciego'), T('38')];
const STICK = [{at: 0.2, e: '😱', x: 120, y: 620}, {at: T('gato'), e: '🐱', x: 780, y: 620, s: 0.8}, {at: CUAN + 0.3, e: '😎', x: 120, y: 1180, s: 0.8}, {at: T('atrapa'), e: '💧', x: 780, y: 620},
  {at: T('miel'), e: '🍯', x: 120, y: 1180, s: 0.8}, {at: D4 + 1.5, e: '🕷️', x: 780, y: 620, s: 0.8}, {at: T('ciego'), e: '🙈', x: 120, y: 620}, {at: T('38') + 0.3, e: '🦠', x: 780, y: 1180, s: 0.8}];

export const MiniShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const big = (at: number, until: number, a: string, b: string, size = 130, c = '#fff', c2 = '#7BF59A') => <VBig t={t} at={at} until={until - 0.05} a={a} b={b} size={size} color={c} color2={c2} />;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('mini/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#7BF59A">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        {big(0.03, D1, 'CADA DÍA', 'x10 MÁS PEQUEÑO', 115, '#fff', '#7BF59A')}
        {big(D1, PERO, 'DÍA 1', 'UN GATO = MONSTRUO', 110)}
        {big(PERO, D2, 'ME CAIGO', 'Y NO ME PASA NADA', 110)}
        {big(D2, D3, 'DÍA 2', 'UNA GOTA ME ATRAPA', 110, '#fff', '#4CC9F0')}
        {big(D3, D4, 'DÍA 3', 'EL AIRE ES MIEL', 125, '#fff', '#FFB703')}
        {big(D4, D5, 'DÍA 4', 'UN ÁCARO ES ENORME', 110, '#fff', '#FF4D6D')}
        {big(D5, D6, 'DÍA 5', 'TODO BORROSO', 125, '#fff', '#B983FF')}
        {big(D6, Y, 'DÍA 6', 'ME QUEDO CIEGO', 125, '#fff', '#FF4D6D')}
        {big(Y, END, '38 BILLONES', 'DENTRO DE TI', 125, '#7BF59A', '#fff')}
        {big(END, 1e9, '¿HASTA QUÉ', 'DÍA AGUANTAS?', 125)}
      </Dopa>
      {t > END + 1 && <div style={{position: 'absolute', right: 80, top: 1560 + Math.sin((t - END) * 8) * 18, fontSize: 150}}>👇</div>}
      <Caps t={t} />
    </AbsoluteFill>
  );
};
export const MiniThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1.5} mood="cold" cam={kbV(0, 1.4, 1.4, 1, 960, 560)} bg={<Drop t={1} />} /></V>
      <VBig t={1} at={0} a="CADA DÍA" b="x10 MÁS PEQUEÑO" size={120} y={160} color="#fff" color2="#7BF59A" />
    </AbsoluteFill>
  );
};
