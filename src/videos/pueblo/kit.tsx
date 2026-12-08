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
export const woodTex = (rep: [number, number]) => cached('wood' + rep, () => canvasTex(256, 256, (c) => {
  for (let i = 0; i < 8; i++) { const v = (i * 37) % 4 * 8; c.fillStyle = `rgb(${150 + v},${92 + v / 2},${48})`; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, i * 32, 256, 2); }
}, rep));

export type Face = 'smile' | 'grin' | 'shock' | 'frown' | 'smug' | 'angry' | 'sad' | 'stare';
const faceTex = (f: Face) => cached('face' + f, () => canvasTex(256, 256, (c) => {
  c.fillStyle = '#f6d7b0'; c.fillRect(0, 0, 256, 256);
  const eye = (x: number, h: number) => { c.fillStyle = '#1a1a1a'; c.beginPath(); c.ellipse(x, 112, 16, h, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 5, 112 - h * 0.45, 5, 0, Math.PI * 2); c.fill(); };
  const brow = (x: number, a: number) => { c.save(); c.translate(x, 74); c.rotate(a); c.fillStyle = '#2b1b10'; c.fillRect(-22, -5, 44, 10); c.restore(); };
  const big = f === 'shock' ? 30 : f === 'stare' ? 10 : 24;
  eye(88, big); eye(168, big);
  if (f === 'angry' || f === 'smug') { brow(88, f === 'angry' ? 0.35 : 0.15); brow(168, f === 'angry' ? -0.35 : -0.05); }
  if (f === 'sad') { brow(88, -0.3); brow(168, 0.3); }
  if (f === 'shock') { brow(88, -0.15); brow(168, 0.15); }
  c.fillStyle = 'rgba(255,120,120,0.45)'; c.beginPath(); c.arc(58, 158, 18, 0, 7); c.arc(198, 158, 18, 0, 7); c.fill();
  c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#1a1a1a';
  if (f === 'smile') { c.beginPath(); c.arc(128, 160, 34, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
  if (f === 'grin') { c.fillStyle = '#7a1020'; c.beginPath(); c.moveTo(78, 160); c.quadraticCurveTo(128, 240, 178, 160); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(88, 160, 80, 14); c.fillStyle = '#ff6f8a'; c.beginPath(); c.ellipse(128, 200, 24, 10, 0, 0, 7); c.fill(); }
  if (f === 'shock') { c.fillStyle = '#3b0a12'; c.beginPath(); c.ellipse(128, 186, 22, 30, 0, 0, 7); c.fill(); }
  if (f === 'frown' || f === 'sad') { c.beginPath(); c.arc(128, 210, 34, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
  if (f === 'smug') { c.beginPath(); c.moveTo(96, 178); c.quadraticCurveTo(140, 190, 172, 160); c.stroke(); }
  if (f === 'angry') { c.beginPath(); c.moveTo(98, 190); c.lineTo(158, 184); c.stroke(); }
  if (f === 'stare') { c.beginPath(); c.moveTo(104, 184); c.lineTo(152, 184); c.stroke(); }
}));

// ---------- personaje de bloques ----------
export type Hair = 'spiky' | 'bun' | 'long' | 'short' | 'bald' | 'cap';
export type Look = {skin?: string; shirt: string; pants: string; hair: Hair; hairColor?: string; chain?: boolean; collar?: boolean; glasses?: boolean; mop?: boolean; phone?: boolean};
export const Blocky: React.FC<{look: Look; p: [number, number, number]; ry?: number; face?: Face; headY?: number; headX?: number; arm?: number; armL?: number; bob?: number; jump?: number; walk?: number; s?: number}> = ({look, p, ry = 0, face = 'smile', headY = 0, headX = 0, arm = 0, armL = 0, bob = 0, jump = 0, walk = 0, s = 1}) => {
  const skin = look.skin ?? '#f6d7b0', hc = look.hairColor ?? '#3b2412';
  const fmat = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({color: skin, roughness: 0.45});
    const front = new THREE.MeshStandardMaterial({map: faceTex(face), roughness: 0.45});
    return [side, side, side, side, front, side];
  }, [face, skin]);
  const Box: React.FC<{a: [number, number, number]; at: [number, number, number]; c: string; r?: number}> = ({a, at, c, r = 0.7}) => (
    <mesh position={at} geometry={rbox(a)} castShadow receiveShadow><meshStandardMaterial color={c} roughness={r * 0.65} /></mesh>
  );
  return (
    <group position={[p[0], p[1] + bob + jump, p[2]]} rotation={[0, ry, 0]} scale={s}>
      {/* piernas */}
      <group position={[-0.25, 1.0, 0]} rotation={[walk, 0, 0]}><Box a={[0.48, 1.0, 0.5]} at={[0, -0.5, 0]} c={look.pants} /></group>
      <group position={[0.25, 1.0, 0]} rotation={[-walk, 0, 0]}><Box a={[0.48, 1.0, 0.5]} at={[0, -0.5, 0]} c={look.pants} /></group>
      {/* torso */}
      <Box a={[1.0, 1.0, 0.5]} at={[0, 1.5, 0]} c={look.shirt} />
      {look.collar && <Box a={[0.22, 0.16, 0.02]} at={[0, 1.92, 0.26]} c="#ffffff" />}
      {look.chain && <mesh position={[0, 1.72, 0.27]} rotation={[0, 0, 0]}><torusGeometry args={[0.28, 0.045, 8, 24, Math.PI]} /><meshStandardMaterial color="#ffd23f" metalness={0.9} roughness={0.2} /></mesh>}
      {/* brazos (giran en el hombro) */}
      <group position={[-0.75, 1.95, 0]} rotation={[armL, 0, 0]}><Box a={[0.48, 1.0, 0.5]} at={[0, -0.5, 0]} c={look.shirt} /><Box a={[0.46, 0.2, 0.48]} at={[0, -0.92, 0]} c={skin} /></group>
      <group position={[0.75, 1.95, 0]} rotation={[arm, 0, 0]}>
        <Box a={[0.48, 1.0, 0.5]} at={[0, -0.5, 0]} c={look.shirt} /><Box a={[0.46, 0.2, 0.48]} at={[0, -0.92, 0]} c={skin} />
        {look.phone && <Box a={[0.3, 0.5, 0.06]} at={[0, -1.1, 0.28]} c="#111" r={0.2} />}
        {look.mop && <group position={[0, -1.0, 0.1]}><Box a={[0.07, 2.4, 0.07]} at={[0, 0, 0]} c="#8b5a2b" /><Box a={[0.5, 0.2, 0.3]} at={[0, -1.2, 0]} c="#d8d2c0" /></group>}
      </group>
      {/* cabeza */}
      <group position={[0, 2.0, 0]} rotation={[headX, headY, 0]}>
        <mesh position={[0, 0.5, 0]} material={fmat} geometry={rbox([0.92, 0.9, 0.92], 0.34)} castShadow />
        {look.glasses && <Box a={[0.8, 0.16, 0.05]} at={[0, 0.62, 0.47]} c="#0b0b0b" r={0.1} />}
        {look.hair === 'spiky' && [-0.3, -0.1, 0.1, 0.3].map((x, i) => <mesh key={i} position={[x, 1.02 + (i % 2) * 0.05, -0.05]} rotation={[0.3, 0, (x) * 0.8]} castShadow><coneGeometry args={[0.2, 0.55, 4]} /><meshStandardMaterial color={hc} /></mesh>)}
        {look.hair !== 'bald' && look.hair !== 'cap' && <Box a={[0.96, 0.22, 0.96]} at={[0, 0.98, 0]} c={hc} />}
        {look.hair !== 'bald' && look.hair !== 'cap' && <Box a={[0.96, 0.6, 0.2]} at={[0, 0.7, -0.4]} c={hc} />}
        {look.hair === 'bun' && <mesh position={[0, 1.2, -0.15]} castShadow><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color={hc} /></mesh>}
        {look.hair === 'long' && <><Box a={[0.2, 1.1, 0.8]} at={[-0.52, 0.4, -0.05]} c={hc} /><Box a={[0.2, 1.1, 0.8]} at={[0.52, 0.4, -0.05]} c={hc} /><Box a={[0.96, 1.1, 0.2]} at={[0, 0.4, -0.45]} c={hc} /></>}
        {look.hair === 'cap' && <><Box a={[0.96, 0.25, 0.96]} at={[0, 1.04, 0]} c={hc} /><Box a={[0.9, 0.06, 0.4]} at={[0, 0.93, 0.6]} c={hc} /></>}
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

export const World: React.FC<{cam: Cam; sky?: string; children: React.ReactNode}> = ({cam, sky = '#8fd0ff', children}) => (
  <ThreeCanvas width={W} height={H} shadows style={{background: `linear-gradient(${sky}, #e8f6ff)`}}>
    <CamSet cam={cam} />
    <hemisphereLight args={['#ffffff', '#8a7a66', 1.1]} />
    <directionalLight position={[8, 14, 10]} intensity={1.7} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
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
