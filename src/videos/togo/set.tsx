import React from 'react';
import * as THREE from 'three';
import {Bx} from '../pueblo/town';
import {woodTex, Blocky, Look, Face} from '../pueblo/kit';
import {Ball, Dog, Falling, Hachi, Sakura, V3, signT, tex} from '../hachiko/set';

/** Decorados de «Togo» (Alaska, 1925): nieve, cabañas, trineo con perros, mar helado, Nome y Nueva York */
const h = (i: number) => { const x = Math.sin(i * 91.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const TOGO: Partial<Dog> = {col: ['#6f6a66', '#f4efe6'], mask: true, eye: '#8fd3ff', collar: false};
export const BALTO: Partial<Dog> = {col: ['#23252b', '#e9e4da'], mask: true, eye: '#c98a3a', collar: false};
export const LEO: Look = {shirt: '#1e40af', pants: '#44403c', jacket: '#7c4a24', hair: 'cap', hairColor: '#7c4a24', capUnder: '#d6b27a', iris: '#2563eb'};
const COATS: [string, string][] = [['#9ca3af', '#ffffff'], ['#a8754a', '#fff4e2'], ['#374151', '#f1f5f9'], ['#e5e7eb', '#ffffff'], ['#8b6b4a', '#f8ecd8'], ['#52525b', '#f5f5f4']];

export const Pine: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <group position={at} scale={s}><Bx a={[0.4, 1.2, 0.4]} at={[0, 0.6, 0]} c="#6b4226" />
    {[[1.6, 1.7, 1.9], [2.7, 1.35, 1.7], [3.7, 0.95, 1.5]].map(([y, r, hh], i) => <group key={i} position={[0, y, 0]}><mesh castShadow><coneGeometry args={[r, hh, 9]} /><meshStandardMaterial color={['#1f7a4d', '#25905a', '#2ba166'][i]} roughness={0.9} /></mesh><mesh position={[0, hh * 0.2, 0]}><coneGeometry args={[r * 0.66, hh * 0.66, 9]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh></group>)}</group>
);
/** cabaña de troncos con tejado nevado. hole = ventana rota */
export const Cabin: React.FC<{at: V3; c?: string; ry?: number; w?: number; lit?: boolean; t?: number; hole?: boolean; s?: number; door?: string}> = ({at, c = '#a5673a', ry = 0, w = 6, lit, t = 0, hole, s = 1, door = '#b91c1c'}) => {
  const c2 = new THREE.Color(c).multiplyScalar(0.86).getStyle();
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {Array.from({length: 7}, (_, i) => <Bx key={i} a={[w, 0.52, 4]} at={[0, 0.26 + i * 0.5, 0]} c={i % 2 ? c : c2} r={0.2} rough={0.9} />)}
      {[-1, 1].map((d) => <mesh key={d} position={[0, 3.5, d * 1.95]} scale={[w / 2, 1.7, 1]}><extrudeGeometry args={[(() => { const q = new THREE.Shape(); q.moveTo(-1, 0); q.lineTo(1, 0); q.lineTo(0, 1); q.closePath(); return q; })(), {depth: 0.05, bevelEnabled: false}]} /><meshStandardMaterial color={c2} roughness={0.9} /></mesh>)}
      {[-1, 1].map((d) => { const L = Math.hypot(w / 2 + 0.5, 1.95), a = Math.atan2(1.95, w / 2 + 0.5); return <group key={d}><Bx a={[L, 0.22, 4.9]} at={[d * (w / 4 + 0.2), 4.32, 0]} rot={[0, 0, -d * a]} c="#7c4a24" /><Bx a={[L + 0.1, 0.34, 5.0]} at={[d * (w / 4 + 0.2) + d * 0.1, 4.56, 0]} rot={[0, 0, -d * a]} c="#ffffff" r={0.15} rough={0.95} /></group>; })}
      <Bx a={[0.8, 2.0, 0.8]} at={[w * 0.27, 5.2, -0.8]} c="#8b8580" /><Bx a={[1, 0.25, 1]} at={[w * 0.27, 6.25, -0.8]} c="#fff" r={0.1} />
      {[0, 1, 2, 3, 4].map((i) => { const k = mod(t * 0.35 + i / 5, 1); return <Ball key={i} at={[w * 0.27 + k * 1.2, 6.5 + k * 3, -0.8]} r={0.25 + k * 0.6} c="#ffffff" op={0.75 * (1 - k)} basic />; })}
      <Bx a={[1.4, 2.5, 0.16]} at={[-w * 0.25, 1.25, 2.02]} c={door} r={0.05} /><Bx a={[1.7, 0.18, 0.22]} at={[-w * 0.25, 2.6, 2.03]} c="#fff7e6" /><Ball at={[-w * 0.25 + 0.5, 1.2, 2.14]} r={0.08} c="#fbbf24" />
      <Bx a={[1.9, 1.7, 0.12]} at={[w * 0.22, 1.9, 2.0]} c={hole ? '#2a160c' : '#ffe6a0'} emissive={hole ? undefined : lit ? '#fbbf24' : '#b98a2a'} r={0.04} />
      {[[0, 0.92, 2.1, 0.18], [0, -0.92, 2.1, 0.18]].map(([x, y, a, b], i) => <Bx key={i} a={[a, b, 0.24]} at={[w * 0.22 + x, 1.9 + y, 2.04]} c="#fff7e6" />)}{[-1, 1].map((d) => <Bx key={d} a={[0.18, 2, 0.24]} at={[w * 0.22 + d * 0.98, 1.9, 2.04]} c="#fff7e6" />)}
      {!hole && <><Bx a={[1.9, 0.09, 0.16]} at={[w * 0.22, 1.9, 2.06]} c="#fff7e6" r={0.03} /><Bx a={[0.09, 1.7, 0.16]} at={[w * 0.22, 1.9, 2.06]} c="#fff7e6" r={0.03} /></>}
      <Bx a={[w + 0.8, 0.5, 1]} at={[0, 0.1, 2.3]} c="#ffffff" r={0.24} rough={0.95} />
      {lit && <pointLight position={[w * 0.22, 2, 3.6]} intensity={16} distance={9} color="#ffd98a" />}
    </group>
  );
};
export const Peaks: React.FC<{night?: boolean; z?: number}> = ({night, z = -95}) => <group position={[0, -2, z]}>{[[-46, 34, 30], [-18, 46, 36], [14, 38, 32], [42, 50, 38], [70, 36, 32], [-72, 40, 34]].map(([x, hh, r], i) => <group key={i} position={[x, hh / 2, -(i % 3) * 9]}><mesh><coneGeometry args={[r, hh, 7]} /><meshBasicMaterial color={night ? '#35508a' : i % 2 ? '#8fb4dc' : '#7fa6d2'} /></mesh><mesh position={[0, hh * 0.271, 0]}><coneGeometry args={[r * 0.47, hh * 0.47, 7]} /><meshBasicMaterial color={night ? '#b7c7ea' : '#ffffff'} /></mesh></group>)}</group>;
const Ground: React.FC<{c?: string}> = ({c = '#f3f8ff'}) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow><planeGeometry args={[320, 260]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>;
/** bosque nevado con pista. scroll = avance (el decorado viene hacia la cámara si el trineo mira a +z, con dir=-1) */
export const Snowland: React.FC<{t: number; scroll?: number; night?: boolean; fall?: number; trees?: boolean; speed?: number}> = ({t, scroll = 0, night, fall = 70, trees = true, speed = 1.6}) => (
  <group>
    <Ground c={night ? '#dfeaff' : undefined} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -30]} receiveShadow><planeGeometry args={[4.6, 200]} /><meshStandardMaterial color={night ? '#bccdea' : '#dbe8f7'} roughness={1} /></mesh>
    {Array.from({length: 26}, (_, i) => <Bx key={i} a={[0.7 + h(i) * 0.8, 0.1, 0.5]} at={[(h(i + 40) - 0.5) * 4, 0.02, 14 - mod(i * 2.6 + scroll, 66)]} c={night ? '#a9bde0' : '#c6d8ee'} r={0.04} rough={1} />)}
    {trees && Array.from({length: 34}, (_, i) => { const sd = i % 2 ? 1 : -1; return <Pine key={i} at={[sd * (4.6 + h(i) * 9), 0, 12 - mod(i * 2.4 + h(i + 7) * 2 + scroll, 80)]} s={0.8 + h(i + 3) * 0.7} />; })}
    <Peaks night={night} />{fall > 0 && <Falling t={t} n={fall} speed={speed} />}
  </group>
);
/** trineo con perros: el líder en z=0 mirando a +z, los demás detrás */
export const Team: React.FC<{t: number; lead: Partial<Dog>; pairs?: number; run?: number; face?: Face; musher?: Look; med?: boolean; headX?: number; togoAt?: number; leadExtra?: Partial<Dog>; cover?: boolean; lift?: number}> = ({t, lead, pairs = 3, run = 1, face = 'smile', musher = LEO, med = true, leadExtra, cover, lift = 0}) => {
  const dog = (x: number, z: number, i: number, o: Partial<Dog>) => <Hachi key={i} t={t} p={[x, Math.abs(Math.sin(t * 13 + i * 1.3)) * 0.16 * run, z]} pose="stand" s={0.75} walk={Math.sin(t * 13 + i * 1.3) * 0.85 * run} harness="#dc2626" headX={-0.05} wag={0.3} {...o} />;
  const sz = -(pairs * 2 + 1.2);
  return (
    <group>
      {dog(0, 0, 0, {...lead, harness: '#fbbf24', ...leadExtra})}
      {Array.from({length: pairs}, (_, i) => [-1, 1].map((d) => dog(d * 0.68, -2.1 - i * 2, 2 * i + (d > 0 ? 2 : 1), {col: COATS[(i * 2 + (d > 0 ? 1 : 0)) % 6], mask: true, eye: '#7a5230', collar: false})))}
      <Bx a={[0.08, 0.08, Math.abs(sz) + 1]} at={[0, 1.0, sz / 2 - 0.4]} c="#7f1d1d" r={0.03} />
      <group position={[0, lift, sz - 1.6]}>
        {[-0.62, 0.62].map((x) => <React.Fragment key={x}><Bx a={[0.12, 0.12, 4]} at={[x, 0.1, 0]} c="#8a4f2a" /><Bx a={[0.12, 0.12, 0.9]} at={[x, 0.4, 2.2]} rot={[-0.8, 0, 0]} c="#8a4f2a" />{[-1.3, 0, 1.3].map((z) => <Bx key={z} a={[0.1, 0.5, 0.1]} at={[x, 0.35, z]} c="#8a4f2a" />)}<Bx a={[0.1, 1.5, 0.1]} at={[x, 1.2, -1.45]} rot={[-0.18, 0, 0]} c="#a5673a" /></React.Fragment>)}
        <Bx a={[1.4, 0.1, 3.3]} at={[0, 0.62, 0]} c="#a5673a" /><Bx a={[1.35, 0.12, 0.12]} at={[0, 1.95, -1.58]} c="#a5673a" />
        {med ? <MedBox at={[0, 1.15, 0.2]} /> : <Bx a={[1.1, 0.7, 1.9]} at={[0, 1.0, 0.1]} c="#d6b27a" r={0.2} rough={0.95} />}
        <Blocky look={musher} p={[0, 0.2, -2.05]} t={t} life={0.5} face={face} arm={-0.95} armL={-0.95} />
        {cover && <Bx a={[1.15, 0.2, 0.7]} at={[0, 2.2, -2.05]} c="#ffffff" r={0.09} rough={1} />}
      </group>
    </group>
  );
};
export const MedBox: React.FC<{at: V3; s?: number; ry?: number}> = ({at, s = 1, ry = 0}) => <group position={at} scale={s} rotation={[0, ry, 0]}><Bx a={[1.15, 0.95, 1.15]} at={[0, 0, 0]} c="#fff7ed" /><Bx a={[0.22, 0.66, 1.2]} at={[0, 0, 0]} c="#dc2626" r={0.02} /><Bx a={[0.66, 0.22, 1.2]} at={[0, 0, 0]} c="#dc2626" r={0.02} /><Bx a={[1.2, 0.1, 1.2]} at={[0, 0.48, 0]} c="#c2884e" /></group>;
/** interior de cabaña */
export const Inside: React.FC<{win?: boolean; fire?: number}> = ({win = true, fire}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 24]} /><meshStandardMaterial map={woodTex([4, 4])} /></mesh>
    {Array.from({length: 14}, (_, i) => <Bx key={i} a={[16, 0.72, 0.5]} at={[0, 0.36 + i * 0.7, -4]} c={i % 2 ? '#c98d58' : '#bd814c'} r={0.25} rough={0.9} />)}
    {[-1, 1].map((d) => <Bx key={d} a={[0.4, 10, 20]} at={[d * 6, 5, 3]} c="#c98d58" />)}
    {win && <group position={[1.9, 3.3, -3.7]}><Bx a={[2.6, 2.4, 0.1]} at={[0, 0, 0]} c="#bfe8ff" emissive="#8fd0ff" />{[[0, 1.25, 2.9, 0.2], [0, -1.25, 2.9, 0.2], [0, 0, 2.6, 0.1]].map(([x, y, a, b], i) => <Bx key={i} a={[a, b, 0.24]} at={[x, y, 0.05]} c="#fff7e6" />)}{[-1.35, 0, 1.35].map((x) => <Bx key={x} a={[x ? 0.2 : 0.1, 2.6, 0.24]} at={[x, 0, 0.05]} c="#fff7e6" />)}</group>}
    {fire !== undefined && <group position={[-2.1, 0, -3.3]}><Bx a={[3, 3.2, 1]} at={[0, 1.6, 0]} c="#8b8580" /><Bx a={[1.7, 1.7, 0.2]} at={[0, 1.0, 0.45]} c="#1c1210" />{[0, 1, 2].map((i) => <mesh key={i} position={[(i - 1) * 0.4, 0.75 + 0.1 * Math.sin(fire * 11 + i * 2), 0.62]}><coneGeometry args={[0.28, 1 + 0.25 * Math.sin(fire * 13 + i), 8]} /><meshBasicMaterial color={['#f97316', '#fde047', '#fb923c'][i]} /></mesh>)}<Bx a={[3.4, 0.3, 1.3]} at={[0, 3.3, 0]} c="#7c4a24" /><pointLight position={[0, 1.4, 1.8]} intensity={30} distance={13} color="#ffb35c" /></group>}
    <Bx a={[6, 0.06, 4.4]} at={[0, 0.04, 1]} c="#1d4ed8" r={0.02} /><Bx a={[5.4, 0.07, 3.8]} at={[0, 0.05, 1]} c="#fbbf24" r={0.02} /><Bx a={[4.8, 0.08, 3.2]} at={[0, 0.06, 1]} c="#dc2626" r={0.02} />
  </group>
);
/** pueblo de Nome: calle nevada con cabañas de colores y cartel */
export const Nome: React.FC<{t: number; night?: boolean; sign?: boolean; fall?: number}> = ({t, night, sign = true, fall = 60}) => {
  const cs = ['#d9534f', '#3b82c4', '#e0a030', '#4c9a6a', '#a5673a', '#8b6bb8'];
  return (
    <group><Ground c={night ? '#dfeaff' : undefined} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -20]} receiveShadow><planeGeometry args={[6, 90]} /><meshStandardMaterial color={night ? '#bccdea' : '#dbe8f7'} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => [-1, 1].map((d) => <Cabin key={i + '-' + d} at={[d * 6.6, 0, -4 - i * 8]} ry={-d * Math.PI / 2 + d * 0.35} c={cs[(i * 2 + (d > 0 ? 1 : 0)) % 6]} door={i % 2 ? '#1e3a5f' : '#7f1d1d'} lit={night && i < 3} t={t + i} w={6} />))}
      <Cabin at={[0, 0, -46]} c="#d9534f" w={8} t={t} s={1.3} />
      {sign && <group position={[0, 0, -2.6]}>{[-1.75, 1.75].map((x) => <Bx key={x} a={[0.22, 4.6, 0.22]} at={[x, 2.3, 0]} c="#6b4226" />)}<Bx a={[4.2, 1.3, 0.2]} at={[0, 4.5, 0]} c="#6b4226" /><mesh position={[0, 4.5, 0.12]}><planeGeometry args={[3.9, 1.1]} /><meshStandardMaterial map={signT('NOME')} /></mesh><Bx a={[4.4, 0.2, 0.5]} at={[0, 5.22, 0]} c="#fff" r={0.09} /></group>}
      <Peaks night={night} /><Falling t={t} n={fall} />
    </group>
  );
};
/** mar helado: placas de hielo y grietas de agua. open = anchura de la grieta grande */
export const IceSea: React.FC<{t: number; scroll?: number; open?: number; night?: boolean; storm?: number}> = ({t, scroll = 0, open = 0, night = true, storm = 150}) => {
  const zig = (x0: number, z0: number, n: number, w: number, k: number, y = 0.03) => Array.from({length: n}, (_, i) => { const a = (h(k * 9 + i) - 0.5) * 1.3; return <Bx key={k + '-' + i} a={[w * (0.8 + h(i + k) * 0.5), 0.04, 2.1]} at={[x0 + Math.sin(i * 2.1 + k) * 0.55, y, z0 - i * 1.7]} rot={[0, a, 0]} c="#12507f" r={0.01} rough={0.15} />; });
  return (
    <group><Ground c={night ? '#bcd9f2' : '#d3ebfa'} />
      {Array.from({length: 26}, (_, i) => <Bx key={i} a={[2 + h(i) * 3, 0.24 + h(i + 5) * 0.5, 1.6 + h(i + 9) * 2]} at={[(i % 2 ? 1 : -1) * (4.2 + h(i + 30) * 10), 0.1, 12 - mod(i * 3 + scroll, 78)]} rot={[(h(i) - 0.5) * 0.3, h(i + 2) * 3, (h(i + 8) - 0.5) * 0.3]} c={i % 3 ? '#e9f6ff' : '#9fd0ee'} r={0.06} rough={0.35} />)}
      {[0, 1, 2, 3].map((k) => <group key={k} position={[0, 0, 10 - mod(k * 18 + scroll, 72)]}>{zig(k % 2 ? 2.6 : -2.8, 0, 7, 0.16, k + 3)}</group>)}
      {open > 0 && <group position={[0, 0, 0]}>{zig(0, 6, 17, open, 21, 0.045)}</group>}
      <Peaks night={night} /><Falling t={t} n={storm} speed={5} size={0.075} at={[Math.sin(t * 0.7) * 1.5, 0, 0]} />
    </group>
  );
};
/** mapa de la ruta. k = cuánto se ha dibujado */
export const RouteMap: React.FC<{k: number; t: number}> = ({k, t}) => {
  const pt = (q: number): V3 => [-1.75 + q * 3.5, Math.sin(q * 7) * 0.5 + 0.2 - q * 0.7, 0];
  return <group><Ground c="#8b5a33" /><group position={[0, 0.3, 0]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}><Bx a={[5.2, 6.4, 0.2]} at={[0, 0, 0]} c="#f3e3bd" r={0.08} rough={1} /><Bx a={[4.8, 6, 0.04]} at={[0, 0, 0.1]} c="#eef6ff" r={0.02} />
    {[[-0.9, 1.9, 0.5], [0.1, 2.2, 0.65], [1.1, 1.8, 0.5], [0.4, -1.8, 0.45], [1.3, -2.1, 0.55]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0.35]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[r, r * 1.5, 5]} /><meshStandardMaterial color={i % 2 ? '#8fb4dc' : '#a9c6e6'} /></mesh>)}
    <Bx a={[1.5, 2, 0.06]} at={[-1.6, -1.9, 0.12]} c="#7cc4ee" r={0.03} />
    {Array.from({length: 24}, (_, i) => { const q = i / 23, p = pt(q); return q < k ? <Ball key={i} at={[p[0], p[1], 0.2]} r={0.085} c="#dc2626" /> : null; })}
    <group position={[pt(0)[0], pt(0)[1], 0.35]}><mesh rotation={[0, 0, 0]} position={[0.1, 0.75, 0.1]}><planeGeometry args={[1.5, 0.47]} /><meshStandardMaterial map={signT('NOME', '#dc2626', '#fff')} /></mesh><Ball at={[0, 0, 0]} r={0.2} c="#dc2626" /></group>
    <MedBox at={[pt(1)[0], pt(1)[1], 0.5]} s={0.55 + 0.05 * Math.sin(t * 8)} /></group></group>;
};
export const Plane: React.FC<{at: V3; ry?: number}> = ({at, ry = 0}) => <group position={at} rotation={[0, ry, 0]}>
  <Bx a={[1.1, 1.1, 5]} at={[0, 1.7, 0]} c="#facc15" r={0.3} /><Bx a={[7, 0.16, 1.3]} at={[0, 1.4, 0.9]} c="#dc2626" /><Bx a={[7, 0.16, 1.3]} at={[0, 3.1, 0.9]} c="#dc2626" /><Bx a={[7, 0.3, 1.3]} at={[0, 3.3, 0.9]} c="#fff" r={0.14} rough={1} />
  {[-2.6, 2.6].map((x) => <React.Fragment key={x}><Bx a={[0.1, 1.7, 0.1]} at={[x, 2.2, 1.3]} c="#5b3a1e" /><Bx a={[0.1, 1.7, 0.1]} at={[x, 2.2, 0.5]} c="#5b3a1e" /></React.Fragment>)}
  <Ball at={[0, 1.7, 2.6]} r={0.4} c="#1f2937" /><Bx a={[0.26, 3, 0.1]} at={[0, 1.7, 2.98]} rot={[0, 0, 0.7]} c="#7c4a24" /><Bx a={[2.6, 0.12, 0.8]} at={[0, 1.9, -2.3]} c="#dc2626" /><Bx a={[0.14, 1.2, 0.8]} at={[0, 2.5, -2.3]} c="#dc2626" /><Bx a={[1, 0.3, 4]} at={[0, 2.25, -0.6]} c="#fff" r={0.14} rough={1} />
  {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.45, 1.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.2, 20]} /><meshStandardMaterial color="#1f2937" /></mesh>)}
  {[-3, -2, -1, 1, 2, 3].map((x, i) => <mesh key={x} position={[x, 2.75 - 0.1 * (i % 2), 1.5]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.6 + 0.2 * (i % 2), 6]} /><meshStandardMaterial color="#d9f1ff" roughness={0.1} /></mesh>)}</group>;
/** coche antiguo enterrado en la nieve */
export const OldCar: React.FC<{at: V3; ry?: number}> = ({at, ry = 0}) => <group position={at} rotation={[0, ry, 0]}><Bx a={[2, 0.9, 4]} at={[0, 1.1, 0]} c="#1d4ed8" r={0.15} /><Bx a={[1.9, 1.2, 1.9]} at={[0, 2.1, -0.6]} c="#1e3a8a" r={0.1} /><Bx a={[1.6, 0.8, 0.1]} at={[0, 2.15, 0.36]} c="#bfe8ff" r={0.04} /><Bx a={[2.2, 0.35, 2.3]} at={[0, 2.85, -0.6]} c="#fff" r={0.16} rough={1} /><Bx a={[1.9, 0.3, 1.7]} at={[0, 1.62, 1.2]} c="#fff" r={0.14} rough={1} />{[-0.65, 0.65].map((x) => <Ball key={x} at={[x, 1.15, 2.05]} r={0.24} c="#fef3c7" />)}<Bx a={[1, 0.7, 0.12]} at={[0, 1.1, 2.02]} c="#cbd5e1" metal={0.6} />
  {[[-1.5, 1.5, 1.2], [1.5, 1.2, 1.3], [-1.4, -1.2, 1.3], [1.5, -1.4, 1.2], [0, 2.7, 1.1]].map(([x, z, r], i) => <Ball key={i} at={[x, 0.1, z]} r={r} c="#ffffff" sc={[1.1, 0.7, 1.1]} />)}</group>;
/** parque de Nueva York con rascacielos */
export const Park: React.FC<{t: number; season?: number; modern?: boolean}> = ({t, season = 0, modern}) => {
  const lf = ['#4cb85a', '#f97316', '#ffffff', '#f9a8d4'][season], gr = ['#6cc65a', '#c9a24a', '#eef4fb', '#7ccf68'][season];
  const win = (i: number) => tex('win' + (i % 4) + (modern ? 'm' : ''), 128, 256, (c) => { c.fillStyle = (modern ? ['#6fa8d6', '#88b7dd', '#5b8fc0', '#9cc3e0'] : ['#c9a27c', '#b98768', '#d8c0a0', '#a87d63'])[i % 4]; c.fillRect(0, 0, 128, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { c.fillStyle = h(i * 31 + y * 8 + x) > 0.35 ? '#fff3c4' : '#4b6480'; c.fillRect(x * 16 + 4, y * 16 + 4, 8, 10); } });
  return (
    <group><Ground c={gr} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2]} receiveShadow><circleGeometry args={[4.6, 40]} /><meshStandardMaterial color="#e7dcc6" /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 12]}><planeGeometry args={[4, 20]} /><meshStandardMaterial color="#e7dcc6" /></mesh>
      {Array.from({length: 15}, (_, i) => { const hh = 14 + h(i + 2) * 20 + (modern ? 6 : 0), x = -42 + i * 6; return <mesh key={i} position={[x, hh / 2, -40 - (i % 3) * 5]}><boxGeometry args={[5.4, hh, 5]} /><meshStandardMaterial map={win(i)} /></mesh>; })}
      <group position={[4, 0, -46]}><mesh position={[0, 17, 0]}><boxGeometry args={[6.5, 34, 5]} /><meshStandardMaterial map={win(2)} /></mesh><mesh position={[0, 38, 0]}><boxGeometry args={[4, 9, 4]} /><meshStandardMaterial map={win(1)} /></mesh><mesh position={[0, 46, 0]}><coneGeometry args={[1.4, 8, 8]} /><meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} /></mesh></group>
      {[[-6, -5], [6.2, -6], [-9.5, -10], [9.6, -11], [-3.4, -13], [3.6, -14], [-13, -4], [13, -5]].map(([x, z], i) => <Sakura key={i} at={[x, 0, z]} s={1.25} c={lf} />)}
      {season === 1 && <Falling t={t} c="#f97316" n={40} size={0.1} speed={1.1} />}{season === 2 && <Falling t={t} n={90} />}{season === 3 && <Falling t={t} c="#fbcfe8" n={40} size={0.09} speed={0.9} />}
    </group>
  );
};
export const Paper: React.FC<{at: V3; rot?: V3; s?: number}> = ({at, rot = [0, 0, 0], s = 1}) => {
  const tx = tex('balto', 768, 1024, (c) => {
    c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 768, 1024); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = 'bold 58px serif'; c.fillText('ALASKA · 1925', 384, 84); c.fillRect(40, 108, 688, 6);
    c.font = 'bold 170px sans-serif'; c.fillText('BALTO', 384, 260); c.font = 'bold 72px sans-serif'; c.fillText('EL PERRO HÉROE', 384, 340); c.fillStyle = '#d6c9a8'; c.fillRect(110, 385, 548, 370);
    c.fillStyle = '#26211c'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(384 + d * 134, 520); c.lineTo(384 + d * 100, 400); c.lineTo(384 + d * 36, 480); c.fill(); } c.beginPath(); c.ellipse(384, 585, 145, 125, 0, 0, 7); c.fill();
    c.fillStyle = '#f6efdc'; c.beginPath(); c.ellipse(384, 645, 82, 66, 0, 0, 7); c.fill(); for (const x of [330, 438]) { c.beginPath(); c.arc(x, 565, 34, 0, 7); c.fill(); } c.fillStyle = '#111'; for (const x of [330, 438]) { c.beginPath(); c.arc(x, 565, 15, 0, 7); c.fill(); } c.beginPath(); c.ellipse(384, 618, 26, 18, 0, 0, 7); c.fill();
    c.fillStyle = '#8a8069'; for (let i = 0; i < 8; i++) { c.fillRect(50, 790 + i * 27, 320, 10); c.fillRect(398, 790 + i * 27, i === 7 ? 200 : 320, 10); }
  });
  return <mesh position={at} rotation={rot} scale={s}><boxGeometry args={[3, 4, 0.04]} />{[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#fff" map={i === 4 ? tx : null} roughness={0.9} />)}</mesh>;
};
export const Bed: React.FC<{at: V3; c: string; look: Look; t: number; ph: number}> = ({at, c, look, t, ph}) => <group position={at}><Bx a={[2.2, 0.4, 4]} at={[0, 0.7, 0]} c="#8a4f2a" /><Bx a={[2.1, 0.4, 3.9]} at={[0, 1.05, 0]} c="#fff" r={0.15} /><Bx a={[2.3, 2.6, 0.2]} at={[0, 1.3, -2]} c="#8a4f2a" /><Bx a={[1.6, 0.4, 0.9]} at={[0, 1.35, -1.4]} c="#f1f5f9" r={0.18} />
  <group position={[0, 1.55, 0.55]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}><Blocky look={look} p={[0, -0.4, 0]} s={0.85} t={t} ph={ph} life={0.3} face="sad" /></group><Bx a={[2.25, 0.8 + 0.03 * Math.sin(t * 3 + ph), 2.7]} at={[0, 1.45, 0.75]} c={c} r={0.3} rough={1} /></group>;
