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

export const DURATION_S = 55;
const T = makeT(words as any);
const Caps = makeCaps(words as any, /\d|agujero|negro|sagitario|millones|soles|tiempo|lento|horizonte|luz|espaguetización|fideo|despedaza|nada|nunca|congelado|rojo|siempre/i);
const kbV = (lt: number, s0: number, s1: number, d = 6, ox = 960, oy = 540) => kb(lt, 1 + (s0 - 1) * 0.3, 1 + (s1 - 1) * 0.3, d, ox, oy);
const F = 'Montserrat';

const GAL = T('el'), P1 = T('paso'), PERO1 = T('pero'), P2 = T('paso', 2), P3 = T('paso', 3), PEQ = T('en', 1), PERO = T('pero', 2), FUERA = T('y', 2), END = T('tú'), MAN = T('mañana');

/** agujero negro con disco de acrecion */
const BH: React.FC<{t: number; x?: number; y?: number; r?: number}> = ({t, x = 960, y = 470, r = 150}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 2.6} fill="#ff9e00" opacity={0.08} />
    <circle r={r * 1.7} fill="#ffb703" opacity={0.12} />
    {Array.from({length: 8}).map((_, i) => <ellipse key={'b' + i} rx={r * (2.9 - i * 0.16)} ry={r * (0.55 - i * 0.03)} fill="none" stroke={['#ffb703', '#fb8500', '#ffd166', '#fff3b0'][i % 4]} strokeWidth={r * 0.09} opacity={0.75} strokeDasharray={`${r * 0.6} ${r * 0.25}`} strokeDashoffset={-t * r * (2 + i * 0.3)} transform="rotate(-10)" />)}
    <circle r={r * 1.08} fill="none" stroke="#ffd166" strokeWidth={r * 0.1} opacity={0.9} />
    <circle r={r} fill="#000" />
    {Array.from({length: 4}).map((_, i) => <path key={'f' + i} d={`M ${-r * (2.9 - i * 0.16)} 0 A ${r * (2.9 - i * 0.16)} ${r * (0.55 - i * 0.03)} 0 0 0 ${r * (2.9 - i * 0.16)} 0`} fill="none" stroke={['#ffb703', '#fb8500', '#ffd166', '#fff3b0'][i % 4]} strokeWidth={r * 0.09} opacity={0.85} transform="rotate(-10)" />)}
  </g>
);
const Space: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g><rect width={1920} height={1080} fill="#03020a" /><Stars t={t} n={180} />{children}</g>
);
/** heroe estirado (espaguetizacion) */
const Stretch: React.FC<{t: number; k: number; x?: number; y?: number; red?: number; rot?: number}> = ({t, k, x = 960, y = 900, red = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 / (1 + k * 0.8)} ${1 + k * 2.2}) translate(${-x} ${-y})`} style={{filter: red > 0 ? `sepia(${red}) saturate(${1 + red * 4}) hue-rotate(${-30 * red}deg)` : undefined}}>
    <Hero x={x} y={y} s={0.9} t={t} pose={k > 0.3 ? POSES.scared : POSES.fly} eyes="wide" mouth="o" />
  </g>
);
/** dos relojes: tu y la Tierra */
const Clocks: React.FC<{t: number}> = ({t}) => (
  <g fontFamily={F} fontWeight={900}>
    {[[835, 0.15, 'TÚ'], [1085, 2.2, 'TIERRA']].map(([x, sp, l], i) => (
      <g key={i} transform={`translate(${x} 720) scale(0.62)`}>
        <circle r={130} fill="#fff" stroke="#111" strokeWidth={10} />
        <line y2={-100} stroke="#111" strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 360 * (sp as number)})`} />
        <line x2={60} stroke="#E63946" strokeWidth={12} strokeLinecap="round" transform={`rotate(${t * 30 * (sp as number)})`} />
        <text y={200} textAnchor="middle" fontSize={56} fill="#fff" stroke="#111" strokeWidth={7} paintOrder="stroke">{l}</text>
      </g>
    ))}
  </g>
);
/** rayos de luz que caen dentro */
const Light: React.FC<{t: number}> = ({t}) => (
  <g>{Array.from({length: 10}).map((_, i) => { const p = (t * 0.5 + i / 10) % 1; const a = (i / 10) * Math.PI * 2; const R = 900 * (1 - p) + 150;
    return <line key={i} x1={960 + Math.cos(a) * R} y1={470 + Math.sin(a) * R * 0.7} x2={960 + Math.cos(a + 0.3) * (R - 120)} y2={470 + Math.sin(a + 0.3) * (R - 120) * 0.7} stroke="#fff3b0" strokeWidth={8} strokeLinecap="round" opacity={1 - p * 0.6} />; })}</g>
);

const SHOTS: Shot[] = [
  [0, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.5, 1.2, 0.6)} bg={<Space t={t}><BH t={t} r={170} /></Space>} hero={<Stretch t={t} k={0.1 + lt * 0.6} y={880} rot={lt * 60} />} /></V>],
  [0.6, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.3, 1.1, 0.6)} bg={<Space t={t}><BH t={t} r={110} y={360} /></Space>} hero={<Stretch t={t} k={1.4} y={860} />} /></V>],
  [1.2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.3, 0.6)} bg={<Space t={t}><BH t={t} r={260} /></Space>} hero={<g opacity={0.8}><Stretch t={0} k={0} y={820} red={1} /></g>} /></V>],
  [1.8, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.2, 1.0, GAL - 1.8)} bg={<Space t={t}><BH t={t} r={90} y={330} /></Space>} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.fly} eyes="wide" mouth="o" rotate={Math.sin(t * 2) * 15} />} /></V>],
  [GAL, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.25, P1 - GAL)} bg={<Space t={t}><BH t={t} r={190} /></Space>} hero={<text x={960} y={900} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={100} fill="#fff" stroke="#111" strokeWidth={9} paintOrder="stroke">{Math.round(4000000 * easeOut(ramp(t, T('4') - 0.4, T('soles') + 0.2))).toLocaleString('es-ES')} ☀️</text>} /></V>],
  [P1, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, PERO1 - P1)} bg={<Space t={t}><BH t={t} r={60} y={300} x={1100} /></Space>} hero={<Hero x={900} y={GY + 20} s={1.2} t={t} pose={POSES.fly} eyes="happy" mouth="smile" rotate={Math.sin(t) * 10} />} /></V>],
  [PERO1, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, P2 - PERO1)} bg={<Space t={t}><BH t={t} r={70} y={300} /></Space>} hero={<Clocks t={t} />} /></V>],
  [P2, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, P3 - P2)} bg={<Space t={t}><BH t={t} r={200} /><Light t={t} /></Space>} hero={<Hero x={960} y={GY + 40} s={0.9} t={t} pose={POSES.scared} eyes="wide" mouth="o" />} /></V>],
  [P3, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, PEQ - P3)} bg={<Space t={t}><BH t={t} r={150} y={330} /></Space>} hero={<Stretch t={t} k={easeOut(ramp(t, T('gravedad'), T('fideo') + 0.4)) * 1.6} y={880} />} /></V>],
  [PEQ, (lt, t) => <V><Cine t={t} blur={1} mood="red" cam={kbV(lt, 1.0, 1.25, PERO - PEQ)} bg={<Space t={t}><BH t={t} r={45} y={420} /></Space>} hero={<Stretch t={t} k={1.6 + lt * 1.2} y={880} red={ramp(lt, 1, 3)} rot={lt * 20} />} /></V>],
  [PERO, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.15, FUERA - PERO)} bg={<Space t={t}><BH t={t} r={420} y={380} /></Space>} hero={<Hero x={960} y={GY + 20} s={1.0} t={t} pose={POSES.shrug} eyes="happy" mouth="smile" />} /></V>],
  [FUERA, (lt, t) => { const k = ramp(lt, 0.5, END - FUERA); return <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, END - FUERA, 960, 640)} bg={<Space t={t}><BH t={t} r={260} /></Space>} hero={<g opacity={1 - k * 0.6}><Stretch t={0} k={0} y={820} red={k} /></g>} /></V>; }],
  [END, (lt, t) => <V><Cine t={t} blur={1} mood="night" cam={kbV(lt, 1.0, 1.2, 3)} bg={<Space t={t}><BH t={t} r={140} y={330} /></Space>} hero={<Hero x={960} y={GY + 20} s={1.2} t={t} pose={POSES.shrug} eyes="wide" mouth="o" />} /></V>],
];
const PUNCH = [...wordTimes(words as any, /^(agujero|millones|lento|horizonte|luz|espaguetización|fideo|despedaza|nada|nunca|congelado|rojo)/i), P1, P2, P3];
const IMPACT = [0, 0.6, T('escapar'), T('despedaza'), T('congelado')];
const STICK = [{at: 0.2, e: '🕳️', x: 120, y: 620}, {at: T('soles'), e: '☀️', x: 780, y: 1180, s: 0.8}, {at: PERO1 + 0.4, e: '⏳', x: 120, y: 1180, s: 0.8},
  {at: T('fideo'), e: '🍝', x: 780, y: 620}, {at: T('despedaza'), e: '💀', x: 120, y: 1180, s: 0.8}, {at: T('nada'), e: '😌', x: 780, y: 1180, s: 0.8}, {at: T('congelado'), e: '🥶', x: 120, y: 620}];

export const NegroShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#05050F', overflow: 'hidden'}}>
      <Audio src={staticFile('negro/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={SHOTS.slice(1).map((s) => s[0])} punches={PUNCH} impacts={IMPACT} stickers={STICK} bar="#FFB703">
        {pick(t, SHOTS)}
        {SHOTS.map((s, i) => i > 0 && <Flash key={i} t={t} at={s[0]} dur={0.1} max={0.4} />)}
        <VBig t={t} at={0.03} until={GAL - 0.05} a="¿CUÁNTO AGUANTARÍAS" b="EN UN AGUJERO NEGRO?" size={90} color2="#FFB703" />
        <VBig t={t} at={GAL} until={P1 - 0.05} a="SAGITARIO A*" b="4 MILLONES DE SOLES" size={105} color2="#FFB703" />
        <VBig t={t} at={P1} until={P2 - 0.05} a="PASO 1" b="TU TIEMPO SE FRENA" size={115} color2="#4CC9F0" />
        <VBig t={t} at={P2} until={P3 - 0.05} a="PASO 2" b="NI LA LUZ ESCAPA" size={125} color2="#FFD166" />
        <VBig t={t} at={P3} until={PEQ - 0.05} a="PASO 3" b="ESPAGUETIZACIÓN" size={92} color2="#FF4D6D" />
        <VBig t={t} at={PEQ} until={PERO - 0.05} a="AGUJERO PEQUEÑO" b="TE DESPEDAZA" size={120} color2="#FF4D6D" />
        <VBig t={t} at={PERO} until={FUERA - 0.05} a="UNO GIGANTE" b="NO NOTAS NADA" size={125} color2="#7BF59A" />
        <VBig t={t} at={FUERA} until={END - 0.05} a="DESDE FUERA" b="CONGELADO PARA SIEMPRE" size={95} color2="#FF4D6D" />
        <VBig t={t} at={END} until={MAN - 0.05} a="¿TÚ TE" b="ASOMARÍAS?" size={140} color2="#FFB703" />
        <SerieTag t={t} ep={12} />
      </Dopa>
      {t < MAN && <Caps t={t} />}
      <FollowCard t={t} at={MAN} ep={12} next="¿DENTRO DEL SOL?"><svg viewBox="0 0 760 560" width={760} height={560}><rect width={760} height={560} fill="#05050f" />{Array.from({length: 12}).map((_, i) => <line key={i} x1={380} y1={280} x2={380 + Math.cos(i / 12 * 6.28 + t) * 260} y2={280 + Math.sin(i / 12 * 6.28 + t) * 260} stroke="#ffb703" strokeWidth={14} opacity={0.6} />)}<circle cx={380} cy={280} r={170} fill="#ff8800" /><circle cx={380} cy={280} r={130} fill="#ffb703" /></svg></FollowCard>
    </AbsoluteFill>
  );
};

export const NegroThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill>
      <V><Cine t={1} blur={1} mood="night" cam={kbV(0, 1.3, 1.3, 1)} bg={<Space t={1}><BH t={1} r={200} y={430} /></Space>} hero={<Stretch t={1} k={1.2} y={900} />} /></V>
      <VBig t={1} at={0} a="¿CUÁNTO AGUANTARÍAS" b="EN UN AGUJERO NEGRO? #12" size={84} y={180} color2="#FFB703" />
    </AbsoluteFill>
  );
};
