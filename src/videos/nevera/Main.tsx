import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {rnd} from '../futuro/kit';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa} from '../dopa';

/** Corto "Karma, cariño": frutas dentro de la nevera, estilo 3D brillante hecho en SVG */
export const DURATION_S = 20;
const W = 1080, H = 1920, F = 'Montserrat';

type Kind = 'fresa' | 'platano' | 'limon' | 'kiwi' | 'uva' | 'naranja';
type Mouth = 'scream' | 'smirk' | 'frown' | 'o' | 'smile' | 'sip';
const BODY: Record<Kind, [string, string, string]> = {
  fresa: ['#ff6b81', '#e11d48', '#7f0d26'],
  platano: ['#fff3a3', '#facc15', '#a16207'],
  limon: ['#fbffb0', '#e5f227', '#7c8a05'],
  kiwi: ['#c8a46e', '#8b6b3d', '#4a3417'],
  uva: ['#c4a7ff', '#7c3aed', '#3b0f8c'],
  naranja: ['#ffc58a', '#f97316', '#8a3606'],
};

/** ojo grande estilo Pixar */
const Eye: React.FC<{x: number; y: number; r: number; look?: [number, number]; lid?: number; iris?: string; t: number}> = ({x, y, r, look = [0, 0], lid = 0, iris = '#5b3a1e', t}) => {
  const blink = Math.sin(t * 1.7 + x) > 0.985 ? 0.9 : 0;
  const l = Math.max(lid, blink);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r} ry={r * 1.12} fill="url(#sclera)" stroke="#1b1b1b" strokeWidth={r * 0.06} />
      <circle cx={look[0] * r * 0.35} cy={look[1] * r * 0.35} r={r * 0.58} fill={iris} />
      <circle cx={look[0] * r * 0.35} cy={look[1] * r * 0.35} r={r * 0.58} fill="url(#irisShade)" />
      <circle cx={look[0] * r * 0.38} cy={look[1] * r * 0.38} r={r * 0.3} fill="#0b0b0b" />
      <circle cx={look[0] * r * 0.35 - r * 0.18} cy={look[1] * r * 0.35 - r * 0.2} r={r * 0.16} fill="#fff" />
      <circle cx={look[0] * r * 0.35 + r * 0.15} cy={look[1] * r * 0.35 + r * 0.12} r={r * 0.07} fill="#fff" opacity={0.85} />
      {l > 0 && <path d={`M ${-r * 1.05} ${-r * 1.15} L ${r * 1.05} ${-r * 1.15} L ${r * 1.05} ${-r * 1.15 + r * 2.3 * l} Q 0 ${-r * 1.15 + r * 2.3 * l + r * 0.3} ${-r * 1.05} ${-r * 1.15 + r * 2.3 * l} Z`} fill="url(#lidG)" />}
    </g>
  );
};
const MouthEl: React.FC<{m: Mouth; s: number; t: number}> = ({m, s, t}) => {
  if (m === 'scream') { const k = 1 + 0.12 * Math.sin(t * 40); return <g><ellipse cy={10 * s} rx={42 * s} ry={58 * s * k} fill="#3b0a12" stroke="#1b1b1b" strokeWidth={4 * s} /><ellipse cy={40 * s} rx={26 * s} ry={14 * s} fill="#ff5c7a" /><rect x={-30 * s} y={-44 * s * k} width={60 * s} height={12 * s} rx={4 * s} fill="#fff" /></g>; }
  if (m === 'o') return <ellipse cy={6 * s} rx={20 * s} ry={26 * s} fill="#3b0a12" stroke="#1b1b1b" strokeWidth={4 * s} />;
  if (m === 'smirk') return <path d={`M ${-36 * s} ${0} Q ${0} ${22 * s} ${40 * s} ${-14 * s}`} stroke="#1b1b1b" strokeWidth={8 * s} fill="none" strokeLinecap="round" />;
  if (m === 'frown') return <path d={`M ${-30 * s} ${18 * s} Q 0 ${-12 * s} ${30 * s} ${18 * s}`} stroke="#1b1b1b" strokeWidth={8 * s} fill="none" strokeLinecap="round" />;
  if (m === 'sip') return <ellipse rx={12 * s} ry={9 * s} fill="#3b0a12" stroke="#1b1b1b" strokeWidth={4 * s} />;
  return <path d={`M ${-30 * s} 0 Q 0 ${30 * s} ${30 * s} 0`} stroke="#1b1b1b" strokeWidth={8 * s} fill="#7f1d1d" strokeLinecap="round" />;
};
/** brazo/pierna fina */
const Limb: React.FC<{d: string; s: number}> = ({d, s}) => <path d={d} stroke="#2b1a10" strokeWidth={10 * s} fill="none" strokeLinecap="round" />;

/** fruta personaje */
const Fruit: React.FC<{kind: Kind; x: number; y: number; s?: number; t: number; mouth?: Mouth; look?: [number, number]; lid?: number; run?: number; rot?: number; glasses?: number; tear?: number; point?: boolean; arms?: 'up' | 'down' | 'point' | 'cup'; brows?: 'scared' | 'cool' | 'sad' | 'none'}> = ({kind, x, y, s = 1, t, mouth = 'smile', look = [0, 0], lid = 0, run = 0, rot = 0, glasses = 0, tear = -1, arms = 'down', brows = 'none'}) => {
  const [c1, c2, c3] = BODY[kind];
  const legA = run ? Math.sin(t * 22) * 28 : 0;
  const bob = run ? Math.abs(Math.sin(t * 22)) * -14 * s : 0;
  // forma del cuerpo
  const body = kind === 'platano'
    ? `M -60 160 C -120 40 -100 -160 -30 -230 C 0 -250 40 -240 30 -210 C -10 -150 0 20 70 140 C 40 180 -30 190 -60 160 Z`
    : kind === 'fresa' ? `M 0 170 C -120 120 -140 -40 -110 -110 C -80 -170 80 -170 110 -110 C 140 -40 120 120 0 170 Z`
      : kind === 'limon' ? `M -140 0 C -140 -110 -60 -150 0 -150 C 60 -150 140 -110 140 0 C 140 110 60 150 0 150 C -60 150 -140 110 -140 0 Z`
        : kind === 'uva' ? `M 0 -110 C 70 -110 110 -60 110 0 C 110 70 60 115 0 115 C -60 115 -110 70 -110 0 C -110 -60 -70 -110 0 -110 Z`
          : `M 0 -140 C 85 -140 140 -80 140 0 C 140 85 85 140 0 140 C -85 140 -140 85 -140 0 C -140 -80 -85 -140 0 -140 Z`;
  const eyeY = kind === 'platano' ? -120 : kind === 'fresa' ? -40 : -20;
  const eyeX = kind === 'platano' ? 10 : 0;
  const er = kind === 'uva' ? 30 : kind === 'platano' ? 30 : 40;
  const armL = arms === 'up' ? `M -110 0 Q -170 -80 -150 -170` : arms === 'cup' ? `M -110 20 Q -90 90 -10 90` : `M -110 10 Q -170 70 -160 ${120 + legA * 0.5}`;
  const armR = arms === 'up' ? `M 110 0 Q 170 -80 150 -170` : arms === 'point' ? `M 100 -10 L 260 -50` : arms === 'cup' ? `M 110 20 Q 120 80 40 90` : `M 110 10 Q 170 70 160 ${120 - legA * 0.5}`;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={250} rx={120} ry={22} fill="#000" opacity={0.25} />
      <Limb d={`M -40 140 L ${-50 + legA} 240`} s={1} /><Limb d={`M 40 140 L ${50 - legA} 240`} s={1} />
      <ellipse cx={-50 + legA} cy={244} rx={26} ry={12} fill="#2b1a10" /><ellipse cx={50 - legA} cy={244} rx={26} ry={12} fill="#2b1a10" />
      <Limb d={armL} s={1} /><Limb d={armR} s={1} />
      {arms === 'point' && <circle cx={262} cy={-50} r={14} fill="#2b1a10" />}
      <defs>
        <radialGradient id={`g-${kind}`} cx="35%" cy="30%" r="75%"><stop offset="0%" stopColor={c1} /><stop offset="55%" stopColor={c2} /><stop offset="100%" stopColor={c3} /></radialGradient>
      </defs>
      <path d={body} fill={`url(#g-${kind})`} stroke="#1b1b1b" strokeWidth={5} />
      {/* luz de borde fria de la nevera */}
      <path d={body} fill="none" stroke="#bfe6ff" strokeWidth={10} opacity={0.35} transform="translate(6 -4)" />
      {/* brillo especular */}
      <ellipse cx={kind === 'platano' ? -60 : -55} cy={kind === 'platano' ? -60 : -70} rx={kind === 'platano' ? 14 : 34} ry={kind === 'platano' ? 50 : 18} fill="#fff" opacity={0.55} transform={`rotate(-30 -55 -70)`} />
      {kind === 'fresa' && <>{Array.from({length: 22}).map((_, i) => <ellipse key={i} cx={-90 + (i % 6) * 36 + (Math.floor(i / 6) % 2) * 18} cy={-90 + Math.floor(i / 6) * 60} rx={5} ry={8} fill="#fde68a" />)}<path d="M -80 -130 L -40 -170 L -10 -140 L 20 -185 L 40 -140 L 80 -170 L 90 -120 Z" fill="#22c55e" stroke="#14532d" strokeWidth={4} /></>}
      {kind === 'kiwi' && Array.from({length: 40}).map((_, i) => <line key={i} x1={rnd(i) * 240 - 120} y1={rnd(i + 3) * 240 - 120} x2={rnd(i) * 240 - 116} y2={rnd(i + 3) * 240 - 112} stroke="#4a3417" strokeWidth={2} />)}
      {kind === 'limon' && <><ellipse cx={140} cy={0} rx={18} ry={14} fill={c2} stroke="#1b1b1b" strokeWidth={4} /><path d="M -10 -150 q 10 -30 40 -30" stroke="#4d7c0f" strokeWidth={8} fill="none" /><ellipse cx={45} cy={-185} rx={30} ry={14} fill="#65a30d" transform="rotate(-20 45 -185)" /></>}
      {kind === 'platano' && <rect x={18} y={-262} width={20} height={34} rx={5} fill="#5b3a1e" transform="rotate(20 28 -245)" />}
      {/* musculos del platano */}
      {kind === 'platano' && <><path d="M 140 -10 q 50 -50 100 -30" stroke="#facc15" strokeWidth={26} fill="none" strokeLinecap="round" /><circle cx={190} cy={-48} r={26} fill="#fde047" stroke="#1b1b1b" strokeWidth={4} /></>}
      <g transform={`translate(${eyeX} ${eyeY})`}>
        <Eye x={-er * 1.15} y={0} r={er} look={look} lid={lid} t={t} iris={kind === 'limon' ? '#2d6a4f' : '#5b3a1e'} />
        <Eye x={er * 1.15} y={0} r={er} look={look} lid={lid} t={t} iris={kind === 'limon' ? '#2d6a4f' : '#5b3a1e'} />
        {brows === 'scared' && <><path d={`M ${-er * 2} ${-er * 1.5} L ${-er * 0.4} ${-er * 1.9}`} stroke="#1b1b1b" strokeWidth={8} strokeLinecap="round" /><path d={`M ${er * 2} ${-er * 1.5} L ${er * 0.4} ${-er * 1.9}`} stroke="#1b1b1b" strokeWidth={8} strokeLinecap="round" /></>}
        {brows === 'sad' && <><path d={`M ${-er * 2} ${-er * 1.3} L ${-er * 0.4} ${-er * 1.8}`} stroke="#1b1b1b" strokeWidth={8} strokeLinecap="round" /><path d={`M ${er * 2} ${-er * 1.3} L ${er * 0.4} ${-er * 1.8}`} stroke="#1b1b1b" strokeWidth={8} strokeLinecap="round" /></>}
        {brows === 'cool' && <><path d={`M ${-er * 2} ${-er * 1.6} L ${-er * 0.3} ${-er * 1.35}`} stroke="#1b1b1b" strokeWidth={9} strokeLinecap="round" /><path d={`M ${er * 2} ${-er * 1.6} L ${er * 0.3} ${-er * 1.35}`} stroke="#1b1b1b" strokeWidth={9} strokeLinecap="round" /></>}
        {glasses > 0 && <g transform={`translate(0 ${(1 - glasses) * 400}) rotate(${(1 - glasses) * 40})`} opacity={glasses > 0.02 ? 1 : 0}>
          <path d={`M ${-er * 2.3} ${-er * 0.6} L ${er * 2.3} ${-er * 0.6} L ${er * 2.1} ${er * 0.6} Q ${er * 1.2} ${er * 1.1} ${er * 0.3} ${er * 0.3} L ${-er * 0.3} ${er * 0.3} Q ${-er * 1.2} ${er * 1.1} ${-er * 2.1} ${er * 0.6} Z`} fill="#111" />
          <path d={`M ${-er * 1.8} ${-er * 0.4} L ${-er * 1.1} ${-er * 0.4}`} stroke="#fff" strokeWidth={5} opacity={0.7} />
        </g>}
        {tear >= 0 && <path d={`M ${er * 1.2} ${er * 0.9 + tear * 220} q 14 26 0 40 q -14 -14 0 -40 Z`} fill="#7dd3fc" stroke="#fff" strokeWidth={2} />}
        <g transform={`translate(0 ${er * 2})`}><MouthEl m={mouth} s={kind === 'uva' ? 0.6 : 1} t={t} /></g>
      </g>
    </g>
  );
};

/** interior de la nevera */
const Fridge: React.FC<{t: number; light?: number; open?: number}> = ({t, light = 1, open = 1}) => (
  <g>
    <rect width={W} height={H} fill="url(#fridgeBg)" />
    {[560, 1180].map((y) => <g key={y}><rect x={0} y={y} width={W} height={26} fill="#dbeafe" opacity={0.7} /><rect x={0} y={y + 26} width={W} height={8} fill="#1e3a5f" opacity={0.5} /></g>)}
    <rect x={0} y={1700} width={W} height={220} fill="#cfe7ff" opacity={0.35} />
    {/* frascos al fondo */}
    {[[120, 420, '#f59e0b'], [880, 440, '#ef4444'], [300, 1050, '#16a34a'], [800, 1060, '#e2e8f0']].map(([x, y, c], i) => <g key={i} opacity={0.45}><rect x={x as number} y={y as number} width={140} height={140} rx={20} fill={c as string} /><rect x={(x as number) + 10} y={(y as number) - 30} width={120} height={36} rx={8} fill="#64748b" /></g>)}
    <ellipse cx={540} cy={60} rx={260} ry={60} fill="#fff" opacity={0.9 * light} />
    <rect width={W} height={H} fill="url(#coneLight)" opacity={light} />
    {Array.from({length: 26}).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={(rnd(i + 2) * H - t * 30 + H) % H} r={2 + rnd(i) * 3} fill="#fff" opacity={0.35} />)}
    <rect width={W} height={H} fill="#000" opacity={1 - open} />
  </g>
);
/** mano gigante con batidora */
const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; blender?: boolean; grab?: number}> = ({x, y, s = 1, rot = 0, blender = false, grab = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <defs><linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffd7b5" /><stop offset="100%" stopColor="#c98b62" /></linearGradient></defs>
    <rect x={-120} y={-700} width={240} height={620} rx={110} fill="url(#skin)" stroke="#3b2414" strokeWidth={6} />
    <path d="M -150 -120 Q -170 40 -60 90 L 90 90 Q 170 40 150 -120 Z" fill="url(#skin)" stroke="#3b2414" strokeWidth={6} />
    {[-110, -40, 30, 100].map((fx, i) => <rect key={i} x={fx - 30} y={60} width={62} height={160 - grab * 70 - (i === 0 || i === 3 ? 20 : 0)} rx={30} fill="url(#skin)" stroke="#3b2414" strokeWidth={6} />)}
    <rect x={-210} y={-60} width={70} height={150} rx={34} fill="url(#skin)" stroke="#3b2414" strokeWidth={6} transform={`rotate(${-30 + grab * 40} -175 -60)`} />
    {blender && <g transform="translate(0 220)">
      <path d="M -160 0 L 160 0 L 120 420 L -120 420 Z" fill="#dbeafe" opacity={0.55} stroke="#fff" strokeWidth={8} />
      <path d="M -120 60 L -100 380" stroke="#fff" strokeWidth={10} opacity={0.7} />
      <rect x={-150} y={420} width={300} height={160} rx={30} fill="#1f2937" stroke="#111" strokeWidth={6} />
      <circle cx={0} cy={500} r={36} fill="#ef4444" />
      <path d="M -70 380 L 70 360 M -60 360 L 60 390" stroke="#94a3b8" strokeWidth={14} />
    </g>}
  </g>
);
/** batidora llena de platano */
const Blend: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g transform="translate(540 1050)">
    <path d="M -300 -600 L 300 -600 L 230 300 L -230 300 Z" fill="#e0f2fe" opacity={0.4} stroke="#fff" strokeWidth={12} />
    <clipPath id="jar"><path d="M -300 -600 L 300 -600 L 230 300 L -230 300 Z" /></clipPath>
    <g clipPath="url(#jar)"><rect x={-320} y={300 - 700 * k} width={640} height={800} fill="#fde68a" />
      {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={Math.sin(t * 20 + i) * 200} cy={260 - (i * 50 + t * 400) % (700 * k + 1)} rx={30} ry={12} fill="#facc15" opacity={0.8} />)}</g>
    <rect x={-280} y={300} width={560} height={300} rx={50} fill="#111827" stroke="#000" strokeWidth={8} />
    <circle cx={0} cy={450} r={60} fill={Math.sin(t * 30) > 0 ? '#ef4444' : '#7f1d1d'} />
  </g>
);
/** vaso con batido y pajita */
const Smoothie: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(650 1130)">
    <path d="M -70 -170 L 70 -170 L 55 110 L -55 110 Z" fill="#e0f2fe" opacity={0.5} stroke="#fff" strokeWidth={6} />
    <path d="M -65 -110 L 65 -110 L 55 110 L -55 110 Z" fill="#fde68a" />
    <ellipse cy={-110} rx={65} ry={14} fill="#fef3c7" />
    <path d="M 10 -110 L 60 -260 L 130 -260" stroke="#ec4899" strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={-30} cy={-160} r={10} fill="#fff" opacity={0.6} />
  </g>
);

const Line: React.FC<{t: number; at: number; until: number; who: string; txt: string; color: string; y?: number}> = ({t, at, until, who, txt, color, y = 1380}) => {
  if (t < at || t > until) return null;
  const k = easeOut(ramp(t, at, at + 0.15));
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', transform: `scale(${0.6 + 0.4 * k})`, opacity: k}}>
      <div style={{display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 34, color: '#111', background: color, padding: '6px 18px', borderRadius: 14, marginBottom: 10}}>{who}</div>
      <div style={{fontFamily: F, fontWeight: 900, fontSize: 84, color: '#fff', lineHeight: 1.05, textShadow: '0 6px 0 #000, 0 0 24px rgba(0,0,0,0.8)', WebkitTextStroke: '3px #000'}}>{txt}</div>
    </div>
  );
};

export const NeveraShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const cam = (z: number, ox = 540, oy = 960, sx = 0) => `translate(${ox} ${oy}) scale(${z}) translate(${-ox + sx} ${-oy})`;
  let scene: React.ReactNode;
  if (t < 0.7) { // puerta que se abre
    const k = ramp(t, 0.05, 0.35);
    scene = <g transform={cam(1.25 - k * 0.15)}><Fridge t={t} open={k} /><Fruit kind="fresa" x={540} y={1300} s={1.2} t={t} mouth="o" look={[0.3, -0.5]} brows="scared" /><rect width={W} height={H} fill="#fff" opacity={Math.max(0, 1 - Math.abs(t - 0.35) * 5)} /></g>;
  } else if (t < 1.3) {
    const k = easeOut(ramp(t, 0.7, 1.2));
    scene = <g><Fridge t={t} /><Hand x={760 - k * 120} y={-200 + k * 380} s={1.1} rot={-12} blender /></g>;
  } else if (t < 2.0) {
    scene = <g transform={cam(1.9 + (t - 1.3) * 0.3, 540, 960)}><Fridge t={t} /><Fruit kind="fresa" x={540} y={1000} s={1.6} t={t} mouth="scream" look={[0.2, -0.6]} brows="scared" arms="up" /></g>;
  } else if (t < 3.2) { // panico general
    scene = <g><Fridge t={t} />
      <Fruit kind="naranja" x={200 + (t - 2) * 300} y={1320} s={0.7} t={t} mouth="scream" run={1} brows="scared" arms="up" />
      <Fruit kind="fresa" x={900 - (t - 2) * 360} y={1420} s={0.8} t={t} mouth="scream" run={1} brows="scared" arms="up" />
      <Fruit kind="limon" x={540} y={760} s={0.55} t={t} mouth="o" look={[-0.5, 0]} brows="scared" />
      <Fruit kind="platano" x={300} y={760} s={0.6} t={t} mouth="smirk" glasses={1} />
      <Fruit kind="kiwi" x={820} y={780} s={0.6} t={t} mouth="o" brows="scared" />
    </g>;
  } else if (t < 4.1) { // el kiwi se desmaya
    const k = easeOut(ramp(t, 3.3, 3.8));
    scene = <g transform={cam(1.6, 540, 1100)}><Fridge t={t} /><Fruit kind="kiwi" x={540} y={1150} s={1.1} t={t} mouth="o" lid={k} rot={k * -85} brows="scared" />{k > 0.9 && <text x={420} y={800} fontFamily={F} fontWeight={900} fontSize={80} fill="#fff">✦ ✧ ✦</text>}</g>;
  } else if (t < 5.0) { // uvas rodando
    scene = <g transform={cam(1.3, 540, 1300)}><Fridge t={t} />{Array.from({length: 7}).map((_, i) => { const x = ((t * 500 + i * 180) % 1400) - 160; return <g key={i}><Fruit kind="uva" x={x} y={1450 - (i % 2) * 60} s={0.55} t={t} rot={t * 400 + i * 50} mouth="scream" brows="scared" /><text x={x + 40} y={1260 - (i % 2) * 60} fontFamily={F} fontWeight={900} fontSize={34} fill="#fff" opacity={0.9}>aaa!</text></g>; })}</g>;
  } else if (t < 7.4) { // platano chulo
    scene = <g transform={cam(1.35 + (t - 5) * 0.06, 540, 900)}><Fridge t={t} /><Fruit kind="platano" x={500} y={1080} s={1.45} t={t} mouth="smirk" glasses={1} brows="cool" arms={t > 5.6 ? 'point' : 'down'} /></g>;
  } else if (t < 9.0) { // reaccion limon
    scene = <g transform={cam(1.5, 540, 1000)}><Fridge t={t} light={0.8} /><Fruit kind="limon" x={540} y={1050} s={1.1} t={t + Math.sin(t * 60) * 0.002} mouth="frown" look={[-0.4, 0.2]} brows="sad" /><g transform={`translate(${Math.sin(t * 70) * 4} 0)`} /></g>;
  } else if (t < 12.0) { // lagrima a camara lenta
    const k = ramp(t, 9.4, 11.8);
    scene = <g transform={cam(2.3 + (t - 9) * 0.08, 540, 960)} style={{filter: 'saturate(0.6)'}}><Fridge t={t * 0.2} light={0.5} /><g transform={`translate(${Math.sin(t * 50) * 3} 0)`}><Fruit kind="limon" x={540} y={1050} s={1.2} t={t * 0.2} mouth="frown" look={[0, 0.3]} brows="sad" tear={k} lid={0.25} /></g></g>;
  } else if (t < 13.4) { // la mano entra... pasa por el limon
    const k = easeOut(ramp(t, 12, 13.3));
    scene = <g><Fridge t={t} /><Fruit kind="limon" x={380} y={1300} s={0.8} t={t} mouth="o" look={[0.4, -0.6]} brows="scared" /><Fruit kind="platano" x={780} y={1260} s={0.85} t={t} mouth="smirk" glasses={1} brows="cool" /><Hand x={380 + k * 60} y={-500 + k * 1250} s={0.9} rot={-5} /></g>;
  } else if (t < 14.2) { // ... y agarra al platano
    const k = easeOut(ramp(t, 13.4, 14.0));
    scene = <g transform={cam(1.2, 700, 1100)}><Fridge t={t} /><Fruit kind="limon" x={380} y={1300} s={0.8} t={t} mouth="o" look={[0.8, -0.3]} brows="scared" /><Fruit kind="platano" x={780} y={1260} s={0.85} t={t} mouth="o" glasses={1} brows="scared" /><Hand x={440 + k * 340} y={750 + k * 60} s={0.9} rot={-5} grab={k} /></g>;
  } else if (t < 16.0) { // gafas que caen: ¿YO?
    const g = 1 - easeOut(ramp(t, 14.2, 14.9));
    scene = <g transform={cam(2.0, 540, 900)}><Fridge t={t} /><Fruit kind="platano" x={540} y={1000 - Math.max(0, t - 15.2) * 500} s={1.3} t={t} mouth="scream" glasses={g} look={[0, -0.6]} brows="scared" arms="up" /></g>;
  } else if (t < 17.4) { // a la batidora
    const k = ramp(t, 16, 16.8);
    scene = <g><rect width={W} height={H} fill="#0f172a" /><Blend t={t} k={t > 16.8 ? ramp(t, 16.8, 17.3) : 0} />{t < 16.8 && <Fruit kind="platano" x={540} y={200 + k * 700} s={0.7} t={t} rot={k * 200} mouth="scream" brows="scared" arms="up" />}</g>;
  } else { // payoff
    scene = <g transform={cam(1.4 + (t - 17.4) * 0.05, 560, 1000)}><Fridge t={t} light={1} /><Fruit kind="limon" x={460} y={1100} s={1.1} t={t} mouth={t > 18.05 && t < 19.0 ? 'smile' : 'sip'} look={[0, 0]} brows="cool" lid={0.35} arms="cup" /><Smoothie t={t} /></g>;
  }
  const cuts = [0.7, 1.3, 2.0, 3.2, 4.1, 5.0, 7.4, 9.0, 12.0, 13.4, 14.2, 16.0, 17.4];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('nevera/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={cuts} punches={[0.3, 1.3, 5.6, 14.3, 18.05]} impacts={[0.3, 3.7, 14.2, 16.8]} stickers={[{at: 14.4, e: '😱', x: 760, y: 1150, s: 0.8}, {at: 18.4, e: '💅', x: 100, y: 820, s: 0.8}]} bar="#facc15">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <defs>
            <radialGradient id="sclera" cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor="#ffffff" /><stop offset="85%" stopColor="#e2e8f0" /><stop offset="100%" stopColor="#94a3b8" /></radialGradient>
            <radialGradient id="irisShade" cx="50%" cy="30%" r="60%"><stop offset="0%" stopColor="#fff" stopOpacity={0.35} /><stop offset="100%" stopColor="#000" stopOpacity={0.35} /></radialGradient>
            <linearGradient id="lidG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#000" stopOpacity={0.55} /><stop offset="100%" stopColor="#000" stopOpacity={0.25} /></linearGradient>
            <linearGradient id="fridgeBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e0f2fe" /><stop offset="45%" stopColor="#7dd3fc" /><stop offset="100%" stopColor="#0c4a6e" /></linearGradient>
            <radialGradient id="coneLight" cx="50%" cy="0%" r="90%"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="60%" stopColor="#fff" stopOpacity={0} /></radialGradient>
          </defs>
          {scene}
          <rect width={W} height={H} fill="url(#vig)" />
          <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.6} /></radialGradient>
        </svg>
      </Dopa>
      {t >= 16.0 && t < 17.4 && <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 120, color: '#facc15', WebkitTextStroke: '4px #000'}}>BZZZZZ</div>}
      <Line t={t} at={0.3} until={2.0} who="FRESA" txt="¡¡VIENE A POR NOSOTRAS!!" color="#fb7185" y={1500} />
      <Line t={t} at={5.5} until={7.4} who="PLÁTANO" txt="Llevaos al limón. Nadie le quiere." color="#facc15" y={1550} />
      <Line t={t} at={14.3} until={16.0} who="PLÁTANO" txt="¡¿YO?!" color="#facc15" y={1500} />
      <Line t={t} at={18.05} until={20} who="LIMÓN" txt="Karma, cariño." color="#d9f99d" y={1550} />
      {t > 18.8 && <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 110, color: '#fff', WebkitTextStroke: '4px #000', opacity: ramp(t, 18.8, 19.2)}}>KARMA 🍋</div>}
    </AbsoluteFill>
  );
};
export const NeveraThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs>
          <radialGradient id="sclera" cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor="#ffffff" /><stop offset="85%" stopColor="#e2e8f0" /><stop offset="100%" stopColor="#94a3b8" /></radialGradient>
          <radialGradient id="irisShade" cx="50%" cy="30%" r="60%"><stop offset="0%" stopColor="#fff" stopOpacity={0.35} /><stop offset="100%" stopColor="#000" stopOpacity={0.35} /></radialGradient>
          <linearGradient id="lidG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#000" stopOpacity={0.55} /><stop offset="100%" stopColor="#000" stopOpacity={0.25} /></linearGradient>
          <linearGradient id="fridgeBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e0f2fe" /><stop offset="45%" stopColor="#7dd3fc" /><stop offset="100%" stopColor="#0c4a6e" /></linearGradient>
          <radialGradient id="coneLight" cx="50%" cy="0%" r="90%"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="60%" stopColor="#fff" stopOpacity={0} /></radialGradient>
        </defs>
        <Fridge t={1} />
        <Fruit kind="limon" x={360} y={1150} s={1.0} t={1} mouth="sip" brows="cool" lid={0.35} arms="cup" />
        <Smoothie t={1} />
        <Fruit kind="platano" x={830} y={700} s={0.6} t={1} mouth="scream" brows="scared" arms="up" rot={20} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 130, color: '#fff', WebkitTextStroke: '5px #000'}}>KARMA,<br /><span style={{color: '#d9f99d'}}>CARIÑO 🍋</span></div>
    </AbsoluteFill>
  );
};
