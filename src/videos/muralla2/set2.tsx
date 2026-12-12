import React from 'react';
import {Bx} from '../pueblo/town';
import {WALL_H, Junk} from '../muralla/set';

/** Parte 2: isla en las nubes en lo alto de la escalera de oro */
type V3 = [number, number, number];
export const ISLE_Y = WALL_H + 0.55 + 59 * 2.2; // suelo de la isla = ultimo peldaño
export const ISLE: V3 = [0, ISLE_Y, -20];

const Puff: React.FC<{at: V3; r: number; sy?: number}> = ({at, r, sy = 0.45}) => (
  <mesh position={at} scale={[1, sy, 1]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
);

export const SkyIsle: React.FC<{t: number}> = ({t}) => {
  const [x, y, z] = ISLE;
  return (
    <group>
      {/* nube-isla */}
      <Puff at={[x, y - 2.2, z]} r={15} sy={0.18} />
      {[[-9, -3, 4, 7], [8, -2.5, 6, 6], [0, -3.5, -9, 8], [-11, -3, -8, 6], [11, -3, -7, 6], [3, -3.2, 9, 6]].map(([dx, dy, dz, r], i) => <Puff key={i} at={[x + dx, y + dy, z + dz]} r={r} sy={0.4} />)}
      {/* casita de madera */}
      <group position={[x - 6, y, z - 4]} rotation={[0, 0.35, 0]}>
        <Bx a={[5, 3.6, 4]} at={[0, 1.8, 0]} c="#b7793f" r={0.06} rough={0.9} />
        <Bx a={[5.8, 0.3, 3.2]} at={[0, 4.2, 1.0]} rot={[0.6, 0, 0]} c="#9f1239" r={0.05} />
        <Bx a={[5.8, 0.3, 3.2]} at={[0, 4.2, -1.0]} rot={[-0.6, 0, 0]} c="#9f1239" r={0.05} />
        <Bx a={[1.1, 2.1, 0.12]} at={[-1, 1.05, 2.02]} c="#5b3a1e" />
        <Bx a={[1.2, 1.0, 0.1]} at={[1.3, 2.1, 2.02]} c="#fde68a" emissive="#f59e0b" />
        <Bx a={[0.6, 1.4, 0.6]} at={[1.6, 4.6, -0.6]} c="#57534e" />
      </group>
      {/* telescopio en el borde, mirando abajo */}
      <group position={[x + 4, y, z + 7]}>
        {[-0.5, 0.5].map((dx) => <Bx key={dx} a={[0.12, 2.2, 0.12]} at={[dx * 0.8, 1.05, 0]} rot={[0, 0, dx * 0.4]} c="#3f3f46" />)}
        <Bx a={[0.12, 2.2, 0.12]} at={[0, 1.05, -0.5]} rot={[-0.4, 0, 0]} c="#3f3f46" />
        <mesh position={[0, 2.25, 0.4]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.22, 0.32, 2.4, 16]} /><meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.3} /></mesh>
        <mesh position={[0, 2.95, -0.15]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.5, 12]} /><meshStandardMaterial color="#1f2937" /></mesh>
      </group>
      {/* montaña de basura */}
      <group position={[x + 7, y, z - 3]}>
        <Junk at={[0, 0, 0]} s={1.8} k={1} />
        <Junk at={[1.5, 1.8, -0.5]} s={1.3} k={4} />
        <Junk at={[-1, 3.2, 0.3]} s={1.0} k={2} />
        <Junk at={[2.6, 0, 2]} s={1.1} k={5} />
      </group>
      <pointLight position={[x, y + 6, z + 6]} intensity={40} distance={30} color="#fff3d6" />
      <mesh position={[x, y + 30, z - 30]}><sphereGeometry args={[6 + Math.sin(t) * 0.3, 16, 12]} /><meshBasicMaterial color="#fff7cc" /></mesh>
    </group>
  );
};

/** foto vieja (en la mano del anciano) */
export const Photo: React.FC<{at: V3; rot?: V3}> = ({at, rot = [0, 0, 0]}) => (
  <group position={at} rotation={rot}>
    <Bx a={[0.7, 0.55, 0.03]} at={[0, 0, 0]} c="#f5f0e1" r={0.01} />
    <Bx a={[0.6, 0.42, 0.035]} at={[0, 0.02, 0]} c="#a68a64" r={0.01} />
  </group>
);

export const Hammer: React.FC<{at: V3; rot?: V3; broken?: number}> = ({at, rot = [0, 0, 0], broken = -1}) => (
  <group position={at} rotation={rot}>
    <Bx a={[0.12, 1.3, 0.12]} at={[0, 0, 0]} c="#8b5a2b" />
    {broken < 0 ? <Bx a={[0.7, 0.32, 0.32]} at={[0, 0.7, 0]} c="#6b7280" metal={0.7} rough={0.3} />
      : <Bx a={[0.7, 0.32, 0.32]} at={[broken * 2.5, 0.7 + broken * 3 - broken * broken * 6, -broken * 1.5]} rot={[broken * 9, broken * 6, 0]} c="#6b7280" metal={0.7} rough={0.3} />}
  </group>
);

export const Bowl: React.FC<{at: V3; rot?: V3; spill?: number}> = ({at, rot = [0, 0, 0], spill = 0}) => (
  <group position={at} rotation={rot}>
    <mesh><cylinderGeometry args={[0.32, 0.2, 0.26, 16]} /><meshStandardMaterial color="#e5e7eb" roughness={0.4} /></mesh>
    {spill === 0 && <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.29, 0.29, 0.03, 16]} /><meshStandardMaterial color="#d97706" /></mesh>}
  </group>
);

/** manta roja que cae del cielo ondeando */
export const FallingBlanket: React.FC<{at: V3; t: number}> = ({at, t}) => (
  <group position={at} rotation={[0.4 + Math.sin(t * 3) * 0.35, t * 0.8, Math.sin(t * 2.3) * 0.4]}>
    <Bx a={[2.2, 0.08, 1.6]} at={[0, 0, 0]} c="#9f1239" r={0.04} rough={0.9} />
  </group>
);
