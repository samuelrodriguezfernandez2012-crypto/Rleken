import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import rigJson from './mano.json';
import {Blizzard, CloudySky, EnvLight, farMat, farPbr, Scatter, SoftSun} from './inst';
import {hand, Kind, loadPbr, MH, montH, MS0, MS1, MW, MX0, MX1, PBR, pbrMat} from './pbr';
/** material: PBR si esta activado; si no, el de siempre */
const Mat: React.FC<{c: string; ro: number; k?: Kind; sc?: number; n?: number; bump?: boolean}> = ({c, ro, k = 'tela', sc = 7, n = 0.9, bump}) => PBR.on ? <primitive object={pbrMat(k, {color: c, scale: sc, normal: n})} attach="material" /> : <meshStandardMaterial color={c} roughness={ro} {...(bump ? {bumpMap: snowTex(), bumpScale: 0.5} : {})} />;

/** Prueba: alpinismo en primera persona. Sube clavando los bastones, se para y mira a la izquierda. */
export const ALPINO_DUR = 11;
type V3 = [number, number, number];
export const fr = (x: number) => x - Math.floor(x);
export const h2 = (x: number, y: number) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export const sm = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
export const fbm = (x: number, y: number, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * vn(x, y); const nx = x * 1.6 - y * 1.2 + 17; y = x * 1.2 + y * 1.6 + 9; x = nx; a *= 0.5; } return s; };
const ridged = (x: number, y: number, o = 7) => { let s = 0, a = 0.55, p = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(vn(x, y) * 2 - 1); n *= n; s += a * n * p; p = Math.min(1, n * 1.3); const nx = x * 1.6 - y * 1.2 + 31; y = x * 1.2 + y * 1.6 + 5; x = nx; a *= 0.5; } return s; };

// ---------- movimiento ----------
const STRIDE = 0.44, PER = 0.78, STOP = 5.4;
const prog = (t: number) => { const v = STRIDE / PER; const e = 0.9; return t < STOP - e ? v * t : v * (STOP - e) + v * e * 0.5 * (1 - (1 - Math.min(1, (t - STOP + e) / e)) ** 2); };
export const ground = (x: number, s: number) => {
  let y = 0.36 * s + (fbm(x * 0.45 + 3, s * 0.45, 4) - 0.47) * 0.75 * (0.35 + Math.min(1, Math.abs(x) * 0.5)) + (fbm(x * 3.1, s * 3.1 + 40, 3) - 0.45) * 0.07;
  if (x < -1.5) y -= Math.pow(-x - 1.5, 1.45) * 0.62;
  if (x > 1.7) y += Math.pow(x - 1.7, 1.2) * 0.42 * (0.6 + 0.8 * vn(x * 0.3, s * 0.2));
  // huellas de otros
  for (let i = 0; i < 16; i++) { const d = i % 2 ? 0.26 : -0.02, fs = 2.0 + i * 0.66; const dx = (x - d - 0.32) / 0.1, ds = (s - fs) / 0.19; const q = dx * dx + ds * ds; if (q < 4) y -= 0.115 * Math.exp(-q * 1.05) - 0.026 * Math.exp(-((q - 2) ** 2) * 3); }
  return y;
};
export const farH = (x: number, s: number) => {
  if (PBR.on) return montH(x, s);
  const d = Math.hypot(x, s);
  const wx = x + (fbm(x / 260, s / 260, 3) - 0.5) * 150, ws = s + (fbm(x / 260 + 9, s / 260 + 4, 3) - 0.5) * 150;
  const n = ridged(wx / 1250 + 4.3, ws / 1250 + 1.7, 8), b = fbm(x / 1700 + 8, s / 1700 + 2, 3);
  let y = -640 + n * 1120 * (0.45 + b * 1.05) + (fbm(x / 34, s / 34, 3) - 0.5) * 16;
  y = y * sm(260, 1250, d) - 430 * (1 - sm(260, 1250, d));
  y += 520 * Math.exp(-(((x - 70) / 210) ** 2) - ((s - 420) / 200) ** 2) * (0.75 + 0.5 * n); // cima a la que sube
  y += (150 + 130 * fbm(x / 110, s / 110, 3)) * Math.exp(-(((x + 470) / 210) ** 2) - ((s - 40) / 420) ** 2); // loma con bosque a la izquierda
  return y;
};

const snowTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; const im = g.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const x = i % 512, y = (i / 512) | 0; const v = 120 + h2(x, y) * 80 + (h2((x >> 2), (y >> 2)) - 0.5) * 60; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }; })();

const grid = (xs: number[], ss: number[], f: (x: number, s: number) => number, col: (n: THREE.Vector3, x: number, y: number, s: number) => THREE.Color, uv = 1, see?: (x: number, s: number) => boolean) => {
  const g = new THREE.BufferGeometry(), W = xs.length, H = ss.length; const p = new Float32Array(W * H * 3), u = new Float32Array(W * H * 2), c = new Float32Array(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; p[k * 3] = xs[i]; p[k * 3 + 1] = f(xs[i], ss[j]); p[k * 3 + 2] = -ss[j]; u[k * 2] = xs[i] * uv; u[k * 2 + 1] = ss[j] * uv; }
  const id: number[] = []; for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; if (see && !see(xs[i], ss[j])) continue; id.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals();
  const n = g.getAttribute('normal'), v = new THREE.Vector3();
  for (let k = 0; k < W * H; k++) { v.fromBufferAttribute(n, k); const q = col(v, p[k * 3], p[k * 3 + 1], -p[k * 3 + 2]); c[k * 3] = q.r; c[k * 3 + 1] = q.g; c[k * 3 + 2] = q.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
};
const lin = (a: number, b: number, n: number, pw = 1) => Array.from({length: n}, (_, i) => { const q = (i / (n - 1)) * 2 - 1; const w = Math.sign(q) * Math.abs(q) ** pw; return (a + b) / 2 + (w * (b - a)) / 2; });
const SNOW = new THREE.Color('#f7faff'), ROCK = new THREE.Color('#4b4a50'), ROCK2 = new THREE.Color('#6d6660');

const SHADE = new THREE.Color('#7fa0d6'), LIT = new THREE.Color('#fff8ee'), RSH = new THREE.Color('#39425c'), RLI = new THREE.Color('#8f8379');
const Terrain: React.FC<{inst: boolean}> = ({inst}) => {
  const {near, far} = useMemo(() => ({
    near: grid(lin(-46, 46, PBR.on ? 440 : 300, 2.3), Array.from({length: PBR.on ? 900 : 520}, (_, i, m = PBR.on ? 899 : 519) => -4 + (i / m) ** 1.9 * 130), PBR.on ? (x, s) => ground(x, s) + (Math.abs(x) < 9 && s < 26 ? 0.075 * (fbm(x * 1.7 + 1.5 * vn(x, s), s * 3.6, 3) - 0.5) + 0.006 * (fbm(x * 14, s * 14, 2) - 0.4) : 0) : ground, (n, x, y, s) => { const r = n.y < 0.62 && vn(x * 1.3, s * 1.3) > 0.45 ? 1 : 0; return SNOW.clone().lerp(ROCK, r * 0.8); }, 0.9),
    far: grid(lin(MX0, MX1, PBR.on ? MW : 600), lin(MS0, MS1, PBR.on ? MH : 520), farH, (n, x, y, s) => { if (PBR.on) return SNOW; const st = (vn(x / 17 + s / 60, s / 17) - 0.5) * 0.26 + (vn(x / 70, s / 70) - 0.5) * 0.2; const k = sm(0.66, 0.52, n.y + st); const L = n.x * 0.34 + n.y * 0.4 + n.z * 0.85 + (fbm(x / 26, s / 26, 3) - 0.5) * 0.22; const lit = sm(0.12, 0.72, L);
      const snow = SHADE.clone().lerp(LIT, lit), rock = RSH.clone().lerp(RLI, lit * (0.6 + 0.6 * vn(x / 40, s / 40))); return snow.lerp(rock, k * 0.92).lerp(SHADE, 0.35 * sm(-150, -480, y)); }, 0.02, PBR.on ? (x, s) => { const a = Math.atan2(-x, s); return Math.hypot(x, s) < 90 || (a > -0.75 && a < 2.2); } : undefined),
  }), []);
  return <>
    <mesh geometry={near} receiveShadow castShadow>{PBR.on ? <primitive object={pbrMat('nieve', {scale: 0.62, normal: 0.34, vertex: true, plano: true, double: true})} attach="material" /> : <meshStandardMaterial vertexColors roughness={0.72} bumpMap={snowTex()} bumpScale={1.6} side={THREE.DoubleSide} />}</mesh>
    {inst ? <mesh geometry={far} material={farMat} /> : <mesh geometry={far}><meshBasicMaterial vertexColors toneMapped={false} side={THREE.DoubleSide} /></mesh>}
  </>;
};
const Rocks: React.FC = () => {
  const list = useMemo(() => Array.from({length: 26}, (_, i) => { const right = i % 4 !== 0; const s = 3.2 + i * 1.15 + h2(i, 1) * 1.2, x = right ? 1.9 + h2(i, 2) * 4.5 : -1.7 - h2(i, 3) * 2; const r = 0.18 + h2(i, 4) * (right ? 0.55 : 0.28);
    const g = new THREE.IcosahedronGeometry(1, 4), p = g.getAttribute('position'), v = new THREE.Vector3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const m = 0.62 + 0.7 * fbm(v.x * 1.9 + i * 7 + v.z, v.y * 1.9 + v.z * 1.6 + 5, 4); const q = Math.round(m * 9) / 9 * 0.5 + m * 0.5; p.setXYZ(k, v.x * q, v.y * q * 0.8, v.z * q); }
    g.computeVertexNormals(); const n = g.getAttribute('normal'), c = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) { const w = sm(0.55, 0.8, n.getY(k) + (h2(k, i) - 0.5) * 0.12); const q = ROCK.clone().lerp(ROCK2, h2(k, 3) * 0.5).lerp(SNOW, w); c.set([q.r, q.g, q.b], k * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return {g, at: [x, ground(x, s) + r * 0.12, -s] as V3, r, ry: h2(i, 6) * 6}; }), []);
  return <>{list.map((o, i) => <mesh key={i} geometry={o.g} position={o.at} scale={o.r} rotation={[0, o.ry, 0]} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>)}</>;
};

const puffTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();
const Puff: React.FC<{at: V3; s: number; op: number; sy?: number; c?: string; fog?: boolean}> = ({at, s, op, sy = 1, c = '#fff', fog = false}) => op <= 0.01 ? null : <sprite position={at} scale={[s, s * sy, 1]}><spriteMaterial map={puffTex()} transparent opacity={op} depthWrite={false} color={c} fog={fog} /></sprite>;
/** mar de nubes en el valle */
const Clouds: React.FC<{t: number; cloudy?: boolean}> = ({t, cloudy}) => <>{Array.from({length: 130}, (_, i) => { const a = Math.PI * (0.25 + h2(i, 1) * 1.1), d = 420 + h2(i, 2) ** 0.8 * 2300; return <Puff key={i} at={[-Math.sin(a) * d + t * 2.2, -300 + h2(i, 3) * 45, -Math.cos(a) * d]} s={330 + h2(i, 4) * 420} sy={0.24} op={0.62} c={cloudy ? (h2(i, 5) > 0.5 ? '#ccd3dc' : '#b9c2ce') : h2(i, 5) > 0.5 ? '#ffffff' : '#e3ecfa'} />; })}</>;

// ---------- cuerpo ----------
const between = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); return {pos: a.clone().add(b).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length()}; };
const Rod: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; c: string; m?: number; ro?: number}> = ({a, b, r, r2 = r, c, m = 0, ro = 0.6}) => { const k = between(a, b); return <mesh position={k.pos} quaternion={k.q} castShadow><cylinderGeometry args={[r2, r, k.len, 20]} />{PBR.on && ro === 0.95 ? <Mat c={c} ro={ro} k="corcho" sc={9} n={0.9} /> : ro >= 0.75 && ro < 0.93 ? <Mat c={c} ro={ro} sc={4} /> : <meshStandardMaterial color={c} metalness={m} roughness={ro} />}</mesh>; };
const LEN = 1.2;
const Pole: React.FC<{tip: THREE.Vector3; hand: THREE.Vector3; elbow: THREE.Vector3; side: number; yaw: number; shoulder?: THREE.Vector3}> = ({tip, hand, elbow, side, yaw, shoulder}) => {
  const dir = hand.clone().sub(tip).normalize(); const P = (d: number) => tip.clone().addScaledVector(dir, d);
  const grip = P(LEN - 0.08); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  const cap = (at: V3, r: number, l: number, c: string, rot: V3 = [0, 0, 0]) => <mesh position={at} rotation={rot} castShadow receiveShadow><capsuleGeometry args={[r, l, 8, 18]} /><Mat c={c} ro={0.82} bump /></mesh>;
  const wrist = grip.clone().add(new THREE.Vector3(side * 0.035, -0.02, 0.075).applyQuaternion(q));
  return <group>
    <Rod a={P(0)} b={P(0.07)} r={0.003} r2={0.007} c="#d7dce4" m={0.9} ro={0.25} />
    <mesh position={P(0.09)} quaternion={q}><cylinderGeometry args={[0.012, PBR.on ? 0.034 : 0.045, 0.014, 28]} /><meshStandardMaterial color="#17181c" roughness={0.6} /></mesh>
    <Rod a={P(0.07)} b={P(0.55)} r={0.0075} c="#d5dae3" m={1} ro={PBR.on ? 0.13 : 0.28} />
    <Rod a={P(0.55)} b={P(0.61)} r={0.013} c="#f97316" ro={PBR.on ? 0.22 : 0.6} /><Rod a={P(0.6)} b={P(LEN - 0.18)} r={0.0095} c="#1b1d22" m={0.4} ro={PBR.on ? 0.16 : 0.35} />
    <Rod a={P(0.8)} b={P(0.9)} r={0.0098} c="#f97316" ro={PBR.on ? 0.22 : 0.6} /><Rod a={P(LEN - 0.3)} b={P(LEN - 0.015)} r={PBR.on ? 0.0142 : 0.016} r2={PBR.on ? 0.0152 : 0.017} c={PBR.on ? '#a37a50' : '#25272d'} ro={0.95} />
    <mesh position={P(PBR.on ? LEN - 0.012 : LEN)} quaternion={q} scale={PBR.on ? [0.61, 0.4, 0.61] : [1, 0.7, 1]} castShadow><sphereGeometry args={[0.026, 18, 14]} /><Mat c={PBR.on ? '#a37a50' : '#25272d'} ro={0.8} k="corcho" sc={9} n={0.9} /></mesh>
    {PBR.on ? <Hand grip={grip} dir={dir} shoulder={shoulder!} side={side} tight={0.96 + 0.04 * sm(0.8, 0.98, dir.y)} /> : <>
    {/* guante */}
    <group position={grip} quaternion={q}>
      <mesh position={[side * 0.03, 0, 0.04]} castShadow receiveShadow scale={[0.72, 1, 0.95]}><sphereGeometry args={[0.062, 24, 18]} /><Mat c="#3b3f48" ro={0.85} bump /></mesh>
      <mesh position={[side * 0.05, 0.004, 0.034]} rotation={[0, side * 0.5, 0]} scale={[0.45, 0.85, 0.85]} castShadow><sphereGeometry args={[0.058, 24, 18]} /><Mat c="#f97316" ro={0.7} /></mesh>
      {[0.036, 0.012, -0.012, -0.035].map((y, i) => <React.Fragment key={i}>{cap([side * 0.034, y, -0.014], 0.0145, 0.03, i % 2 ? '#3b3f48' : '#464b56', [Math.PI / 2, 0, side * -0.15])}{cap([side * 0.006, y, -0.034], 0.014, 0.03, '#3b3f48', [0, 0, Math.PI / 2])}{cap([side * 0.041, y, -0.012], 0.0075, 0.016, '#f97316', [Math.PI / 2, 0, 0])}</React.Fragment>)}
      {cap([side * -0.012, 0.042, 0.024], 0.0155, 0.04, '#3b3f48', [1.2, side * 0.6, 0])}
      <mesh position={[side * 0.02, -0.062, 0.02]} rotation={[0.35, 0, side * 0.2]}><torusGeometry args={[0.03, 0.004, 8, 24]} /><meshStandardMaterial color="#3f434c" /></mesh>
    </group>
    <Rod a={wrist} b={wrist.clone().lerp(elbow, 0.2)} r={0.044} r2={0.05} c="#3d424c" ro={0.9} />
    <Rod a={wrist.clone().lerp(elbow, 0.17)} b={elbow} r={0.05} r2={0.072} c="#b3202c" ro={0.75} />
    {[0.3, 0.45, 0.62, 0.8].map((k) => <mesh key={k} position={wrist.clone().lerp(elbow, k)} quaternion={between(wrist, elbow).q}><torusGeometry args={[0.05 + k * 0.02, 0.006, 8, 28]} /><meshStandardMaterial color="#94161f" roughness={0.8} /></mesh>)}
    </>}
  </group>;
};
/** BRAZO entero y firme: tubo continuo muñeca-codo-hombro con antebrazo musculado; los pliegues solo aparecen donde dobla el codo */
const FORE = 0.265, UPPER = 0.30, AN = 96, AH = 230, CUFF = 0.045;
const armRadius = (s: number) => s < FORE ? 0.0412 + 0.0158 * sm(0.02, 0.17, s) - 0.0035 * sm(0.19, FORE, s) : 0.0525 + 0.0165 * sm(FORE, FORE + 0.2, s);
const makeArm = () => {
  const n = (AH + 1) * (AN + 1), rest = new Float32Array(n * 3), restN = new Float32Array(n * 3), col = new Float32Array(n * 3), id: number[] = []; const red = new THREE.Color('#a81d29'), dk = new THREE.Color('#2b2f37'), or = new THREE.Color('#e2621b');
  for (let j = 0; j <= AH; j++) for (let i = 0; i <= AN; i++) { const k = j * (AN + 1) + i, s = (j / AH) * (FORE + UPPER), a = (i / AN) * Math.PI * 2; rest.set([Math.cos(a) * 0.055, s, Math.sin(a) * 0.055], k * 3); restN.set([Math.cos(a), 0, Math.sin(a)], k * 3);
    const strap = Math.abs(s - 0.024) < 0.0095 && Math.sin(a) > -0.2, refl = Math.abs(s - 0.125) < 0.007; const outer = -Math.cos(a), patch = Math.abs(s - FORE) < 0.075 && outer > 0.35 - 0.1 * Math.abs(s - FORE) / 0.075; let q = s < CUFF ? dk : patch ? dk : red; if (s > CUFF && s < CUFF + 0.006) q = or; if (!patch && s > CUFF + 0.006 && Math.abs(Math.sin(a)) > 0.995) q = red.clone().multiplyScalar(0.55); if (strap) q = new THREE.Color('#14161a'); if (refl) q = new THREE.Color('#c9d0d8'); col.set([q.r, q.g, q.b], k * 3); }
  for (let j = 0; j < AH; j++) for (let i = 0; i < AN; i++) { const q = j * (AN + 1) + i; id.push(q, q + AN + 1, q + 1, q + 1, q + AN + 1, q + AN + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aRest', new THREE.BufferAttribute(rest, 3)); g.setAttribute('aRestN', new THREE.BufferAttribute(restN, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(id); return g;
};
const shapeArm = (g: THREE.BufferGeometry, w: THREE.Vector3, e: THREE.Vector3, sh: THREE.Vector3) => {
  const f = e.clone().sub(w).normalize(), u = sh.clone().sub(e).normalize(), nn = new THREE.Vector3().crossVectors(f, u).normalize(), bend = Math.acos(Math.max(-1, Math.min(1, f.dot(u)))), lf = w.distanceTo(e), lu = e.distanceTo(sh), R = 0.075; const pos = g.getAttribute('position') as THREE.BufferAttribute; const P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3();
  for (let j = 0; j <= AH; j++) { const s = (j / AH) * (FORE + UPPER), d = s - FORE;
    if (d < -R) { P.copy(w).addScaledVector(f, (s / (FORE - R)) * (lf - R)); T.copy(f); } else if (d > R) { P.copy(e).addScaledVector(u, R + ((d - R) / (UPPER - R)) * (lu - R)); T.copy(u); } else { const q = (d + R) / (2 * R); P.copy(e).addScaledVector(f, -R * (1 - q) * (1 - q)).addScaledVector(u, R * q * q); T.copy(f).multiplyScalar(1 - q).addScaledVector(u, q).normalize(); }
    N.crossVectors(nn, T).normalize(); const r0 = armRadius(s), near = Math.exp(-((d / 0.062) ** 2)), cuffIn = sm(CUFF + 0.004, CUFF + 0.03, s) * (1 - sm(CUFF + 0.03, CUFF + 0.09, s));
    for (let i = 0; i <= AN; i++) { const a = (i / AN) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const inner = Math.max(0, ca); const fold = Math.sin(d * 330 + 1.2 * Math.sin(a * 2)) * near * inner ** 0.7 * Math.min(1, bend) * 0.0048; const soft = 0.0022 * (vn(ca * 1.6 + 4, s * 24 + sa * 1.6) - 0.5) * 2 + 0.0016 * Math.sin(s * 190 + sa * 2.5 + 3 * vn(ca + 2, s * 14)) * cuffIn;
      let r = r0 + fold + (s < CUFF ? 0.0018 * (1 - 0.0) : soft) + 0.005 * near * Math.max(0, -ca) * Math.min(1, bend); if (j === 0) r -= 0.007; if (j === 1) r -= 0.001; if (s > CUFF + 0.004) { const w1 = vn(ca * 1.3 + 7, sa * 1.3 + s * 9), rg = (z: number) => 1 - Math.abs(vn(z, ca * 0.9 + sa * 0.7 + 3) * 2 - 1), tw = s * 30 + sa * 1.5 + w1 * 2.6; const hold = sm(CUFF + 0.004, CUFF + 0.03, s); r += hold * (0.0085 * (rg(tw) ** 2 - 0.35) * (0.55 + 0.75 * near + 0.5 * cuffIn) + 0.0038 * (rg(tw * 2.3 + 11 - sa * 2.2) ** 2 - 0.3)); }
      if (s < CUFF) r += 0.0016 * Math.sin((s / CUFF) * Math.PI) + (Math.abs(s - 0.024) < 0.0095 && sa > -0.2 ? 0.0024 : 0);
      const el = s < 0.12 ? 1 - 0.1 * (1 - s / 0.12) : 1;
      pos.setXYZ(j * (AN + 1) + i, P.x + (N.x * ca * el + nn.x * sa) * r, P.y + (N.y * ca * el + nn.y * sa) * r, P.z + (N.z * ca * el + nn.z * sa) * r); } }
  pos.needsUpdate = true; g.computeVertexNormals(); const nr = g.getAttribute('normal') as THREE.BufferAttribute; for (let j = 0; j <= AH; j++) { const x = j * (AN + 1), y = x + AN; const v = new THREE.Vector3(nr.getX(x) + nr.getX(y), nr.getY(x) + nr.getY(y), nr.getZ(x) + nr.getZ(y)).normalize(); nr.setXYZ(x, v.x, v.y, v.z); nr.setXYZ(y, v.x, v.y, v.z); } nr.needsUpdate = true;
};
/** codo por cinematica inversa: longitudes de hueso fijas, codo hacia fuera y abajo */
const solveElbow = (w: THREE.Vector3, sh: THREE.Vector3, side: number) => { const d = w.clone().sub(sh), L = Math.min(d.length(), (FORE + UPPER) * 0.985); const dir = d.normalize(); const x = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L), h = Math.sqrt(Math.max(0.0009, UPPER * UPPER - x * x)); const pole = new THREE.Vector3(side * 0.28, -0.85, 0.25); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); return sh.clone().addScaledVector(dir, x).addScaledVector(pole, h); };
type Rig = {names: string[]; rest: number[][]; parent: number[]; pole: number[]; tilt: number[]; fingers: Record<string, {j: number[]; axis: number[]; th: number[]}>; thumb: {j: number[]; euler: number[]; axis: number[]; th: number[]}};
const RIG = rigJson as unknown as Rig;
const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const makeHand = () => {
  const bones = RIG.names.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), root = new THREE.Group();
  bones.forEach((b, i) => { const p = RIG.parent[i]; b.position.copy(v3(RIG.rest[i])); if (p >= 0) { b.position.sub(v3(RIG.rest[p])); bones[p].add(b); } else root.add(b); });
  root.updateMatrixWorld(true); const m = new THREE.SkinnedMesh(hand.geo!, pbrMat('guante', {scale: 15, normal: 0.95, vertex: true, double: true})); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); m.bind(new THREE.Skeleton(bones), new THREE.Matrix4()); root.matrixAutoUpdate = false; return {root, bones};
};
/** dobla cada falange: grip 1 = puño cerrado sobre el baston, <1 = dedos algo mas sueltos (de meñique a indice) */
const poseHand = (bones: THREE.Bone[], grip: number) => {
  ['index', 'middle', 'ring', 'pinky'].forEach((n, k) => { const f = RIG.fingers[n], g = 1 - (1 - grip) * (0.45 + 0.3 * k); f.j.forEach((j, i) => bones[j].quaternion.setFromAxisAngle(v3(f.axis), f.th[i] * g)); });
  const t = RIG.thumb, ax = v3(t.axis); const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), t.euler[0]), qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.euler[1]), qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), t.euler[2]);
  bones[t.j[0]].quaternion.copy(qx.multiply(qy).multiply(qz)); bones[t.j[1]].quaternion.setFromAxisAngle(ax, t.th[0]); bones[t.j[2]].quaternion.setFromAxisAngle(ax, t.th[1] * (1 - (1 - grip) * 0.35));
};
/** mano con esqueleto real, enganchada al baston; la muñeca mira hacia el codo */
const Hand: React.FC<{grip: THREE.Vector3; dir: THREE.Vector3; shoulder: THREE.Vector3; side: number; tight: number}> = ({grip, dir, shoulder, side, tight}) => {
  const h = useMemo(makeHand, []), arm = useMemo(makeArm, []); const elbow = solveElbow(grip.clone().lerp(shoulder, 0.16), shoulder, side); poseHand(h.bones, tight);
  const zW = elbow.clone().sub(grip); zW.addScaledVector(dir, -zW.dot(dir)).normalize(); const xW = new THREE.Vector3().crossVectors(dir, zW).multiplyScalar(side);
  const yL = new THREE.Vector3(-RIG.tilt[0], -RIG.tilt[1], -1).normalize(), zL = new THREE.Vector3(0, 1, 0); zL.addScaledVector(yL, -zL.dot(yL)).normalize(); const xL = new THREE.Vector3().crossVectors(yL, zL);
  const zc = 0.024, c = new THREE.Vector3(RIG.pole[0] + RIG.tilt[0] * zc, RIG.pole[1] + RIG.tilt[1] * zc, zc);
  const m = new THREE.Matrix4().makeBasis(xW, dir, zW).multiply(new THREE.Matrix4().makeBasis(xL, yL, zL).transpose()); m.setPosition(0, 0, 0); m.setPosition(grip.clone().sub(c.applyMatrix4(m)));
  h.root.matrix.copy(m); h.root.matrixWorldNeedsUpdate = true; h.root.updateMatrixWorld(true);
  const w = new THREE.Vector3(RIG.rest[RIG.names.indexOf('wrist')][0] - 0.006, 0.094, RIG.rest[RIG.names.indexOf('wrist')][2]).applyMatrix4(m); shapeArm(arm, w, solveElbow(w, shoulder, side), shoulder);
  return <><primitive object={h.root} /><mesh geometry={arm} frustumCulled={false} castShadow receiveShadow><primitive object={pbrMat('tela', {scale: 7, normal: 0.95, vertex: true, double: true, rest: true})} attach="material" /></mesh></>;
};
/** monticulo de nieve que levanta la roseta del baston al hundirse */
const rimGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; g = new THREE.PlaneGeometry(0.34, 0.34, 56, 56); g.rotateX(-Math.PI / 2); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z), n = 0.6 + 0.8 * vn(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + 5); p.setY(i, 0.013 * n * n * Math.exp(-(((d - 0.05 - 0.016 * n) / 0.026) ** 2)) + 0.02 * (fbm(x * 60 + 9, z * 60 + 9, 3) - 0.45) * Math.exp(-((d / 0.09) ** 4)) - 0.035 * sm(0.085, 0.16, d) - 0.02 * Math.exp(-((d / 0.03) ** 2))); } g.computeVertexNormals(); return g; }; })();
const Boot: React.FC<{p: V3; pitch: number}> = ({p, pitch}) => <group position={p} rotation={[pitch, 0, 0]}>
  <mesh position={[0, 0.055, -0.06]} castShadow scale={[0.055, 0.05, 0.15]}><sphereGeometry args={[1, 24, 18]} /><meshStandardMaterial color="#f59e0b" roughness={0.6} /></mesh><mesh position={[0, 0.02, -0.03]} castShadow><boxGeometry args={[0.1, 0.035, 0.29]} /><meshStandardMaterial color="#17181c" /></mesh>
  <mesh position={[0, 0.16, 0.05]} castShadow><cylinderGeometry args={[0.062, 0.06, 0.24, 20]} /><meshStandardMaterial color="#26282e" roughness={0.85} /></mesh><mesh position={[0, 0.42, 0.07]} castShadow><cylinderGeometry args={[0.085, 0.066, 0.4, 20]} /><meshStandardMaterial color="#1e2a44" roughness={0.9} /></mesh></group>;

// ---------- camara ----------
const look = (t: number) => { const k = sm(5.9, 7.9, t); const step = (t / PER) * Math.PI; const mv = 1 - sm(4.6, 5.5, t);
  return {yaw: 1.42 * k + Math.sin(step) * 0.022 * mv + Math.sin(t * 0.7) * 0.012 + 0.07 * sm(8, 11, t), pitch: -0.4 + 0.05 * Math.sin(step * 2) * mv + 0.29 * sm(5.3, 7.4, t) + 0.012 * Math.sin(t * 1.9), roll: Math.sin(step) * 0.018 * mv - 0.05 * Math.sin(k * Math.PI)}; };
const eye = (t: number): V3 => { const s = prog(t), step = (t / PER) * Math.PI, mv = 1 - sm(4.6, 5.5, t); return [Math.sin(step) * 0.035 * mv, 0.36 * s + 1.62 + Math.abs(Math.sin(step)) * 0.045 * mv + Math.sin(t * 2.2) * 0.008, -s]; };
const Cam: React.FC<{t: number; cloudy: boolean}> = ({t, cloudy}) => { const {camera, scene} = useThree(); const l = look(t); camera.position.set(...eye(t)); camera.rotation.set(l.pitch, l.yaw, l.roll, 'YXZ'); const c = camera as THREE.PerspectiveCamera; c.fov = 78; c.near = 0.05; c.far = 9000; c.updateProjectionMatrix(); scene.fog = new THREE.FogExp2(cloudy ? '#bcc5cf' : '#b9d3f2', cloudy ? 0.0005 : 0.00026); return null; };

/** bastones: cada uno clava cada 2 pasos; entre medias vuela hacia delante y cae de golpe */
export const plants = (side: number) => Array.from({length: 9}, (_, i) => (i * 2 + (side > 0 ? 1 : 0)) * PER - PER * 0.75).filter((x) => x < STOP + 0.2);
const tipAt = (t: number, side: number) => {
  const pl = plants(side); let i = -1; pl.forEach((x, k) => { if (t >= x) i = k; });
  const spot = (k: number) => { const tp = pl[Math.max(0, Math.min(pl.length - 1, k))] + (k < 0 ? -PER * 2 : 0); const s = prog(Math.max(0, tp)) + (tp < 0 ? tp * 0.8 : 0) + 1.08, x = side * 0.27; return new THREE.Vector3(x, ground(x, s) - (PBR.on ? 0.118 : 0.075), -s); };
  const a = spot(i); if (i >= pl.length - 1) return a;
  const next = pl[i + 1], st = next - PER * 0.95; if (t < st) return a;
  const k = (t - st) / (next - st), b = spot(i + 1); const m = Math.min(1, k * 1.25); const p = a.clone().lerp(b, sm(0, 1, m)); p.y += Math.sin(Math.min(1, k) ** 0.75 * Math.PI) * 0.12 * (k > 0.8 ? 1 - ((k - 0.8) / 0.2) ** 2 * 0.3 : 1); return p;
};
const Scene: React.FC<{t: number; inst: boolean; cloudy: boolean}> = ({t, inst, cloudy}) => {
  farMat.uniforms.uC.value = cloudy ? 1 : 0; farPbr(t); const e = new THREE.Vector3(...eye(t)); const s = prog(t);
  const arm = (side: number) => { const tip = tipAt(t, side); const want = new THREE.Vector3(e.x + side * (PBR.on ? 0.112 : 0.185), e.y - (PBR.on ? 0.44 : 0.5), e.z - (PBR.on ? 0.485 : 0.52)); const d = want.clone().sub(tip).normalize(); const hand = tip.clone().addScaledVector(d, LEN); const elbow = new THREE.Vector3(e.x + side * 0.4, e.y - 0.72, e.z - 0.08); return <Pole key={side} tip={tip} hand={hand} elbow={elbow} side={side} yaw={side * 0.25} shoulder={new THREE.Vector3(e.x + side * 0.175, e.y - 0.4, e.z + 0.03)} />; };
  const boot = (side: number) => { const n = (t / PER + (side > 0 ? 0 : 1)) / 2, i = Math.floor(n), k = n - i; const at = (q: number) => prog(Math.max(0, Math.min(STOP + 0.3, (q * 2 - (side > 0 ? 0 : 1) + 1) * PER))) + 0.12; const f = sm(0.5, 1, k); const z = at(i - 0.5) * (1 - f) + at(i + 0.5) * f, x = side * 0.12; return <Boot key={side} p={[x, ground(x, z) - 0.03 + Math.sin(f * Math.PI) * 0.14, -z]} pitch={0.33 - Math.sin(f * Math.PI) * 0.2} />; };
  return <>
    {cloudy ? <><CloudySky t={t} e={e} /><SoftSun e={e} />{PBR.on && <EnvLight />}<hemisphereLight args={['#c9d2de', '#dbe1e9', PBR.on ? 0.3 : 1.75]} /></> : <><hemisphereLight args={['#a9ccff', '#dfe9fb', 1.25]} />
    <directionalLight position={[e.x + 14, e.y + 9.5, e.z + 5]} target-position={[e.x, e.y - 1.5, e.z - 3]} intensity={3.4} color="#ffedd2" castShadow shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-near={0.5} shadow-camera-far={60} shadow-bias={-0.0006} shadow-normalBias={0.02} /></>}
    <Terrain inst={inst} />{inst ? <><Scatter /><Blizzard t={t} e={e} power={0.35 + 0.65 * sm(1.5, 5, t) - 0.6 * sm(6.2, 8, t)} /></> : <Rocks />}<Clouds t={t} cloudy={cloudy} />
    {arm(-1)}{arm(1)}{boot(-1)}{boot(1)}
    {PBR.on && [-1, 1].map((sd) => plants(sd).map((p0, j) => { const k = sm(p0 - 0.02, p0 + 0.09, t); if (k <= 0) return null; const x = sd * 0.27, z = prog(Math.max(0, p0)) + 1.08 + (p0 < 0 ? p0 * 0.8 : 0), y = ground(x, z); return <group key={'h' + sd + j} position={[x, y - 0.004, -z]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-(ground(x + 0.12, z) - ground(x - 0.12, z)) / 0.24, 1, (ground(x, z + 0.12) - ground(x, z - 0.12)) / 0.24).normalize())} scale={[k, k, k]}>
      <mesh geometry={rimGeo()} receiveShadow><primitive object={pbrMat('nieve', {scale: 2, normal: 0.3, plano: true, double: true})} attach="material" /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} renderOrder={1}><planeGeometry args={[0.125, 0.125]} /><meshBasicMaterial map={puffTex()} color="#3b4759" transparent opacity={0.85} depthWrite={false} /></mesh></group>; }))}
    {/* nieve que salta al clavar */}
    {[-1, 1].map((sd) => plants(sd).map((p0, j) => { const k = (t - p0) / 0.75; if (k <= 0 || k >= 1) return null; const x = sd * 0.27, z = prog(Math.max(0, p0)) + 1.08 + (p0 < 0 ? p0 * 0.8 : 0), y = ground(x, z); return <React.Fragment key={sd + '-' + j}>
      {Array.from({length: 16}, (_, i) => { const a = i * 2.4, v = 0.25 + h2(i, j) * 0.5; return <mesh key={i} position={[x + Math.cos(a) * v * k * 0.4, y + v * k * 1.0 - 1.5 * k * k * 0.75 * 0.75, -z + Math.sin(a) * v * k * 0.4]} scale={0.006 + h2(i, 9) * 0.011}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#fff" /></mesh>; })}
      <Puff at={[x - k * 0.12, y + 0.06 + k * 0.12, -z]} s={0.16 + k * 0.45} op={0.6 * (1 - k)} /></React.Fragment>; }))}
    {PBR.on && <Eagle t={t} e={e} />}
    {/* ventisca */}
    {!inst && Array.from({length: 90}, (_, i) => { const u = fr(h2(i, 1) - t * (0.35 + h2(i, 2) * 0.3)); return <Puff key={i} at={[e.x - 5 + u * 10, e.y - 1.3 + h2(i, 3) * 3 + Math.sin(t * 2 + i) * 0.12, e.z - 5 + h2(i, 4) * 7]} s={0.018 + h2(i, 5) * 0.022} op={0.85} />; })}
    {Array.from({length: 9}, (_, i) => { const u = fr(h2(i, 11) - t * 0.22); return <Puff key={'v' + i} at={[e.x - 6 + u * 11, ground(-1, s + 2) + 0.15, e.z - 1.5 - i * 0.8]} s={2.2} sy={0.18} op={0.2 * Math.sin(u * Math.PI)} />; })}
  </>;
};

/** aguila real: alas curvas con coberteras y primarias separadas, cuerpo afilado y cola en abanico */
const birdGeo = (() => { let o: {wing: THREE.BufferGeometry; tail: THREE.BufferGeometry} | null = null; return () => { if (o) return o; const C = (h: string) => new THREE.Color(h);
  const build = (f: (q: (a: number[], b: number[], w0: number, w1: number, c0: THREE.Color, c1: THREE.Color) => void) => void) => { const p: number[] = [], c: number[] = []; f((a, b, w0, w1, c0, c1) => { const N = 7; const pt = (k: number, sd: number) => { const w = (w0 + (w1 - w0) * k) * Math.sin(Math.min(1, 0.25 + k * 1.1) * Math.PI * 0.5) * (k > 0.8 ? Math.sqrt(Math.max(0, 1 - ((k - 0.8) / 0.2) ** 2)) : 1); const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1; return [a[0] + dx * k + (-dz / L) * w * sd, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.012 - Math.abs(sd) * 0.006, a[2] + dz * k + (dx / L) * w * sd]; };
      for (let i = 0; i < N; i++) for (const sd of [-1, 1]) { const k0 = i / N, k1 = (i + 1) / N; const A = pt(k0, 0), B = pt(k1, 0), D = pt(k0, sd), E = pt(k1, sd); [[A, B, D], [B, E, D]].forEach((t) => t.forEach((v) => p.push(...v))); const q0 = c0.clone().lerp(c1, k0), q1 = c0.clone().lerp(c1, k1), e = 0.72; [q0, q1, q0.clone().multiplyScalar(e), q1, q1.clone().multiplyScalar(e), q0.clone().multiplyScalar(e)].forEach((v) => c.push(v.r, v.g, v.b)); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const arc = (k: number) => [k * 1.0, 0.10 * Math.sin(k * 2.4), -0.10 - 0.10 * Math.sin(k * Math.PI) + 0.06 * k];
  const wing = build((q) => { for (let i = 0; i < 15; i++) { const k = 0.05 + i / 15 * 0.72, a = arc(k); q(a, [a[0] + 0.03 + 0.05 * k, a[1] - 0.02, a[2] + 0.43 - 0.06 * k], 0.045, 0.036, C('#5d4430'), C('#2f2118')); }
    for (let i = 0; i < 8; i++) { const k = 0.76 + i * 0.03, a = arc(k), an = 1.15 - i * 0.20, L = 0.46 + 0.05 * Math.sin(i * 0.7); q(a, [a[0] + Math.cos(an) * L, a[1] + 0.05 + i * 0.012, a[2] + Math.sin(an) * L], 0.036, 0.022, C('#6b5239'), C('#1b1411')); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { const k = 0.02 + i / 17 * 0.95, a = arc(k); q([a[0], a[1] + 0.022 - r * 0.004, a[2] - 0.03 + r * 0.05], [a[0] + 0.03, a[1] + 0.006, a[2] + 0.12 + r * 0.06], 0.042, 0.034, C(['#a07a4c', '#86633f', '#6d5036'][r]), C(['#7d5c39', '#66492f', '#4b3526'][r])); } });
  const tail = build((q) => { for (let i = -4; i <= 4; i++) { const an = i * 0.13; q([i * 0.012, 0, 0.26], [Math.sin(an) * 0.42, -0.01 * Math.abs(i), 0.26 + Math.cos(an) * 0.42], 0.03, 0.045, C('#cfc5b2'), C('#3a2a1f')); } });
  o = {wing, tail}; return o; }; })();
const Eagle: React.FC<{t: number; e: THREE.Vector3}> = ({t, e}) => { const k = (t - 7.3) / 3.9; if (k < 0 || k > 1.05) return null; const g = birdGeo(), fl = Math.sin(t * 8) * 0.42 * (sm(7.9, 8.2, t) - sm(9.2, 9.7, t)) + 0.12; const fm = <meshStandardMaterial vertexColors roughness={0.85} side={THREE.DoubleSide} emissive="#6b5640" emissiveIntensity={0.16} />; const m = (c: string) => <meshStandardMaterial color={c} roughness={0.9} emissive={c} emissiveIntensity={0.14} />;
  return <group position={[e.x - 17 + 4 * k, e.y + 1.1 + 2.0 * k + Math.sin(k * 5) * 0.3, e.z + 8 - 16 * k]} rotation={[0.05, -0.3, -0.62 + 0.12 * Math.sin(t * 1.3)]} scale={1.45}>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.01, 0.02]} scale={[1, 1, 0.9]}><capsuleGeometry args={[0.092, 0.34, 8, 18]} />{m('#5a412c')}</mesh><mesh position={[0, 0.012, -0.27]} scale={[0.85, 0.85, 1.5]}><sphereGeometry args={[0.078, 18, 14]} />{m('#a37a49')}</mesh><mesh position={[0, 0.022, -0.39]} scale={[0.9, 0.95, 1.2]}><sphereGeometry args={[0.055, 18, 14]} />{m('#c29a62')}</mesh><mesh position={[0, 0.008, -0.475]} rotation={[-Math.PI / 2 - 0.25, 0, 0]}><coneGeometry args={[0.02, 0.07, 10]} /><meshStandardMaterial color="#d9a13a" /></mesh>
    <mesh geometry={g.tail}>{fm}</mesh><group position={[0.04, 0.02, 0]} rotation={[0, 0, fl]}><mesh geometry={g.wing}>{fm}</mesh></group><group position={[-0.04, 0.02, 0]} rotation={[0, 0, -fl]} scale={[-1, 1, 1]}><mesh geometry={g.wing}>{fm}</mesh></group></group>; };
export const AlpinoShort: React.FC<{inst?: boolean; cloudy?: boolean}> = ({inst = false, cloudy = false}) => {
  const t = useCurrentFrame() / 30; const l = look(t);
  const sunA = cloudy ? 0 : Math.max(0, 1 - Math.abs(l.yaw + 0.9) / 2.2) * 0.3; const br = (t % 2.6) / 2.6; const mb = PBR.on ? Math.min(11, Math.max(0, Math.abs(look(t + 0.02).yaw - look(t - 0.02).yaw) / 0.04 - 0.15) * 6) : 0;
  return <AbsoluteFill style={{background: cloudy ? '#c3ccd6' : 'linear-gradient(#1d56ab 0%, #4d8fdc 38%, #a9cdf3 62%, #dcebfb 80%)'}}>
    <Audio src={staticFile('alpino/sonido.wav')} />
    {mb > 0.4 && <svg width="0" height="0" style={{position: 'absolute'}}><filter id="mb" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`${mb.toFixed(2)} 0`} edgeMode="duplicate" /></filter></svg>}
    <AbsoluteFill style={{transform: PBR.on ? 'scale(1.03)' : undefined, filter: mb > 0.4 ? 'url(#mb)' : undefined}}><ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, alpha: true, logarithmicDepthBuffer: true}} style={{background: 'transparent'}}><Cam t={t} cloudy={cloudy} /><Scene t={t} inst={inst} cloudy={cloudy} /></ThreeCanvas></AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(circle at 105% 0%, rgba(255,240,205,${sunA}) 0%, rgba(255,240,205,0) 55%)`}} />
    <div style={{position: 'absolute', left: 240 - br * 160, bottom: -260 + br * 200, width: 700 + br * 400, height: 420, background: 'radial-gradient(closest-side, rgba(255,255,255,0.32), rgba(255,255,255,0))', opacity: Math.sin(Math.min(1, br * 1.6) * Math.PI)}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 58%, rgba(8,18,40,0.42) 100%)'}} />
  </AbsoluteFill>;
};

/** version 2: misma base con instanciado procedural */
export const Alpino2Short: React.FC = () => <AlpinoShort inst />;

/** version 3: nublado con luz direccional suave */
export const Alpino3Short: React.FC = () => <AlpinoShort inst cloudy />;

/** version 4: nublado + texturas PBR en nieve, roca, abetos y ropa */
export const Alpino4Short: React.FC = () => {
  const [ok, setOk] = useState(false); const [h] = useState(() => delayRender('texturas PBR', {timeoutInMilliseconds: 90000}));
  useEffect(() => { loadPbr().then(() => { PBR.on = true; setOk(true); }); }, []);
  useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok ? <AlpinoShort inst cloudy /> : null;
};
