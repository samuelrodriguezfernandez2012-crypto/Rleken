import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa} from '../dopa';
import {World, Blocky, Look, Cam, mixCam, toScreen} from '../pueblo/kit';
import {Town, Court} from '../pueblo/town';
import tm from './t.json';

/** «In this town, everybody has a Christmas tree… except me. HUSS!» — meme de 5 s */
type V3 = [number, number, number];
export const ARBOL_DUR = 5.3;
const HU: number[] = tm.times;
const BO: number[] = tm.bounces;
const WORDS: [string, number][] = [['in', 0.06], ['this', 0.15], ['town', 0.32], ['everybody', 0.67], ['has', 1.02], ['a', 1.11], ['christmas', 1.19], ['tree', 1.45], ['except', 1.81], ['me', 2.07]];
const T_ME = 1.81, T_COURT = HU[0] - 0.12;

const ME: Look = {shirt: '#1e3fbf', pants: '#1e3fbf', hair: 'cap', hairColor: '#1d2fa8', capUnder: '#1d2fa8', iris: '#2b1a0e', shoes: '#f1f1f1'};
const PAIRS: {a: Look; b: Look; p: V3}[] = [
  {a: {shirt: '#0ea5e9', pants: '#27272a', hair: 'short', hairColor: '#3b2412'}, b: {shirt: '#f43f5e', pants: '#374151', hair: 'long', hairColor: '#fde68a'}, p: [-2.3, 0, 1.0]},
  {a: {shirt: '#84cc16', pants: '#1f2937', hair: 'spiky', hairColor: '#111'}, b: {shirt: '#ec4899', pants: '#111827', hair: 'bob', hairColor: '#7c2d12'}, p: [2.3, 0, 1.2]},
  {a: {shirt: '#f97316', pants: '#1e3a8a', hair: 'swoop', hairColor: '#111'}, b: {shirt: '#a855f7', pants: '#27272a', hair: 'bun', hairColor: '#111'}, p: [-3.4, 0, -2.6]},
  {a: {shirt: '#14b8a6', pants: '#27272a', hair: 'short', hairColor: '#7c2d12'}, b: {shirt: '#facc15', pants: '#1e3a8a', hair: 'long', hairColor: '#c2410c'}, p: [3.5, 0, -2.4]},
  {a: {shirt: '#e11d48', pants: '#1f2937', hair: 'cap', hairColor: '#111', capUnder: '#111'}, b: {shirt: '#f9a8d4', pants: '#f472b6', hair: 'bun', hairColor: '#fbbf24'}, p: [-5.2, 0, -5.4]},
  {a: {shirt: '#8b5cf6', pants: '#27272a', hair: 'spiky', hairColor: '#3b2412'}, b: {shirt: '#22d3ee', pants: '#374151', hair: 'bob', hairColor: '#111'}, p: [5.4, 0, -5.2]},
];
const MEP: V3 = [0, 0, 4.2];
const CP: V3 = [60, 0, -2];

/** altura del balon: rebota en el suelo en cada BO y la mano lo empuja arriba */
const ballY = (t: number) => {
  const prev = [...BO].reverse().find((b) => b <= t);
  const next = BO.find((b) => b > t);
  if (prev === undefined || next === undefined) return 0.3 + 0.75 * Math.abs(Math.sin(t * 5));
  const k = (t - prev) / (next - prev);
  return 0.3 + 0.8 * Math.sin(Math.PI * k);
};

const OneWord: React.FC<{t: number}> = ({t}) => {
  if (t >= T_COURT) {
    const h = [...HU].reverse().find((x) => x <= t + 0.02);
    if (h === undefined) return null;
    const k = easeOut(ramp(t, h - 0.02, h + 0.06));
    return <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', transform: `scale(${1.25 - 0.25 * k})`}}>
      <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 150, color: '#ecff3d', WebkitTextStroke: '10px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 8px 0 #1c1f00'}}>HUSS!</span>
    </div>;
  }
  const w = [...WORDS].reverse().find(([, s]) => s <= t + 0.03);
  if (!w) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center'}}>
    <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 112, color: '#ffffff', WebkitTextStroke: '9px #111', paintOrder: 'stroke fill', textShadow: '0 6px 0 #111'}}>{w[0]}</span>
  </div>;
};

const Ball: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <mesh castShadow><sphereGeometry args={[0.3, 24, 16]} /><meshStandardMaterial color="#c2662d" roughness={0.7} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.302, 0.012, 6, 32]} /><meshStandardMaterial color="#2a160a" /></mesh>
    <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.302, 0.012, 6, 32]} /><meshStandardMaterial color="#2a160a" /></mesh>
  </group>
);

const Gift: React.FC<{p: V3; c: string}> = ({p, c}) => (
  <group position={p}>
    <mesh castShadow><boxGeometry args={[0.62, 0.5, 0.5]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    <mesh><boxGeometry args={[0.13, 0.52, 0.52]} /><meshStandardMaterial color="#ffd23f" /></mesh>
    <mesh><boxGeometry args={[0.64, 0.52, 0.13]} /><meshStandardMaterial color="#ffd23f" /></mesh>
  </group>
);
const Tree: React.FC<{p: V3}> = ({p}) => (
  <group position={p} scale={1.25}>
    <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.12, 0.14, 0.6, 10]} /><meshStandardMaterial color="#7c3f12" /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.0 + i * 0.62, 0]} castShadow><coneGeometry args={[0.95 - i * 0.24, 1.0, 14]} /><meshStandardMaterial color="#15803d" roughness={0.6} /></mesh>)}
    <mesh position={[0, 2.85, 0]}><octahedronGeometry args={[0.2]} /><meshBasicMaterial color="#ffd23f" /></mesh>
    {[[0.55, 1.0, 0.45], [-0.5, 1.2, 0.5], [0.35, 1.7, 0.4], [-0.3, 1.9, 0.35], [0.2, 2.3, 0.3]].map((b, i) => <mesh key={'b' + i} position={b as V3}><sphereGeometry args={[0.09, 10, 8]} /><meshBasicMaterial color={['#ef4444', '#facc15', '#3b82f6', '#f472b6', '#fff'][i]} /></mesh>)}
  </group>
);
const GC = ['#e11d48', '#16a34a', '#2563eb', '#a855f7', '#f97316', '#0ea5e9'];

const Lamps: React.FC = () => <>{[-8.5, 8.5, -21, 21].map((x) => <group key={x} position={[x, 0, 6.6]}>
  <mesh position={[0, 2.4, 0]}><cylinderGeometry args={[0.08, 0.08, 4.8, 8]} /><meshStandardMaterial color="#222" /></mesh>
  <mesh position={[0, 4.85, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshBasicMaterial color="#ffe8a8" /></mesh>
  <pointLight position={[0, 4.6, 0]} intensity={18} distance={14} color="#ffd98a" />
</group>)}</>;

export const ArbolShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  let cam: Cam;
  const k = (a: number, b: number) => easeOut(ramp(t, a, b));
  if (t < T_ME) cam = mixCam({p: [0, 5.2, 15.5], l: [0, 1.9, 1.5], fov: 50}, {p: [0, 4.0, 12.2], l: [0, 2.0, 2.2], fov: 48}, k(0, T_ME));
  else if (t < T_COURT) cam = mixCam({p: [0.5, 2.6, 9.2], l: [0, 2.25, 4.2], fov: 42}, {p: [0.4, 2.6, 8.5], l: [0, 2.3, 4.2], fov: 42}, k(T_ME, T_COURT));
  else if (t < HU[3] - 0.1) cam = mixCam({p: [60.4, 1.6, 4.6], l: [60, 1.6, -2], fov: 46}, {p: [60.4, 1.7, 4.0], l: [60, 1.6, -2], fov: 46}, k(T_COURT, HU[3]));
  else if (t < HU[6] - 0.1) cam = mixCam({p: [63.6, 2.2, 1.6], l: [60.2, 1.4, -2], fov: 46}, {p: [63.2, 2.2, 1.3], l: [60.2, 1.4, -2], fov: 46}, k(HU[3], HU[6]));
  else cam = mixCam({p: [59.2, 3.2, 2.8], l: [60.1, 1.5, -2], fov: 44}, {p: [59.3, 3.0, 2.3], l: [60.1, 1.5, -2], fov: 44}, k(HU[6], ARBOL_DUR));
  const court = t >= T_COURT;
  const by = ballY(t);
  const handPush = 1 - Math.min(1, by / 1.1);
  const hearts = !court && t < T_ME ? PAIRS.map((pr, i) => { const s = toScreen(cam, [pr.p[0], 3.6 + Math.sin(t * 4 + i) * 0.12, pr.p[2]]); return {...s, i}; }) : [];
  const cuts = [T_ME, T_COURT, HU[3] - 0.1, HU[6] - 0.1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('arbol/mezcla.wav')} />
      <Dopa t={t} dur={ARBOL_DUR} cuts={cuts} punches={[0.02, T_ME + 0.25, ...HU]} impacts={[0.02]} bar="#ecff3d">
        <AbsoluteFill>
          <World cam={cam} night>
            <Town noTramp />
            {!court && <Lamps />}
            {court && <><Court ballX={999} /><pointLight position={[60, 6, 0]} intensity={30} distance={18} color="#ffe2a0" /></>}
            {!court && PAIRS.map((pr, i) => <React.Fragment key={i}>
              <Blocky look={pr.a} p={[pr.p[0] - 0.62, 0, pr.p[2]]} ry={Math.PI / 2 - 0.35} face="joy" t={t} ph={i} armL={-0.5} />
              <Blocky look={pr.b} p={[pr.p[0] + 0.62, 0, pr.p[2]]} ry={-Math.PI / 2 + 0.35} face="joy" t={t} ph={i + 0.5} arm={-0.5} />
              <Tree p={[pr.p[0] * 0.5, 0, pr.p[2] - 1.8]} />
            </React.Fragment>)}
            {!court && <Blocky look={ME} p={MEP} face={t < T_ME ? 'stare' : 'grin'} t={t} life={t < T_ME ? 1 : 0} headX={t >= T_ME ? -0.06 : 0} />}
            {court && <>
              <Blocky look={ME} p={CP} face="smug" t={t} arm={-0.75 + 0.35 * handPush} jump={-0.06 * handPush} headX={0.12} />
              <Ball p={[CP[0] + 0.78, by, CP[2] + 0.62]} />
            </>}
          </World>
          {hearts.map((h) => <div key={h.i} style={{position: 'absolute', left: h.x - 45, top: h.y - 45, fontSize: 90, transform: `scale(${0.9 + 0.15 * Math.sin(t * 8 + h.i)})`}}>🎄</div>)}
          <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - t / 0.1) * 0.6}} />
        </AbsoluteFill>
      </Dopa>
      <OneWord t={t} />
    </AbsoluteFill>
  );
};

export const ArbolThumb: React.FC = () => {
  loadFonts();
  const cam: Cam = {p: [0.4, 2.6, 8.0], l: [0, 2.3, 4.2], fov: 46};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam} night>
        <Town noTramp /><Lamps />
        <Blocky look={ME} p={MEP} face="grin" />
        {PAIRS.slice(2, 4).map((pr, i) => <React.Fragment key={i}>
          <Blocky look={pr.a} p={[pr.p[0] - 0.62, 0, pr.p[2]]} ry={Math.PI / 2 - 0.35} face="joy" />
          <Blocky look={pr.b} p={[pr.p[0] + 0.62, 0, pr.p[2]]} ry={-Math.PI / 2 + 0.35} face="joy" />
        </React.Fragment>)}
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 170, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 112, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        EVERYONE HAS A<br />CHRISTMAS TREE…<br /><span style={{color: '#ecff3d'}}>EXCEPT ME</span>
      </div>
    </AbsoluteFill>
  );
};
