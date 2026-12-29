import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const geoCache = new Map<string, THREE.BufferGeometry>();
const rbox = (a: [number, number, number], r = 0.07) => { const k = a.join(',') + r; if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(a[0], a[1], a[2], 4, Math.min(r, Math.min(...a) / 2 - 0.001))); return geoCache.get(k)!; };

/** Kit «En este pueblo…»: mundo 3D de bloques (estilo juego de bloques, original) */
export const W = 1080, H = 1920;

// ---------- texturas dibujadas con canvas ----------
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); }
  return tx;
};
const texCache = new Map<string, THREE.Texture>();
const cached = (k: string, f: () => THREE.Texture) => { if (!texCache.has(k)) texCache.set(k, f()); return texCache.get(k)!; };

export const brickTex = (rep: [number, number]) => cached('brick' + rep, () => canvasTex(512, 512, (c) => {
  c.fillStyle = '#d9d4cc'; c.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 96;
  for (let r = 0; r < 512 / bh; r++) for (let i = -1; i < 512 / bw + 1; i++) {
    const x = i * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
    const v = ((r * 7 + i * 13) % 5) * 6;
    c.fillStyle = `rgb(${166 + v},${88 + v / 2},${66 + v / 3})`;
    c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
  }
}, rep));
/** piedra de muralla: bloques grises irregulares con juntas oscuras y algo de musgo */
export const stoneTex = (rep: [number, number]) => cached('stone' + rep, () => canvasTex(512, 512, (c) => {
  c.fillStyle = '#4b4842'; c.fillRect(0, 0, 512, 512);
  const bh = 64, bw = 128;
  let s = 7; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let r = 0; r < 512 / bh; r++) for (let i = -1; i < 512 / bw + 1; i++) {
    const x = i * bw + (r % 2 ? bw / 2 : 0) + (rnd() - 0.5) * 10, y = r * bh;
    const v = Math.floor(rnd() * 34);
    c.fillStyle = `rgb(${128 + v},${124 + v},${116 + v})`;
    c.beginPath(); c.roundRect(x + 4, y + 4, bw - 8, bh - 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x + 8, y + 7, bw - 18, 6);
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x + 8, y + bh - 14, bw - 16, 6);
    if (rnd() < 0.12) { c.fillStyle = 'rgba(70,110,50,0.55)'; c.beginPath(); c.ellipse(x + rnd() * bw, y + bh - 8, 22, 9, 0, 0, 7); c.fill(); }
  }
}, rep));
export const woodTex = (rep: [number, number]) => cached('wood' + rep, () => canvasTex(256, 256, (c) => {
  for (let i = 0; i < 8; i++) { const v = (i * 37) % 4 * 8; c.fillStyle = `rgb(${150 + v},${92 + v / 2},${48})`; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, i * 32, 256, 2); }
}, rep));

export type Face = 'smile' | 'grin' | 'shock' | 'frown' | 'smug' | 'angry' | 'sad' | 'stare' | 'joy';
/** cara pintada (estilo clasico de juego de bloques): textura 1024x512 que envuelve la cabeza cilindrica; la cara va en el centro */
const faceTex = (f: Face, skin: string, lashes: boolean, iris: string, closed = false) => cached(['face2', f, skin, lashes, iris, closed ? 'c' : ''].join(), () => canvasTex(1024, 512, (c) => {
  c.fillStyle = skin; c.fillRect(0, 0, 1024, 512);
  const cx = 512, ey = 236, open = f === 'shock' ? 1.3 : f === 'stare' ? 0.45 : f === 'smug' ? 0.75 : 1;
  const eye = (x: number) => {
    const rw = 30, rh = 26 * open + 6;
    c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 6;
    c.beginPath(); c.ellipse(x, ey, rw, rh, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = iris === '#5b3a1e' ? '#111' : iris; c.beginPath(); c.arc(x + (f === 'smug' ? 8 : 3), ey + 2, 13 * Math.min(1, open + 0.2), 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(x + (f === 'smug' ? 8 : 3), ey + 2, 8 * Math.min(1, open + 0.2), 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4, ey - 6, 4, 0, 7); c.fill();
    if (f === 'smug' || f === 'stare' || f === 'angry') { c.fillStyle = skin; c.fillRect(x - 36, ey - 40, 72, 40 - rh * 0.35); c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 32, ey - rh * 0.35); c.lineTo(x + 32, ey - rh * 0.35); c.stroke(); }
    if (lashes) { c.lineWidth = 5; c.lineCap = 'round'; const sd = x < cx ? -1 : 1; c.beginPath(); c.moveTo(x + sd * 22, ey - rh + 4); c.lineTo(x + sd * 38, ey - rh - 8); c.stroke(); }
  };
  if (f === 'joy') { c.strokeStyle = '#111'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [cx - 58, cx + 58]) { c.beginPath(); c.arc(x, ey + 10, 24, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); } } else if (closed) { c.strokeStyle = '#111'; c.lineWidth = 8; c.lineCap = 'round'; for (const x of [cx - 58, cx + 58]) { c.beginPath(); c.arc(x, ey - 14, 30, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); } } else { eye(cx - 58); eye(cx + 58); }
  const brow = (x: number, a: number, dy = 0) => { c.save(); c.translate(x, ey - 52 + dy); c.rotate(a); c.fillStyle = '#2a1a10'; c.fillRect(-26, -4, 52, 8); c.restore(); };
  for (const x of [cx - 58, cx + 58]) {
    const k = x < cx ? 1 : -1;
    if (f === 'angry') brow(x, 0.4 * k, 10); else if (f === 'sad') brow(x, -0.35 * k); else if (f === 'shock') brow(x, -0.1 * k, -14); else if (f === 'smug') brow(x, x < cx ? 0.2 : -0.15, x < cx ? 8 : -8); else brow(x, 0, -4);
  }
  c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#111';
  const my = 330;
  if (f === 'smile') { c.beginPath(); c.arc(cx, my - 30, 34, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
  if (f === 'grin' || f === 'joy') { c.fillStyle = '#4a0d18'; c.beginPath(); c.moveTo(cx - 48, my - 14); c.quadraticCurveTo(cx, my + 70, cx + 48, my - 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(cx - 36, my - 12, 72, 12); }
  if (f === 'shock') { c.fillStyle = '#3b0a12'; c.beginPath(); c.ellipse(cx, my + 4, 20, 28, 0, 0, 7); c.fill(); c.stroke(); }
  if (f === 'frown' || f === 'sad') { c.beginPath(); c.arc(cx, my + 34, 30, 1.25 * Math.PI, 1.75 * Math.PI); c.stroke(); }
  if (f === 'smug') { c.beginPath(); c.moveTo(cx - 26, my); c.quadraticCurveTo(cx + 12, my + 10, cx + 36, my - 14); c.stroke(); }
  if (f === 'angry') { c.beginPath(); c.moveTo(cx - 26, my + 6); c.lineTo(cx + 26, my); c.stroke(); }
  if (f === 'stare') { c.beginPath(); c.moveTo(cx - 20, my); c.lineTo(cx + 20, my); c.stroke(); }
}));

/** cabeza cilindrica con bordes redondeados (torno). u=0.5 mira hacia +z */
const headGeo = (() => {
  const pts: THREE.Vector2[] = [];
  const R = 0.38, Hh = 0.37, r = 0.09;
  pts.push(new THREE.Vector2(0, -Hh));
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(R - r + Math.cos(a) * r, -Hh + r + Math.sin(a) * r)); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(R - r + Math.cos(a) * r, Hh - r + Math.sin(a) * r)); }
  pts.push(new THREE.Vector2(0, Hh));
  const g = new THREE.LatheGeometry(pts, 48, -Math.PI, Math.PI * 2);
  // v segun la altura (si no, la cara se estira en el lado recto)
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) + Hh) / (2 * Hh));
  uv.needsUpdate = true;
  return g;
})();
const shirtTex = (kind: string, base: string) => cached('shirt' + kind + base, () => canvasTex(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  if (kind === 'plaid') { c.globalAlpha = 0.35; c.fillStyle = '#111'; for (let i = 0; i < 256; i += 48) { c.fillRect(i, 0, 14, 256); c.fillRect(0, i, 256, 14); } c.globalAlpha = 0.25; c.fillStyle = '#fff'; for (let i = 24; i < 256; i += 48) { c.fillRect(i, 0, 4, 256); c.fillRect(0, i, 256, 4); } }
  if (kind === 'jeans') { c.globalAlpha = 0.12; for (let i = 0; i < 256; i += 3) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(0, i, 256, 1); } }
  if (kind === 'stripe') { c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 256; i += 40) c.fillRect(0, i, 256, 14); }
}));

// ---------- personaje de bloques ----------
export type Hair = 'spiky' | 'bun' | 'long' | 'short' | 'bald' | 'cap' | 'bob' | 'swoop';
export type Look = {skin?: string; shirt: string; pants: string; hair: Hair; hairColor?: string; chain?: boolean; collar?: boolean; glasses?: boolean; mop?: boolean; phone?: boolean; lashes?: boolean; iris?: string; shoes?: string; belt?: string; jacket?: string; pattern?: 'plaid' | 'stripe'; jeans?: boolean; capUnder?: string; stick?: boolean; can?: boolean; blanket?: string; fedora?: string; stache?: string};
const M: React.FC<{g: THREE.BufferGeometry; at: [number, number, number]; c: string; r?: number; rot?: [number, number, number]; sc?: [number, number, number]; map?: THREE.Texture}> = ({g, at, c, r = 0.45, rot = [0, 0, 0], sc = [1, 1, 1], map}) => (
  <mesh position={at} rotation={rot} scale={sc} geometry={g} castShadow receiveShadow><meshStandardMaterial color={map ? '#ffffff' : c} map={map} roughness={r} /></mesh>
);
const sph = (() => { const g = new THREE.SphereGeometry(1, 32, 24); return g; })();
const Hairdo: React.FC<{h: Hair; c: string; under?: string}> = ({h, c, under}) => {
  if (h === 'bald') return null;
  if (h === 'cap') return <>{under && <M g={rbox([0.96, 0.4, 0.5], 0.15)} at={[0, 0.62, -0.28]} c={under} r={0.6} />}<M g={sph} at={[0, 0.88, -0.02]} sc={[0.53, 0.32, 0.53]} c={c} r={0.4} /><M g={rbox([0.86, 0.07, 0.5], 0.03)} at={[0, 0.86, 0.58]} c={c} rot={[-0.12, 0, 0]} r={0.4} /><M g={rbox([0.18, 0.1, 0.04], 0.02)} at={[0, 1.05, 0.48]} c="#ffffff" /></>;
  const cap = <M g={sph} at={[0, 0.84, -0.03]} sc={[0.52, 0.36, 0.52]} c={c} r={0.6} />;
  const back = <M g={rbox([0.94, 0.62, 0.3], 0.14)} at={[0, 0.62, -0.36]} c={c} r={0.6} />;
  if (h === 'short') return <>{cap}{back}<M g={rbox([0.9, 0.18, 0.3], 0.09)} at={[0.05, 0.9, 0.34]} rot={[0.3, 0, -0.12]} c={c} /></>;
  if (h === 'swoop') return <>{cap}{back}<M g={rbox([0.7, 0.3, 0.5], 0.14)} at={[0.18, 1.02, 0.2]} rot={[0.5, 0, -0.35]} c={c} /><M g={rbox([0.5, 0.26, 0.4], 0.12)} at={[-0.25, 1.0, 0.25]} rot={[0.4, 0, 0.3]} c={c} /></>;
  if (h === 'spiky') return <>{cap}{back}{[-0.32, -0.12, 0.08, 0.28, -0.2, 0.18].map((x, i) => <mesh key={i} position={[x * 1.1, 1.12 + (i % 2) * 0.06, i > 3 ? -0.25 : 0.08]} rotation={[i > 3 ? -0.5 : 0.45, 0, -x * 1.1]} castShadow><coneGeometry args={[0.18, 0.5, 5]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>)}</>;
  if (h === 'bob' || h === 'bun') return <>
    <M g={sph} at={[0, 0.86, -0.06]} sc={[0.56, 0.42, 0.56]} c={c} r={0.6} />
    <M g={rbox([1.06, 0.6, 0.7], 0.26)} at={[0, 0.5, -0.2]} c={c} r={0.6} />
    <M g={rbox([0.8, 0.16, 0.26], 0.08)} at={[0, 1.0, 0.33]} c={c} rot={[0.35, 0, 0]} />
    {h === 'bun' && <M g={sph} at={[0, 1.18, -0.12]} sc={[0.26, 0.24, 0.26]} c={c} />}
  </>;
  // long
  return <>{cap}
    <M g={rbox([1.04, 1.35, 0.3], 0.14)} at={[0, 0.35, -0.38]} c={c} r={0.6} />
    <M g={rbox([0.18, 1.2, 0.7], 0.08)} at={[-0.53, 0.38, -0.05]} c={c} r={0.6} />
    <M g={rbox([0.18, 1.2, 0.7], 0.08)} at={[0.53, 0.38, -0.05]} c={c} r={0.6} />
    <M g={rbox([0.9, 0.22, 0.3], 0.1)} at={[-0.05, 0.9, 0.34]} rot={[0.3, 0, 0.15]} c={c} />
  </>;
};

/** personaje de bloques. t + act = movimiento rapido procedural (rebote, gestos, balanceo) */
export const Blocky: React.FC<{look: Look; p: [number, number, number]; ry?: number; face?: Face; headY?: number; headX?: number; arm?: number; armL?: number; bob?: number; jump?: number; walk?: number; s?: number; t?: number; act?: number; ph?: number; life?: number}> = ({look, p, ry = 0, face = 'smile', headY = 0, headX = 0, arm = 0, armL = 0, bob = 0, jump = 0, walk = 0, s = 1, t = 0, act = 0, ph = 0, life = 0}) => {
  // parpadeo cada ~3 s (solo con life)
  const blink = life > 0 && face !== 'joy' && ((t * 0.33 + ph * 0.173) % 1 + 1) % 1 < 0.04;
  const skin = look.skin ?? '#f6d7b0', hc = look.hairColor ?? '#3b2412';
  const fmat = useMemo(() => {
    return new THREE.MeshStandardMaterial({map: faceTex(face, skin, !!look.lashes, look.iris ?? '#5b3a1e', blink), roughness: 0.42});
  }, [face, skin, look.lashes, look.iris, blink]);
  const B: React.FC<{a: [number, number, number]; at: [number, number, number]; c: string; r?: number; map?: THREE.Texture}> = ({a, at, c, r = 0.45, map}) => <M g={rbox(a)} at={at} c={c} r={r} map={map} />;
  const sMap = look.pattern ? shirtTex(look.pattern, look.shirt) : undefined;
  const pMap = look.jeans ? shirtTex('jeans', look.pants) : undefined;
  // reposo tranquilo (sin bailar): respiracion y miradas lentas; los gestos se piden con arm/armL/headX/headY
  const T = t + ph;
  const bounce = 0.012 * Math.sin(T * 2.2);
  // "vida" (life): miradas, inclinar cabeza, cambiar el peso, gestos con las manos y reaccion segun la cara. Sin bailar.
  const sn = (x: number) => (Math.sin(x) + 0.5 * Math.sin(x * 2.31 + 1.7) + 0.33 * Math.sin(x * 3.71 + 0.4)) / 1.83;
  const hold = (v: number) => Math.max(-1, Math.min(1, v * 1.7));
  const sst = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const free = Math.abs(arm) < 0.01 && Math.abs(armL) < 0.01 && Math.abs(walk) < 0.01;
  const gR = free ? sst(0.25, 0.6, sn(T * 0.55 + ph * 3.1)) : 0, gL = free ? sst(0.4, 0.75, sn(T * 0.47 + ph * 1.9 + 2)) : 0;
  const shockA = free && face === 'shock' ? 1 : 0, joyA = free && face === 'joy' ? 1 : 0;
  const L0 = life;
  const aR = arm - walk * 0.8 + act * Math.sin(T * 1.6) * 0.04 + L0 * (-0.95 * gR * (1 - shockA - joyA) - shockA * (2.5 + 0.08 * Math.sin(T * 9)) - joyA * (2.7 + 0.25 * Math.sin(T * 5)));
  const aL = armL + walk * 0.8 + act * Math.sin(T * 1.6 + 1.3) * 0.04 + L0 * (-0.7 * gL * (1 - shockA - joyA) - shockA * (2.5 + 0.08 * Math.sin(T * 9 + 1)) - joyA * (2.7 + 0.25 * Math.sin(T * 5 + 2)));
  const aRz = 0.05 + L0 * (0.12 * gR + shockA * 0.35 + joyA * 0.25);
  const sway = L0 * 0.035 * sn(T * 0.5 + ph);
  const talkNod = L0 * 0.07 * Math.pow(Math.max(0, Math.sin(T * 3.3 + ph)), 4);
  const hX = headX + act * Math.sin(T * 0.9) * 0.03 + talkNod - L0 * shockA * 0.12;
  const hY = headY + act * Math.sin(T * 0.55) * 0.12 + L0 * 0.32 * hold(sn(T * 0.62 + ph * 2.3));
  const hZ = L0 * 0.1 * sn(T * 0.8 + ph * 1.3);
  const shoes = look.shoes ?? '#1f1f1f';
  return (
    <group position={[p[0], p[1] + bob + jump + bounce, p[2]]} rotation={[0, ry + sway * 1.5, 0]} scale={s}>
      <group rotation={[0, 0, sway]}>
        {/* piernas con zapatos */}
        {[[-0.25, walk], [0.25, -walk]].map(([x, w], i) => (
          <group key={i} position={[x, 1.0, 0]} rotation={[w, 0, 0]}>
            <B a={[0.48, 0.86, 0.5]} at={[0, -0.43, 0]} c={look.pants} map={pMap} />
            <B a={[0.5, 0.2, 0.6]} at={[0, -0.9, 0.04]} c={shoes} r={0.3} />
          </group>
        ))}
        {/* torso */}
        <B a={[1.0, 1.0, 0.52]} at={[0, 1.5, 0]} c={look.shirt} map={sMap} />
        {look.jacket && <><B a={[0.34, 0.98, 0.56]} at={[-0.33, 1.5, 0]} c={look.jacket} /><B a={[0.34, 0.98, 0.56]} at={[0.33, 1.5, 0]} c={look.jacket} /></>}
        <B a={[1.02, 0.12, 0.54]} at={[0, 1.04, 0]} c={look.belt ?? '#1c1917'} r={0.3} />
        {look.collar && <B a={[0.22, 0.16, 0.04]} at={[0, 1.9, 0.27]} c="#ffffff" />}
        {look.chain && <mesh position={[0, 1.72, 0.28]}><torusGeometry args={[0.28, 0.045, 8, 24, Math.PI]} /><meshStandardMaterial color="#ffd23f" metalness={0.9} roughness={0.2} /></mesh>}
        {/* brazos */}
        <group position={[-0.75, 1.95, 0]} rotation={[aL, 0, -aRz * 0.6]}><B a={[0.48, 0.8, 0.5]} at={[0, -0.4, 0]} c={look.jacket ?? look.shirt} map={look.jacket ? undefined : sMap} /><B a={[0.46, 0.22, 0.48]} at={[0, -0.9, 0]} c={skin} />
          {look.stick && <M g={rbox([0.12, 1.9, 0.12])} at={[0, -1.0, 0.25]} rot={[1.35, 0, 0]} c="#7c4a24" r={0.8} />}</group>
        <group position={[0.75, 1.95, 0]} rotation={[aR, 0, aRz]}>
          <B a={[0.48, 0.8, 0.5]} at={[0, -0.4, 0]} c={look.jacket ?? look.shirt} map={look.jacket ? undefined : sMap} /><B a={[0.46, 0.22, 0.48]} at={[0, -0.9, 0]} c={skin} />
          {look.phone && <B a={[0.3, 0.5, 0.06]} at={[0, -1.1, 0.28]} c="#111" r={0.2} />}
          {look.stick && <M g={rbox([0.12, 1.9, 0.12])} at={[0, -1.0, 0.25]} rot={[1.35, 0, 0]} c="#8b5a2b" r={0.8} />}
          {look.mop && <group position={[0, -1.0, 0.1]}><B a={[0.07, 2.4, 0.07]} at={[0, 0, 0]} c="#8b5a2b" /><B a={[0.5, 0.2, 0.3]} at={[0, -1.2, 0]} c="#d8d2c0" /></group>}
        </group>
        {look.blanket && <><B a={[1.25, 1.25, 0.7]} at={[0, 1.42, 0]} c={look.blanket} r={0.9} /><B a={[1.9, 0.9, 0.72]} at={[0, 1.95, 0]} c={look.blanket} r={0.9} /></>}
        {/* cabeza */}
        <group position={[0, 2.0, 0]} rotation={[hX, hY, hZ]}>
          <mesh position={[0, 0.44, 0]} material={fmat} geometry={headGeo} castShadow />
          {look.glasses && <><B a={[0.3, 0.16, 0.05]} at={[-0.15, 0.5, 0.39]} c="#0b0b0b" r={0.1} /><B a={[0.3, 0.16, 0.05]} at={[0.15, 0.5, 0.39]} c="#0b0b0b" r={0.1} /><B a={[0.7, 0.04, 0.05]} at={[0, 0.55, 0.39]} c="#0b0b0b" r={0.1} /></>}
          <group scale={[0.84, 0.86, 0.84]} position={[0, 0.06, 0]}><Hairdo h={look.hair} c={hc} under={look.capUnder} /></group>
          {look.stache && <><B a={[0.17, 0.07, 0.06]} at={[-0.09, 0.3, 0.38]} c={look.stache} r={0.8} /><B a={[0.17, 0.07, 0.06]} at={[0.09, 0.3, 0.38]} c={look.stache} r={0.8} /></>}
          {look.fedora && <group position={[0, 0.84, 0]}>
            <mesh castShadow><cylinderGeometry args={[0.66, 0.66, 0.07, 32]} /><meshStandardMaterial color={look.fedora} roughness={0.8} /></mesh>
            <mesh position={[0, 0.22, 0]} castShadow><cylinderGeometry args={[0.34, 0.41, 0.42, 24]} /><meshStandardMaterial color={look.fedora} roughness={0.8} /></mesh>
            <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.415, 0.42, 0.12, 24]} /><meshStandardMaterial color="#1c1917" roughness={0.7} /></mesh>
          </group>}
          {look.can && <group position={[0, 1.12, 0]}>
            <mesh castShadow><cylinderGeometry args={[0.42, 0.42, 0.55, 24, 1, true]} /><meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.425, 0.425, 0.3, 24, 1, true]} /><meshStandardMaterial color="#dc2626" roughness={0.5} side={THREE.DoubleSide} /></mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i / 6 * Math.PI * 2) * 0.4, 0.36, Math.sin(i / 6 * Math.PI * 2) * 0.4]}><coneGeometry args={[0.09, 0.2, 4]} /><meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.2} /></mesh>)}
          </group>}
        </group>
      </group>
    </group>
  );
};

// ---------- camara ----------
export type Cam = {p: [number, number, number]; l: [number, number, number]; fov?: number};
const CamSet: React.FC<{cam: Cam}> = ({cam}) => {
  const {camera} = useThree();
  camera.position.set(...cam.p);
  (camera as THREE.PerspectiveCamera).fov = cam.fov ?? 45;
  camera.lookAt(...cam.l);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};
/** posicion en pantalla (px) de un punto 3D, para colocar etiquetas HTML encima de las cabezas */
export const toScreen = (cam: Cam, pt: [number, number, number]) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 45, W / H, 0.1, 500);
  c.position.set(...cam.p); c.lookAt(...cam.l); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...pt).project(c);
  return {x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis: v.z < 1};
};
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  p: a.p.map((x, i) => x + (b.p[i] - x) * k) as [number, number, number],
  l: a.l.map((x, i) => x + (b.l[i] - x) * k) as [number, number, number],
  fov: (a.fov ?? 45) + ((b.fov ?? 45) - (a.fov ?? 45)) * k,
});

export const World: React.FC<{cam: Cam; sky?: string; night?: boolean; children: React.ReactNode}> = ({cam, sky = '#8fd0ff', night = false, children}) => (
  <ThreeCanvas width={W} height={H} shadows style={{background: night ? 'linear-gradient(#0b1430, #23345e 70%, #34477a)' : `linear-gradient(${sky}, #e8f6ff)`}}>
    <CamSet cam={cam} />
    <hemisphereLight args={night ? ['#7f95d6', '#1d2238', 0.75] : ['#ffffff', '#8a7a66', 1.1]} />
    <directionalLight position={[8, 14, 10]} intensity={night ? 0.75 : 1.7} color={night ? '#b9c8ff' : '#ffffff'} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
    {children}
  </ThreeCanvas>
);

/** interior de iglesia de bloques: muros de ladrillo, suelo de madera, bancos, ventanas y vidrieras */
export const Church: React.FC = () => {
  const bw = brickTex([6, 3]), wood = woodTex([8, 10]);
  const pew = (x: number, z: number, k: number) => (
    <group key={k} position={[x, 0, z]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 0.2, 1]} /><meshStandardMaterial color="#8a4f2a" /></mesh>
      <mesh position={[0, 1.0, -0.45]} castShadow><boxGeometry args={[4.2, 1.0, 0.18]} /><meshStandardMaterial color="#7a4524" /></mesh>
      <mesh position={[-2.05, 0.6, 0]}><boxGeometry args={[0.15, 1.2, 1]} /><meshStandardMaterial color="#6b3b1e" /></mesh>
      <mesh position={[2.05, 0.6, 0]}><boxGeometry args={[0.15, 1.2, 1]} /><meshStandardMaterial color="#6b3b1e" /></mesh>
    </group>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 40]} /><meshStandardMaterial map={wood} /></mesh>
      {/* muros */}
      <mesh position={[0, 5, -12]} receiveShadow><boxGeometry args={[30, 10, 0.5]} /><meshStandardMaterial map={bw} /></mesh>
      <mesh position={[-11, 5, 0]} receiveShadow><boxGeometry args={[0.5, 10, 40]} /><meshStandardMaterial map={bw} /></mesh>
      <mesh position={[11, 5, 0]} receiveShadow><boxGeometry args={[0.5, 10, 40]} /><meshStandardMaterial map={bw} /></mesh>
      <mesh position={[0, 5, 14]}><boxGeometry args={[30, 10, 0.5]} /><meshStandardMaterial map={bw} /></mesh>
      {/* vigas del techo (techo abierto, cielo azul) */}
      {[-8, -3, 2, 7, 12].map((z) => <mesh key={z} position={[0, 9.6, z]}><boxGeometry args={[22, 0.5, 0.5]} /><meshStandardMaterial color="#7a4524" /></mesh>)}
      {/* ventanas a los lados y vidriera al fondo */}
      {[-6, 0, 6].map((z) => <group key={z}>
        <mesh position={[-10.7, 5, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.2, 3.4]} /><meshBasicMaterial color="#aee3ff" /></mesh>
        <mesh position={[10.7, 5, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.2, 3.4]} /><meshBasicMaterial color="#aee3ff" /></mesh>
      </group>)}
      {['#f43f5e', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => <mesh key={c} position={[-2.4 + i * 1.2, 6, -11.7]}><planeGeometry args={[1.0, 4]} /><meshBasicMaterial color={c} /></mesh>)}
      {/* altar */}
      <mesh position={[0, 0.6, -9]} castShadow receiveShadow><boxGeometry args={[4, 1.2, 1.5]} /><meshStandardMaterial color="#f5f0e6" /></mesh>
      <mesh position={[0, 2.6, -11.4]}><boxGeometry args={[0.3, 2.4, 0.2]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 3.2, -11.4]}><boxGeometry args={[1.3, 0.3, 0.2]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} /></mesh>
      {[-5, -2, 1, 4, 7].map((z, i) => <React.Fragment key={z}>{pew(-4.5, z, i)}{pew(4.5, z, i + 10)}</React.Fragment>)}
      {/* caja de donativos */}
      <group position={[7.5, 0, -7]}>
        <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[1, 1.6, 1]} /><meshStandardMaterial color="#5b3416" /></mesh>
        <mesh position={[0, 1.61, 0]}><boxGeometry args={[0.6, 0.02, 0.12]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
      {/* puerta de entrada */}
      <mesh position={[0, 2.2, 13.7]}><boxGeometry args={[3, 4.4, 0.2]} /><meshStandardMaterial color="#5b3416" /></mesh>
    </group>
  );
};
