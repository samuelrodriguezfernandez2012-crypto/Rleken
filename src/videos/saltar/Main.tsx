import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Blocky, Look, Face, Cam, mixCam} from '../pueblo/kit';
import {Town, Court, JumpPlace, Poof, Cap, Skateboard, Cane, Mug, Dog, PizzaSlice, Trampoline} from '../pueblo/town';
import words from './words.json';

/** «In this town, if your feet leave the ground, you disappear» */
type Wd = {text: string; start_ms: number; end_ms: number};
type V3 = [number, number, number];
const WS = words as Wd[];
const LAST = WS[WS.length - 1].end_ms / 1000;
export const SALTAR_DUR = Math.ceil((LAST + 2.4) * 10) / 10;

const at = (pre: string, n = 1) => { let c = 0; const w = WS.find((x) => x.text.startsWith(pre) && ++c === n); if (!w) throw new Error('falta ' + pre); return w.start_ms / 1000; };
const T = {
  poof0: at('Poof'), nobody: at('Nobody'), stairs: at('There'), basket: at('Basketball'), gym: at('Our'), grandpa: at('Grandpa'), baby: at('And', 1),
  last: at('Last'), sneeze: at('sneezed'), hop: at('hopped'), poofT: at('Poof', 2), hat: at('All'), me: at('And', 2), max: at("I'm"), check: at('check'),
  but: at('But'), yard: at('And', 3), shiny: at('giant'), street: at('whole') - 0.07, covered: at('Mom', 1), leo: at('kid,'), jumped1: at('jumped.'), poofL: at('Poof', 3),
  sip: at('His'), back: at('poof.', 1), landed: at('Leo', 2), where: at('Where'), jplace: at('place,') - 0.2, fountain: at('There\'s'), froze: at('Nobody', 2),
  gpa: at('Then'), gpaJump: at('jumped.', 2), poofG: at('Poof', 4), stone: at('Then', 2), poofS: at('poof.', 2), mom: at('Then', 3),
  poofM: at('Poof', 5), minute: at('One'), checked: at('checked'), meJump: at('jumped.', 3), there: at('Everyone', 2), wasnt: at('But', 2), would: at('Would'),
};

// ---------- reparto (mismo diseño de bloques de la serie) ----------
const L: Record<string, Look> = {
  max: {shirt: '#f8fafc', pants: '#3b5b8c', jeans: true, hair: 'cap', hairColor: '#1d4ed8', capUnder: '#4a2c14', iris: '#5b3a1e', shoes: '#f1f1f1', pattern: 'stripe'},
  mom: {shirt: '#ec4899', pants: '#111827', hair: 'long', hairColor: '#111111', lashes: true, iris: '#7c3a10', shoes: '#be185d'},
  sis: {shirt: '#f9a8d4', pants: '#f472b6', hair: 'bun', hairColor: '#fbbf24', lashes: true, iris: '#2563eb'},
  gpa: {shirt: '#d6d3d1', pattern: 'plaid', pants: '#57534e', hair: 'short', hairColor: '#e5e7eb', glasses: true, skin: '#f0c9a0'},
  stone: {shirt: '#dc2626', pants: '#1f2937', hair: 'bald', skin: '#d4a373', chain: true, shoes: '#f5f5f5'},
  tyler: {shirt: '#16a34a', pants: '#1e3a8a', hair: 'cap', hairColor: '#dc2626', capUnder: '#c2410c', iris: '#16a34a'},
  tylerNoCap: {shirt: '#16a34a', pants: '#1e3a8a', hair: 'short', hairColor: '#c2410c', iris: '#16a34a'},
  leo: {shirt: '#f97316', pants: '#1f2937', hair: 'spiky', hairColor: '#fde047', iris: '#0ea5e9', shoes: '#f5f5f5'},
  leoMom: {shirt: '#7c3aed', pants: '#111111', hair: 'bob', hairColor: '#7c2d12', lashes: true, iris: '#16a34a'},
};
const NB: Look[] = [
  {shirt: '#0ea5e9', pants: '#27272a', hair: 'short', hairColor: '#3b2412'}, {shirt: '#facc15', pants: '#1e3a8a', hair: 'long', hairColor: '#c2410c', lashes: true},
  {shirt: '#14b8a6', pants: '#27272a', hair: 'swoop', hairColor: '#111'}, {shirt: '#f43f5e', pants: '#374151', hair: 'bob', hairColor: '#fde68a', lashes: true},
  {shirt: '#8b5cf6', pants: '#27272a', hair: 'spiky', hairColor: '#111'}, {shirt: '#84cc16', pants: '#1f2937', hair: 'short', hairColor: '#7c2d12'},
];
// gente en la calle mirando el trampolin (de espaldas a la camara del fondo: miran hacia -z)
const CROWD: V3[] = [[-6, 0, 2.2], [-4.4, 0, 3.4], [4.6, 0, 3.2], [6.2, 0, 2.0], [-7.8, 0, 3.6], [7.9, 0, 3.8]];
const PM: Record<string, V3> = {max: [-1.6, 0, 2.6], mom: [-3.0, 0, 2.4], sis: [-3.0, 0, 3.4], gpa: [1.4, 0, 2.6], stone: [2.9, 0, 2.2], leoMom: [3.0, 0, -6.6]};
const TR: V3 = [0, 0, -4.5];

const face = (p: V3, d = 3, side = 0, h = 2.6, fov = 46, dir = 1): Cam => ({p: [p[0] + side, p[1] + h, p[2] + d * dir], l: [p[0], p[1] + 2.45, p[2]], fov});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const jumpY = (t: number, t0: number, h = 3, d = 0.6) => { const k = (t - t0) / d; return k < 0 || k > 1 ? 0 : 4 * h * k * (1 - k); };
const bouncing = (t: number, h = 1.6, per = 0.62) => { const k = (t % per) / per; return 4 * h * k * (1 - k); };

// ---------- subtitulo de una palabra (amarillo, centro) ----------
const OneWord: React.FC<{t: number}> = ({t}) => {
  const ms = t * 1000;
  const w = WS.find((x, i) => ms >= x.start_ms - 30 && ms < (WS[i + 1] ? Math.min(WS[i + 1].start_ms - 30, x.end_ms + 400) : x.end_ms + 400));
  if (!w) return null;
  const k = easeOut(ramp(t, w.start_ms / 1000 - 0.03, w.start_ms / 1000 + 0.05));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`}}>
      <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 104, letterSpacing: 1, color: '#ecff3d', WebkitTextStroke: '8px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 6px 0 #1c1f00, 0 0 18px rgba(0,0,0,0.45)'}}>{w.text.replace(/[,.;!?¿¡]/g, '').toLowerCase()}</span>
    </div>
  );
};

type Actor = {look: Look; p: V3; ry?: number; face?: Face; arm?: number; armL?: number; jump?: number; walk?: number; headX?: number; headY?: number; s?: number; act?: number};
type Shot = {cam: Cam; actors: Actor[]; set: 'town' | 'court' | 'jump'; extra?: React.ReactNode; sky?: string; dip?: number; shine?: number; noTramp?: boolean};

const crowdActors = (t: number, faceC: Face, gone = 0): Actor[] => CROWD.slice(0, CROWD.length - gone).map((p, i) => ({look: NB[i], p, ry: Math.PI, face: faceC, act: 1}));

const shotAt = (t: number): Shot => {
  const W1 = (a: number, b: number) => t >= a && t < b;
  const mx = (a: Cam, b: Cam, t0: number, t1: number) => mixCam(a, b, easeOut(ramp(t, t0, t1)));
  // 1. gancho: alguien bota en el trampolin... y puf
  if (t < T.nobody) {
    const y = t < T.poof0 ? bouncing(t + 0.2, 1.8) : 0;
    const cam = mx({p: [3.5, 2.0, 4.5], l: [0, 2.6, -4.5], fov: 50}, {p: [2.2, 2.2, 2.5], l: [0, 2.8, -4.5], fov: 48}, 0, T.nobody);
    return {set: 'town', cam, dip: y < 0.2 && t < T.poof0 ? 1 - y * 5 : 0, actors: t < T.poof0 ? [{look: L.tyler, p: [TR[0], 1.0 + y, TR[2]], face: 'joy', arm: -2.6, armL: -2.6, act: 1}] : [],
      extra: <><Poof t={t} at={T.poof0} p={[TR[0], 1.0, TR[2]]} s={1.3} />{t >= T.poof0 && <Cap at={[0.4, 1.05, -4.2]} rot={[0, 0.6, 0]} />}</>};
  }
  // 2. la calle: nadie salta, todos caminan con cuidado
  if (t < T.stairs) {
    const k = t - T.nobody;
    return {set: 'town', noTramp: true, cam: mx({p: [3, 10, 9.5], l: [0, 0.5, 0], fov: 50}, {p: [2, 6.5, 8.8], l: [0, 1.2, 0], fov: 50}, T.nobody, T.stairs),
      actors: [
        {look: NB[0], p: [-8 + k * 0.9, 0, -0.6], ry: Math.PI / 2, walk: Math.sin(t * 7) * 0.35, face: 'stare'},
        {look: NB[1], p: [6 - k * 0.9, 0, 6.6], ry: -Math.PI / 2, walk: Math.sin(t * 7 + 1) * 0.35, face: 'stare'},
        {look: NB[2], p: [-3 + k * 0.7, 0, 6.6], ry: Math.PI / 2, walk: Math.sin(t * 7 + 2) * 0.35, face: 'smile'},
        {look: L.gpa, p: [4 - k * 0.4, 0, -0.6], ry: -Math.PI / 2, walk: Math.sin(t * 5) * 0.2, face: 'smile'},
      ]};
  }
  // 3. sin escaleras: rampas
  if (t < T.basket) {
    const k = ramp(t, T.stairs, T.basket);
    return {set: 'town', cam: {p: [-6.5, 2.6, -0.5], l: [-10, 1.6, -6.5], fov: 50},
      actors: [{look: NB[3], p: [-10, lerp(0.05, 0.55, k), lerp(-4.0, -6.8, k)], ry: Math.PI, walk: Math.sin(t * 7) * 0.35, face: 'smile'}]};
  }
  // 4. baloncesto: rodar la pelota
  if (t < T.gym) {
    const k = ramp(t, T.basket, T.gym);
    return {set: 'court', cam: mx({p: [64, 3, 7], l: [60, 1, -4], fov: 50}, {p: [63, 2.6, 5], l: [60, 0.8, -6], fov: 48}, T.basket, T.gym),
      actors: [{look: NB[4], p: [60, 0, 2], ry: Math.PI, face: 'stare', arm: -0.6, armL: -0.6}, {look: NB[5], p: [57.5, 0, 0], ry: Math.PI * 0.8, face: 'smile'}],
      extra: <group position={[0, 0, 0]}><mesh position={[60, 0.42, lerp(1, -9, k)]} rotation={[-k * 25, 0, 0]} castShadow><sphereGeometry args={[0.42, 24, 16]} /><meshStandardMaterial color="#ea580c" /></mesh></group>};
  }
  // 5. Mr. Stone: «posicion avanzada de estar de pie»
  if (t < T.grandpa) {
    return {set: 'court', cam: mx(face([60, 0, -3], 4.2, 1.2, 2.4, 50), face([60, 0, -3], 3.2, 0.6, 2.5, 46), T.gym, T.grandpa),
      actors: [{look: L.stone, p: [60, 0, -3], face: t > T.gym + 1.2 ? 'smug' : 'stare', arm: t > T.gym + 1.4 ? -0.4 : 0, act: 1},
        ...[-2.4, -1.2, 1.2, 2.4].map((x, i): Actor => ({look: NB[i], p: [60 + x, 0, -6], face: 'stare'}))]};
  }
  // 6. el abuelo Joe con baston
  if (t < T.baby) {
    const k = t - T.grandpa;
    const p: V3 = [-4 + k * 0.35, 0, -0.6];
    return {set: 'town', cam: mx(face(p, 4.5, 2, 2.3, 48), face(p, 3.4, 1.2, 2.4, 46), T.grandpa, T.baby),
      actors: [{look: L.gpa, p, ry: 0.6, walk: Math.sin(t * 4) * 0.18, face: 'smile', arm: -0.25}], extra: <Cane at={[p[0] + 0.8, 0, p[2] + 0.4]} rot={[0.1, 0, -0.08]} />};
  }
  // 7. la hermana pegada a un monopatin
  if (t < T.last) {
    const k = t - T.baby;
    const sp: V3 = [-6 + k * 1.1, 0, 6.6];
    return {set: 'town', noTramp: true, cam: mx({p: [sp[0] - 0.6, 1.5, 9.8], l: [sp[0], 0.8, 6.6], fov: 48}, {p: [sp[0] - 0.4, 1.3, 9.0], l: [sp[0], 0.8, 6.6], fov: 46}, T.baby, T.last),
      actors: [{look: L.sis, p: [sp[0], 0.28, sp[2]], ry: Math.PI / 2, s: 0.55, face: t > T.last - 1.4 ? 'joy' : 'smile', arm: -1.0, armL: -1.0}, {look: L.mom, p: [sp[0] + 1.7, 0, sp[2] - 1.3], ry: Math.PI / 2, walk: Math.sin(t * 7) * 0.3, face: 'smile', armL: -0.8}],
      extra: <Skateboard at={[sp[0], 0, sp[2]]} />};
  }
  // 8. Tyler estornuda, da un saltito... puf
  if (t < T.me) {
    const p: V3 = [2, 0, -0.6];
    const sneeze = W1(T.sneeze, T.hop) ? Math.min(1, (t - T.sneeze) / 0.35) : 0;
    const hop = jumpY(t, T.hop, 0.5, 0.4);
    const gone = t >= T.poofT;
    const cam = t < T.hat ? mx(face(p, 4, 0.8, 2.3, 48), face(p, 3.3, 0.4, 2.4, 46), T.last, T.poofT) : mx({p: [p[0] + 0.5, 1.2, p[2] + 2.2], l: [p[0], 0.2, p[2]], fov: 44}, {p: [p[0] + 0.3, 0.9, p[2] + 1.6], l: [p[0], 0.15, p[2]], fov: 42}, T.hat, T.me);
    return {set: 'town', noTramp: true, cam, actors: gone ? [] : [{look: L.tyler, p: [p[0], hop, p[2]], face: sneeze > 0 ? (sneeze < 1 ? 'stare' : 'shock') : 'smile', headX: sneeze < 1 ? -0.35 * sneeze : 0.25, act: 1}],
      extra: <><Poof t={t} at={T.poofT} p={p} />{gone && <Cap at={[p[0], Math.max(0.12, 2.6 - (t - T.poofT) * 9), p[2]]} rot={[0, 0.5, 0]} />}</>};
  }
  // 9. yo: Max, compruebo los cordones 50 veces al dia
  if (t < T.but) {
    const p = PM.max;
    const look = t > T.check ? 0.55 : 0;
    return {set: 'town', noTramp: true, cam: t < T.check ? mx(face(p, 3.4, 0.6, 2.5, 46), face(p, 2.7, 0.3, 2.5, 44), T.me, T.check) : mx({p: [p[0] + 1.3, 1.3, p[2] + 2.4], l: [p[0], 0.6, p[2]], fov: 50}, {p: [p[0] + 1, 1.5, p[2] + 2.0], l: [p[0], 0.8, p[2]], fov: 48}, T.check, T.but),
      actors: [{look: L.max, p, face: t > T.check ? 'stare' : 'smile', headX: look, act: 1}]};
  }
  // 10. llega la familia nueva
  if (t < T.yard) {
    const k = ramp(t, T.but, T.yard);
    return {set: 'town', noTramp: true, cam: {p: [5, 3, 6], l: [0, 1.6, -5], fov: 50},
      actors: [{look: L.leo, p: [lerp(-6, -1.5, k), 0, -0.6], ry: Math.PI / 2 + 0.4, walk: Math.sin(t * 8) * 0.35, face: 'joy', arm: -1.1, armL: -1.1},
        {look: L.leoMom, p: [lerp(-8, -3.5, k), 0, -0.6], ry: Math.PI / 2, walk: Math.sin(t * 8 + 1) * 0.35, face: 'smile', arm: -1.1, armL: -1.1}],
      extra: <><mesh position={[lerp(-6, -1.5, k), 1.5, -0.1]} castShadow><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color="#d6a46b" /></mesh><mesh position={[lerp(-8, -3.5, k), 1.5, -0.1]} castShadow><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color="#c08a52" /></mesh></>};
  }
  // 11. el trampolin gigante y brillante
  if (t < T.street) {
    const sh = t > T.shiny ? 0.6 + 0.4 * Math.sin(t * 12) : 0;
    return {set: 'town', shine: sh, cam: mx({p: [0, 6, 6], l: TR, fov: 52}, {p: [1.5, 3.2, 0], l: [0, 1, -4.5], fov: 50}, T.yard, T.street), actors: []};
  }
  // 12. toda la calle sale a mirar
  if (t < T.covered) {
    const k = ramp(t, T.street, T.covered);
    return {set: 'town', cam: {p: [0, 5.2, -7.1], l: [0, 1.4, 3], fov: 58},
      actors: [...crowdActors(t, 'stare').map((a) => ({...a, p: [a.p[0], 0, a.p[2] + (1 - k) * 3] as V3, walk: k < 1 ? Math.sin(t * 8) * 0.3 : 0})),
        {look: L.max, p: PM.max, ry: Math.PI, face: 'stare'}, {look: L.mom, p: PM.mom, ry: Math.PI, face: 'stare'}, {look: L.sis, p: PM.sis, ry: Math.PI, s: 0.55, face: 'smile'},
        {look: L.gpa, p: PM.gpa, ry: Math.PI, face: 'stare'}, {look: L.stone, p: PM.stone, ry: Math.PI, face: 'stare'}]};
  }
  // 13. mama tapa los ojos a la hermana
  if (t < T.leo) {
    const k = easeOut(ramp(t, T.covered, T.covered + 0.4));
    return {set: 'town', cam: mx({p: [-3.0, 1.8, -0.4], l: [-3.0, 1.5, 2.8], fov: 48}, {p: [-3.0, 1.7, 0.2], l: [-3.0, 1.4, 2.8], fov: 44}, T.covered, T.leo),
      actors: [{look: L.mom, p: PM.mom, ry: Math.PI, face: 'stare', arm: -1.25 * k, armL: -1.25 * k}, {look: L.sis, p: [PM.sis[0], 0, PM.mom[2] - 0.75], ry: Math.PI, s: 0.55, face: k > 0.5 ? 'stare' : 'smile'}]};
  }
  // 14. Leo sube, sonrie... y salta. puf
  if (t < T.sip) {
    const climb = ramp(t, T.leo, T.leo + 1.0);
    const y = t < T.jumped1 ? 0 : jumpY(t, T.jumped1, 2.2, 0.55);
    const gone = t >= T.poofL;
    const p: V3 = [lerp(2.6, 0, climb), climb > 0.5 ? 1.0 : climb * 2, lerp(-3, TR[2], climb)];
    return {set: 'town', dip: t > T.jumped1 - 0.15 && t < T.jumped1 ? 1 : 0, cam: mx({p: [3, 3.0, 2], l: [0, 2.2, -4.5], fov: 50}, {p: [1.8, 3.2, -0.5], l: [0, 3.2, -4.5], fov: 50}, T.leo, T.poofL),
      actors: gone ? [] : [{look: L.leo, p: [p[0], p[1] + y, p[2]], ry: climb < 1 ? -0.8 : 0.4, face: t > T.leo + 1.1 ? 'joy' : 'smile', walk: climb < 1 ? Math.sin(t * 9) * 0.4 : 0, arm: y > 0 ? -2.6 : 0, armL: y > 0 ? -2.6 : 0}],
      extra: <Poof t={t} at={T.poofL} p={[0, 1 + 1.8, TR[2]]} s={1.2} />};
  }
  // 15. su madre, tan tranquila, toma cafe
  if (t < T.back) {
    const sip = Math.max(0, Math.sin((t - T.sip) * 3));
    const p = PM.leoMom;
    return {set: 'town', cam: mx(face(p, 3.2, -0.8, 2.4, 46), face(p, 2.6, -0.4, 2.5, 44), T.sip, T.back),
      actors: [{look: L.leoMom, p, face: 'smug', arm: -1.5 - sip * 0.6, act: 1}], extra: <Mug at={[p[0] + 0.8, 2.15 + sip * 0.35, p[2] + 0.75]} />};
  }
  // 16. diez segundos despues: puf, Leo vuelve con la gorra de Tyler y pizza
  if (t < T.where) {
    const land = ramp(t, T.back + 0.1, T.back + 0.5);
    const p: V3 = [0, 1.0 + (1 - easeOut(land)) * 3, TR[2]];
    return {set: 'town', dip: land >= 1 && t < T.back + 0.75 ? 0.8 : 0, cam: mx({p: [0, 3, 1], l: [0, 2.8, -4.5], fov: 52}, {p: [0, 3.0, -0.8], l: [0, 2.9, -4.5], fov: 48}, T.back, T.where),
      actors: [{look: L.leo, p, face: 'joy', arm: -1.4, armL: -1.4, act: 1}],
      extra: <><Poof t={t} at={T.back} p={[0, 2.6, TR[2]]} s={1.2} />{t > T.back + 0.2 && <><Cap at={[0.85, p[1] + 1.25, p[2] + 0.9]} rot={[0.4, 0, 0]} />{t > T.landed + 1.5 && <PizzaSlice at={[-0.85, p[1] + 1.25, p[2] + 0.95]} s={0.9} />}</>}</>};
  }
  // 17. «¿donde fuiste?» susurro yo
  if (t < T.jplace) {
    return {set: 'town', cam: mx({p: [PM.max[0] + 0.3, 2.5, PM.max[2] - 3.2], l: [PM.max[0], 2.4, PM.max[2]], fov: 46}, {p: [PM.max[0] + 0.2, 2.5, PM.max[2] - 2.5], l: [PM.max[0], 2.45, PM.max[2]], fov: 44}, T.where, T.jplace),
      actors: [{look: L.max, p: PM.max, ry: Math.PI, face: 'shock', act: 1}, {look: L.mom, p: PM.mom, ry: Math.PI, face: 'stare'}]};
  }
  // 18. «el sitio del salto»: Leo lo cuenta (con un destello del sitio en la fuente de pizza)
  if (t < T.froze) {
    if (t >= T.fountain) {
      return {set: 'jump', sky: '#f0abfc', cam: mx({p: [-120, 4, 6], l: [-120, 3, -6], fov: 55}, {p: [-120, 3.5, 3], l: [-120, 3.4, -6], fov: 50}, T.fountain, T.froze), actors: []};
    }
    const p: V3 = [0, 1.0, TR[2]];
    return {set: 'town', cam: mx({p: [0.4, 3.5, -1.5], l: [0, 3.4, -4.5], fov: 46}, {p: [0.2, 3.5, -2.0], l: [0, 3.45, -4.5], fov: 44}, T.jplace, T.fountain),
      actors: [{look: L.leo, p, face: 'joy', arm: -1.4, armL: -1.4, act: 1}], extra: <><Cap at={[0.85, 2.25, -3.6]} rot={[0.4, 0, 0]} /><PizzaSlice at={[-0.85, 2.25, -3.55]} s={0.9} /></>};
  }
  // 19. nadie se mueve... el abuelo suelta el baston y salta. puf. luego Mr. Stone, luego mama, luego todos
  if (t < T.minute) {
    const crowdGone = t >= T.poofM ? Math.min(6, Math.floor((t - T.poofM) / 0.2) + 1) : 0;
    const gpaGone = t >= T.poofG, stoneGone = t >= T.poofS, momGone = t >= T.poofM;
    const yG = jumpY(t, T.gpaJump, 1.4, 0.4), yS = jumpY(t, T.poofS - 0.4, 1.4, 0.4), yM = jumpY(t, T.poofM - 0.4, 1.4, 0.4);
    let cam: Cam = {p: [0, 5.2, -7.1], l: [0, 1.4, 3], fov: 58};
    if (W1(T.gpa, T.stone)) cam = face(PM.gpa, -3.6, 0.6, 2.2, 50, 1);
    else if (W1(T.stone, T.mom)) cam = face(PM.stone, -3.4, -0.5, 2.3, 50, 1);
    else if (W1(T.mom, T.poofM + 0.15)) cam = face(PM.mom, -3.4, 0.6, 2.2, 50, 1);
    const crowdPoofs = CROWD.map((p, i) => <Poof key={i} t={t} at={T.poofM + 0.2 * (CROWD.length - 1 - i)} p={p} />);
    return {set: 'town', cam,
      actors: [...crowdActors(t, 'stare', crowdGone), {look: L.max, p: PM.max, ry: Math.PI, face: t > T.gpa ? 'shock' : 'stare'},
        ...(momGone ? [] : [{look: L.mom, p: [PM.mom[0], yM, PM.mom[2]] as V3, ry: Math.PI, face: (t > T.mom ? 'joy' : 'stare') as Face, arm: yM > 0 ? -2.5 : 0, armL: yM > 0 ? -2.5 : 0}]),
        ...(momGone ? [] : [{look: L.sis, p: PM.sis, ry: Math.PI, s: 0.55, face: 'smile' as Face}]),
        ...(gpaGone ? [] : [{look: L.gpa, p: [PM.gpa[0], yG, PM.gpa[2]] as V3, ry: Math.PI, face: (t > T.gpa ? 'joy' : 'stare') as Face, arm: yG > 0 ? -2.5 : 0, armL: yG > 0 ? -2.5 : 0}]),
        ...(stoneGone ? [] : [{look: L.stone, p: [PM.stone[0], yS, PM.stone[2]] as V3, ry: Math.PI, face: (t > T.stone ? 'grin' : 'stare') as Face, arm: yS > 0 ? -2.5 : 0, armL: yS > 0 ? -2.5 : 0}]),
        {look: L.leo, p: [0, 1.0, TR[2]], face: 'joy'}],
      extra: <>
        {t < T.gpaJump + 0.1 ? <Cane at={[PM.gpa[0] + 0.75, 0, PM.gpa[2] - 0.3]} rot={[t > T.gpa + 0.5 ? Math.min(1.5, (t - T.gpa - 0.5) * 6) : 0, 0, 0]} /> : <Cane at={[PM.gpa[0] + 0.75, 0.05, PM.gpa[2] - 0.3]} rot={[1.5, 0, 0]} />}
        <Poof t={t} at={T.poofG} p={[PM.gpa[0], 0.6, PM.gpa[2]]} /><Poof t={t} at={T.poofS} p={[PM.stone[0], 0.6, PM.stone[2]]} /><Poof t={t} at={T.poofM} p={[PM.mom[0], 0.6, PM.mom[2]]} />
        <Poof t={t} at={T.poofM + 0.05} p={[PM.sis[0], 0, PM.sis[2]]} s={0.6} />{crowdPoofs}</>};
  }
  // 20. un minuto despues: solo yo y el trampolin
  if (t < T.checked) {
    return {set: 'town', cam: mx({p: [8, 10, 14], l: [0, 1, -1], fov: 50}, {p: [3, 4, 8], l: [-0.5, 1.6, 0], fov: 48}, T.minute, T.checked),
      actors: [{look: L.max, p: PM.max, ry: Math.PI + 0.3, face: 'sad', act: 1}], extra: <Cane at={[PM.gpa[0] + 0.75, 0.05, PM.gpa[2] - 0.3]} rot={[1.5, 0, 0]} />};
  }
  // 21. miro mis cordones 51 veces... y salto
  if (t < T.there) {
    const lookDown = t < T.meJump - 0.4 ? 0.55 * Math.abs(Math.sin((t - T.checked) * 5)) : 0;
    const y = jumpY(t, T.meJump, 2.2, 0.5);
    const gone = t >= T.meJump + 0.3;
    const p: V3 = t < T.meJump - 0.4 ? PM.max : [0, 1.0, TR[2]];
    const cam = t < T.meJump - 0.4 ? mx({p: [PM.max[0] + 0.3, 2.5, PM.max[2] + 2.8], l: [PM.max[0], 2.3, PM.max[2]], fov: 46}, {p: [PM.max[0] + 0.2, 2.3, PM.max[2] + 2.2], l: [PM.max[0], 2.1, PM.max[2]], fov: 44}, T.checked, T.meJump)
      : {p: [0, 2.0, 1.5] as V3, l: [0, 3.5, -4.5] as V3, fov: 54};
    return {set: 'town', cam, actors: gone ? [] : [{look: L.max, p: [p[0], p[1] + y, p[2]], ry: t < T.meJump - 0.4 ? 0 : 0, face: y > 0 ? 'shock' : 'stare', headX: lookDown, arm: y > 0 ? -2.6 : 0, armL: y > 0 ? -2.6 : 0}],
      extra: <Poof t={t} at={T.meJump + 0.3} p={[0, 2.4, TR[2]]} s={1.2} />};
  }
  // 22. el sitio del salto: todos estan ahi
  const J = (x: number, z: number): V3 => [-120 + x, 0, z];
  const all: Actor[] = [
    {look: L.tylerNoCap, p: J(-3, 0), face: 'joy', arm: -2.4, armL: -2.4}, {look: L.gpa, p: J(3, 0.5), face: 'joy', arm: -2.3}, {look: L.mom, p: J(-5.5, 2), face: 'joy', ry: 0.3},
    {look: L.sis, p: J(-4.4, 3), s: 0.55, face: 'joy'}, {look: L.stone, p: J(5.6, 2.2), face: 'grin', ry: -0.3}, ...NB.map((l, i): Actor => ({look: l, p: J(-8 + i * 3.2, -2.5 + (i % 2) * 1.2), face: 'joy'})),
  ];
  if (t < T.wasnt) {
    return {set: 'jump', sky: '#f0abfc', cam: mx({p: [-120, 5, 12], l: [-120, 2, -2], fov: 52}, {p: [-120, 3.4, 8.5], l: [-120, 2.4, -2], fov: 50}, T.there, T.wasnt),
      actors: [...all, {look: L.max, p: J(0, 4), ry: Math.PI, face: 'joy'}, {look: L.leo, p: J(1.6, 4.2), ry: Math.PI, face: 'smile'}], extra: <Dog at={J(1.4, 1.5)} ry={0.4} />};
  }
  // 23. pero Leo no sonreia... ya no queda nadie para saltar de vuelta
  const pL = J(1.6, 4.2);
  const cam = t < T.would ? mx(face(pL, 3.0, 0.3, 2.5, 46), {p: [-120, 22, 30], l: [-120, 0, 0], fov: 50}, T.wasnt + 0.8, T.would + 0.3) : {p: [-120, 22, 30] as V3, l: [-120, 0, 0] as V3, fov: 50};
  return {set: 'jump', sky: '#c084fc', cam, actors: [...all, {look: L.max, p: J(0, 4), ry: 0, face: 'shock'}, {look: L.leo, p: pL, ry: 0, face: t > T.wasnt + 0.3 ? 'sad' : 'smile', act: 1}], extra: <Dog at={J(1.4, 1.5)} ry={0.4} />};
};

export const SaltarShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const sh = shotAt(t);
  // micro-zoom lento y algo de camara en mano (sin sacudidas)
  const cam: Cam = {p: [sh.cam.p[0] + Math.sin(t * 1.3) * 0.03, sh.cam.p[1] + Math.sin(t * 1.7) * 0.02, sh.cam.p[2]], l: sh.cam.l, fov: sh.cam.fov};
  const cuts = [T.poof0, T.nobody, T.stairs, T.basket, T.gym, T.grandpa, T.baby, T.last, T.hat, T.me, T.check, T.but, T.yard, T.street, T.covered, T.leo, T.sip, T.back, T.where, T.jplace, T.fountain, T.froze, T.gpa, T.stone, T.mom, T.poofM + 0.15, T.minute, T.checked, T.meJump - 0.4, T.there, T.wasnt];
  const punches = [0.02, T.poof0, T.poofT, T.poofL, T.back, T.poofG, T.poofS, T.poofM, T.meJump + 0.3];
  const impacts = [T.poof0, T.poofL, T.meJump + 0.3];
  const stickers: Sticker[] = [{at: T.sneeze + 0.2, e: '🤧', x: 800, y: 520, s: 0.8}, {at: T.shiny, e: '✨', x: 820, y: 560, s: 0.9}, {at: T.fountain, e: '🍕', x: 800, y: 520, s: 0.9}, {at: T.wasnt + 0.4, e: '😰', x: 800, y: 560, s: 0.8}];
  const scene = (
    <World cam={cam} sky={sh.sky}>
      {sh.set === 'town' && <Town noTramp={sh.noTramp} dip={sh.dip} shine={sh.shine} />}
      {sh.set === 'court' && <><Town noTramp /><Court ballX={999} /></>}
      {sh.set === 'jump' && <JumpPlace t={t} />}
      {sh.actors.map((a, i) => <Blocky key={i} t={t} ph={i * 1.7} life={1} {...a} />)}
      {sh.extra}
    </World>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('saltar/mezcla.wav')} />
      <Dopa t={t} dur={SALTAR_DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar="#ecff3d">
        <AbsoluteFill>{scene}
          <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - t / 0.1) * 0.7}} />
        </AbsoluteFill>
      </Dopa>
      {t < T.nobody && <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 84, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', transform: `scale(${t < 0.12 ? 1.4 - t * 3.3 : 1})`}}>IN THIS TOWN…</div>}
      {t < T.would && <OneWord t={t} />}
      {t >= T.would && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 110, color: '#ecff3d', textAlign: 'center', lineHeight: 1.0, WebkitTextStroke: '9px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 8px 0 #1c1f00', transform: `scale(${0.6 + 0.4 * easeOut(ramp(t, T.would, T.would + 0.25))})`, marginTop: -260}}>
            would you<br />jump? 👇
          </div>
          <div style={{fontSize: 170, marginTop: 30, transform: `translateY(${Math.abs(Math.sin(t * 6)) * 40}px)`}}>👇</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const SaltarThumb: React.FC = () => {
  loadFonts();
  const cam: Cam = {p: [2.2, 2.6, 2.2], l: [0, 3.2, -4.5], fov: 50};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam}>
        <Town dip={0} />
        <Blocky look={L.leo} p={[0, 2.6, TR[2]]} face="joy" arm={-2.6} armL={-2.6} />
        <Poof t={0.2} at={0} p={[0.9, 2.2, TR[2] + 0.3]} s={0.7} />
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 120, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        IF YOU JUMP,<br /><span style={{color: '#ecff3d'}}>YOU VANISH</span>
      </div>
    </AbsoluteFill>
  );
};
