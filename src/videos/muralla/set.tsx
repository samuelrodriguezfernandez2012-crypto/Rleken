import React from 'react';
import * as THREE from 'three';
import {Bx, Tree} from '../pueblo/town';
import {stoneTex} from '../pueblo/kit';

/** Escenario de «In this town, there's a wall»: muralla de piedra de ~50 m (WALL_H unidades), pueblo pobre grande a cada lado (identicos) */
type V3 = [number, number, number];
export const WALL_H = 80; // un personaje mide ~3.2 u (≈1,75 m) → 80 u ≈ 45-50 m
export const WALL_T = 8; // grosor; la cara de "nuestro" lado esta en z = +WALL_T/2
const FACE = WALL_T / 2;

let seed = 11;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

/** hueco por donde cae la muralla en la Parte 2 */
export const BREACH_X = 0, BREACH_W = 24;
const WallPiece: React.FC<{x0: number; x1: number}> = ({x0, x1}) => {
  const w = x1 - x0;
  const tx = stoneTex([Math.max(1, Math.round(60 * w / 480)), 7]);
  const top = stoneTex([Math.max(1, Math.round(60 * w / 480)), 1]);
  return (
    <mesh position={[(x0 + x1) / 2, WALL_H / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, WALL_H, WALL_T]} />
      {[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={i === 2 || i === 3 ? top : tx} color="#ffffff" roughness={0.95} />)}
    </mesh>
  );
};
/** bloques del hueco cayendo (k: 0 entero, 1 derrumbado) */
const Rubble: React.FC<{k: number}> = ({k}) => {
  const st = stoneTex([1, 1]);
  const p = k * 1.7;
  const blocks: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c;
    const h1 = ((i * 7919) % 101) / 101, h2 = ((i * 4513) % 97) / 97, h3 = ((i * 2617) % 89) / 89;
    const y0 = 4 + r * 8, x = BREACH_X - 9 + c * 6;
    const d = (9 - r) * 0.035 + h1 * 0.15;
    const tt = Math.max(0, p - d);
    const rest = 1.2 + h2 * 2.2 + (r % 3) * 0.7;
    const tf = Math.sqrt(Math.max(0, (y0 - rest) * 2 / 90));
    const tc = Math.min(tt, tf);
    const y = tt >= tf ? rest : y0 - 45 * tt * tt;
    const vz = (h3 - 0.5) * 3, vx = (h1 - 0.5) * 5;
    blocks.push(<mesh key={i} position={[x + vx * tc, y, vz * tc]} rotation={[h2 * 3 * tc, h3 * 2 * tc, h1 * 2.5 * tc]} castShadow receiveShadow>
      <boxGeometry args={[6, 8, WALL_T]} /><meshStandardMaterial map={st} color="#e7e2d8" roughness={0.95} />
    </mesh>);
  }
  const dk = Math.min(1, Math.max(0, (p - 0.35) / 1.3));
  return <group>
    {blocks}
    {dk > 0 && dk < 1 && [[-8, 6], [0, -6], [8, 4], [3, 10], [-4, -12]].map(([dx, dz], j) => <mesh key={'d' + j} position={[BREACH_X + dx, 6 + dk * 10, dz]}><sphereGeometry args={[6 + dk * 22, 16, 12]} /><meshStandardMaterial color="#d6cbb5" transparent opacity={0.55 * (1 - dk)} depthWrite={false} /></mesh>)}
  </group>;
};

const Wall: React.FC<{breach?: number}> = ({breach = 0}) => {
  const tx = stoneTex([60, 7]);
  const top = stoneTex([60, 1]);
  const gap = (x: number) => breach > 0 && Math.abs(x - BREACH_X) < BREACH_W / 2 + 1.5;
  return (
    <group>
      {breach > 0 ? <><WallPiece x0={-240} x1={BREACH_X - BREACH_W / 2} /><WallPiece x0={BREACH_X + BREACH_W / 2} x1={240} /><Rubble k={breach} /></> :
      <mesh position={[0, WALL_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[480, WALL_H, WALL_T]} />
        {[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={i === 2 || i === 3 ? top : tx} color="#ffffff" roughness={0.95} />)}
      </mesh>}
      {/* zocalo mas oscuro y musgo abajo */}
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[481, 3, WALL_T + 0.6]} /><meshStandardMaterial color="#57534e" roughness={1} /></mesh>
      {/* almenas a los dos lados del camino de ronda */}
      {Array.from({length: 40}, (_, i) => -117 + i * 6).filter((x) => !gap(x)).map((x) => <React.Fragment key={x}>
        <Bx a={[3, 3, 1.4]} at={[x, WALL_H + 1.5, FACE - 0.7]} c="#8a857c" r={0.15} rough={1} />
        <Bx a={[3, 3, 1.4]} at={[x, WALL_H + 1.5, -FACE + 0.7]} c="#8a857c" r={0.15} rough={1} />
      </React.Fragment>)}
      {/* contrafuertes cada 40 u para dar escala */}
      {[-160, -120, -80, -40, 40, 80, 120, 160].map((x) => <React.Fragment key={x}>
        <mesh position={[x, WALL_H / 2 - 2, FACE + 1.6]} castShadow><boxGeometry args={[6, WALL_H - 4, 3.2]} /><meshStandardMaterial map={stoneTex([1, 8])} roughness={0.95} /></mesh>
        <mesh position={[x, WALL_H / 2 - 2, -FACE - 1.6]} castShadow><boxGeometry args={[6, WALL_H - 4, 3.2]} /><meshStandardMaterial map={stoneTex([1, 8])} roughness={0.95} /></mesh>
      </React.Fragment>)}
    </group>
  );
};

/** chabola: paredes desgastadas, tejado de chapa inclinado, ventana tapada con tablas, parches */
const Shack: React.FC<{at: V3; ry?: number; c: string; roof: string; w?: number; h?: number}> = ({at, ry = 0, c, roof, w = 5, h = 3.6}) => (
  <group position={at} rotation={[0, ry, 0]}>
    <Bx a={[w, h, 4.4]} at={[0, h / 2, 0]} c={c} r={0.06} rough={0.95} />
    <Bx a={[w + 0.9, 0.18, 5.4]} at={[0, h + 0.45, 0.1]} rot={[0.16, 0, 0]} c={roof} r={0.04} rough={0.5} metal={0.4} />
    {/* chapa ondulada */}
    {Array.from({length: Math.floor(w)}, (_, i) => <Bx key={i} a={[0.12, 0.06, 5.3]} at={[-w / 2 + 0.6 + i, h + 0.57, 0.1]} rot={[0.16, 0, 0]} c="#9ca3af" r={0.02} metal={0.5} />)}
    <Bx a={[1.1, 2.0, 0.1]} at={[-w / 4, 1.0, 2.22]} c="#5b3a1e" rough={1} />
    <Bx a={[1.2, 1.0, 0.08]} at={[w / 4, 2.0, 2.22]} c="#1f2937" />
    <Bx a={[1.4, 0.16, 0.08]} at={[w / 4, 2.0, 2.28]} rot={[0, 0, 0.5]} c="#a16207" />
    <Bx a={[1.4, 0.16, 0.08]} at={[w / 4, 2.0, 2.28]} rot={[0, 0, -0.5]} c="#a16207" />
    <Bx a={[1.0, 0.8, 0.06]} at={[-w / 2 + 0.7, h - 0.8, 2.23]} c="#78716c" />
  </group>
);

/** montón de basura: cajas, bolsas, neumatico */
export const Junk: React.FC<{at: V3; s?: number; k?: number}> = ({at, s = 1, k = 0}) => {
  const cols = ['#a16207', '#57534e', '#1f2937', '#65a30d', '#b91c1c', '#e5e7eb', '#0e7490'];
  return (
    <group position={at} scale={s}>
      {Array.from({length: 7}, (_, i) => { const a = (i + k) * 2.4; return <Bx key={i} a={[0.9 + (i % 3) * 0.3, 0.6 + (i % 2) * 0.4, 0.8]} at={[Math.cos(a) * 0.9, 0.3 + (i % 3) * 0.35, Math.sin(a) * 0.7]} rot={[0, a, (i % 2) * 0.3]} c={cols[(i + k) % cols.length]} r={0.15} rough={0.9} />; })}
      <mesh position={[0.4, 0.25, 1.0]} rotation={[Math.PI / 2, 0, 0.3]}><torusGeometry args={[0.45, 0.2, 10, 20]} /><meshStandardMaterial color="#111827" roughness={0.9} /></mesh>
      <mesh position={[-0.7, 0.5, -0.6]}><sphereGeometry args={[0.55, 12, 10]} /><meshStandardMaterial color="#1f2937" roughness={0.6} /></mesh>
    </group>
  );
};

/** pueblo pobre grande en una cuadricula de calles de tierra. El lado "otro" es exactamente el mismo, girado 180° */
const Slum: React.FC = () => {
  seed = 11;
  const walls = ['#c9b79c', '#a8a29e', '#d6c7a1', '#b4a58a', '#9fb2a8', '#c2a08a', '#b8b0a0'];
  const roofs = ['#6b7280', '#7c5c3b', '#57534e', '#8a6d4a', '#4b5563'];
  const rows = [16, 30, 44, 58, 72];
  const houses: React.ReactNode[] = [];
  rows.forEach((z, ri) => {
    for (let x = -66; x <= 66; x += 11) {
      if (Math.abs(x) < 6 && ri === 0) continue; // plaza delante de la muralla
      const j = rnd();
      houses.push(<Shack key={`${x},${z}`} at={[x + (j - 0.5) * 2, 0, z + (rnd() - 0.5) * 2]} ry={Math.PI + (rnd() - 0.5) * 0.2} c={walls[Math.floor(rnd() * walls.length)]} roof={roofs[Math.floor(rnd() * roofs.length)]} w={4.4 + rnd() * 1.6} h={3.2 + rnd() * 1.2} />);
    }
  });
  return (
    <group>
      {/* tierra y calles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 60]} receiveShadow><planeGeometry args={[480, 120]} /><meshStandardMaterial color="#9a8a63" roughness={1} /></mesh>
      {rows.map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z - 7]} receiveShadow><planeGeometry args={[480, 4.5]} /><meshStandardMaterial color="#7a6a4d" roughness={1} /></mesh>)}
      {[-44, -22, 0, 22, 44].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x + 5.5, 0.02, 45]} receiveShadow><planeGeometry args={[3.5, 80]} /><meshStandardMaterial color="#7a6a4d" roughness={1} /></mesh>)}
      {houses}
      {/* basura al pie de la muralla y entre casas */}
      {[[-14, 6.5], [-6, 8], [9, 7], [17, 6], [26, 8.5], [-25, 7.5], [3, 10.5]].map(([x, z], i) => <Junk key={i} at={[x, 0, z]} s={1 + (i % 3) * 0.4} k={i} />)}
      {[[-30, 24], [12, 37], [-8, 51], [35, 23], [-48, 38]].map(([x, z], i) => <Junk key={'b' + i} at={[x, 0, z]} s={0.9} k={i + 3} />)}
      {/* arboles secos */}
      {[[-38, 9], [40, 10], [-60, 25], [60, 40]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Bx a={[0.45, 4, 0.45]} at={[0, 2, 0]} c="#57534e" /><Bx a={[2, 0.3, 0.3]} at={[0.6, 3.4, 0]} rot={[0, 0, 0.5]} c="#57534e" /></group>)}
      {/* hoguera de la plaza */}
      <group position={[-5, 0, 10]}>
        {[0, 1, 2, 3].map((i) => <Bx key={i} a={[1.6, 0.22, 0.22]} at={[0, 0.15, 0]} rot={[0, i * 0.8, 0]} c="#5b3a1e" />)}
        <mesh position={[0, 0.7, 0]}><coneGeometry args={[0.55, 1.3, 8]} /><meshStandardMaterial color="#f97316" emissive="#f59e0b" emissiveIntensity={1.2} /></mesh>
      </group>
    </group>
  );
};

/** cartel de madera "DO NOT CLIMB" en la muralla */
const signTex = (() => {
  const cache: Record<string, THREE.Texture> = {};
  return (es = false) => {
    const key = es ? 'es' : 'en';
    if (cache[key]) return cache[key];
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#b45309'; c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, i * 64, 512, 3); }
    c.fillStyle = '#fff7ed'; c.font = `bold ${es ? 78 : 92}px sans-serif`; c.textAlign = 'center'; c.fillText(es ? 'PROHIBIDO' : 'DO NOT', 256, 110); c.fillText(es ? 'ESCALAR' : 'CLIMB', 256, 214);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; cache[key] = tx; return tx;
  };
})();

export const WallWorld: React.FC<{other?: boolean; es?: boolean; breach?: number; grow?: number}> = ({other = true, es = false, breach = 0, grow = 1}) => (
  <group>
    {grow > 0 && <group scale={[1, grow, 1]}><Wall breach={breach} /></group>}
    <Slum />
    {other && <group rotation={[0, Math.PI, 0]}><Slum /></group>}
    {grow >= 1 && breach <= 0 && <group position={[-9, 0, FACE + 0.05]}>
      <Bx a={[0.3, 4, 0.3]} at={[0, 2, 0.4]} c="#5b3a1e" />
      <mesh position={[0, 4.4, 0.6]}><planeGeometry args={[4, 2]} /><meshStandardMaterial map={signTex(es)} roughness={0.9} /></mesh>
    </group>}
    {[[-80, 20], [80, 30]].map(([x, z], i) => <Tree key={i} at={[x, 0, z]} s={1.2} />)}
  </group>
);

// ---------- objetos de basura ----------
export const Shoe: React.FC<{at: V3; rot?: V3}> = ({at, rot = [0, 0, 0]}) => (
  <group position={at} rotation={rot}><Bx a={[0.5, 0.35, 1.1]} at={[0, 0.17, 0]} c="#7c2d12" r={0.14} /><Bx a={[0.55, 0.1, 1.15]} at={[0, 0.03, 0]} c="#f5f5f4" r={0.04} /></group>
);
export const Sandwich: React.FC<{at: V3; rot?: V3}> = ({at, rot = [0, 0, 0]}) => (
  <group position={at} rotation={rot}>
    <Bx a={[0.9, 0.16, 0.9]} at={[0, 0.08, 0]} c="#f2c27a" r={0.07} /><Bx a={[0.95, 0.07, 0.95]} at={[0, 0.19, 0]} c="#65a30d" r={0.03} />
    <Bx a={[0.9, 0.08, 0.9]} at={[0, 0.26, 0]} c="#f87171" r={0.03} /><Bx a={[0.9, 0.16, 0.9]} at={[0, 0.38, 0]} c="#f2c27a" r={0.07} />
  </group>
);
export const TV: React.FC<{at: V3; rot?: V3; broken?: boolean}> = ({at, rot = [0, 0, 0], broken}) => (
  <group position={at} rotation={rot}>
    <Bx a={[1.8, 1.4, 1.3]} at={[0, 0.7, 0]} c="#3f3f46" r={0.15} />
    <Bx a={[1.4, 1.0, 0.05]} at={[0, 0.75, 0.66]} c={broken ? '#0f172a' : '#64748b'} rough={0.15} />
    {broken && <><Bx a={[1.2, 0.05, 0.06]} at={[0, 0.8, 0.7]} rot={[0, 0, 0.6]} c="#e2e8f0" /><Bx a={[0.8, 0.05, 0.06]} at={[0.1, 0.7, 0.7]} rot={[0, 0, -0.9]} c="#e2e8f0" /></>}
    <Bx a={[0.06, 0.7, 0.06]} at={[-0.3, 1.7, 0]} rot={[0, 0, 0.4]} c="#a1a1aa" /><Bx a={[0.06, 0.7, 0.06]} at={[0.3, 1.7, 0]} rot={[0, 0, -0.4]} c="#a1a1aa" />
  </group>
);

/** escalera de oro que sale del camino de ronda hacia las nubes. k 0..1 = cuantos peldaños han aparecido */
export const GoldStairs: React.FC<{k: number; t: number}> = ({k, t}) => {
  const N = 60;
  const n = Math.floor(N * k);
  return (
    <group position={[0, WALL_H + 0.2, 0]}>
      {Array.from({length: n}, (_, i) => {
        const fresh = Math.min(1, (N * k - i) / 2);
        return <group key={i} position={[0, i * 2.2, -i * 0.15]} scale={[1, fresh, 1]}>
          <Bx a={[5, 0.7, 2.6]} at={[0, 0, 0]} c="#fbbf24" metal={0.9} rough={0.25} emissive="#f59e0b" />
          <Bx a={[0.2, 2.6, 0.2]} at={[-2.6, 1.3, 0]} c="#fde68a" metal={0.9} rough={0.2} emissive="#fbbf24" />
          <Bx a={[0.2, 2.6, 0.2]} at={[2.6, 1.3, 0]} c="#fde68a" metal={0.9} rough={0.2} emissive="#fbbf24" />
        </group>;
      })}
      {/* resplandor */}
      <mesh position={[0, 40, -4]}><sphereGeometry args={[6 + 2 * Math.sin(t * 3), 20, 14]} /><meshBasicMaterial color="#fff7cc" transparent opacity={0.25 * k} /></mesh>
      <pointLight position={[0, 8, 3]} intensity={60 * k} distance={60} color="#fcd34d" />
    </group>
  );
};

/** nubes altas (para la escalera) */
export const HighClouds: React.FC<{y?: number}> = ({y = 150}) => (
  <group>
    {[[-30, 0, -20], [25, 8, -10], [0, 18, -30], [-12, 26, 10], [18, -6, 14]].map((p, i) => <group key={i} position={[p[0], y + p[1], p[2]]}>
      {[[0, 0, 0, 7], [6, -1, 1, 5], [-6, -1.5, 0, 5], [2, 3, 0, 4.5]].map((s, j) => <mesh key={j} position={[s[0], s[1], s[2]]}><sphereGeometry args={[s[3], 18, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    </group>)}
  </group>
);
