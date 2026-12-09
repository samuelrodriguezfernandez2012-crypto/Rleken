import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Escenarios exteriores de la serie «In this town»: barrio, cancha, «el sitio del salto» y efectos */
type V3 = [number, number, number];
const gc = new Map<string, THREE.BufferGeometry>();
const rb = (a: V3, r = 0.08) => { const k = a.join() + r; if (!gc.has(k)) gc.set(k, new RoundedBoxGeometry(a[0], a[1], a[2], 3, Math.min(r, Math.min(...a) / 2 - 0.001))); return gc.get(k)!; };
export const Bx: React.FC<{a: V3; at: V3; c: string; r?: number; rot?: V3; rough?: number; emissive?: string; metal?: number}> = ({a, at, c, r = 0.08, rot = [0, 0, 0], rough = 0.6, emissive, metal = 0}) => (
  <mesh geometry={rb(a, r)} position={at} rotation={rot} castShadow receiveShadow><meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={emissive ?? '#000'} emissiveIntensity={emissive ? 0.5 : 0} /></mesh>
);
const Sph: React.FC<{at: V3; r: number; c: string; sc?: V3; op?: number; basic?: boolean}> = ({at, r, c, sc = [1, 1, 1], op = 1, basic}) => (
  <mesh position={at} scale={sc}><sphereGeometry args={[r, 20, 14]} />{basic ? <meshBasicMaterial color={c} transparent={op < 1} opacity={op} /> : <meshStandardMaterial color={c} roughness={0.7} transparent={op < 1} opacity={op} />}</mesh>
);

const House: React.FC<{at: V3; c: string; roof: string; ry?: number; door?: string; ramp?: boolean}> = ({at, c, roof, ry = 0, door = '#7c2d12', ramp}) => (
  <group position={at} rotation={[0, ry, 0]}>
    <Bx a={[6, 4.2, 5]} at={[0, 2.1, 0]} c={c} r={0.1} />
    {/* tejado a dos aguas */}
    <Bx a={[3.6, 0.35, 5.6]} at={[-1.45, 4.95, 0]} rot={[0, 0, 0.55]} c={roof} r={0.1} />
    <Bx a={[3.6, 0.35, 5.6]} at={[1.45, 4.95, 0]} rot={[0, 0, -0.55]} c={roof} r={0.1} />
    {/* puerta y ventanas */}
    <Bx a={[1.2, 2.2, 0.12]} at={[0, 1.1 + (ramp ? 0.4 : 0), 2.52]} c={door} />
    <Bx a={[0.14, 0.14, 0.1]} at={[0.38, 1.2 + (ramp ? 0.4 : 0), 2.6]} c="#fcd34d" metal={0.6} />
    {[-1.9, 1.9].map((x) => <group key={x}>
      <Bx a={[1.3, 1.1, 0.1]} at={[x, 2.3, 2.52]} c="#bfe8ff" rough={0.1} />
      <Bx a={[1.5, 0.14, 0.2]} at={[x, 1.7, 2.56]} c="#f8fafc" />
    </group>)}
    {/* rampa en vez de escalones */}
    {ramp && <Bx a={[1.6, 0.18, 3.2]} at={[0, 0.2, 4.0]} rot={[0.24, 0, 0]} c="#a8a29e" />}
    {ramp && <Bx a={[1.6, 0.4, 0.8]} at={[0, 0.2, 2.9]} c="#a8a29e" />}
  </group>
);

export const Tree: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <group position={at} scale={s}>
    <Bx a={[0.5, 2.2, 0.5]} at={[0, 1.1, 0]} c="#7c4a24" />
    <Bx a={[2.4, 2.0, 2.4]} at={[0, 3.0, 0]} c="#3fa34d" r={0.5} />
    <Bx a={[1.6, 1.2, 1.6]} at={[0.2, 4.2, 0.1]} c="#4cb85a" r={0.4} />
  </group>
);
const Cloud: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <group position={at} scale={s}>
    <Sph at={[0, 0, 0]} r={2.2} c="#ffffff" basic /><Sph at={[2.2, -0.3, 0.3]} r={1.7} c="#ffffff" basic /><Sph at={[-2.1, -0.4, 0]} r={1.6} c="#ffffff" basic /><Sph at={[0.8, 1.1, 0]} r={1.5} c="#ffffff" basic />
  </group>
);

/** trampolin: lona negra, aro azul acolchado, patas. bounce 0..1 hunde la lona */
export const Trampoline: React.FC<{at: V3; dip?: number; shine?: number}> = ({at, dip = 0, shine = 0}) => (
  <group position={at}>
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <Bx key={i} a={[0.18, 1.0, 0.18]} at={[Math.cos(a) * 2.1, 0.5, Math.sin(a) * 2.1]} c="#9ca3af" metal={0.6} rough={0.3} />; })}
    <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[2.3, 0.22, 10, 40]} /><meshStandardMaterial color="#2563eb" roughness={0.35} emissive="#60a5fa" emissiveIntensity={shine} /></mesh>
    <mesh position={[0, 1.0 - dip * 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[2.15, 40]} /><meshStandardMaterial color="#111827" roughness={0.5} /></mesh>
  </group>
);

/** barrio: calle, aceras, cesped, casas a los dos lados, arboles, nubes */
export const Town: React.FC<{noTramp?: boolean; dip?: number; shine?: number}> = ({noTramp, dip = 0, shine = 0}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshStandardMaterial color="#5cbf4f" roughness={0.9} /></mesh>
    {/* calle a lo largo de x */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3]} receiveShadow><planeGeometry args={[220, 6]} /><meshStandardMaterial color="#4b5563" roughness={0.9} /></mesh>
    {Array.from({length: 22}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-105 + i * 10, 0.03, 3]}><planeGeometry args={[3, 0.25]} /><meshBasicMaterial color="#fde047" /></mesh>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -0.6]} receiveShadow><planeGeometry args={[220, 1.4]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 6.6]} receiveShadow><planeGeometry args={[220, 1.4]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
    {/* casas al fondo (z<0) y delante (z>0) */}
    <House at={[0, 0, -10]} c="#fef3c7" roof="#dc2626" door="#1d4ed8" />
    <House at={[-10, 0, -10]} c="#bfdbfe" roof="#1e3a8a" ramp />
    <House at={[10, 0, -10]} c="#fbcfe8" roof="#7c3aed" ramp />
    <House at={[-20, 0, -10]} c="#d9f99d" roof="#b45309" ramp />
    <House at={[20, 0, -10]} c="#fed7aa" roof="#0f766e" ramp />
    <House at={[-30, 0, -10]} c="#e9d5ff" roof="#be123c" ramp />
    <House at={[30, 0, -10]} c="#a5f3fc" roof="#c2410c" ramp />
    {[-25, -15, -5, 5, 15, 25].map((x, i) => <House key={x} at={[x, 0, 16]} ry={Math.PI} c={['#fde68a', '#c7d2fe', '#fecaca', '#bbf7d0', '#fbcfe8', '#e0f2fe'][i]} roof={['#1e40af', '#b91c1c', '#065f46', '#7c2d12', '#6d28d9', '#be185d'][i]} ramp />)}
    {[-15, -5, 5, 15, 35, -35].map((x) => <Tree key={x} at={[x, 0, -7.5]} s={0.9} />)}
    {[-20, 20].map((x) => <Tree key={x} at={[x, 0, 11]} s={0.9} />)}
    {/* vallas blancas de los jardines */}
    {[-1, 1].map((sd) => <Bx key={sd} a={[0.1, 0.8, 4]} at={[sd * 4.6, 0.4, -5.5]} c="#ffffff" />)}
    <Cloud at={[-18, 22, -50]} s={1.4} /><Cloud at={[14, 26, -60]} s={1.8} /><Cloud at={[40, 20, -45]} s={1.2} /><Cloud at={[-45, 24, -55]} s={1.5} />
    <Cloud at={[-14, 20, 60]} s={1.4} /><Cloud at={[18, 24, 55]} s={1.6} />
    {!noTramp && <Trampoline at={[0, 0, -4.5]} dip={dip} shine={shine} />}
  </group>
);

/** cancha de baloncesto (lejos, en x=60) */
export const Court: React.FC<{ballX?: number}> = ({ballX = 0}) => (
  <group position={[60, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow><planeGeometry args={[16, 26]} /><meshStandardMaterial color="#c2410c" roughness={0.8} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><ringGeometry args={[2.2, 2.4, 40]} /><meshBasicMaterial color="#fff" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><planeGeometry args={[16, 0.2]} /><meshBasicMaterial color="#fff" /></mesh>
    <group position={[0, 0, -11]}>
      <Bx a={[0.3, 5, 0.3]} at={[0, 2.5, -0.6]} c="#6b7280" metal={0.5} />
      <Bx a={[2.6, 1.7, 0.12]} at={[0, 5.2, 0]} c="#ffffff" />
      <mesh position={[0, 4.6, 0.55]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.05, 8, 24]} /><meshStandardMaterial color="#f97316" /></mesh>
    </group>
    <mesh position={[ballX, 0.42, -2 + ballX * -1.2]} castShadow><sphereGeometry args={[0.42, 24, 16]} /><meshStandardMaterial color="#ea580c" roughness={0.6} /></mesh>
  </group>
);

/** «el sitio del salto»: islas de caramelo en un cielo rosa y la fuente de pizza (lejos, en x=-120) */
export const JumpPlace: React.FC<{t: number}> = ({t}) => (
  <group position={[-120, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[16, 48]} /><meshStandardMaterial color="#f9a8d4" roughness={0.8} /></mesh>
    <mesh position={[0, -2, 0]}><cylinderGeometry args={[16, 9, 4, 48]} /><meshStandardMaterial color="#a78bfa" /></mesh>
    {/* fuente de pizza */}
    <group position={[0, 0, -6]}>
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[3.2, 3.4, 1, 32]} /><meshStandardMaterial color="#fcd34d" /></mesh>
      <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[1.8, 2, 1.2, 32]} /><meshStandardMaterial color="#fbbf24" /></mesh>
      <mesh position={[0, 2.9, 0]} castShadow><cylinderGeometry args={[0.9, 1, 1.4, 24]} /><meshStandardMaterial color="#f59e0b" /></mesh>
      {Array.from({length: 8}, (_, i) => { const a = i / 8 * Math.PI * 2 + t * 1.5; const r = 2.6; return (
        <group key={i} position={[Math.cos(a) * r, 2.2 + Math.sin(t * 4 + i) * 0.3, Math.sin(a) * r]} rotation={[0.4, -a, 0]}><PizzaSlice /></group>
      ); })}
      <PizzaSlice at={[0, 4.2 + Math.sin(t * 3) * 0.3, 0]} s={1.4} />
    </group>
    {[[-11, 3], [11, 2], [-8, -12], [9, -11]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.3, 0.3, 4, 12]} /><meshStandardMaterial color="#fff" /></mesh>
      <Sph at={[0, 4.6, 0]} r={1.4} c={['#f472b6', '#60a5fa', '#34d399', '#fbbf24'][i]} />
    </group>)}
    {[[-30, 14, -40], [26, 18, -46], [0, 24, -60]].map((p, i) => <group key={i} position={p as V3}><Sph at={[0, 0, 0]} r={3} c="#fde68a" basic /><Sph at={[3, -1, 0]} r={2.2} c="#fbcfe8" basic /></group>)}
  </group>
);

export const PizzaSlice: React.FC<{at?: V3; s?: number}> = ({at = [0, 0, 0], s = 1}) => (
  <group position={at} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.08, 3, 1, false, 0, Math.PI * 2]} /><meshStandardMaterial color="#fbbf24" /></mesh>
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.06, 3]} /><meshStandardMaterial color="#ef4444" /></mesh>
    {[[-0.1, 0.06], [0.15, -0.12], [0.05, 0.2]].map(([x, y], i) => <mesh key={i} position={[x, 0.1, y]}><cylinderGeometry args={[0.07, 0.07, 0.03, 12]} /><meshStandardMaterial color="#991b1b" /></mesh>)}
  </group>
);

export const Cap: React.FC<{at: V3; c?: string; rot?: V3}> = ({at, c = '#dc2626', rot = [0, 0, 0]}) => (
  <group position={at} rotation={rot}>
    <mesh scale={[0.42, 0.26, 0.42]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} /></mesh>
    <Bx a={[0.6, 0.05, 0.42]} at={[0, 0.01, 0.42]} c={c} r={0.02} />
  </group>
);
export const Skateboard: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <Bx a={[0.9, 0.08, 2.0]} at={[0, 0.2, 0]} c="#f97316" r={0.04} />
    {[[-0.35, -0.65], [0.35, -0.65], [-0.35, 0.65], [0.35, 0.65]].map(([x, z], i) => <mesh key={i} position={[x, 0.08, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 0.1, 12]} /><meshStandardMaterial color="#fef08a" /></mesh>)}
  </group>
);
export const Cane: React.FC<{at: V3; rot?: V3}> = ({at, rot = [0, 0, 0]}) => (
  <group position={at} rotation={rot}><Bx a={[0.1, 1.9, 0.1]} at={[0, 0.95, 0]} c="#78350f" /><Bx a={[0.4, 0.1, 0.1]} at={[0.15, 1.9, 0]} c="#78350f" /></group>
);
export const Mug: React.FC<{at: V3}> = ({at}) => (
  <group position={at}><mesh><cylinderGeometry args={[0.16, 0.14, 0.34, 16]} /><meshStandardMaterial color="#f8fafc" /></mesh><mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.08, 0.025, 6, 12]} /><meshStandardMaterial color="#f8fafc" /></mesh></group>
);
export const Dog: React.FC<{at: V3; ry?: number}> = ({at, ry = 0}) => (
  <group position={at} rotation={[0, ry, 0]}>
    <Bx a={[0.7, 0.6, 1.3]} at={[0, 0.75, 0]} c="#b45309" r={0.2} />
    <Bx a={[0.6, 0.55, 0.6]} at={[0, 1.2, 0.8]} c="#b45309" r={0.2} />
    <Bx a={[0.3, 0.25, 0.3]} at={[0, 1.1, 1.15]} c="#78350f" r={0.1} />
    <Bx a={[0.12, 0.08, 0.05]} at={[0, 1.2, 1.31]} c="#111" r={0.02} />
    {[-0.17, 0.17].map((x) => <Bx key={x} a={[0.08, 0.08, 0.04]} at={[x, 1.32, 1.1]} c="#111" r={0.02} />)}
    {[-0.22, 0.22].map((x) => <Bx key={x} a={[0.16, 0.36, 0.16]} at={[x, 1.55, 0.7]} c="#78350f" r={0.06} />)}
    {[[-0.22, -0.45], [0.22, -0.45], [-0.22, 0.45], [0.22, 0.45]].map(([x, z], i) => <Bx key={i} a={[0.18, 0.5, 0.18]} at={[x, 0.25, z]} c="#92400e" r={0.06} />)}
    <Bx a={[0.12, 0.12, 0.5]} at={[0, 1.05, -0.8]} rot={[0.7, 0, 0]} c="#b45309" r={0.05} />
  </group>
);

/** nube de «puf»: bolas blancas que se abren y se desvanecen */
export const Poof: React.FC<{t: number; at: number; p: V3; s?: number}> = ({t, at, p, s = 1}) => {
  const k = (t - at) / 0.55;
  if (k < 0 || k > 1) return null;
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <group position={p} scale={s}>
      {Array.from({length: 11}, (_, i) => {
        const a = i * 2.4, el = (i % 3 - 1) * 0.6;
        const r = 0.4 + e * 1.6;
        return <Sph key={i} at={[Math.cos(a) * r, 1.6 + el * r + e * 0.4, Math.sin(a) * r * 0.6]} r={(0.5 + (i % 3) * 0.15) * (0.6 + e * 0.8)} c="#ffffff" op={1 - k * k} basic />;
      })}
      {Array.from({length: 8}, (_, i) => { const a = i * 0.785; const r = 0.5 + e * 2.6; return <Sph key={'s' + i} at={[Math.cos(a) * r, 1.6 + Math.sin(a) * r, 0.3]} r={0.09} c="#fde047" op={1 - k} basic />; })}
    </group>
  );
};
