import React from 'react';
import * as THREE from 'three';
import {Bx} from '../pueblo/town';
import {brickTex, woodTex} from '../pueblo/kit';

/** Decorados de «Hachi» (Tokio, años 20-30): estación con tren de vapor, casa, despacho, tumbas y universidad */
export type V3 = [number, number, number];
const h = (i: number) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const Ball: React.FC<{at: V3; r: number; c: string; sc?: V3; op?: number; basic?: boolean}> = ({at, r, c, sc = [1, 1, 1], op = 1, basic}) => (
  <mesh position={at} scale={sc} castShadow={!basic}><sphereGeometry args={[r, 16, 12]} />{basic ? <meshBasicMaterial color={c} transparent={op < 1} opacity={op} depthWrite={op >= 1} /> : <meshStandardMaterial color={c} roughness={0.8} />}</mesh>
);
const tc = new Map<string, THREE.Texture>();
export const tex = (k: string, w: number, hh: number, f: (c: CanvasRenderingContext2D) => void) => {
  if (!tc.has(k)) { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; f(cv.getContext('2d')!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; tc.set(k, t); }
  return tc.get(k)!;
};

// ---------- Hachi ----------
export type Dog = {p: V3; ry?: number; pose?: 'stand' | 'sit' | 'lie'; s?: number; walk?: number; headX?: number; headY?: number; wag?: number; paint?: boolean; sad?: boolean; old?: boolean; tilt?: number; bronze?: boolean; closed?: boolean; puppy?: boolean; collar?: boolean; col?: [string, string]; mask?: boolean; harness?: string; eye?: string; bark?: number; collarC?: string};
export const Hachi: React.FC<Dog & {t: number}> = ({t, p, ry = 0, pose = 'sit', s = 1, walk = 0, headX = 0, headY = 0, wag = 0, paint, sad, old, tilt = 0, bronze, closed, puppy, collar = true, col, mask, harness, eye, bark = 0, collarC = '#dc2626'}) => {
  const C = bronze ? '#9a6a38' : col?.[0] ?? '#f0d6a4', C2 = bronze ? '#a87845' : col?.[1] ?? '#fff6e4', K = bronze ? '#6b4420' : '#161210';
  const m = bronze ? {metal: 0.55, rough: 0.35} : {rough: 0.85};
  const sit = pose === 'sit', lie = pose === 'lie';
  const br = Math.sin(t * 2.4) * 0.015;
  const hs = puppy ? 1.25 : 1;
  const hp: V3 = sit ? [0, 1.86 + br, 0.42] : lie ? [0, 0.72 + br, 1.0] : [0, 1.62 + br, 0.95];
  const blink = closed || (!bronze && ((t * 0.31 + 0.5) % 1) < 0.035);
  const leg = (x: number, z: number, a: number, L = 0.72) => <group position={[x, L, z]} rotation={[a, 0, 0]}><Bx a={[0.27, L, 0.29]} at={[0, -L / 2 + 0.04, 0]} c={C} r={0.1} {...m} /><Bx a={[0.3, 0.17, 0.38]} at={[0, -L + 0.09, 0.05]} c={C2} r={0.08} {...m} /></group>;
  const tail = <group rotation={[0, Math.sin(t * 17) * 0.5 * wag, Math.sin(t * 17) * 0.35 * wag]}><mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.25, 0.14, 10, 20, 4.9]} /><meshStandardMaterial color={C2} roughness={0.85} metalness={bronze ? 0.55 : 0} /></mesh></group>;
  return (
    <group position={p} rotation={[tilt, ry, 0]} scale={s}>
      {sit ? <>
        <Bx a={[0.92, 0.84, 1.45]} at={[0, 0.86 + br, -0.12]} rot={[-0.82, 0, 0]} c={C} r={0.3} {...m} />
        <Bx a={[0.64, 0.8, 0.3]} at={[0, 1.08 + br, 0.42]} rot={[-0.18, 0, 0]} c={C2} r={0.14} {...m} />
        {[-0.27, 0.27].map((x) => <React.Fragment key={x}><Bx a={[0.27, 0.92, 0.28]} at={[x, 0.46, 0.44]} c={C} r={0.1} {...m} /><Bx a={[0.31, 0.18, 0.42]} at={[x, 0.1, 0.52]} c={C2} r={0.08} {...m} /><Bx a={[0.34, 0.58, 0.8]} at={[x * 1.65, 0.33, -0.4]} c={C} r={0.16} {...m} /><Bx a={[0.3, 0.18, 0.5]} at={[x * 1.7, 0.1, 0.02]} c={C2} r={0.08} {...m} /></React.Fragment>)}
        <group position={[0, 0.5, -0.98]}>{tail}</group>
      </> : lie ? <>
        <Bx a={[0.95, 0.68, 1.7]} at={[0, 0.38 + br, -0.05]} c={C} r={0.28} {...m} />
        {[-0.3, 0.3].map((x) => <React.Fragment key={x}><Bx a={[0.26, 0.2, 0.85]} at={[x, 0.12, 1.0]} c={C2} r={0.09} {...m} /><Bx a={[0.34, 0.42, 0.75]} at={[x * 1.6, 0.24, -0.5]} c={C} r={0.15} {...m} /></React.Fragment>)}
        <group position={[0.1, 0.5, -0.95]}>{tail}</group>
      </> : <>
        <Bx a={[0.92, 0.84, 1.65]} at={[0, 1.02 + br, 0]} c={C} r={0.28} {...m} />
        <Bx a={[0.66, 0.66, 0.3]} at={[0, 1.08 + br, 0.76]} c={C2} r={0.14} {...m} />
        {leg(-0.28, 0.55, walk)}{leg(0.28, 0.55, -walk)}{leg(-0.28, -0.58, -walk)}{leg(0.28, -0.58, walk)}
        <group position={[0, 1.55, -0.78]}>{tail}</group>
      </>}
      {collar && <Bx a={[0.72, 0.15, 0.62]} at={[hp[0], hp[1] - 0.42, hp[2] - (sit ? 0.06 : 0.12)]} c={bronze ? K : collarC} r={0.06} />}
      {harness && (sit ? <><Bx a={[1.0, 0.16, 0.9]} at={[0, 1.02, 0.12]} rot={[-0.7, 0, 0]} c={harness} r={0.06} /><Bx a={[0.18, 0.7, 0.1]} at={[0, 1.08, 0.58]} rot={[-0.18, 0, 0]} c={harness} r={0.04} /></> : !lie && <>{[0.42, -0.35].map((z) => <Bx key={z} a={[0.98, 0.92, 0.16]} at={[0, 1.02, z]} c={harness} r={0.06} />)}<Bx a={[0.16, 0.08, 0.9]} at={[0, 1.47, 0.03]} c={harness} r={0.03} /></>)}
      <group position={hp} rotation={[headX + (sad ? 0.2 : 0), headY, 0]} scale={hs}>
        <Bx a={[0.9, 0.76, 0.74]} at={[0, 0.06, 0]} c={C} r={0.24} {...m} />
        {[-0.3, 0.3].map((x) => <Bx key={x} a={[0.36, 0.4, 0.4]} at={[x, -0.12, 0.2]} c={C2} r={0.15} {...m} />)}
        <Bx a={[0.44, 0.34, 0.46]} at={[0, -0.12, 0.5]} c={C2} r={0.14} {...m} />
        <Bx a={[0.2, 0.14, 0.12]} at={[0, -0.01, 0.73]} c={K} r={0.05} rough={0.3} />
        {bark > 0 ? <><Bx a={[0.34, 0.2, 0.1]} at={[0, -0.24, 0.69]} c="#5b1220" r={0.04} /><Bx a={[0.4, 0.12, 0.42]} at={[0, -0.3 - 0.12 * bark, 0.48]} rot={[0.35 * bark, 0, 0]} c={C2} r={0.05} /><Bx a={[0.2, 0.05, 0.3]} at={[0, -0.24 - 0.1 * bark, 0.55]} rot={[0.3 * bark, 0, 0]} c="#fb7185" r={0.02} /></> : <Bx a={[0.03, 0.12, 0.04]} at={[0, -0.12, 0.725]} c={K} r={0.01} />}
        {mask && <>{[-1, 1].map((d) => <React.Fragment key={d}><Bx a={[0.34, 0.42, 0.1]} at={[d * 0.24, 0.02, 0.34]} c={C2} r={0.05} {...m} /><Bx a={[0.17, 0.09, 0.05]} at={[d * 0.2, 0.31, 0.365]} rot={[0, 0, d * 0.25]} c={C2} r={0.03} {...m} /></React.Fragment>)}<Bx a={[0.12, 0.34, 0.06]} at={[0, 0.27, 0.355]} c={C} r={0.03} {...m} /></>}
        {[-0.2, 0.2].map((x) => blink ? <Bx key={x} a={[0.17, 0.04, 0.05]} at={[x, 0.15, 0.37]} c={K} r={0.015} /> : <group key={x}>{eye && !bronze && <Ball at={[x, 0.15, 0.375]} r={0.1} c={eye} sc={[1, 1.1, 0.35]} />}<Ball at={[x, 0.15, eye ? 0.4 : 0.36]} r={eye ? 0.055 : 0.085} c={K} sc={[1, 1.15, 0.5]} />{!bronze && <Ball at={[x + 0.03, 0.19, eye ? 0.43 : 0.4]} r={0.027} c="#ffffff" basic />}</group>)}
        {sad && [-1, 1].map((d) => <Bx key={d} a={[0.2, 0.05, 0.05]} at={[d * 0.2, 0.32, 0.37]} rot={[0, 0, -d * 0.45]} c={bronze ? K : '#c99a55'} r={0.02} />)}
        {[-1, 1].map((d) => { const droop = old && d === 1; return <group key={d} position={[d * 0.3, 0.42, -0.05]} rotation={[droop ? 1.0 : 0, 0, droop ? -0.7 : -d * 0.14]}><mesh position={[0, 0.17, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.22, 0.46, 4]} /><meshStandardMaterial color={C} roughness={0.85} metalness={bronze ? 0.55 : 0} /></mesh>{!bronze && !droop && <mesh position={[0, 0.13, 0.09]} rotation={[0.1, Math.PI / 4, 0]} scale={[0.6, 0.7, 0.6]}><coneGeometry args={[0.2, 0.42, 4]} /><meshStandardMaterial color="#e8a98f" /></mesh>}</group>; })}
        {paint && <>{[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.15, 0.4]}><torusGeometry args={[0.15, 0.03, 8, 24]} /><meshBasicMaterial color="#111" /></mesh>)}<Bx a={[0.16, 0.035, 0.05]} at={[0, 0.15, 0.4]} c="#111" r={0.01} />{[-1, 1].map((d) => <Bx key={d} a={[0.2, 0.06, 0.05]} at={[d * 0.13, -0.06, 0.725]} rot={[0, 0, d * 0.35]} c="#111" r={0.02} />)}</>}
      </group>
    </group>
  );
};

// ---------- tren de vapor ----------
export const Train: React.FC<{x: number; t: number; moving?: boolean; lit?: boolean}> = ({x, t, moving = true, lit}) => {
  const roll = x * 1.1;
  const wheel = (wx: number, r: number) => <group key={wx} position={[wx, r, 1.05]} rotation={[0, 0, roll / r]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.22, 20]} /><meshStandardMaterial color="#7f1d1d" /></mesh><Bx a={[r * 1.8, 0.1, 0.26]} at={[0, 0, 0]} c="#fca5a5" r={0.02} /><Bx a={[0.1, r * 1.8, 0.26]} at={[0, 0, 0]} c="#fca5a5" r={0.02} /></group>;
  return (
    <group position={[x, -0.9, -5.2]}>
      {/* locomotora: morro en x=0, hacia -x */}
      <mesh position={[3.1, 2.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[1.05, 1.05, 5.6, 28]} /><meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.35} /></mesh>
      {[1, 2.7, 4.4].map((q) => <mesh key={q} position={[q, 2.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.09, 1.09, 0.14, 28]} /><meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} /></mesh>)}
      <mesh position={[0.25, 2.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.85, 0.95, 0.2, 24]} /><meshStandardMaterial color="#111827" metalness={0.5} /></mesh>
      <Ball at={[0.05, 3.1, 0]} r={0.3} c="#fff3b0" basic />
      <mesh position={[1.3, 3.9, 0]}><cylinderGeometry args={[0.5, 0.32, 1.3, 20]} /><meshStandardMaterial color="#111827" /></mesh>
      <mesh position={[3.2, 3.5, 0]}><sphereGeometry args={[0.45, 18, 14]} /><meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} /></mesh>
      <Bx a={[2.3, 3.2, 2.5]} at={[6.9, 2.9, 0]} c="#1f2937" r={0.1} /><Bx a={[2.7, 0.24, 2.9]} at={[6.9, 4.6, 0]} c="#991b1b" r={0.08} /><Bx a={[1.1, 1.0, 0.1]} at={[6.9, 3.4, 1.26]} c="#ffe9a8" emissive={lit ? '#fbbf24' : undefined} r={0.04} />
      <Bx a={[8.2, 0.4, 2.2]} at={[4, 1.1, 0]} c="#991b1b" r={0.08} />
      {[1.2, 3, 4.8].map((q) => wheel(q, 0.75))}{wheel(7, 0.55)}
      <Bx a={[4.2, 0.14, 0.1]} at={[3 + Math.cos(roll) * 0.3, 0.75 + Math.sin(roll) * 0.3, 1.25]} c="#e5e7eb" metal={0.8} rough={0.2} r={0.03} />
      {/* vagones */}
      {[0, 1, 2].map((v) => <group key={v} position={[13.8 + v * 11, 0, 0]}>
        <Bx a={[10.4, 2.9, 2.5]} at={[0, 2.6, 0]} c="#7f1d1d" r={0.12} /><Bx a={[10.45, 0.22, 2.54]} at={[0, 1.75, 0]} c="#fcd34d" r={0.03} /><Bx a={[10.7, 0.3, 2.9]} at={[0, 4.15, 0]} c="#44403c" r={0.12} /><Bx a={[10, 0.4, 2]} at={[0, 0.95, 0]} c="#292524" />
        {[-4.1, -2.7, -1.3, 1.3, 2.7, 4.1].map((q) => <Bx key={q} a={[1.0, 1.05, 0.1]} at={[q, 2.95, 1.25]} c="#ffedb8" emissive={lit ? '#fbbf24' : undefined} r={0.05} rough={0.2} />)}
        <Bx a={[1.2, 2.3, 0.1]} at={[0, 2.3, 1.26]} c="#451a03" r={0.05} />
        {[-3.7, -2.6, 2.6, 3.7].map((q) => wheel(q, 0.5))}
      </group>)}
      {/* humo */}
      {Array.from({length: 12}, (_, i) => { const k = (t * 0.55 + i / 12) % 1; return <Ball key={i} at={[1.3 + (moving ? k * 9 : k * 1.5) + Math.sin(i * 3 + t) * 0.2, 4.7 + k * 5.5, 0]} r={0.35 + k * 1.3} c="#ffffff" op={0.85 * (1 - k)} basic />; })}
      {!moving && Array.from({length: 6}, (_, i) => { const k = (t * 0.9 + i / 6) % 1; return <Ball key={'v' + i} at={[1 + i * 0.9, 0.5 + k * 0.8, 1.2 + k * 1.6]} r={0.2 + k * 0.6} c="#ffffff" op={0.6 * (1 - k)} basic />; })}
    </group>
  );
};

// ---------- naturaleza ----------
export const Sakura: React.FC<{at: V3; s?: number; c?: string}> = ({at, s = 1, c = '#f9a8d4'}) => (
  <group position={at} scale={s}><Bx a={[0.5, 2.6, 0.5]} at={[0, 1.3, 0]} c="#6b4226" /><Bx a={[0.3, 1.6, 0.3]} at={[0.7, 2.9, 0]} rot={[0, 0, -0.7]} c="#6b4226" />
    {[[0, 3.7, 0, 1.5], [1.4, 3.6, 0.2, 1.1], [-1.3, 3.5, 0.1, 1.1], [0.3, 4.7, 0, 1.1], [0.2, 3.5, 1.0, 1.0]].map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={r} c={i % 2 ? c : new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.3).getStyle()} />)}</group>
);
export const Falling: React.FC<{t: number; c?: string; n?: number; size?: number; at?: V3; speed?: number}> = ({t, c = '#ffffff', n = 110, size = 0.07, at = [0, 0, 0], speed = 1.6}) => (
  <group position={at}>{Array.from({length: n}, (_, i) => { const y = 9 - ((h(i) * 9 + t * speed * (0.7 + h(i + 200) * 0.6)) % 9); return <Ball key={i} at={[(h(i + 50) - 0.5) * 16 + Math.sin(t * 1.3 + i) * 0.4, y, (h(i + 100) - 0.5) * 16 + 2]} r={size * (0.7 + h(i + 9) * 0.6)} c={c} basic sc={[1, 0.7, 1]} />; })}</group>
);
const JHouse: React.FC<{at: V3; c: string; roof: string; w?: number; snow?: boolean}> = ({at, c, roof, w = 6, snow}) => (
  <group position={at}>
    <Bx a={[w, 3.4, 4]} at={[0, 1.7, 0]} c={c} r={0.06} />
    {[-w / 2, -w / 6, w / 6, w / 2].map((x) => <Bx key={x} a={[0.2, 3.4, 0.16]} at={[x * 0.97, 1.7, 2.02]} c="#5b3a1e" />)}
    <Bx a={[w * 0.28, 2.2, 0.1]} at={[0, 1.1, 2.03]} c="#fff7e0" /><Bx a={[w * 0.28, 0.08, 0.14]} at={[0, 1.1, 2.05]} c="#5b3a1e" r={0.02} /><Bx a={[0.08, 2.2, 0.14]} at={[0, 1.1, 2.05]} c="#5b3a1e" r={0.02} />
    {[-1, 1].map((d) => <Bx key={d} a={[w * 0.22, 1, 0.1]} at={[d * w * 0.33, 1.9, 2.03]} c="#bfe8ff" />)}
    {[-1, 1].map((d) => <Bx key={d} a={[w + 1.4, 0.3, 3.1]} at={[0, 4.1, d * 1.25]} rot={[d * 0.5, 0, 0]} c={snow ? '#ffffff' : roof} r={0.08} />)}
    <Bx a={[w + 1.7, 0.35, 0.5]} at={[0, 4.85, 0]} c={snow ? '#f1f5f9' : roof} r={0.12} />
  </group>
);
export const signT = (txt: string, bg = '#fffdf5', fg = '#111') => tex('sg' + txt + bg, 512, 160, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 160); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(10, 10, 492, 140); c.fillStyle = fg; c.textAlign = 'center'; c.font = `bold ${txt.length > 9 ? 62 : 86}px sans-serif`; c.fillText(txt, 256, txt.length > 9 ? 102 : 110); });
export const Lamp: React.FC<{at: V3; on?: boolean}> = ({at, on}) => <group position={at}><Bx a={[0.16, 4.2, 0.16]} at={[0, 2.1, 0]} c="#292524" /><Bx a={[0.5, 0.12, 0.5]} at={[0, 4.65, 0]} c="#292524" /><Ball at={[0, 4.38, 0]} r={0.24} c={on ? '#fff0b3' : '#f8fafc'} basic />{on && <pointLight position={[0, 4.1, 0.3]} intensity={26} distance={14} color="#ffd98a" />}</group>;

/** estación: andén (y=0), vía en z=-5.2, letrero, casa de la estación a la izquierda y pueblo detrás */
export const Station: React.FC<{t: number; season?: 'spring' | 'autumn' | 'snow' | 'summer'; trainX?: number | null; moving?: boolean; night?: boolean; bed?: boolean}> = ({t, season = 'spring', trainX = null, moving = true, night, bed}) => {
  const sn = season === 'snow';
  const grass = sn ? '#eef4fb' : season === 'autumn' ? '#c9a24a' : '#6cc65a', leaf = season === 'spring' ? '#f9a8d4' : season === 'autumn' ? '#f97316' : sn ? '#ffffff' : '#4cb85a';
  const cols = ['#f5e6c8', '#e7d3b1', '#d9c3a0', '#f1dcc0'], rf = ['#334155', '#475569', '#7c2d12', '#1e3a5f'];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, -20]} receiveShadow><planeGeometry args={[260, 200]} /><meshStandardMaterial color={grass} roughness={0.95} /></mesh>
      <mesh position={[0, -0.95, -5.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[260, 4]} /><meshStandardMaterial color={sn ? '#d5dde8' : '#a8a29e'} roughness={1} /></mesh>
      {Array.from({length: 44}, (_, i) => <Bx key={i} a={[0.4, 0.14, 3]} at={[-32 + i * 1.5, -0.92, -5.2]} c="#6b4226" />)}
      {[-0.95, 0.95].map((z) => <Bx key={z} a={[200, 0.16, 0.14]} at={[0, -0.8, -5.2 + z]} c="#cbd5e1" metal={0.8} rough={0.25} r={0.02} />)}
      {/* andén */}
      <Bx a={[90, 1, 24]} at={[0, -0.5, 9.2]} c={sn ? '#f8fbff' : '#d8cbb4'} r={0.05} rough={0.95} />
      <Bx a={[90, 0.06, 0.45]} at={[0, 0.02, -2.4]} c="#facc15" r={0.02} />
      {/* letrero */}
      <group position={[-1.2, 0, -2.0]}><Bx a={[0.18, 3.9, 0.16]} at={[0, 1.95, -0.05]} c="#5b3a1e" /><Bx a={[2.4, 0.86, 0.14]} at={[0, 3.7, 0]} c="#5b3a1e" /><mesh position={[0, 3.7, 0.09]}><planeGeometry args={[2.24, 0.7]} /><meshStandardMaterial map={signT('SHIBUYA')} /></mesh>{sn && <Bx a={[2.5, 0.14, 0.3]} at={[0, 4.18, 0]} c="#fff" />}</group>
      {/* banco y farolas */}
      <group position={[5.2, 0, -1.2]}><Bx a={[2.6, 0.16, 0.8]} at={[0, 0.8, 0]} c="#a16207" /><Bx a={[2.6, 0.7, 0.14]} at={[0, 1.35, -0.4]} c="#a16207" />{[-1.1, 1.1].map((x) => <Bx key={x} a={[0.16, 0.8, 0.7]} at={[x, 0.4, 0]} c="#44403c" />)}</group>
      <Lamp at={[2.9, 0, -2.0]} on={night} /><Lamp at={[-7, 0, -2.0]} on={night} />
      {/* casa de la estación */}
      <group position={[-12, 0, 3]} rotation={[0, Math.PI / 2 - 0.25, 0]}><JHouse at={[0, 0, 0]} c="#f1dcc0" roof="#7c2d12" w={9} snow={sn} /></group>
      {bed && <group position={[0, 0, 2]}><Bx a={[2.4, 0.3, 2.6]} at={[0, 0.15, -0.1]} c="#a16207" /><Bx a={[2.2, 0.2, 2.4]} at={[0, 0.36, -0.1]} c="#fcd34d" rough={1} /></group>}
      {/* pueblo de fondo */}
      {[-30, -22, -14, -6.5, 1, 8.5, 16, 24, 32].map((x, i) => <JHouse key={x} at={[x, -1, -14 - (i % 2) * 2]} c={cols[i % 4]} roof={rf[(i * 3) % 4]} snow={sn} w={6} />)}
      {[-26, -18, -10, -2.7, 4.8, 12, 20, 28].map((x, i) => <Sakura key={x} at={[x, -1, -10.2 - (i % 2)]} s={0.95} c={leaf} />)}
      {[-34, -19, -3, 13, 27].map((x, i) => <JHouse key={'b' + x} at={[x, 1.2, -26]} c={cols[(i + 2) % 4]} roof={rf[i % 4]} w={7} snow={sn} />)}
      <mesh position={[8, 14, -110]}><coneGeometry args={[52, 46, 32]} /><meshBasicMaterial color={night ? '#1e2f57' : '#8fb3e0'} /></mesh><mesh position={[8, 30.6, -110]}><coneGeometry args={[15.5, 13.8, 32]} /><meshBasicMaterial color={night ? '#93a4cc' : '#ffffff'} /></mesh>
      {!night && [[-22, 26, -80], [20, 32, -85], [44, 22, -80]].map((c, i) => <group key={i} position={c as V3}><Ball at={[0, 0, 0]} r={4} c="#fff" basic /><Ball at={[4, -0.6, 0]} r={3} c="#fff" basic /><Ball at={[-4, -0.7, 0]} r={2.9} c="#fff" basic /></group>)}
      {trainX !== null && <Train x={trainX} t={t} moving={moving} lit={night} />}
      {sn && <Falling t={t} />}{season === 'spring' && <Falling t={t} c="#fbcfe8" n={36} size={0.09} speed={0.9} />}{season === 'autumn' && <Falling t={t} c="#f97316" n={36} size={0.1} speed={1.1} />}
    </group>
  );
};

/** habitación del profesor (cama occidental) */
export const Room: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 24]} /><meshStandardMaterial map={woodTex([4, 4])} /></mesh>
    <Bx a={[24, 9, 0.3]} at={[0, 4.5, -5]} c="#f7e3bd" /><Bx a={[0.3, 9, 24]} at={[-7, 4.5, 4]} c="#efd5a5" /><Bx a={[0.3, 9, 24]} at={[7, 4.5, 4]} c="#efd5a5" />
    <Bx a={[2.8, 2.6, 0.1]} at={[2.6, 4.4, -4.8]} c="#8fd0ff" emissive="#8fd0ff" /><Bx a={[3, 0.14, 0.2]} at={[2.6, 4.4, -4.75]} c="#fff" /><Bx a={[0.14, 2.8, 0.2]} at={[2.6, 4.4, -4.75]} c="#fff" />
    <Bx a={[2, 2.6, 0.1]} at={[-2.8, 4.6, -4.8]} c="#b45309" /><Bx a={[1.7, 2.3, 0.12]} at={[-2.8, 4.6, -4.78]} c="#fde68a" />
    {/* cama alta para ver debajo */}
    <group position={[0, 0, -2]}>
      <Bx a={[5.2, 0.35, 3]} at={[0, 2.0, 0]} c="#7c4a24" /><Bx a={[5, 0.55, 2.9]} at={[0, 2.4, 0]} c="#ffffff" r={0.2} /><Bx a={[3.5, 0.42, 3.05]} at={[0.8, 2.62, 0]} c="#2563eb" r={0.18} /><Bx a={[1.1, 0.4, 1.8]} at={[-1.8, 2.85, 0]} c="#f1f5f9" r={0.18} />
      <Bx a={[0.3, 3.8, 3.1]} at={[-2.6, 1.9, 0]} c="#7c4a24" />
      {[[-2.4, 1.3], [2.4, 1.3], [-2.4, -1.3], [2.4, -1.3]].map(([x, z], i) => <Bx key={i} a={[0.26, 2, 0.26]} at={[x, 1, z]} c="#7c4a24" />)}
    </group>
    <Bx a={[8, 0.06, 5]} at={[0, 0.04, 1]} c="#b91c1c" r={0.02} />
  </group>
);
export const Bag: React.FC<{at: V3; k?: number}> = ({at, k = 0}) => (
  <group position={at}><mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[1.0, 0.85, 1.4, 20, 1, true]} /><meshStandardMaterial color="#d6a94e" roughness={1} side={THREE.DoubleSide} /></mesh>
    {[0.25, 0.6, 0.95, 1.3].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.87 + y * 0.1, 0.05, 6, 28]} /><meshStandardMaterial color="#a16207" roughness={1} /></mesh>)}
    {Array.from({length: 12}, (_, i) => <Bx key={i} a={[0.06, 0.5, 0.06]} at={[Math.cos(i * 0.52) * (0.9 + k * 0.1), 1.45, Math.sin(i * 0.52) * 0.9]} rot={[h(i) - 0.5, 0, h(i + 5) - 0.5]} c="#e9c46a" r={0.01} />)}</group>
);
/** despacho vacío: mesa, silla, sombrero y maletín */
export const Office: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 24]} /><meshStandardMaterial map={woodTex([4, 4])} /></mesh>
    <Bx a={[24, 10, 0.3]} at={[0, 5, -5]} c="#a7c4b5" />
    {[-3.4, 3.4].map((x) => <group key={x} position={[x, 0, -4.4]}><Bx a={[2.8, 6, 0.9]} at={[0, 3, 0]} c="#6b3f1d" />{[0, 1, 2, 3].map((r) => Array.from({length: 7}, (_, i) => <Bx key={r + '-' + i} a={[0.26, 0.9 + h(i + r * 9) * 0.25, 0.5]} at={[-1.05 + i * 0.35, 1 + r * 1.4, 0.35]} c={['#b91c1c', '#1d4ed8', '#15803d', '#ca8a04', '#7e22ce'][(i + r) % 5]} r={0.03} />))}</group>)}
    <Bx a={[2.4, 2.8, 0.1]} at={[0, 4.6, -4.8]} c="#fff3c4" emissive="#fbbf24" /><Bx a={[2.6, 0.14, 0.2]} at={[0, 4.6, -4.72]} c="#fff" /><Bx a={[0.14, 3, 0.2]} at={[0, 4.6, -4.72]} c="#fff" />
    <Bx a={[1.5, 0.2, 1.4]} at={[0, 1.1, -1.7]} c="#7f1d1d" /><Bx a={[1.5, 2, 0.2]} at={[0, 2.1, -2.35]} c="#7f1d1d" r={0.1} />
    <Bx a={[4.4, 0.22, 2.1]} at={[0, 1.75, 0]} c="#8a4f2a" /><Bx a={[4, 1.65, 0.2]} at={[0, 0.85, 0.75]} c="#7a4524" />
    <group position={[-0.7, 1.9, 0.2]}><mesh><cylinderGeometry args={[0.75, 0.75, 0.07, 32]} /><meshStandardMaterial color="#78716c" /></mesh><mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.38, 0.46, 0.46, 24]} /><meshStandardMaterial color="#78716c" /></mesh><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.47, 0.475, 0.13, 24]} /><meshStandardMaterial color="#1c1917" /></mesh></group>
    <Bx a={[1, 0.08, 0.75]} at={[0.8, 1.9, 0.3]} rot={[0, 0.2, 0]} c="#fff" r={0.02} /><Bx a={[0.6, 0.06, 0.06]} at={[0.8, 1.97, 0.3]} rot={[0, 0.8, 0]} c="#111" r={0.02} />
  </group>
);
/** calle con casas */
export const Street: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#6cc65a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3]} receiveShadow><planeGeometry args={[200, 9]} /><meshStandardMaterial color="#d8cbb4" /></mesh>
    {[-24, -16, -8, 0, 8, 16, 24].map((x, i) => <JHouse key={x} at={[x, 0, -5]} c={['#f5e6c8', '#cfe3d4', '#f1dcc0', '#e7d3b1'][i % 4]} roof={['#1e3a5f', '#7c2d12', '#334155', '#14532d'][(i * 3) % 4]} w={6.4} />)}
    {[-20, -12, -4, 4, 12, 20].map((x) => <Sakura key={x} at={[x, 0, -3.4]} s={0.75} c="#4cb85a" />)}
    {[[-14, 22, -60], [12, 27, -60]].map((c, i) => <group key={i} position={c as V3}><Ball at={[0, 0, 0]} r={3} c="#fff" basic /><Ball at={[3, -0.6, 0]} r={2.3} c="#fff" basic /></group>)}
  </group>
);
export const News: React.FC<{at: V3; rot?: V3; s?: number}> = ({at, rot = [0, 0, 0], s = 1}) => {
  const tx = tex('news', 768, 1024, (c) => {
    c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 768, 1024); c.fillStyle = '#111'; c.textAlign = 'center';
    c.font = 'bold 60px serif'; c.fillText('TOKIO · 1932', 384, 84); c.fillRect(40, 108, 688, 6);
    c.font = 'bold 100px sans-serif'; c.fillText('EL PERRO', 384, 222); c.fillText('QUE ESPERA', 384, 322); c.fillRect(40, 354, 688, 4);
    c.fillStyle = '#d6c9a8'; c.fillRect(110, 385, 548, 370);
    // dibujo de Hachi
    c.fillStyle = '#6b5a3c'; c.beginPath(); c.moveTo(250, 520); c.lineTo(290, 405); c.lineTo(345, 480); c.fill(); c.beginPath(); c.moveTo(518, 520); c.lineTo(478, 405); c.lineTo(423, 480); c.fill();
    c.beginPath(); c.ellipse(384, 585, 145, 125, 0, 0, 7); c.fill(); c.fillStyle = '#f6efdc'; c.beginPath(); c.ellipse(384, 645, 78, 62, 0, 0, 7); c.fill();
    c.fillStyle = '#111'; for (const x of [330, 438]) { c.beginPath(); c.arc(x, 560, 16, 0, 7); c.fill(); } c.beginPath(); c.ellipse(384, 618, 26, 18, 0, 0, 7); c.fill();
    c.fillStyle = '#8a8069'; for (let i = 0; i < 8; i++) { c.fillRect(50, 790 + i * 27, 320, 10); c.fillRect(398, 790 + i * 27, i === 7 ? 200 : 320, 10); }
  });
  return <mesh position={at} rotation={rot} scale={s}><boxGeometry args={[3, 4, 0.04]} />{[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#fff" map={i === 4 ? tx : null} roughness={0.9} />)}</mesh>;
};
export const Pedestal: React.FC<{at: V3; txt?: string; hh?: number; w?: number}> = ({at, txt = 'HACHI', hh = 1.6, w = 2.4}) => <group position={at}><Bx a={[w, hh, w]} at={[0, hh / 2, 0]} c="#94a3b8" r={0.08} /><Bx a={[w + 0.5, 0.3, w + 0.5]} at={[0, 0.15, 0]} c="#64748b" /><mesh position={[0, hh / 2 + 0.1, w / 2 + 0.02]}><planeGeometry args={[Math.min(2, w * 0.8), Math.min(2, w * 0.8) * 0.31]} /><meshStandardMaterial map={signT(txt, '#8a5a2b', '#ffe9b0')} /></mesh></group>;
/** dos tumbas juntas bajo un cerezo */
export const Graves: React.FC<{t: number}> = ({t}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#74c765" /></mesh>
    <group position={[-0.9, 0, 0]}><Bx a={[2, 0.4, 1.8]} at={[0, 0.2, 0]} c="#94a3b8" /><Bx a={[1.2, 3, 0.9]} at={[0, 1.8, 0]} c="#cbd5e1" r={0.1} /><Bx a={[0.62, 1.7, 0.05]} at={[0, 1.95, 0.46]} c="#64748b" /></group>
    <group position={[1.35, 0, 0.3]}><Bx a={[1.4, 0.3, 1.3]} at={[0, 0.15, 0]} c="#94a3b8" /><Bx a={[0.95, 1.4, 0.7]} at={[0, 0.95, 0]} c="#e2e8f0" r={0.12} />
      <mesh position={[0, 0.95, 0.36]}><circleGeometry args={[0.17, 20]} /><meshStandardMaterial color="#64748b" /></mesh>{[-0.21, -0.07, 0.07, 0.21].map((x, i) => <mesh key={x} position={[x, 1.2 + (i % 3 ? 0.07 : 0), 0.36]}><circleGeometry args={[0.065, 14]} /><meshStandardMaterial color="#64748b" /></mesh>)}</group>
    {[[-1.7, 1.2, '#f43f5e'], [-1.2, 1.35, '#fde047'], [-0.6, 1.25, '#fff'], [0.9, 1.3, '#fde047'], [1.4, 1.45, '#f43f5e'], [1.9, 1.3, '#fff']].map(([x, z, c], i) => <group key={i} position={[x as number, 0, z as number]}><Bx a={[0.05, 0.5, 0.05]} at={[0, 0.25, 0]} c="#15803d" r={0.02} /><Ball at={[0, 0.55, 0]} r={0.15} c={c as string} /></group>)}
    <Sakura at={[-4.2, 0, -7]} s={1.6} /><Sakura at={[4.6, 0, -8]} s={1.5} /><Sakura at={[0.3, 0, -16]} s={1.8} /><Sakura at={[-9, 0, -12]} s={1.8} /><Sakura at={[10, 0, -13]} s={1.8} />
    <Falling t={t} c="#fbcfe8" n={90} size={0.09} speed={0.9} />
  </group>
);
/** universidad (2015): edificio de ladrillo con reloj y césped */
export const Uni: React.FC<{t: number}> = ({t}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#6cc65a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4]} receiveShadow><planeGeometry args={[7, 40]} /><meshStandardMaterial color="#e7dcc6" /></mesh>
    <group position={[0, 0, -16]}><mesh position={[0, 5, 0]} receiveShadow><boxGeometry args={[34, 10, 5]} /><meshStandardMaterial map={brickTex([10, 3])} /></mesh><mesh position={[0, 8, 1]} castShadow><boxGeometry args={[6, 16, 6]} /><meshStandardMaterial map={brickTex([2, 5])} /></mesh><Bx a={[6.6, 0.8, 6.6]} at={[0, 16.2, 1]} c="#f5f5f4" />
      <mesh position={[0, 13, 4.05]}><circleGeometry args={[1.5, 32]} /><meshStandardMaterial color="#fff" /></mesh><Bx a={[0.12, 1.1, 0.05]} at={[0, 13.5, 4.1]} c="#111" r={0.02} /><Bx a={[0.8, 0.12, 0.05]} at={[0.35, 13, 4.1]} c="#111" r={0.02} />
      {[-14, -11, -8, -5, 5, 8, 11, 14].map((x) => [2.6, 6.6].map((y) => <Bx key={x + '-' + y} a={[1.5, 2.3, 0.1]} at={[x, y, 2.55]} c="#bfe8ff" />))}<Bx a={[2.6, 4.2, 0.2]} at={[0, 2.1, 4.05]} c="#5b3a1e" /></group>
    {[-7.5, 7.5].map((x) => <Sakura key={x} at={[x, 0, -7]} s={1.5} />)}<Falling t={t} c="#fbcfe8" n={50} size={0.09} speed={0.9} />
  </group>
);
/** pasillo de la estación por la noche: puertas iluminadas a los lados */
export const Hall: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow><planeGeometry args={[7, 50]} /><meshStandardMaterial map={woodTex([2, 14])} /></mesh>
    <Bx a={[7, 8, 0.3]} at={[0, 4, -24]} c="#d9c3a0" /><Bx a={[7, 0.3, 50]} at={[0, 6.6, -10]} c="#c9ad82" />
    {[-1, 1].map((d) => <group key={d}><Bx a={[0.3, 8, 50]} at={[d * 3.4, 4, -10]} c="#e7d3b1" /><Bx a={[0.36, 1.2, 50]} at={[d * 3.38, 0.6, -10]} c="#7a4524" />
      {[4, -1, -6, -11, -16, -21].map((z) => <group key={z}><Bx a={[0.12, 3.6, 2]} at={[d * 3.2, 1.8, z]} c="#5b3a1e" /><Bx a={[0.12, 1.1, 1.3]} at={[d * 3.14, 2.7, z]} c="#ffe9a8" emissive="#fbbf24" /></group>)}</group>)}
    {[2, -5, -12, -19].map((z) => <group key={z}><Ball at={[0, 6, z]} r={0.3} c="#fff0b3" basic /><pointLight position={[0, 5.4, z]} intensity={22} distance={12} color="#ffd98a" /></group>)}
  </group>
);
