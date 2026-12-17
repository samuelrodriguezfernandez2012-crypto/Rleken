import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa} from '../dopa';
import {World, Blocky, Look, Cam, mixCam, toScreen} from '../pueblo/kit';
import {Town, Court} from '../pueblo/town';
import nieveT from './nieve.json';
import perroT from './perro.json';
import biciT from './bici.json';
import gatoT from './gato.json';
import skateT from './skate.json';
import pizzaT from './pizza.json';
import snowT from './snow.json';
import pezT from './pez.json';
import dronT from './dron.json';
import hoverT from './hover.json';
import derechosT from './derechos.json';

/** Memes HUSS: «In this town, everybody has X… except me. HUSS!» (muñeco de nieve, perro, bici) */
type V3 = [number, number, number];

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
const ME_D: Look = {...ME, skin: '#6b4226', iris: '#1a0f08'};
const meLook = (k: string) => (k === 'derechos' ? ME_D : ME);
const CP: V3 = [60, 0, -2];

/** altura del balon: rebota en el suelo en cada BO y la mano lo empuja arriba */
const ballY = (t: number, BO: number[]) => {
  const prev = [...BO].reverse().find((b) => b <= t);
  const next = BO.find((b) => b > t);
  if (prev === undefined || next === undefined) return 0.3 + 0.75 * Math.abs(Math.sin(t * 5));
  const k = (t - prev) / (next - prev);
  return 0.3 + 0.8 * Math.sin(Math.PI * k);
};

const OneWord: React.FC<{t: number; words: [string, number][]; hu: number[]}> = ({t, words, hu}) => {
  if (t >= hu[0] - 0.12) {
    const h = [...hu].reverse().find((x) => x <= t + 0.02);
    if (h === undefined) return null;
    const k = easeOut(ramp(t, h - 0.02, h + 0.06));
    return <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', transform: `scale(${1.25 - 0.25 * k})`}}>
      <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 150, color: '#ecff3d', WebkitTextStroke: '10px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 8px 0 #1c1f00'}}>HUSS!</span>
    </div>;
  }
  const w = [...words].reverse().find(([, s]) => s <= t + 0.03);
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

const Snowman: React.FC<{p: V3; ph: number; t: number}> = ({p, ph, t}) => (
  <group position={p} rotation={[0, Math.sin(t * 2 + ph) * 0.08, 0]}>
    {[[0.62, 0.55], [0.45, 1.45], [0.32, 2.1]].map(([r, y], i) => <mesh key={i} position={[0, y, 0]} castShadow><sphereGeometry args={[r, 20, 16]} /><meshStandardMaterial color="#f8fbff" roughness={0.9} /></mesh>)}
    <mesh position={[0, 2.12, 0.3]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.07, 0.35, 10]} /><meshStandardMaterial color="#f97316" /></mesh>
    {[-0.11, 0.11].map((x) => <mesh key={x} position={[x, 2.22, 0.28]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#111" /></mesh>)}
    <mesh position={[0, 2.45, 0]}><cylinderGeometry args={[0.22, 0.22, 0.32, 14]} /><meshStandardMaterial color="#1f2937" /></mesh>
    <mesh position={[0, 2.3, 0]}><cylinderGeometry args={[0.34, 0.34, 0.04, 14]} /><meshStandardMaterial color="#1f2937" /></mesh>
    <mesh position={[0, 1.78, 0]}><torusGeometry args={[0.36, 0.07, 8, 20]} /><meshStandardMaterial color="#dc2626" /></mesh>
    {[-1, 1].map((sg) => <mesh key={sg} position={[sg * 0.62, 1.6, 0]} rotation={[0, 0, sg * -0.9]}><cylinderGeometry args={[0.03, 0.03, 0.7, 6]} /><meshStandardMaterial color="#6b3a16" /></mesh>)}
  </group>
);
const Dog: React.FC<{p: V3; ph: number; t: number; c: string}> = ({p, ph, t, c}) => {
  const hop = Math.abs(Math.sin(t * 5 + ph)) * 0.12;
  return (
    <group position={[p[0], p[1] + hop, p[2]]}>
      <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.45, 0.4, 0.8]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
      <mesh position={[0, 0.85, 0.48]} castShadow><boxGeometry args={[0.42, 0.4, 0.4]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
      <mesh position={[0, 0.78, 0.72]}><boxGeometry args={[0.22, 0.18, 0.12]} /><meshStandardMaterial color="#f5deb3" /></mesh>
      <mesh position={[0, 0.83, 0.79]}><boxGeometry args={[0.08, 0.06, 0.03]} /><meshBasicMaterial color="#111" /></mesh>
      {[-0.11, 0.11].map((x) => <mesh key={x} position={[x, 0.95, 0.685]}><boxGeometry args={[0.06, 0.07, 0.02]} /><meshBasicMaterial color="#111" /></mesh>)}
      {[-1, 1].map((sg) => <mesh key={sg} position={[sg * 0.2, 1.0, 0.42]} rotation={[0, 0, sg * 0.35]}><boxGeometry args={[0.1, 0.24, 0.16]} /><meshStandardMaterial color="#3b2412" /></mesh>)}
      <mesh position={[0, 0.6 + 0.05, -0.47]} rotation={[0.6, Math.sin(t * 14 + ph) * 0.7, 0]}><boxGeometry args={[0.08, 0.08, 0.32]} /><meshStandardMaterial color={c} /></mesh>
      {[[-0.15, -0.3], [0.15, -0.3], [-0.15, 0.28], [0.15, 0.28]].map(([x, z], i) => <mesh key={i} position={[x, 0.18, z]} castShadow><boxGeometry args={[0.12, 0.36, 0.12]} /><meshStandardMaterial color={c} /></mesh>)}
    </group>
  );
};
const Bike: React.FC<{p: V3; c: string; ry?: number}> = ({p, c, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.55, 0.55].map((z) => <mesh key={z} position={[0, 0.42, z]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.36, 0.05, 8, 24]} /><meshStandardMaterial color="#111" /></mesh>)}
    {[-0.55, 0.55].map((z) => <mesh key={'h' + z} position={[0, 0.42, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.1, 8]} /><meshStandardMaterial color="#9ca3af" /></mesh>)}
    <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.045, 0.045, 1.0, 8]} /><meshStandardMaterial color={c} metalness={0.3} roughness={0.35} /></mesh>
    <mesh position={[0, 0.58, -0.28]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.6, 8]} /><meshStandardMaterial color={c} metalness={0.3} roughness={0.35} /></mesh>
    <mesh position={[0, 0.6, 0.5]} rotation={[-0.35, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.55, 8]} /><meshStandardMaterial color={c} metalness={0.3} roughness={0.35} /></mesh>
    <mesh position={[0, 0.9, 0.58]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.55, 8]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0, 0.9, -0.42]}><boxGeometry args={[0.16, 0.06, 0.28]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0, 0.98, 0.04]}><boxGeometry args={[0.02, 0.02, 0.02]} /><meshBasicMaterial color={c} /></mesh>
  </group>
);
const Cat: React.FC<{p: V3; ph: number; t: number; c: string}> = ({p, ph, t, c}) => (
  <group position={p}>
    <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.34, 0.34, 0.6]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
    <mesh position={[0, 0.72, 0.32]} castShadow><boxGeometry args={[0.36, 0.32, 0.3]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
    {[-1, 1].map((sg) => <mesh key={sg} position={[sg * 0.11, 0.94, 0.32]} rotation={[0, 0, sg * -0.25]}><coneGeometry args={[0.08, 0.16, 4]} /><meshStandardMaterial color={c} /></mesh>)}
    {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.76, 0.475]}><boxGeometry args={[0.06, 0.08, 0.02]} /><meshBasicMaterial color="#16a34a" /></mesh>)}
    <mesh position={[0, 0.68, 0.48]}><boxGeometry args={[0.05, 0.04, 0.02]} /><meshBasicMaterial color="#f472b6" /></mesh>
    <mesh position={[0, 0.7, -0.38]} rotation={[0.9 + Math.sin(t * 3 + ph) * 0.3, Math.sin(t * 4 + ph) * 0.5, 0]}><boxGeometry args={[0.06, 0.06, 0.5]} /><meshStandardMaterial color={c} /></mesh>
    {[[-0.11, -0.2], [0.11, -0.2], [-0.11, 0.2], [0.11, 0.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.13, z]} castShadow><boxGeometry args={[0.09, 0.26, 0.09]} /><meshStandardMaterial color={c} /></mesh>)}
  </group>
);
const Skate: React.FC<{p: V3; c: string; t: number; ph: number}> = ({p, c, t, ph}) => (
  <group position={[p[0], p[1] + Math.max(0, Math.sin(t * 4 + ph)) * 0.12, p[2]]} rotation={[0, Math.PI / 2, Math.max(0, Math.sin(t * 4 + ph)) * 0.25]}>
    <mesh position={[0, 0.16, 0]} castShadow><boxGeometry args={[0.32, 0.05, 1.0]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    {[-0.34, 0.34].map((z) => [-0.11, 0.11].map((x) => <mesh key={z + '' + x} position={[x, 0.07, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.06, 12]} /><meshStandardMaterial color="#f5f5f4" /></mesh>))}
  </group>
);
const Pizza: React.FC<{p: V3; t: number; ph: number}> = ({p, t, ph}) => (
  <group position={p} rotation={[0, t * 0.6 + ph, 0]}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.04, 0.05, 1.0, 8]} /><meshStandardMaterial color="#9ca3af" /></mesh>
    <mesh position={[0, 1.02, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.06, 28]} /><meshStandardMaterial color="#e9b26b" roughness={0.8} /></mesh>
    <mesh position={[0, 1.055, 0]}><cylinderGeometry args={[0.48, 0.48, 0.02, 28]} /><meshStandardMaterial color="#d94a2b" /></mesh>
    {Array.from({length: 7}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * (0.12 + (i % 3) * 0.12), 1.075, Math.sin(i * 0.9) * (0.12 + (i % 3) * 0.12)]}><cylinderGeometry args={[0.07, 0.07, 0.02, 14]} /><meshStandardMaterial color="#9b1c1c" /></mesh>)}
    {Array.from({length: 6}).map((_, i) => <mesh key={'q' + i} position={[Math.cos(i * 1.3 + 0.4) * 0.3, 1.07, Math.sin(i * 1.3 + 0.4) * 0.3]}><boxGeometry args={[0.1, 0.02, 0.06]} /><meshStandardMaterial color="#fde68a" /></mesh>)}
  </group>
);
const Board: React.FC<{p: V3; c: string; t: number; ph: number}> = ({p, c, t, ph}) => (
  <group position={[p[0], p[1] + Math.max(0, Math.sin(t * 3 + ph)) * 0.08, p[2]]} rotation={[0, 0, 0.12 + Math.sin(t * 3 + ph) * 0.05]}>
    <mesh position={[0, 0.82, 0]} castShadow><boxGeometry args={[0.36, 1.55, 0.05]} /><meshStandardMaterial color={c} roughness={0.4} /></mesh>
    {[-1, 1].map((sg) => <mesh key={sg} position={[0, 0.82 + sg * 0.77, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.05, 20]} /><meshStandardMaterial color={c} roughness={0.4} /></mesh>)}
    <mesh position={[0, 0.82, 0.03]}><boxGeometry args={[0.1, 1.2, 0.01]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {[0.5, 1.12].map((y) => <mesh key={y} position={[0, y, 0.07]}><boxGeometry args={[0.3, 0.12, 0.08]} /><meshStandardMaterial color="#111" /></mesh>)}
  </group>
);
const Bowl: React.FC<{p: V3; t: number; ph: number; c: string}> = ({p, t, ph, c}) => (
  <group position={p}>
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.05, 0.08, 0.9, 8]} /><meshStandardMaterial color="#8b5a2b" /></mesh>
    <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.32, 0.32, 0.05, 20]} /><meshStandardMaterial color="#8b5a2b" /></mesh>
    <mesh position={[0, 1.22, 0]}><sphereGeometry args={[0.32, 24, 18]} /><meshStandardMaterial color="#7dd3fc" transparent opacity={0.45} roughness={0.05} /></mesh>
    <group position={[Math.sin(t * 2 + ph) * 0.13, 1.2 + Math.sin(t * 5 + ph) * 0.03, Math.cos(t * 2 + ph) * 0.13]} rotation={[0, t * 2 + ph + Math.PI / 2, 0]}>
      <mesh><boxGeometry args={[0.2, 0.12, 0.08]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25} /></mesh>
      <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.09, 0.09, 0.03]} /><meshStandardMaterial color={c} /></mesh>
      <mesh position={[0.07, 0.02, 0.045]}><boxGeometry args={[0.025, 0.025, 0.01]} /><meshBasicMaterial color="#111" /></mesh>
    </group>
  </group>
);
const Drone: React.FC<{p: V3; c: string; t: number; ph: number}> = ({p, c, t, ph}) => (
  <group position={[p[0] + Math.sin(t * 1.5 + ph) * 0.15, p[1] + 2.3 + Math.sin(t * 3 + ph) * 0.12, p[2]]} rotation={[Math.sin(t * 2 + ph) * 0.08, t * 0.4 + ph, 0]}>
    <mesh castShadow><boxGeometry args={[0.32, 0.1, 0.32]} /><meshStandardMaterial color={c} roughness={0.4} /></mesh>
    <mesh position={[0, -0.06, 0.12]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#111" /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <group key={i}>
      <mesh position={[a * 0.2, 0, b * 0.2]} rotation={[0, Math.PI / 4 * a * b, 0]}><boxGeometry args={[0.3, 0.04, 0.05]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[a * 0.3, 0.05, b * 0.3]}><cylinderGeometry args={[0.03, 0.03, 0.08, 8]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[a * 0.3, 0.1, b * 0.3]} rotation={[0, t * 40 + i, 0]}><boxGeometry args={[0.32, 0.01, 0.04]} /><meshStandardMaterial color="#e5e7eb" transparent opacity={0.7} /></mesh>
    </group>)}
  </group>
);
/** pergamino de "RIGHTS" que cada vecino sostiene orgulloso */
const RightsDoc: React.FC<{p: V3; t: number; ph: number}> = ({p, t, ph}) => (
  <group position={[p[0], 1.55 + Math.sin(t * 3 + ph) * 0.05, p[2]]} rotation={[0, 0, Math.sin(t * 2 + ph) * 0.06]}>
    <mesh><boxGeometry args={[0.62, 0.82, 0.03]} /><meshStandardMaterial color="#fdf6e3" /></mesh>
    {[0.25, 0.1, -0.05, -0.2].map((y, i) => <mesh key={i} position={[0, y, 0.02]}><boxGeometry args={[i === 0 ? 0.42 : 0.46, i === 0 ? 0.09 : 0.04, 0.01]} /><meshStandardMaterial color={i === 0 ? '#1e3a8a' : '#64748b'} /></mesh>)}
    <mesh position={[0.17, -0.3, 0.02]}><cylinderGeometry args={[0.08, 0.08, 0.02, 16]} /><meshStandardMaterial color="#dc2626" /></mesh>
    {[0.43, -0.43].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.7, 10]} /><meshStandardMaterial color="#d6c49a" /></mesh>)}
  </group>
);

const Hover: React.FC<{p: V3; c: string; t: number; ph: number}> = ({p, c, t, ph}) => (
  <group position={[p[0], p[1] + 0.22 + Math.sin(t * 3 + ph) * 0.06, p[2]]} rotation={[0, Math.PI / 2, Math.sin(t * 2 + ph) * 0.06]}>
    <mesh castShadow><boxGeometry args={[0.36, 0.06, 1.0]} /><meshStandardMaterial color={c} roughness={0.3} metalness={0.2} /></mesh>
    {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.06, 20]} /><meshStandardMaterial color={c} roughness={0.3} metalness={0.2} /></mesh>)}
    {[-0.35, 0.35].map((z) => <mesh key={'g' + z} position={[0, -0.05, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.14, 20]} /><meshBasicMaterial color="#67e8f9" transparent opacity={0.6 + Math.sin(t * 10 + z) * 0.3} /></mesh>)}
  </group>
);
const FISHC = ['#f97316', '#facc15', '#ef4444', '#f97316', '#a855f7', '#fb923c'];
const CATC = ['#f59e0b', '#3f3f46', '#f5f5f4', '#9ca3af', '#c2410c', '#e7d3b0'];
const Snow: React.FC = () => <>{[[-6, 2], [5, 3], [0, -4], [-9, -3], [9, -2], [-3, 6], [3, 7]].map(([x, z], i) => <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[2.2 + (i % 3) * 0.6, 24]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>)}</>;
const DOGC = ['#c08a4a', '#f5f5f4', '#3f3f46', '#d6a85c', '#7c2d12', '#e7d3b0'];
const BIKEC = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7', '#06b6d4'];
const Lamps: React.FC = () => <>{[-8.5, 8.5, -21, 21].map((x) => <group key={x} position={[x, 0, 6.6]}>
  <mesh position={[0, 2.4, 0]}><cylinderGeometry args={[0.08, 0.08, 4.8, 8]} /><meshStandardMaterial color="#222" /></mesh>
  <mesh position={[0, 4.85, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshBasicMaterial color="#ffe8a8" /></mesh>
  <pointLight position={[0, 4.6, 0]} intensity={18} distance={14} color="#ffd98a" />
</group>)}</>;

type Kind = 'nieve' | 'perro' | 'bici' | 'gato' | 'skate' | 'pizza' | 'snow' | 'pez' | 'dron' | 'hover' | 'derechos';
const CFG: Record<Kind, {night: boolean; emoji: string; thumb: React.ReactNode; audio: string}> = {
  nieve: {night: true, emoji: '⛄', audio: 'nieve/mezcla.wav', thumb: <>EVERYONE HAS A<br />SNOWMAN ⛄<br /></>},
  perro: {night: false, emoji: '🐶', audio: 'perro/mezcla.wav', thumb: <>EVERYONE HAS<br />A DOG 🐶<br /></>},
  bici: {night: false, emoji: '🚲', audio: 'bici/mezcla.wav', thumb: <>EVERYONE GOT<br />A NEW BIKE 🚲<br /></>},
  skate: {night: false, emoji: '🛹', audio: 'skate/mezcla.wav', thumb: <>EVERYONE HAS A<br />SKATEBOARD 🛹<br /></>},
  pizza: {night: false, emoji: '🍕', audio: 'pizza/mezcla.wav', thumb: <>EVERYONE<br />GOT A PIZZA 🍕<br /></>},
  snow: {night: false, emoji: '🏂', audio: 'snow/mezcla.wav', thumb: <>EVERYONE HAS A<br />SNOWBOARD 🏂<br /></>},
  pez: {night: false, emoji: '🐠', audio: 'pez/mezcla.wav', thumb: <>EVERYONE HAS<br />A PET FISH 🐠<br /></>},
  dron: {night: false, emoji: '🚁', audio: 'dron/mezcla.wav', thumb: <>EVERYONE HAS<br />A DRONE 🚁<br /></>},
  hover: {night: false, emoji: '🛹', audio: 'hover/mezcla.wav', thumb: <>EVERYONE HAS A<br />HOVERBOARD ✨<br /></>},
  derechos: {night: false, emoji: '⚖️', audio: 'derechos/mezcla.wav', thumb: <>EVERYBODY<br />HAS RIGHTS ⚖️<br /></>},
  gato: {night: false, emoji: '🐱', audio: 'gato/mezcla.wav', thumb: <>EVERYONE HAS<br />A CAT 🐱<br /></>},
};
const DATA: Record<Kind, TM> = {nieve: nieveT as TM, perro: perroT as TM, bici: biciT as TM, gato: gatoT as TM, skate: skateT as TM, pizza: pizzaT as TM, snow: snowT as TM, pez: pezT as TM, dron: dronT as TM, hover: hoverT as TM, derechos: derechosT as TM};
type TM = {words: [string, number][]; times: number[]; bounces: number[]; dur: number; me: number};
export const hussDur = (k: Kind) => DATA[k].dur;

const Props: React.FC<{k: Kind; t: number}> = ({k, t}) => <>{PAIRS.map((pr, i) => {
  if (k === 'nieve') return <group key={i} position={[pr.p[0], 0, pr.p[2] + 1.15]} scale={0.8}><Snowman p={[0, 0, 0]} ph={i} t={t} /></group>;
  if (k === 'skate') return <Skate key={i} p={[pr.p[0], 0, pr.p[2] + 0.9]} c={BIKEC[i]} t={t} ph={i} />;
  if (k === 'snow') return <Board key={i} p={[pr.p[0] + 0.55, 0, pr.p[2] + 0.5]} c={BIKEC[i]} t={t} ph={i} />;
  if (k === 'pez') return <Bowl key={i} p={[pr.p[0], 0, pr.p[2] + 0.6]} t={t} ph={i} c={FISHC[i]} />;
  if (k === 'dron') return <group key={i} position={[pr.p[0] + 0.55, -0.8, pr.p[2] + 0.9]} scale={1.6}><Drone p={[0, 0, 0]} c={BIKEC[i]} t={t} ph={i} /></group>;
  if (k === 'derechos') return <RightsDoc key={i} p={[pr.p[0], 0, pr.p[2] + 0.45]} t={t} ph={i} />;
  if (k === 'hover') return <Hover key={i} p={[pr.p[0], 0, pr.p[2] + 0.9]} c={BIKEC[i]} t={t} ph={i} />;
  if (k === 'pizza') return <Pizza key={i} p={[pr.p[0], 0, pr.p[2] + 0.55]} t={t} ph={i} />;
  if (k === 'gato') return <Cat key={i} p={[pr.p[0], 0, pr.p[2] + 0.75]} ph={i} t={t} c={CATC[i]} />;
  if (k === 'perro') return <Dog key={i} p={[pr.p[0], 0, pr.p[2] + 0.75]} ph={i} t={t} c={DOGC[i]} />;
  return <group key={i} position={[pr.p[0], 0, pr.p[2] + 1.1]} scale={1.25}><Bike p={[0, 0, 0]} c={BIKEC[i]} ry={Math.PI / 2} /></group>;
})}</>;

const HussShort: React.FC<{k: Kind}> = ({k}) => {
  loadFonts();
  const c = CFG[k], d = DATA[k];
  const HU = d.times, BO = d.bounces, DUR = d.dur, T_ME = d.me, T_COURT = HU[0] - 0.12;
  const t = useCurrentFrame() / FPS;
  let cam: Cam;
  const kk = (a: number, b: number) => easeOut(ramp(t, a, b));
  if (t < T_ME) cam = mixCam({p: [0, 5.2, 15.5], l: [0, 1.9, 1.5], fov: 50}, {p: [0, 4.0, 12.2], l: [0, 2.0, 2.2], fov: 48}, kk(0, T_ME));
  else if (t < T_COURT) cam = mixCam({p: [0.5, 2.6, 9.2], l: [0, 2.25, 4.2], fov: 42}, {p: [0.4, 2.6, 8.5], l: [0, 2.3, 4.2], fov: 42}, kk(T_ME, T_COURT));
  else if (t < HU[3] - 0.1) cam = mixCam({p: [60.4, 1.6, 4.6], l: [60, 1.6, -2], fov: 46}, {p: [60.4, 1.7, 4.0], l: [60, 1.6, -2], fov: 46}, kk(T_COURT, HU[3]));
  else if (t < HU[6] - 0.1) cam = mixCam({p: [63.6, 2.2, 1.6], l: [60.2, 1.4, -2], fov: 46}, {p: [63.2, 2.2, 1.3], l: [60.2, 1.4, -2], fov: 46}, kk(HU[3], HU[6]));
  else cam = mixCam({p: [59.2, 3.2, 2.8], l: [60.1, 1.5, -2], fov: 44}, {p: [59.3, 3.0, 2.3], l: [60.1, 1.5, -2], fov: 44}, kk(HU[6], DUR));
  const court = t >= T_COURT;
  const by = ballY(t, BO);
  const handPush = 1 - Math.min(1, by / 1.1);
  const icons = !court && t < T_ME ? PAIRS.map((pr, i) => { const s = toScreen(cam, [pr.p[0], 3.6 + Math.sin(t * 4 + i) * 0.12, pr.p[2]]); return {...s, i}; }) : [];
  const cuts = [T_ME, T_COURT, HU[3] - 0.1, HU[6] - 0.1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(c.audio)} />
      <Dopa t={t} dur={DUR} cuts={cuts} punches={[0.02, T_ME + 0.25, ...HU]} impacts={[0.02]} bar="#ecff3d">
        <AbsoluteFill>
          <World cam={cam} night={c.night}>
            <Town noTramp />
            {k === 'nieve' && !court && <><Lamps /><Snow /></>}{k === 'snow' && !court && <Snow />}
            {court && <><Court ballX={999} />{c.night && <pointLight position={[60, 6, 0]} intensity={30} distance={18} color="#ffe2a0" />}</>}
            {!court && PAIRS.map((pr, i) => <React.Fragment key={i}>
              <Blocky look={pr.a} p={[pr.p[0] - 0.62, 0, pr.p[2]]} ry={Math.PI / 2 - 0.35} face="joy" t={t} ph={i} armL={-0.5} />
              <Blocky look={pr.b} p={[pr.p[0] + 0.62, 0, pr.p[2]]} ry={-Math.PI / 2 + 0.35} face="joy" t={t} ph={i + 0.5} arm={-0.5} />
            </React.Fragment>)}
            {!court && <Props k={k} t={t} />}
            {!court && <Blocky look={meLook(k)} p={MEP} face={t < T_ME ? 'stare' : 'grin'} t={t} life={t < T_ME ? 1 : 0} headX={t >= T_ME ? -0.06 : 0} />}
            {court && <>
              <Blocky look={meLook(k)} p={CP} face="smug" t={t} arm={-0.75 + 0.35 * handPush} jump={-0.06 * handPush} headX={0.12} />
              <Ball p={[CP[0] + 0.78, by, CP[2] + 0.62]} />
            </>}
          </World>
          {icons.map((h) => <div key={h.i} style={{position: 'absolute', left: h.x - 45, top: h.y - 45, fontSize: 90, transform: `scale(${0.9 + 0.15 * Math.sin(t * 8 + h.i)})`}}>{c.emoji}</div>)}
          <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - t / 0.1) * 0.6}} />
        </AbsoluteFill>
      </Dopa>
      <OneWord t={t} words={d.words} hu={HU} />
    </AbsoluteFill>
  );
};

const HussThumb: React.FC<{k: Kind}> = ({k}) => {
  loadFonts();
  const c = CFG[k];
  const cam: Cam = {p: [0.4, 2.6, 8.0], l: [0, 2.3, 4.2], fov: 46};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam} night={c.night}>
        <Town noTramp />{k === 'nieve' && <><Lamps /><Snow /></>}{k === 'snow' && <Snow />}
        <Blocky look={meLook(k)} p={MEP} face="grin" />
        {PAIRS.slice(2, 4).map((pr, i) => <React.Fragment key={i}>
          <Blocky look={pr.a} p={[pr.p[0] - 0.62, 0, pr.p[2]]} ry={Math.PI / 2 - 0.35} face="joy" />
          <Blocky look={pr.b} p={[pr.p[0] + 0.62, 0, pr.p[2]]} ry={-Math.PI / 2 + 0.35} face="joy" />
        </React.Fragment>)}
        <Props k={k} t={0.3} />
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 170, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 112, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        {c.thumb}<span style={{color: '#ecff3d'}}>EXCEPT ME</span>
      </div>
    </AbsoluteFill>
  );
};

export const NieveShort: React.FC = () => <HussShort k="nieve" />;
export const PerroShort: React.FC = () => <HussShort k="perro" />;
export const BiciShort: React.FC = () => <HussShort k="bici" />;
export const NieveThumb: React.FC = () => <HussThumb k="nieve" />;
export const PerroThumb: React.FC = () => <HussThumb k="perro" />;
export const BiciThumb: React.FC = () => <HussThumb k="bici" />;
export const GatoShort: React.FC = () => <HussShort k="gato" />;
export const GatoThumb: React.FC = () => <HussThumb k="gato" />;
export const SkateShort: React.FC = () => <HussShort k="skate" />;
export const SkateThumb: React.FC = () => <HussThumb k="skate" />;
export const PizzaShort: React.FC = () => <HussShort k="pizza" />;
export const PizzaThumb: React.FC = () => <HussThumb k="pizza" />;
export const SnowShort: React.FC = () => <HussShort k="snow" />;
export const SnowThumb: React.FC = () => <HussThumb k="snow" />;
export const PezShort: React.FC = () => <HussShort k="pez" />;
export const PezThumb: React.FC = () => <HussThumb k="pez" />;
export const DronShort: React.FC = () => <HussShort k="dron" />;
export const DronThumb: React.FC = () => <HussThumb k="dron" />;
export const HoverShort: React.FC = () => <HussShort k="hover" />;
export const HoverThumb: React.FC = () => <HussThumb k="hover" />;
export const DerechosShort: React.FC = () => <HussShort k="derechos" />;
export const DerechosThumb: React.FC = () => <HussThumb k="derechos" />;
