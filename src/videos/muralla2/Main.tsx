import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Blocky, Look, Face, Cam, mixCam} from '../pueblo/kit';
import {WallWorld, WALL_H, WALL_T, Shoe, Sandwich, Junk, GoldStairs, HighClouds, BREACH_X} from '../muralla/set';
import {SkyIsle, ISLE, ISLE_Y, Photo, Hammer, Bowl, FallingBlanket} from './set2';
import words from './words.json';
import wordsEs from '../murallaes2/words.json';

/** «In this town, there's a wall» (Parte 2): el anciano que construyó la muralla */
type Wd = {text: string; start_ms: number; end_ms: number};
type V3 = [number, number, number];
const WS = words as Wd[];
const LAST = WS[WS.length - 1].end_ms / 1000;
export const MURALLA2_DUR = Math.ceil((LAST + 2.4) * 10) / 10;

const at = (pre: string, n = 1) => { let c = 0; const w = WS.find((x) => x.text.startsWith(pre) && ++c === n); if (!w) throw new Error('falta ' + pre); return w.start_ms / 1000; };
const ex = (word: string, n = 1) => { let c = 0; const w = WS.find((x) => x.text === word && ++c === n); if (!w) throw new Error('falta ' + word); return w.start_ms / 1000; };
const T = {
  andTop: ex('and', 1), so1: ex('So,', 1), one: ex('one', 1), ten: ex('ten'), thousand: ex('a', 3), above: ex('Above'), andOld: ex('and', 2), watching: ex('watching'),
  next: ex('Next'), thud1: ex('Thud.', 1), shoe: ex('A', 1), thud2: ex('Thud.', 2), sandwich: ex('A', 2), youre: ex("You're"), smiled: ex('He', 1), im: ex("I'm"),
  fifty: ex('50'), everybody: ex('Everybody'), so2: ex('So,', 2), started: ex('started'), now: ex('Now,'), other: ex('other', 1), jealous: ex('and', 5),
  then1: ex('Then'), him: ex('Him,'), girl: ex('and', 6), grandma1: ex('Grandma', 1), blanketSky: ex('The', 1), threw: ex('He', 2), every: ex('Every'),
  why: ex('Why'), because: ex('Because'), ran: ex('I', 2), day1: ex('Day', 1), nobody: ex('Nobody'), day2: ex('Day', 2), broke: ex('broke.'), day3: ex('Day', 3), nothing: ex('Nothing.'),
  then2: ex('Then,'), t3: ex('Thud.', 3), t4: ex('Thud.', 4), t5: ex('Thud.', 5), they: ex('They'), andWall: ex('And', 1), same1: ex('Same'), same2: ex('same'), but: ex('But'),
  andDown: ex('And', 2), grandma2: ex('Grandma', 2), dropped: ex('dropped'), in2: ex('In', 2), not: ex('Not'),
};
const FACE_Z = WALL_T / 2;
const BREACH = (t: number) => Math.max(0, Math.min(1.4, (t - T.andWall - 0.25) / 1.1));

// ---------- reparto ----------
const L: Record<string, Look> = {
  me: {shirt: '#b45309', pants: '#57534e', hair: 'swoop', hairColor: '#4a2c14', iris: '#5b3a1e', shoes: '#44403c'},
  old: {shirt: '#7c5c3b', pants: '#44403c', hair: 'short', hairColor: '#f1f5f9', skin: '#e8c4a0', glasses: true, iris: '#475569'},
  oldBlanket: {shirt: '#7c5c3b', pants: '#44403c', hair: 'short', hairColor: '#f1f5f9', skin: '#e8c4a0', glasses: true, iris: '#475569', blanket: '#9f1239'},
  young: {shirt: '#7c5c3b', pants: '#44403c', hair: 'short', hairColor: '#3b2412', iris: '#475569'},
  girl: {shirt: '#e7e5e4', pants: '#57534e', hair: 'long', hairColor: '#3b2412', lashes: true, blanket: '#9f1239'},
  rosa: {shirt: '#a8a29e', pants: '#57534e', hair: 'bun', hairColor: '#e5e7eb', glasses: true, skin: '#e8c4a0', blanket: '#9f1239', lashes: true},
  rosaNo: {shirt: '#a8a29e', pants: '#57534e', hair: 'bun', hairColor: '#e5e7eb', glasses: true, skin: '#e8c4a0', lashes: true},
  sam: {shirt: '#0e7490', pants: '#3f3f46', hair: 'short', hairColor: '#111827', iris: '#16a34a', can: true},
  kid: {shirt: '#65a30d', pants: '#44403c', hair: 'spiky', hairColor: '#7c2d12', iris: '#2563eb'},
};
const NB: Look[] = [
  {shirt: '#78716c', pants: '#44403c', hair: 'short', hairColor: '#3b2412'}, {shirt: '#a16207', pants: '#3f3f46', hair: 'long', hairColor: '#57534e', lashes: true},
  {shirt: '#64748b', pants: '#292524', hair: 'bald', skin: '#c68e5e'}, {shirt: '#9f1239', pants: '#44403c', hair: 'bob', hairColor: '#1c1917', lashes: true},
  {shirt: '#4d7c0f', pants: '#292524', hair: 'swoop', hairColor: '#a16207'}, {shirt: '#57534e', pants: '#78716c', hair: 'short', hairColor: '#e5e7eb', glasses: true},
  {shirt: '#0f766e', pants: '#3f3f46', hair: 'spiky', hairColor: '#111'}, {shirt: '#92400e', pants: '#1f2937', hair: 'long', hairColor: '#111', lashes: true},
];

type Actor = {look: Look; p: V3; ry?: number; face?: Face; arm?: number; armL?: number; walk?: number; headX?: number; headY?: number; s?: number; jump?: number};
type Shot = {cam: Cam; actors: Actor[]; extra?: React.ReactNode; sky?: string; tint?: number; clouds?: boolean; sepia?: boolean; scope?: boolean; grow?: number; isle?: boolean; stairs?: number; night?: boolean};

const face = (p: V3, d = 3, side = 0, h = 2.6, fov = 46, dir = 1): Cam => ({p: [p[0] + side, p[1] + h, p[2] + d * dir], l: [p[0], p[1] + 2.3, p[2]], fov});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const fallY = (t: number, t1: number, y0: number, y1 = 0, d = 1.0) => { const k = (t - (t1 - d)) / d; return k <= 0 ? y0 : k >= 1 ? y1 : y0 + (y1 - y0) * k * k; };
const SKY_DAY = '#8fd0ff', SKY_DAWN = '#fb923c', SKY_HIGH = '#bfe3ff', SKY_NIGHT = '#0f1b3d', SKY_SUNSET = '#f9a86b';

// multitudes: nuestro lado (z>0) y el otro (z<0); push = empujando la muralla
const ourCrowd = (fc: Face, push = 0, hx = 0): Actor[] => [[-6, 12.6], [-3, 12.2], [0, 12.8], [3, 12.3], [6, 12.9], [-4.5, 15.2], [1.5, 15.6], [5, 15.2]]
  .map(([x, z], i) => ({look: NB[i], p: [x, 0, push && z < 14 ? FACE_Z + 1.1 : push ? FACE_Z + 3.4 : z] as V3, ry: Math.PI, face: fc, headX: hx, arm: push ? -1.55 : 0, armL: push ? -1.55 : 0}));
const theirCrowd = (fc: Face, push = 0, hx = 0, arms = 0): Actor[] => [[-6, -12.6], [-3, -12.2], [0, -12.8], [3, -12.3], [6, -12.9], [-4.5, -15.2], [1.5, -15.6], [5, -15.2]]
  .map(([x, z], i) => ({look: NB[(i + 3) % NB.length], p: [x, 0, push && z > -14 ? -FACE_Z - 1.1 : push ? -FACE_Z - 3.4 : z] as V3, ry: 0, face: fc, headX: hx, arm: push ? -1.55 : arms, armL: push ? -1.55 : arms}));

/** en la escalera: peldaño s (0..59) */
export const SX = -30;
const stairP = (s: number): V3 => [SX, WALL_H + 0.55 + s * 2.2, -s * 0.15 + 0.3];
const climber = (t: number, s: number, look: Look = L.me): Actor => { const sw = Math.sin(t * 9); return {look, p: stairP(s), ry: Math.PI, face: 'frown', arm: -2.6 + sw * 0.4, armL: -2.6 - sw * 0.4, walk: sw * 0.3, headX: -0.3}; };

// isla: posiciones
const IY = ISLE_Y;
const P_OLD: V3 = [SX + 3, IY, ISLE[2] + 6.2];
const P_ME_ISLE: V3 = [SX - 1.2, IY, ISLE[2] + 9.5];

const shotAt = (t: number): Shot => {
  const mx = (a: Cam, b: Cam, t0: number, t1: number) => mixCam(a, b, easeOut(ramp(t, t0, t1)));
  const meTop: Actor = {look: L.me, p: [SX + 4.5, WALL_H, 0.5], ry: Math.PI, face: 'shock', headX: -0.6, arm: -0.4};
  // 1. gancho: yo en lo alto de la muralla y la escalera de oro brillando
  if (t < T.andTop) return {sky: SKY_DAWN, stairs: 1, cam: mx({p: [SX + 11, WALL_H + 3.4, 9], l: [SX + 2, WALL_H + 3.5, 0], fov: 52}, {p: [SX + 9.5, WALL_H + 3.6, 7.2], l: [SX + 2.5, WALL_H + 3.2, 0], fov: 48}, 0, T.andTop), actors: [{...meTop, ry: 0.9, face: 'shock', headX: -0.2}]};
  // 2. una escalera de oro (la camara sube por ella)
  if (t < T.so1) return {sky: SKY_DAWN, stairs: 1, clouds: true, cam: mx({p: [SX + 28, WALL_H + 1, 32], l: [SX, WALL_H + 20, -4], fov: 56}, {p: [SX + 34, WALL_H + 40, 60], l: [SX, WALL_H + 75, -8], fov: 58}, T.andTop, T.so1), actors: [meTop]};
  // 3. así que subí
  if (t < T.one) return {sky: SKY_DAWN, stairs: 1, cam: mx({p: [SX + 9, WALL_H + 2.5, 12], l: [SX, WALL_H + 4, 0], fov: 52}, {p: [SX + 8, WALL_H + 3.5, 11], l: [SX, WALL_H + 5.5, 0], fov: 52}, T.so1, T.one), actors: [climber(t, ramp(t, T.so1 + 0.3, T.one) * 1.2)]};
  // 4. un peldaño, diez, mil
  if (t < T.above) {
    if (t < T.ten) { const s = 1 + ramp(t, T.one, T.ten) * 0.6; const p = stairP(s); return {sky: SKY_DAY, stairs: 1, cam: {p: [p[0] + 4.5, p[1] + 2.5, p[2] + 6], l: [p[0], p[1] + 2, p[2]], fov: 48}, actors: [climber(t, s)]}; }
    if (t < T.thousand) { const s = 10 + ramp(t, T.ten, T.thousand) * 0.8; const p = stairP(s); return {sky: SKY_DAY, stairs: 1, cam: {p: [p[0] - 14, p[1] - 4, p[2] + 18], l: [p[0], p[1] + 1, p[2]], fov: 50}, actors: [climber(t, s)]}; }
    const s = 50 + ramp(t, T.thousand, T.above) * 4; const p = stairP(s);
    return {sky: SKY_HIGH, stairs: 1, clouds: true, cam: {p: [p[0] + 16, p[1] + 10, p[2] + 22], l: [p[0], p[1] - 4, p[2]], fov: 55}, actors: [climber(t, s)]};
  }
  // 5. sobre las nubes: una casita
  if (t < T.andOld) return {sky: SKY_HIGH, stairs: 1, clouds: true, isle: true, cam: mx({p: [SX + 30, IY - 8, 40], l: [SX, IY + 2, -20], fov: 50}, {p: [SX + 22, IY + 6, 22], l: [SX - 4, IY + 2, -22], fov: 48}, T.above, T.andOld), actors: [{...climber(t, 59), p: [SX, IY, -8.5], face: 'shock', arm: 0, armL: 0, walk: 0, headX: 0}]};
  // 6. y un anciano con un telescopio, mirando los dos pueblos
  const oldScope: Actor = {look: L.old, p: P_OLD, ry: 0.15, face: 'stare', arm: -1.2, armL: -1.0, headX: 0.35};
  if (t < T.next) {
    if (t < T.watching) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: mx(face(P_OLD, 7, -3, 2.6, 46), face(P_OLD, 5, -2, 2.6, 44), T.andOld, T.watching), actors: [oldScope]};
    return {sky: SKY_HIGH, stairs: 1, cam: mx({p: [-60, 150, 90], l: [0, 0, 10], fov: 58}, {p: [-60, 150, 90], l: [0, 0, -20], fov: 60}, T.watching, T.next), actors: []};
  }
  // 7. a su lado, una montaña de basura
  if (t < T.thud1) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: mx({p: [SX + 16, IY + 4, ISLE[2] + 12], l: [SX + 6, IY + 2, ISLE[2] - 2], fov: 48}, {p: [SX + 13, IY + 3, ISLE[2] + 9], l: [SX + 6, IY + 2.5, ISLE[2] - 2], fov: 46}, T.next, T.thud1), actors: [{...oldScope, ry: 1.0, face: 'smile', arm: 0, armL: 0, headX: 0}]};
  // 8. ¡zas! un zapato a nuestro lado
  if (t < T.thud2) {
    if (t < T.shoe) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: face(P_OLD, 6, 3, 2.8, 46), actors: [{...oldScope, face: 'smug', arm: -2.6 + ramp(t, T.thud1, T.thud1 + 0.2) * 2.2, armL: 0, headX: 0}]};
    return {sky: SKY_DAY, cam: mx({p: [5, 3.2, 5.2], l: [-2, 2, 11], fov: 54}, {p: [4.5, 3, 5.8], l: [-2, 1.6, 11], fov: 52}, T.shoe, T.thud2),
      actors: ourCrowd('shock', 0, -0.3).slice(0, 5), extra: <Shoe at={[-2, fallY(t, T.shoe + 0.5, 30, 0.2, 0.5), 9.5]} rot={[t * 4, t * 3, 0]} />};
  }
  // 9. ¡zas! un sándwich al suyo
  if (t < T.youre) {
    if (t < T.sandwich) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: face(P_OLD, 6, -3, 2.8, 46), actors: [{...oldScope, face: 'smug', arm: 0, armL: -2.6 + ramp(t, T.thud2, T.thud2 + 0.2) * 2.2, headX: 0}]};
    return {sky: SKY_DAY, cam: mx({p: [-5, 3.2, -5.2], l: [2, 2, -11], fov: 54}, {p: [-4.5, 3, -5.8], l: [2, 1.6, -11], fov: 52}, T.sandwich, T.youre),
      actors: theirCrowd('joy', 0, -0.3, -2.0).slice(0, 5), extra: <Sandwich at={[2, fallY(t, T.sandwich + 0.45, 30, 0.2, 0.45), -9.5]} rot={[t * 4, t * 2, 0]} />};
  }
  // 10. «¿eres tú el que tira la basura?»
  const meIsle: Actor = {look: L.me, p: P_ME_ISLE, ry: 2.6, face: 'angry', arm: -0.8};
  if (t < T.smiled) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: mx(face(P_ME_ISLE, 4.5, 1.5, 2.7, 44, -1), face(P_ME_ISLE, 3.4, 1, 2.6, 42, -1), T.youre, T.smiled), actors: [meIsle, {...oldScope, ry: Math.PI - 0.9, headX: 0, arm: 0, armL: 0}]};
  // 11. sonrió: «soy el que construyó la muralla»
  const oldTalk: Actor = {look: L.old, p: P_OLD, ry: -0.6, face: 'smile', headX: 0};
  if (t < T.fifty) return {sky: SKY_HIGH, isle: true, stairs: 1, cam: t < T.im ? face(P_OLD, 4.4, -1.6, 2.6, 44) : mx(face(P_OLD, 3.6, -1.2, 2.5, 42), face(P_OLD, 2.8, -0.8, 2.5, 40), T.im, T.fifty), actors: [{...oldTalk, face: t < T.im ? 'smile' : 'smug'}, meIsle]};
  // 12-14. hace 50 años (sepia): un solo pueblo, todos pobres y rendidos, levanta la muralla
  if (t < T.now) {
    if (t < T.everybody) return {sepia: true, grow: 0, sky: SKY_DAY, cam: mx({p: [-110, 120, 60], l: [0, 0, 0], fov: 50}, {p: [-95, 100, 50], l: [0, 0, 0], fov: 50}, T.fifty, T.everybody), actors: []};
    if (t < T.so2) { const sad: Face = t > ex('everybody') ? 'sad' : 'frown'; return {sepia: true, grow: 0, sky: SKY_DAY, cam: mx({p: [0, 3.2, 5], l: [0, 1.8, 14], fov: 56}, {p: [0, 3.0, 6.5], l: [0, 1.6, 14], fov: 54}, T.everybody, T.so2), actors: ourCrowd(sad, 0, 0.45)}; }
    const g = t < T.started ? easeOut(ramp(t, T.so2, T.started)) : 1;
    return {sepia: true, grow: g, sky: SKY_DAY, cam: mx({p: [30, 12, 23], l: [0, 20, 0], fov: 58}, {p: [28, 18, 23], l: [0, 40, 0], fov: 58}, T.so2, T.now),
      actors: [{look: L.young, p: [3, 0, 9], ry: Math.PI, face: 'frown', arm: -2.0}], extra: t > T.started ? [0, 1, 2, 3].map((i) => <Junk key={i} at={[-6 + i * 5, fallY(t, T.started + 0.6 + i * 0.2, WALL_H + 4, 0, 0.9), 8 + (i % 2) * 2]} s={0.55} k={i} />) : null};
  }
  // 15. cada lado creía que el otro era rico
  if (t < T.jealous) {
    const glow = (z: number) => <mesh position={[0, WALL_H + 6, z]}><sphereGeometry args={[40, 24, 16]} /><meshBasicMaterial color="#fde047" transparent opacity={0.35} /></mesh>;
    if (t < T.other) return {sky: SKY_DAY, cam: mx({p: [3, 3.4, FACE_Z + 3], l: [0, 2.2, 14], fov: 56}, {p: [2.6, 3.2, FACE_Z + 4], l: [0, 2.2, 14], fov: 54}, T.now, T.other), actors: ourCrowd('smile', 0, -0.5), extra: glow(-30)};
    return {sky: SKY_DAY, cam: mx({p: [-3, 3.4, -FACE_Z - 3], l: [0, 2.2, -14], fov: 56}, {p: [-2.6, 3.2, -FACE_Z - 4], l: [0, 2.2, -14], fov: 54}, T.other, T.jealous), actors: theirCrowd('smile', 0, -0.5), extra: glow(30)};
  }
  // 16. y la gente celosa nunca se rinde (miradas decididas)
  if (t < T.then1) return {sky: SKY_DAY, cam: mx({p: [0, 1.4, 6.5], l: [0, 3.2, 15], fov: 54}, {p: [0, 1.6, 7.5], l: [0, 3, 15], fov: 52}, T.jealous, T.then1), actors: ourCrowd('angry', 0, -0.35)};
  // 17. me enseñó una foto vieja
  if (t < T.him) return {sky: SKY_SUNSET, isle: true, stairs: 1, cam: mx({p: [P_OLD[0] - 4, IY + 3.2, P_OLD[2] + 5], l: [P_OLD[0] - 1.5, IY + 2.2, P_OLD[2] + 1], fov: 46}, {p: [P_OLD[0] - 3.4, IY + 3, P_OLD[2] + 4.2], l: [P_OLD[0] - 1.5, IY + 2, P_OLD[2] + 1], fov: 44}, T.then1, T.him),
    actors: [{...oldTalk, ry: -1.0, face: 'sad', arm: -1.2}, {...meIsle, ry: 2.3, face: 'stare', arm: 0}], extra: <Photo at={[P_OLD[0] - 0.9, IY + 2.2, P_OLD[2] + 0.9]} rot={[0, -1.0, 0]} />};
  // 18. él, joven, y una chica con una manta roja (la foto)
  if (t < T.grandma1) {
    const pY: V3 = [-1, 0, 8], pG: V3 = [1, 0, 8];
    return {sepia: true, grow: 0, sky: SKY_DAY, cam: mx({p: [0, 2.6, 13.5], l: [0, 2.2, 8], fov: 44}, {p: [0, 2.5, 12.8], l: [0, 2.2, 8], fov: 42}, T.him, T.grandma1),
      actors: [{look: L.young, p: pY, ry: 0.25, face: 'grin', armL: -0.5}, ...(t > T.girl ? [{look: L.girl, p: pG, ry: -0.25, face: 'joy', arm: -0.5} as Actor] : [])]};
  }
  // 19. la abuela Rosa (hoy)
  const pR: V3 = [-11, 0, 12.4];
  if (t < T.blanketSky) return {sky: SKY_DAY, cam: mx(face(pR, 4.5, 1.2, 2.8, 44, -1), face(pR, 3.4, 0.8, 2.7, 42, -1), T.grandma1, T.blanketSky), actors: [{look: L.rosa, p: pR, ry: Math.PI - 0.15, face: 'smile', arm: -0.5, armL: -0.5}]};
  // 20. ¿la manta que cayó del cielo? la tiró él
  if (t < T.every) {
    const y = fallY(t, T.threw + 0.3, 40, 1.6, 2.2);
    if (t < T.threw) return {sky: SKY_NIGHT, tint: 0.35, cam: mx({p: [pR[0] + 1.5, 2.4, pR[2] - 4.5], l: [pR[0], 10, pR[2] + 6], fov: 58}, {p: [pR[0] + 1.3, 2.4, pR[2] - 4], l: [pR[0], 6, pR[2] + 4], fov: 56}, T.blanketSky, T.threw), actors: [{look: L.rosaNo, p: pR, ry: Math.PI - 0.15, face: 'shock', headX: -0.5}], extra: <FallingBlanket at={[pR[0] + 0.3, y, pR[2] - 0.6]} t={t} />};
    return {sky: SKY_NIGHT, tint: 0.25, isle: true, stairs: 1, cam: face(P_OLD, 4, 1.2, 2.4, 44), actors: [{...oldTalk, face: 'sad', ry: 0.3, arm: -2.2 + ramp(t, T.threw, T.threw + 0.3) * 1.6}]};
  }
  // 21. cada noche la veía dormir bajo ella (vista por el telescopio)
  if (t < T.why) {
    return {sky: SKY_NIGHT, tint: 0.3, scope: true, cam: mx({p: [pR[0], 14, pR[2] + 2], l: [pR[0], 0, pR[2]], fov: 30}, {p: [pR[0], 10, pR[2] + 1.6], l: [pR[0], 0, pR[2]], fov: 30}, T.every, T.why), actors: [],
      extra: <group position={[pR[0], 0.5, pR[2]]} rotation={[-Math.PI / 2, 0, 0]}><Blocky look={L.rosa} p={[0, -1.6, 0]} face="smile" t={0} /></group>};
  }
  // 22. ¿por qué no volviste con ella?
  if (t < T.because) return {sky: SKY_SUNSET, isle: true, stairs: 1, cam: mx(face(P_ME_ISLE, 4, 1.2, 2.7, 44, -1), face(P_ME_ISLE, 3.2, 0.8, 2.6, 42, -1), T.why, T.because), actors: [{...meIsle, face: 'sad', arm: 0}]};
  // 23. porque entonces sabría la verdad
  if (t < T.ran) return {sky: SKY_SUNSET, isle: true, stairs: 1, cam: mx(face(P_OLD, 3.8, -1.2, 2.4, 42), face(P_OLD, 3, -0.8, 2.4, 40), T.because, T.ran), actors: [{...oldTalk, face: 'sad', headX: 0.3}]};
  // 24. bajé corriendo la escalera
  if (t < T.day1) { const s = 55 - ramp(t, T.ran, T.day1) * 30; const p = stairP(s); const sw = Math.sin(t * 12);
    return {sky: SKY_SUNSET, stairs: 1, clouds: true, cam: {p: [p[0] + 9, p[1] - 3, p[2] + 13], l: [p[0], p[1] + 1, p[2]], fov: 50}, actors: [{look: L.me, p, ry: 0, face: 'angry', walk: sw * 0.6, arm: sw * 0.8, armL: -sw * 0.8}]}; }
  // 25. día 1: se lo conté a todos. Nadie me creyó
  const pM: V3 = [0, 0, 8.5];
  if (t < T.day2) {
    if (t < T.nobody) return {sky: SKY_DAY, cam: mx({p: [-3, 3.6, 4.6], l: [0.5, 2.2, 12], fov: 54}, {p: [-2.5, 3.3, 5.4], l: [0.5, 2.2, 12], fov: 52}, T.day1, T.nobody), actors: [{look: L.me, p: pM, ry: 0, face: 'angry', arm: -2.6, armL: -2.4}, ...ourCrowd('stare', 0)]};
    return {sky: SKY_DAY, cam: mx({p: [0, 2.8, 6.5], l: [0, 2.4, 14], fov: 52}, {p: [0, 2.8, 7.5], l: [0, 2.4, 14], fov: 50}, T.nobody, T.day2), actors: ourCrowd('grin', 0).map((a, i) => ({...a, headY: Math.sin(t * 16 + i) * 0.12}))};
  }
  // 26. día 2: Sam y yo, martillo contra la muralla... el martillo se rompió
  if (t < T.day3) {
    const sw = t < T.broke ? Math.abs(Math.sin((t - T.day2) * 7)) : 0;
    const br = t < T.broke ? -1 : Math.min(1, (t - T.broke) * 1.6);
    const pA: V3 = [-1.4, 0, FACE_Z + 2.0], pB: V3 = [1.4, 0, FACE_Z + 2.0];
    return {sky: SKY_DAY, cam: mx({p: [7, 4, FACE_Z + 9], l: [0, 2.4, FACE_Z + 1.5], fov: 48}, {p: [6.2, 3.8, FACE_Z + 8], l: [0, 2.4, FACE_Z + 1.5], fov: 46}, T.day2, T.day3),
      actors: [{look: L.me, p: pA, ry: Math.PI, face: t > T.broke ? 'shock' : 'angry', arm: -2.6 + sw * 1.4}, {look: L.sam, p: pB, ry: Math.PI, face: t > T.broke ? 'shock' : 'frown', arm: -2.6 + sw * 1.4}],
      extra: <><Hammer at={[pA[0] - 0.55, 3.6 - sw * 1.2, pA[2] - 0.6 - sw * 0.5]} rot={[-0.6 - sw * 0.9, 0, 0]} broken={br} /><Hammer at={[pB[0] - 0.55, 3.6 - sw * 1.2, pB[2] - 0.6 - sw * 0.5]} rot={[-0.6 - sw * 0.9, 0, 0]} broken={br} /></>};
  }
  // 27. día 3: todo el pueblo empujó. Nada
  if (t < T.then2) {
    const strain = Math.sin(t * 30) * 0.05;
    if (t < T.nothing) return {sky: SKY_DAY, cam: mx({p: [14, 12, 23], l: [0, 3, FACE_Z], fov: 52}, {p: [12, 9, 21], l: [0, 3, FACE_Z], fov: 52}, T.day3, T.nothing), actors: ourCrowd('angry', 1).map((a) => ({...a, headY: strain}))};
    return {sky: SKY_DAY, cam: {p: [5, 3.6, FACE_Z + 10], l: [0, 2.6, FACE_Z + 1], fov: 50}, actors: ourCrowd('sad', 1)};
  }
  // 28. entonces, desde el otro lado, lo oímos (oreja en la muralla)
  if (t < T.t3) return {sky: SKY_DAY, cam: mx({p: [2.6, 2.6, FACE_Z + 2.2], l: [0, 2.4, FACE_Z + 0.6], fov: 44}, {p: [2.1, 2.5, FACE_Z + 1.8], l: [0, 2.4, FACE_Z + 0.6], fov: 42}, T.then2, T.t3),
    actors: [{look: L.me, p: [0, 0, FACE_Z + 0.75], ry: Math.PI / 2, face: 'shock', headX: 0, headY: 0.2}]};
  // 29. ¡zas! ¡zas! ¡zas! (el otro lado empujando)
  if (t < T.they) {
    const k = t < T.t4 ? 0 : t < T.t5 ? 1 : 2;
    const cams: Cam[] = [{p: [0, 8, -23], l: [0, 3, -FACE_Z], fov: 54}, {p: [7, 3.2, -10], l: [0, 2.6, -FACE_Z - 1], fov: 50}, {p: [-5, 3.6, -FACE_Z - 10], l: [0, 2.6, -FACE_Z - 1], fov: 50}];
    return {sky: SKY_DAY, cam: cams[k], actors: theirCrowd('angry', 1)};
  }
  // 30. ellos también empujaban (vista desde arriba, los dos lados)
  if (t < T.andWall) return {sky: SKY_DAY, cam: mx({p: [-46, 52, 0], l: [0, 2, 0], fov: 50}, {p: [-40, 45, 0], l: [0, 2, 0], fov: 50}, T.they, T.andWall), actors: [...ourCrowd('angry', 1), ...theirCrowd('angry', 1)]};
  // 31. y la muralla cayó
  if (t < T.same1) return {sky: SKY_DAY, cam: mx({p: [38, 22, 23], l: [0, 34, 0], fov: 62}, {p: [42, 26, 23], l: [0, 18, 0], fov: 62}, T.andWall, T.same1),
    actors: [...ourCrowd(t > T.andWall + 0.5 ? 'shock' : 'angry', t < T.andWall + 0.4 ? 1 : 0), ...theirCrowd(t > T.andWall + 0.5 ? 'shock' : 'angry', t < T.andWall + 0.4 ? 1 : 0)]};
  // 32. mismas casas rotas, mismas caras cansadas (cara a cara por el hueco)
  const meet = (fc: Face, arms = 0): Actor[] => [
    ...[-6, -2, 2, 6].map((dx, i): Actor => ({look: NB[i], p: [dx, 0, 13], ry: Math.PI, face: fc, arm: arms, armL: arms})),
    ...[-6, -2, 2, 6].map((dx, i): Actor => ({look: NB[(i + 3) % NB.length], p: [dx + 1, 0, -13], ry: 0, face: fc, arm: arms, armL: arms})),
  ];
  if (t < T.but) {
    if (t < T.same2) return {sky: SKY_DAY, cam: mx({p: [-14, 18, 16], l: [0, 0, 0], fov: 56}, {p: [-12, 16, 14], l: [0, 0, 0], fov: 56}, T.same1, T.same2), actors: meet('stare')};
    return {sky: SKY_DAY, cam: mx({p: [0, 11, -4], l: [0, 2, -15], fov: 52}, {p: [0, 10, -5], l: [0, 2, -15], fov: 50}, T.same2, T.but), actors: meet(t > ex('faces.') ? 'smile' : 'sad')};
  }
  // 33. pero ahora, el doble de manos
  if (t < T.andDown) return {sky: SKY_DAY, cam: mx({p: [0, 24, 24], l: [0, 0, -2], fov: 56}, {p: [0, 20, 21], l: [0, 1, -2], fov: 56}, T.but, T.andDown), actors: meet('joy', -2.7).map((a, i) => ({...a, jump: Math.abs(Math.sin(t * 7 + i)) * 0.4}))};
  // 34. y por la escalera de oro bajó un anciano con una manta roja
  if (t < T.grandma2) { const s = 22 - ramp(t, T.andDown, T.grandma2) * 18; const p = stairP(s); const sw = Math.sin(t * 7);
    return {sky: SKY_DAWN, stairs: 1, clouds: true, cam: mx({p: [p[0] + 9, p[1] + 2, p[2] + 14], l: [p[0], p[1] + 2, p[2]], fov: 50}, {p: [p[0] + 7, p[1] + 2.5, p[2] + 10], l: [p[0], p[1] + 2.2, p[2]], fov: 46}, T.andDown, T.grandma2), actors: [{look: L.oldBlanket, p, ry: 0, face: 'smile', walk: sw * 0.4, arm: -0.6, armL: -0.6}]}; }
  // 35. a la abuela Rosa se le cayó la sopa
  const pR2: V3 = [-3, 0, 9];
  if (t < T.in2) {
    const spill = t > T.dropped + 0.15 ? 1 : 0;
    return {sky: SKY_DAWN, cam: mx(face(pR2, 4.2, 1, 2.8, 44), face(pR2, 3.2, 0.7, 2.7, 42), T.grandma2, T.in2), actors: [{look: L.rosaNo, p: pR2, face: t > T.dropped ? 'shock' : 'smile', arm: t > T.dropped ? -0.2 : -0.9, armL: t > T.dropped ? -0.2 : -0.9}],
      extra: <Bowl at={[pR2[0], spill ? 0.15 : fallY(t, T.dropped + 0.15, 1.35, 0.15, 0.25), pR2[2] + 0.75]} rot={spill ? [1.4, 0, 0.3] : [0, 0, 0]} spill={spill} />};
  }
  // 36. en este pueblo había una muralla...
  if (t < T.not) return {sky: SKY_DAWN, stairs: 1, cam: mx({p: [70, 60, 95], l: [-10, 10, 0], fov: 50}, {p: [62, 54, 85], l: [-10, 12, 0], fov: 50}, T.in2, T.not), actors: [...meet('joy')]};
  // 37. ...ya no (la abuela Rosa y el anciano, juntos)
  const pO: V3 = [-1.2, 0, 9], pRo: V3 = [1.2, 0, 9];
  return {sky: SKY_DAWN, cam: mx({p: [0, 3.2, 16], l: [0, 2.3, 9], fov: 50}, {p: [0, 3.2, 15], l: [0, 2.4, 9], fov: 48}, T.not, MURALLA2_DUR),
    actors: [{look: L.old, p: pO, ry: 0.5, face: 'joy', armL: -0.9}, {look: L.rosa, p: pRo, ry: -0.5, face: 'joy', arm: -0.9}, {look: L.me, p: [-3.8, 0, 10.5], ry: 0.6, face: 'grin'}, {look: L.sam, p: [3.8, 0, 10.5], ry: -0.6, face: 'grin'}]};
};

// ---------- subtítulos: una palabra; "thud" en amarillo grande ----------
const OneWord: React.FC<{t: number; ws: Wd[]}> = ({t, ws}) => {
  const ms = t * 1000;
  const w = ws.find((x, i) => ms >= x.start_ms - 30 && ms < (ws[i + 1] ? Math.min(ws[i + 1].start_ms - 30, x.end_ms + 400) : x.end_ms + 400));
  if (!w) return null;
  const k = easeOut(ramp(t, w.start_ms / 1000 - 0.03, w.start_ms / 1000 + 0.05));
  const txt = w.text.replace(/[,.;!?¿¡"]/g, '').toLowerCase();
  const thud = txt === 'thud' || txt === 'pum';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: thud ? 1080 : 1150, textAlign: 'center', transform: `scale(${(thud ? 1.3 : 0.85) + (thud ? 0.1 : 0.15) * k})`}}>
      <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: thud ? 170 : 104, letterSpacing: 1, color: thud ? '#ffd23f' : '#ecff3d', WebkitTextStroke: '8px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 6px 0 #1c1f00, 0 0 18px rgba(0,0,0,0.45)'}}>{thud ? (txt === 'pum' ? '¡PUM!' : 'THUD!') : txt}</span>
    </div>
  );
};

const Big: React.FC<{text: string; t: number; t0: number; color?: string; top?: number; size?: number}> = ({text, t, t0, color = '#fff', top = 230, size = 120}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: size, color, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', transform: `scale(${1.35 - 0.35 * easeOut(ramp(t, t0, t0 + 0.18))})`}}>{text}</div>
);

export const Muralla2Short: React.FC<{es?: boolean}> = ({es = false}) => {
  loadFonts();
  const tr = (en: string, sp: string) => (es ? sp : en);
  const t = useCurrentFrame() / FPS;
  const sh = shotAt(t);
  const cam: Cam = {p: [sh.cam.p[0] + Math.sin(t * 1.3) * 0.04, sh.cam.p[1] + Math.sin(t * 1.7) * 0.03, sh.cam.p[2]], l: sh.cam.l, fov: sh.cam.fov};
  const breach = t >= T.andWall ? BREACH(t) : 0;
  const cuts = [T.andTop, T.so1, T.one, T.ten, T.thousand, T.above, T.andOld, T.watching, T.next, T.thud1, T.shoe, T.thud2, T.sandwich, T.youre, T.smiled, T.fifty, T.everybody, T.so2, T.now, T.other, T.jealous,
    T.then1, T.him, T.grandma1, T.blanketSky, T.threw, T.every, T.why, T.because, T.ran, T.day1, T.nobody, T.day2, T.day3, T.nothing, T.then2, T.t3, T.t4, T.t5, T.they, T.andWall, T.same1, T.same2, T.but, T.andDown, T.grandma2, T.in2, T.not];
  const punches = [0.02, T.thud1, T.thud2, T.im, T.grandma1, T.broke, T.t3, T.t4, T.t5, T.andWall + 0.4, T.dropped];
  const impacts = [0.02, T.thud1 + 0.05, T.shoe + 0.5, T.thud2, T.broke, T.t3, T.t4, T.t5, T.andWall + 0.4, T.andWall + 0.8];
  const stickers: Sticker[] = [{at: T.next, e: '🗑️', x: 800, y: 520, s: 0.9}, {at: T.im, e: '😱', x: 820, y: 520, s: 0.9}, {at: T.now, e: '💰', x: 800, y: 540, s: 0.9},
    {at: T.grandma1, e: '❤️', x: 820, y: 520, s: 0.9}, {at: T.nobody, e: '😂', x: 800, y: 540, s: 0.9}, {at: T.broke, e: '🔨', x: 820, y: 540, s: 0.9}, {at: T.andWall + 0.4, e: '💥', x: 800, y: 520, s: 1.1}, {at: T.dropped, e: '🥣', x: 820, y: 560, s: 0.9}];
  const scene = (
    <World cam={cam} sky={sh.sky}>
      <WallWorld es={es} breach={breach} grow={sh.grow ?? 1} />
      {sh.clouds && <HighClouds y={WALL_H + 110} />}
      {(sh.stairs ?? 0) > 0 && (sh.grow ?? 1) >= 1 && <group position={[SX, 0, 0]}><GoldStairs k={1} t={t} /></group>}
      {sh.isle && <><HighClouds y={WALL_H + 110} /><group position={[SX, 0, 0]}><SkyIsle t={t} /></group></>}
      {sh.actors.map((a, i) => <Blocky key={i} t={t} ph={i * 1.7} life={1} {...a} />)}
      {sh.extra}
    </World>
  );
  const day = t >= T.day1 && t < T.then2 ? tr('DAY', 'DÍA') + (t < T.day2 ? ' 1' : t < T.day3 ? ' 2' : ' 3') : null;
  const day0 = t < T.day2 ? T.day1 : t < T.day3 ? T.day2 : T.day3;
  const end = t >= T.not + 1.0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(es ? 'murallaes2/mezcla.wav' : 'muralla2/mezcla.wav')} />
      <Dopa t={t} dur={MURALLA2_DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar="#ecff3d">
        <AbsoluteFill>{scene}
          {(sh.tint ?? 0) > 0 && <AbsoluteFill style={{background: '#0b1640', opacity: sh.tint, mixBlendMode: 'multiply'}} />}
          {sh.sepia && <><AbsoluteFill style={{background: '#a8834f', mixBlendMode: 'color', opacity: 0.85}} /><AbsoluteFill style={{background: 'radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(40,25,5,0.6) 100%)'}} /><AbsoluteFill style={{border: '34px solid #f5f0e1', boxShadow: 'inset 0 0 0 4px #d6cdb8'}} /></>}
          {sh.scope && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 420px, #000 432px)'}} />}
          <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - t / 0.1) * 0.6}} />
          {t >= T.andWall + 0.3 && t < T.andWall + 1.0 && <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 0.6 - (t - T.andWall - 0.3) * 1.2)}} />}
        </AbsoluteFill>
      </Dopa>
      {t < T.andTop && <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 92, color: '#ffd84a', WebkitTextStroke: '8px #3b2400', paintOrder: 'stroke fill', transform: `scale(${t < 0.12 ? 1.4 - t * 3.3 : 1})`}}>{tr('PART 2', 'PARTE 2')}</div>}
      {t >= T.fifty && t < T.everybody && <Big text={tr('50 YEARS AGO', 'HACE 50 AÑOS')} t={t} t0={T.fifty} color="#ffe7b0" top={300} size={110} />}
      {t >= T.im && t < T.fifty && <Big text={tr('HE BUILT IT', 'LA HIZO ÉL')} t={t} t0={T.im + 0.4} color="#ecff3d" top={300} size={110} />}
      {day && <Big text={day} t={t} t0={day0} />}
      {!end && <OneWord t={t} ws={es ? (wordsEs as Wd[]) : WS} />}
      {end && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 150, color: '#ffd84a', textAlign: 'center', lineHeight: 0.95, WebkitTextStroke: '12px #3b2400', paintOrder: 'stroke fill', textShadow: '0 12px 0 #3b2400', transform: `scale(${0.5 + 0.5 * easeOut(ramp(t, T.not + 1.0, T.not + 1.3))})`, marginTop: -260}}>
            {tr('THE END', 'FIN')}
          </div>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 70, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', marginTop: 20, textAlign: 'center', opacity: ramp(t, T.not + 1.3, T.not + 1.6)}}>
            {es ? <>¿TÚ habrías contado<br />la verdad? 👇</> : <>would YOU have told<br />the truth? 👇</>}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const Muralla2EsShort: React.FC = () => <Muralla2Short es />;

export const Muralla2Thumb: React.FC<{es?: boolean}> = ({es = false}) => {
  loadFonts();
  const cam: Cam = {p: [34, 16, 23], l: [-4, 22, 0], fov: 62};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam} sky={SKY_DAWN}>
        <WallWorld es={es} breach={0.55} />
        <group position={[SX, 0, 0]}><GoldStairs k={1} t={0.3} /></group>
        {ourCrowd('shock', 0).map((a, i) => <Blocky key={i} {...a} s={1.6} />)}
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 118, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        {es ? <>¿QUIÉN HIZO<br /><span style={{color: '#ecff3d'}}>LA MURALLA?</span></> : <>WHO BUILT<br /><span style={{color: '#ecff3d'}}>THE WALL?</span></>}
      </div>
    </AbsoluteFill>
  );
};

export const Muralla2EsThumb: React.FC = () => <Muralla2Thumb es />;
