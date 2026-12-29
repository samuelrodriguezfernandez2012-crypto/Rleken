import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Blocky, Look, Face, Cam, mixCam} from '../pueblo/kit';
import {Bx} from '../pueblo/town';
import {Hachi, Dog, Station, Room, Bag, Office, Street, News, Pedestal, Graves, Uni, Hall, V3} from './set';
import words from './words.json';

/** «Hachi»: historia real en 3D de bloques. El perro que esperó casi 10 años a su dueño (Tokio, 1924-1935) */
type Wd = {text: string; start_ms: number; end_ms: number};
const WS = words as Wd[];
const LAST = WS[WS.length - 1].end_ms / 1000;
export const HACHIKO_DUR = Math.ceil((LAST + 2.8) * 10) / 10;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, '');
const w = (word: string, n = 1) => { let c = 0; const x = WS.find((v) => norm(v.text) === word && ++c === n); if (!x) throw new Error('falta ' + word + n); return x.start_ms / 1000 - 0.03; };

const PROF: Look = {shirt: '#f8fafc', pants: '#57534e', jacket: '#78716c', hair: 'bald', fedora: '#78716c', stache: '#4b4540', iris: '#5b3a1e'};
const PROF0: Look = {...PROF, fedora: undefined, hair: 'short', hairColor: '#4b4540'};
const BRONZE: Look = {skin: '#a87845', shirt: '#9a6a38', pants: '#835729', jacket: '#8f6030', hair: 'bald', fedora: '#8f6030', stache: '#6b4420', shoes: '#6b4420', iris: '#6b4420'};
const NB: Look[] = [
  {shirt: '#1d4ed8', pants: '#1f2937', hair: 'short', hairColor: '#111'}, {shirt: '#db2777', pants: '#be185d', hair: 'bun', hairColor: '#111', lashes: true},
  {shirt: '#15803d', pants: '#334155', hair: 'cap', hairColor: '#15803d', capUnder: '#111'}, {shirt: '#7c3aed', pants: '#6d28d9', hair: 'bob', hairColor: '#1c1917', lashes: true},
  {shirt: '#ea580c', pants: '#44403c', hair: 'spiky', hairColor: '#111'}, {shirt: '#0891b2', pants: '#1e3a5f', hair: 'short', hairColor: '#e5e7eb', glasses: true},
];
const KID: Look = {shirt: '#facc15', pants: '#2563eb', hair: 'bob', hairColor: '#111', lashes: true};

type Actor = {look: Look; p: V3; ry?: number; face?: Face; arm?: number; armL?: number; walk?: number; headX?: number; headY?: number; s?: number; jump?: number};
type Shot = {cam: Cam; set: React.ReactNode; actors?: Actor[]; dogs?: Dog[]; extra?: React.ReactNode; sky?: string; night?: boolean; warm?: boolean};
const SKY = '#7cc8ff', SKYA = '#ffc78a', SKYS = '#b7d3ee', DAWN = '#ffb07c';
const S = 0.75; // tamaño de Hachi adulto
const H0: V3 = [0.2, 0, -0.4];
const mx = (a: Cam, b: Cam, t: number, t0: number, t1: number): Cam => {
  // encaje rapido (3 fotogramas) + empuje lento
  const c = mixCam(a, b, ramp(t, t0, t1)); const k = 1 - easeOut(ramp(t, t0, t0 + 0.1));
  return {...c, fov: (c.fov ?? 45) * (1 + 0.1 * k)};
};
const trainIn = (t: number, t0: number, d = 1.0, from = 26, to = -5) => from + (to - from) * easeOut(ramp(t, t0, t0 + d));
const wk = (t: number, sp = 12) => Math.sin(t * sp) * 0.6;
// planos de estación
const WIDE: Cam = {p: [-4.6, 2.9, 8.2], l: [0.9, 1.9, -2], fov: 48}, WIDE2: Cam = {p: [-3.9, 2.6, 7.0], l: [0.8, 1.75, -2], fov: 46};
const MID: Cam = {p: [-1.6, 1.7, 5.2], l: [0.2, 1.25, -0.4], fov: 42}, MID2: Cam = {p: [-1.3, 1.6, 4.3], l: [0.2, 1.25, -0.4], fov: 41};
const CLOSE: Cam = {p: [0.7, 1.6, 2.9], l: [0.25, 1.4, -0.2], fov: 40}, CLOSE2: Cam = {p: [0.6, 1.55, 2.4], l: [0.25, 1.4, -0.2], fov: 38};

const shotAt = (t: number): Shot => {
  const sit = (o: Partial<Dog> = {}): Dog => ({p: H0, s: S, ry: 0.35, ...o});
  // --- GANCHO ---
  if (t < w('misma')) return {sky: SKYS, cam: mx({p: [-2.6, 1.7, 6.2], l: [0.5, 1.7, -1.6], fov: 50}, {p: [-2, 1.6, 4.9], l: [0.4, 1.6, -1.2], fov: 47}, t, -0.1, 1), set: <Station t={t} season="snow" trainX={trainIn(t, -0.55, 1.3, 26, -4)} />, dogs: [sit({ry: 0.2, headY: 0.25, old: true})]};
  if (t < w('casi')) return {sky: SKY, cam: mx(WIDE, WIDE2, t, w('misma'), w('casi')), set: <Station t={t} season="spring" />, dogs: [sit()]};
  if (t < w('años')) return {sky: SKYA, cam: mx(MID, MID2, t, w('casi'), w('años')), set: <Station t={t} season="autumn" />, dogs: [sit({headY: 0.3})]};
  if (t < w('y')) return {sky: SKYS, cam: mx(MID, MID2, t, w('años'), w('y')), set: <Station t={t} season="snow" />, dogs: [sit({old: true, sad: true})]};
  if (t < w('su')) return {sky: SKYS, cam: mx(CLOSE, CLOSE2, t, w('y'), w('su')), set: <Station t={t} season="snow" />, dogs: [sit({old: true, sad: true, headY: Math.sin(t * 2) * 0.25})]};
  if (t < w('es')) return {sky: SKYS, cam: mx({p: [1.6, 3, 8.5], l: [0.3, 1.8, -3], fov: 50}, {p: [1.4, 2.7, 7.4], l: [0.3, 1.8, -3], fov: 48}, t, w('su'), w('es')), set: <Station t={t} season="snow" trainX={-5 - 16 * ramp(t, w('su'), w('es') + 0.6) ** 1.6} />, dogs: [sit({ry: Math.PI - 0.3, old: true})]};
  if (t < w('tokio')) return {sky: SKY, cam: mx({p: [-1.2, 1.8, 4.9], l: [0.2, 1.7, -0.4], fov: 44}, {p: [-0.9, 1.7, 4.2], l: [0.2, 1.7, -0.4], fov: 42}, t, w('es'), w('tokio')), set: <Station t={t} season="spring" />, dogs: [sit({wag: 1, ry: 0})]};
  // --- 1924 ---
  if (t < w('un')) { const k = ramp(t, w('tokio'), w('un')); return {sky: SKY, cam: mx({p: [-2.5, 4.4, 14], l: [0, 2.8, 0], fov: 50}, {p: [-1.8, 3.6, 11.5], l: [0, 2.4, 0], fov: 48}, t, w('tokio'), w('un')), set: <Street />, actors: [{look: PROF, p: [-2.4 + 3.6 * k, 0, 2.6], ry: 1.0, walk: wk(t, 10), arm: -0.9, armL: -0.9}], extra: <group scale={0.55}><Bag at={[(-2.4 + 3.6 * k + 0.65) / 0.55, 1.5 / 0.55, 3.15 / 0.55]} /></group>}; }
  if (t < w('llegó')) { const pop = easeOut(ramp(t, w('cachorro'), w('cachorro') + 0.3)); return {sky: '#ffe9c4', cam: mx({p: [0.5, 3.2, 8.8], l: [-0.35, 1.8, 0.6], fov: 48}, {p: [0.3, 2.8, 7.4], l: [-0.3, 1.7, 0.8], fov: 47}, t, w('un'), w('llegó')), set: <Room />, actors: [{look: PROF0, p: [-1.5, 0, 0.6], ry: 0.75, face: t > w('cachorro') ? 'shock' : 'smile', arm: -0.8, armL: t > w('cachorro') ? -1.6 : -0.8, headX: 0.25}], dogs: pop > 0 ? [{p: [0.7, 0.1 + 0.85 * pop, 1.2], s: 0.5, puppy: true, ry: -0.25, collar: false, sad: true}] : [], extra: <Bag at={[0.7, 0, 1.2]} />}; }
  const pup: V3 = [0.6, 0.15, 1.8];
  if (t < w('pero')) return {sky: '#ffe9c4', cam: mx({p: [1.2, 3.0, 8.4], l: [-0.35, 1.7, 0.8], fov: 48}, {p: [1.3, 2.2, 6.2], l: [0.1, 1.2, 1.3], fov: 46}, t, w('llegó'), w('pero')), set: <Room />, actors: [{look: PROF0, p: [-1.4, 0, 0.7], ry: 0.8, face: 'sad', headX: 0.35}], dogs: [{p: pup, s: 0.55, puppy: true, pose: 'lie', ry: 0.5, collar: false, closed: true, headX: 0.3}], extra: <Bx a={[1.7, 0.16, 1.9]} at={[0.65, 0.1, 1.85]} c="#93c5fd" r={0.07} rough={1} />};
  if (t < w('hasta')) { const k = ramp(t, w('cuidó'), w('meses')); return {sky: '#ffe9c4', cam: mx({p: [0.5, 2.9, 8.8], l: [-0.35, 1.7, 0.8], fov: 47}, {p: [0.4, 2.6, 7.8], l: [-0.3, 1.6, 1], fov: 46}, t, w('pero'), w('hasta')), set: <Room />, actors: [{look: PROF0, p: [-1.3, 0, 1], ry: 0.9, face: 'joy', arm: -0.9 - 0.3 * Math.sin(t * 6), headX: 0.2}], dogs: [{p: pup, s: 0.55, puppy: true, pose: k > 0.5 ? 'stand' : 'sit', ry: -0.5, collar: false, wag: k}], extra: <><Bx a={[1.7, 0.16, 1.9]} at={[0.65, 0.1, 1.85]} c="#93c5fd" r={0.07} rough={1} /><group position={[-0.25, 0.2, 2.5]}><Bx a={[0.8, 0.3, 0.8]} at={[0, 0, 0]} c="#ef4444" r={0.12} /><Bx a={[0.62, 0.1, 0.62]} at={[0, 0.15, 0]} c="#fff" r={0.04} /></group></>}; }
  if (t < w('lo', 3)) return {night: true, cam: mx({p: [-1.0, 4.4, 8.2], l: [-0.5, 2.1, -1.5], fov: 50}, {p: [-0.8, 3.6, 6.4], l: [-0.4, 1.7, -1.5], fov: 50}, t, w('hasta'), w('lo', 3)), set: <Room />, dogs: [{p: [-0.3, 0.06, -0.9], s: 0.62, puppy: true, pose: 'lie', ry: 0.35, closed: true, collar: false}],
    extra: <><pointLight position={[2, 5, 3]} intensity={40} distance={16} color="#ffd98a" /><group position={[1.5, 2.95, -2]} rotation={[0, Math.PI / 2, 0]}><group rotation={[-Math.PI / 2, 0, 0]}><Blocky look={PROF0} p={[0, 0, 0]} face="joy" s={0.95} /></group></group><Bx a={[3.4, 0.6, 3.0]} at={[0.95, 3.1, -2]} c="#3b82f6" r={0.25} rough={1} /></>};
  if (t < w('desde')) return {sky: SKY, cam: mx({p: [0.5, 2.0, 5.2], l: [0, 1.9, 0], fov: 42}, {p: [0.3, 1.8, 4.4], l: [0, 1.8, 0], fov: 40}, t, w('lo', 3), w('desde')), set: <group position={[0, 0, -3]}><Street /></group>, dogs: [{p: [0, 0, 0], s: S, ry: 0.15, wag: 1}]};
  // --- cada tarde ---
  if (t < w('hachi', 2)) { const x = -2.5 + 4.4 * ramp(t, w('desde'), w('hachi', 2)); return {sky: SKY, cam: mx({p: [x * 0.6 + 1.6, 2.8, 11], l: [x * 0.7, 1.9, 1], fov: 46}, {p: [x * 0.6 + 1.6, 2.4, 9.6], l: [x * 0.7, 1.7, 1], fov: 45}, t, w('desde'), w('hachi', 2)), set: <Street />, dogs: [{p: [x, Math.abs(Math.sin(t * 12)) * 0.12, 3], s: S, ry: 1.15, pose: 'stand', walk: wk(t, 14), wag: 1}]}; }
  if (t < w('chuchú')) return {sky: SKY, cam: mx(WIDE, WIDE2, t, w('hachi', 2), w('chuchú')), set: <Station t={t} season="spring" />, dogs: [sit({ry: 0.7, wag: 0.7})]};
  if (t < w('y', 2)) return {sky: SKY, cam: mx({p: [-4.6, 2.2, 5.6], l: [1.6, 2.1, -2.6], fov: 52}, {p: [-4.0, 2.0, 5.0], l: [1.5, 2.1, -2.6], fov: 50}, t, w('chuchú'), w('y', 2)), set: <Station t={t} season="spring" trainX={trainIn(t, w('chuchú') - 0.15, 1.3)} />, dogs: [sit({ry: 0.9, wag: 1, pose: 'stand', p: [-0.2, Math.abs(Math.sin(t * 13)) * 0.18, -0.2]})]};
  const meet = (t0: number, season: 'spring' | 'autumn' | 'snow', sky: string, cam: [Cam, Cam], t1: number): Shot => { const k = easeOut(ramp(t, t0, t0 + 0.4)); return {sky, cam: mx(cam[0], cam[1], t, t0, t1), set: <Station t={t} season={season} trainX={-5} moving={false} />, actors: [{look: PROF, p: [1.1, 0, -1.2 + 0.4 * k], ry: -0.7, face: 'joy', arm: -1.0, armL: -1.2, headX: 0.15}], dogs: [{p: [-0.35, 0.3 * k + Math.abs(Math.sin(t * 9)) * 0.12, 0.05], s: S, ry: 1.7, pose: 'stand', tilt: 0, wag: 1.3, headX: -0.35, headY: -0.5}]}; };
  const M1: [Cam, Cam] = [{p: [-1.2, 2.7, 7.2], l: [0.4, 1.9, -0.6], fov: 46}, {p: [-0.9, 2.4, 5.9], l: [0.4, 1.8, -0.6], fov: 44}];
  if (t < w('todos')) return meet(w('y', 2), 'spring', SKY, M1, w('todos'));
  if (t < w('días')) return meet(w('todos') - 0.3, 'autumn', SKYA, M1, w('días'));
  if (t < w('hasta', 2)) return meet(w('días') - 0.3, 'snow', SKYS, M1, w('hasta', 2));
  // --- 21 de mayo de 1925 ---
  if (t < w('de', 5)) return {sky: SKY, cam: mx({p: [-3.2, 3.2, 9], l: [0.4, 2.3, -1.4], fov: 48}, {p: [-2.6, 2.8, 7.4], l: [0.3, 2, -1.2], fov: 46}, t, w('hasta', 2), w('de', 5)), set: <Station t={t} season="summer" />, dogs: [sit({ry: 0.6, wag: 0.8})]};
  if (t < w('chuchú', 2)) return {sky: SKY, cam: mx(MID, MID2, t, w('de', 5), w('chuchú', 2)), set: <Station t={t} season="summer" />, dogs: [sit({ry: 0.5, wag: 0.8, headY: 0.4})]};
  if (t < w('bajó')) return {sky: SKY, cam: mx({p: [-4.6, 2.2, 5.6], l: [1.6, 2.1, -2.6], fov: 52}, {p: [-4.0, 2.0, 5.0], l: [1.5, 2.1, -2.6], fov: 50}, t, w('chuchú', 2), w('bajó')), set: <Station t={t} season="summer" trainX={trainIn(t, w('chuchú', 2) - 0.15, 1.3)} />, dogs: [sit({ry: 0.9, wag: 1, pose: 'stand', p: [-0.2, 0, -0.2]})]};
  if (t < w('menos')) { const k = ramp(t, w('bajó'), w('menos') + 0.4); return {sky: SKY, cam: mx({p: [0.6, 3.1, 8.6], l: [0.2, 1.7, -1], fov: 48}, {p: [0.5, 2.8, 7.6], l: [0.2, 1.6, -1], fov: 46}, t, w('bajó'), w('menos')), set: <Station t={t} season="summer" trainX={-5} moving={false} />, dogs: [sit({p: [0, 0, 0.8], ry: Math.PI - 0.6, pose: 'stand', headY: Math.sin(t * 7) * 0.7})],
    actors: NB.map((look, i) => ({look, p: [[-1.7, 1.8, -2.7, 2.9, -1.1, 1.2][i], 0, -2.6 + k * 5 - (i % 3) * 1.1] as V3, ry: [-0.2, 0.2, -0.3, 0.3, 0, 0.1][i], walk: wk(t + i, 11), face: 'smile' as Face}))}; }
  if (t < w('el', 6)) return {sky: SKY, cam: mx({p: [2.2, 3.4, 9], l: [0, 1.8, -2], fov: 48}, {p: [2, 3.0, 7.8], l: [0, 1.6, -1.6], fov: 47}, t, w('menos'), w('el', 6)), set: <Station t={t} season="summer" trainX={-5} moving={false} />, dogs: [sit({ry: Math.PI - 0.5})]};
  if (t < w('pero', 2)) return {sky: '#ffe2b0', cam: mx({p: [0.8, 3.6, 7.2], l: [0, 2.4, -0.5], fov: 46}, {p: [0.2, 3.1, 5.2], l: [-0.3, 2.2, -0.2], fov: 44}, t, w('el', 6), w('pero', 2)), set: <Office />};
  if (t < w('lo', 4)) return {sky: SKYA, cam: mx(CLOSE, CLOSE2, t, w('pero', 2), w('lo', 4)), set: <Station t={t} season="summer" />, dogs: [sit({sad: t > w('explicarle', 2), ry: 0.2, headY: Math.sin(t * 2.6) * 0.45, headX: -0.05})]};
  // --- otras casas ---
  if (t < w('y', 3)) { const x = -2 + 2.4 * ramp(t, w('lo', 4), w('y', 3)); return {sky: SKY, cam: mx({p: [-1, 3.6, 12], l: [-0.4, 2.2, 0], fov: 46}, {p: [-0.8, 3.2, 10.6], l: [-0.2, 2.1, 0], fov: 45}, t, w('lo', 4), w('y', 3)), set: <Street />, actors: [{look: NB[0], p: [x + 1.2, 0, 2.6], ry: 1.2, walk: wk(t, 10), headY: -0.6}], dogs: [{p: [x - 0.6, 0, 3.1], s: S, ry: 1.2, pose: 'stand', walk: wk(t, 10), sad: true, headY: -0.7}]}; }
  if (t < w('y', 4)) return {sky: SKYA, cam: mx({p: [9, 3.4, 11.5], l: [8, 2.1, 0], fov: 46}, {p: [8.8, 3, 10], l: [8, 2, 0], fov: 45}, t, w('y', 3), w('y', 4)), set: <Street />, actors: [{look: NB[1], p: [9.2, 0, 1.4], ry: -0.5, face: 'smile', arm: -1}], dogs: [{p: [7.5, 0, 2.6], s: S, ry: 0.5, sad: true, headY: -0.5}]};
  if (t < w('a', 6)) { const x = -3 + 6 * ramp(t, w('y', 4), w('a', 6)); return {sky: SKYA, cam: mx({p: [x * 0.7 + 2, 1.8, 9], l: [x * 0.8, 1.6, 2], fov: 46}, {p: [x * 0.7 + 2, 1.7, 8.2], l: [x * 0.8, 1.5, 2], fov: 45}, t, w('y', 4), w('a', 6)), set: <Street />, dogs: [{p: [x, Math.abs(Math.sin(t * 15)) * 0.35, 3], s: S, ry: 1.3, pose: 'stand', walk: Math.sin(t * 15) * 1.0}]}; }
  if (t < w('1')) return {sky: SKYA, cam: mx(WIDE, WIDE2, t, w('a', 6), w('1')), set: <Station t={t} season="summer" />, dogs: [sit({ry: 0.7})]};
  // --- años ---
  const yr = (a: number, c: number, n: number, e: number, season: 'autumn' | 'snow', sky: string, who: Look): Shot => {
    if (t < c) return {sky, cam: mx(MID, MID2, t, a, c), set: <Station t={t} season={season} />, dogs: [sit({ry: 0.5, headY: 0.3, old: season === 'snow'})]};
    if (t < n) return {sky, cam: mx({p: [-4.6, 2.2, 5.6], l: [1.6, 2.1, -2.6], fov: 52}, {p: [-4.0, 2.0, 5.0], l: [1.5, 2.1, -2.6], fov: 50}, t, c, n), set: <Station t={t} season={season} trainX={trainIn(t, c - 0.15, 1.0)} />, dogs: [sit({ry: 0.9, pose: 'stand', p: [-0.2, 0, -0.2], wag: 0.6, old: season === 'snow'})]};
    return {sky, cam: mx({p: [0.2, 2.5, 6.6], l: [0.2, 1.7, -0.8], fov: 46}, {p: [0.2, 2.3, 5.8], l: [0.2, 1.6, -0.8], fov: 44}, t, n, e), set: <Station t={t} season={season} trainX={-5} moving={false} />, actors: [{look: who, p: [1.3, 0, -1.6 + ramp(t, n, e + 0.5) * 1.6], ry: 0.2, walk: wk(t, 10)}], dogs: [sit({p: [-0.4, 0, 0.6], ry: 0.4, sad: true, old: season === 'snow', headX: 0.15})]};
  };
  if (t < w('3')) return yr(w('1'), w('chuchú', 3), w('no', 2), w('3'), 'autumn', SKYA, NB[0]);
  if (t < w('la', 4)) return yr(w('3'), w('chuchú', 4), w('no', 3), w('la', 4), 'snow', SKYS, NB[5]);
  // --- lo trataban mal ---
  if (t < w('le')) return {sky: SKY, cam: mx({p: [0.4, 3, 8.2], l: [0, 1.9, -0.6], fov: 46}, {p: [0.3, 2.7, 7.2], l: [0, 1.8, -0.6], fov: 44}, t, w('la', 4), w('le')), set: <Station t={t} season="summer" />, dogs: [sit({p: [0, 0, 0.9], ry: 0, sad: true, old: true})], actors: [{look: NB[0], p: [-1.8, 0, -0.5], ry: 0.8, face: 'angry', headX: 0.15, arm: -1.2}, {look: NB[3], p: [1.8, 0, -0.5], ry: -0.8, face: 'angry', headX: 0.15}, {look: NB[4], p: [0.1, 0, -1.7], face: 'frown', headX: 0.2}]};
  if (t < w('le', 2)) { const k = ramp(t, w('patadas'), w('patadas') + 0.2); return {sky: SKY, cam: mx({p: [0, 2.6, 9], l: [0, 1.8, 0], fov: 46}, {p: [0, 2.4, 8], l: [0, 1.7, 0], fov: 46}, t, w('le'), w('le', 2)), set: <Station t={t} season="summer" />, actors: [{look: NB[0], p: [-1.35, 0, 0], ry: 1.2, face: 'angry', walk: 0.9 * k, arm: 0.4}], dogs: [{p: [0.35 + 0.45 * easeOut(k), Math.sin(k * Math.PI) * 0.25, 0.3], s: S, ry: 1.0, pose: 'stand', sad: true, old: true, headX: 0.3, closed: k > 0}]}; }
  if (t < w('le', 3)) { const k = ramp(t, w('tiraban'), w('agua') + 0.25); return {sky: SKY, cam: mx({p: [0, 2.8, 8.4], l: [-0.1, 1.9, 0], fov: 46}, {p: [0, 2.6, 7.6], l: [-0.1, 1.8, 0], fov: 46}, t, w('le', 2), w('le', 3)), set: <Station t={t} season="summer" />, actors: [{look: NB[2], p: [-1.6, 0, -0.2], ry: 1.1, face: 'angry', arm: -1.5, armL: -1.5}], dogs: [{p: [1.0, 0, 0.3], s: S, ry: -0.3, sad: true, old: true, closed: k > 0.5, headX: 0.25}],
    extra: <><group position={[-0.55, 2.2, 0.35]} rotation={[0, 0, -0.4 - 1.2 * k]}><mesh><cylinderGeometry args={[0.42, 0.32, 0.7, 20]} /><meshStandardMaterial color="#a16207" /></mesh></group>{Array.from({length: 40}, (_, i) => { const q = Math.max(0, Math.min(1, k * 1.7 - (i % 10) * 0.08)); return q <= 0 || q >= 1 ? null : <mesh key={i} position={[-0.2 + q * 1.3 + Math.sin(i * 7) * 0.3, 2.3 + q * 0.9 - q * q * 2.4 + Math.cos(i * 5) * 0.3, 0.9 + Math.sin(i * 3) * 0.35]}><sphereGeometry args={[0.1 + (i % 3) * 0.04, 10, 8]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.85} roughness={0.1} /></mesh>; })}</>}; }
  if (t < w('y', 5)) return {sky: SKY, cam: mx(CLOSE, CLOSE2, t, w('le', 3), w('y', 5)), set: <Station t={t} season="summer" />, dogs: [sit({ry: 0.1, sad: true, paint: t > w('pintaban'), old: true})]};
  if (t < w('hasta', 3)) return {sky: DAWN, cam: mx(WIDE, WIDE2, t, w('y', 5), w('hasta', 3)), set: <Station t={t} season="summer" />, dogs: [(() => { const k = ramp(t, w('y', 5), w('volvía', 3)); return k < 1 ? {p: [-1.6 + 1.8 * k, 0, 0.8 - 1.2 * k] as V3, s: S, ry: 1.9, pose: 'stand' as const, walk: wk(t), paint: true, old: true} : sit({paint: true, old: true, ry: 0.4}); })()]};
  // --- famoso ---
  if (t < w('contó')) return {sky: SKY, cam: mx({p: [0, 2.6, 8], l: [0, 2.3, 0], fov: 46}, {p: [0, 2.6, 7.2], l: [0, 2.3, 0], fov: 45}, t, w('hasta', 3), w('contó')), set: <Station t={t} season="spring" />, extra: (() => { const k = easeOut(ramp(t, w('hasta', 3), w('hasta', 3) + 0.6)); return <News at={[0, 2.7, 1.6]} rot={[0, (1 - k) * 9, (1 - k) * 2]} s={0.12 + 0.62 * k} />; })()};
  if (t < w('y', 6)) return {sky: SKY, cam: mx({p: [0.3, 3, 9.6], l: [0.1, 2, 0], fov: 46}, {p: [0.3, 2.8, 8.4], l: [0.1, 1.9, 0], fov: 45}, t, w('contó'), w('y', 6)), set: <Station t={t} season="spring" />, actors: [{look: NB[5], p: [-1.5, 0, -0.4], ry: 0.5, face: 'shock', arm: -1.2, armL: -1.2, headX: 0.2}, {look: NB[1], p: [1.7, 0, -0.8], ry: -0.7, face: 'sad', arm: -2.0}], dogs: [sit({p: [0.5, 0, 0.8], ry: 0.2, old: true})], extra: <News at={[-1.1, 1.45, 0.6]} rot={[-0.5, 0.5 + Math.PI, 0]} s={0.42} />};
  const fan = (t0: number): Actor[] => [...NB, KID].map((look, i) => ({look, p: ([[-1.7, 0, 0.1], [1.8, 0, 0], [-2.6, 0, -1.3], [2.8, 0, -1.4], [-0.9, 0, -1.8], [1.0, 0, -1.9], [-1.0, 0, 1.4]] as V3[])[i], s: i === 6 ? 0.65 : 1, ry: [0.7, -0.7, 0.6, -0.6, 0.2, -0.2, 0.9][i], face: 'joy' as Face, arm: i % 2 ? -2.6 : -0.6, armL: i % 3 ? -0.5 : -2.6, jump: Math.max(0, Math.sin((t - t0) * 7 + i)) * 0.12}));
  if (t < w('le', 4)) return {sky: SKY, cam: mx({p: [0.4, 4, 10.5], l: [0, 2, -0.5], fov: 48}, {p: [0.3, 3.4, 9], l: [0, 1.9, -0.5], fov: 46}, t, w('y', 6), w('le', 4)), set: <Station t={t} season="spring" />, actors: fan(w('y', 6)), dogs: [sit({p: [0.2, 0, 0.6], ry: 0, old: true, wag: 0.5})]};
  if (t < w('le', 5)) return {sky: SKY, cam: mx({p: [0.2, 2.3, 6.4], l: [0.1, 1.2, 0.4], fov: 46}, {p: [0.2, 2.1, 5.6], l: [0.1, 1.1, 0.4], fov: 45}, t, w('le', 4), w('le', 5)), set: <Station t={t} season="spring" />, actors: [{look: KID, p: [-1.3, 0, 0.4], s: 0.7, ry: 0.8, face: 'joy', arm: -1.1}, {look: NB[1], p: [1.7, 0, -0.2], ry: -0.7, face: 'joy', arm: -1}], dogs: [sit({p: [0.2, 0, 0], ry: 0, old: true, headX: 0.15})], extra: <>{[-0.55, 0.25, 1.05].map((x, i) => <group key={x} position={[x, 0.2, 1.5 + (i % 2) * 0.25]} scale={easeOut(ramp(t, w('le', 4) + i * 0.12, w('le', 4) + 0.2 + i * 0.12)) + 0.001}><Bx a={[0.72, 0.3, 0.72]} at={[0, 0, 0]} c={['#ef4444', '#2563eb', '#16a34a'][i]} r={0.12} /><Bx a={[0.5, 0.26, 0.5]} at={[0, 0.2, 0]} c={['#fff', '#b45309', '#fda4af'][i]} r={0.12} /></group>)}</>};
  const statue = <><Pedestal at={[1.3, 0, -1.0]} hh={2} w={1.9} /><Hachi t={0} p={[1.3, 2, -1.0]} s={0.9} bronze ry={-0.15} old /></>;
  if (t < w('pero', 3)) return {sky: SKY, cam: mx({p: [-0.4, 3.2, 9.2], l: [0.5, 2.3, -0.5], fov: 47}, {p: [-0.2, 2.9, 7.8], l: [0.5, 2.2, -0.5], fov: 46}, t, w('le', 5), w('pero', 3)), set: <Station t={t} season="spring" />, extra: statue, dogs: [sit({p: [-0.7, 0, 0.7], ry: 0.3, old: true})]};
  if (t < w('quería', 2)) return {sky: SKY, cam: mx({p: [-1.6, 2.3, 7], l: [0.1, 1.9, -0.2], fov: 46}, {p: [-1.4, 2.0, 6], l: [-0.1, 1.7, -0.1], fov: 45}, t, w('pero', 3), w('quería', 2)), set: <Station t={t} season="spring" />, extra: statue, dogs: [sit({p: [-0.7, 0, 0.7], ry: -0.5, headY: -0.35 * ramp(t, w('no', 4), w('no', 4) + 0.3), sad: true, old: true})]};
  if (t < w('una', 5)) return {...meet(w('quería', 2) - 0.6, 'spring', SKYA, M1, w('una', 5)), warm: true};
  // --- la despedida ---
  if (t < w('ya')) { const x = -1.8 + 1.8 * ramp(t, w('una', 5), w('ya')); return {night: true, cam: mx(WIDE, WIDE2, t, w('una', 5), w('ya')), set: <Station t={t} season="snow" night />, dogs: [{p: [x, 0, 0.6], s: S, ry: 1.2, pose: 'stand', walk: wk(t, 5) * 0.6, sad: true, old: true, headX: 0.2}]}; }
  if (t < w('recorrió')) return {night: true, cam: mx(CLOSE, CLOSE2, t, w('ya'), w('recorrió')), set: <Station t={t} season="snow" night />, dogs: [sit({pose: 'sit', ry: 0.25, sad: true, old: true, headX: 0.12})], extra: <pointLight position={[1.5, 2.6, 3]} intensity={14} distance={9} color="#ffd98a" />};
  if (t < w('como')) { const seg = t < w('salas') ? 0 : t < w('una', 6) ? 1 : t < w('una', 7) ? 2 : 3; const a = [w('recorrió'), w('salas'), w('una', 6), w('una', 7)][seg], b = [w('salas'), w('una', 6), w('una', 7), w('como')][seg]; const z = [1.5, -4, -10, -16][seg] - 1.6 * ramp(t, a, b); const d = seg % 2 ? -1 : 1;
    return {night: true, cam: mx({p: [d * -1.3, 2.6, z + 7.5], l: [d * 0.55, 1.7, z - 1], fov: 50}, {p: [d * -1.0, 2.3, z + 6.6], l: [d * 0.65, 1.6, z - 1], fov: 46}, t, a, b), set: <Hall />, dogs: [{p: [d * 0.9, 0, z], s: S, ry: d * 1.9, pose: 'stand', walk: wk(t, 6) * 0.6, headY: d * -0.5, sad: true, old: true}]}; }
  if (t < w('por', 3)) return {night: true, cam: mx({p: [0.6, 2.2, 6.2], l: [0, 1.4, 0], fov: 46}, {p: [0.4, 1.9, 5.0], l: [0, 1.3, 0], fov: 44}, t, w('como'), w('por', 3)), set: <Hall />, dogs: [{p: [0, 0, 0.4], s: S, ry: 0.5, pose: 'stand', headY: -0.35, sad: true, old: true}]};
  const flowers = <>{[[-0.7, 1.1], [-0.2, 1.4], [0.4, 1.2], [0.9, 1.5], [0.1, 0.8]].map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation={[0.9, i, 0]}><Bx a={[0.06, 0.7, 0.06]} at={[0, 0.3, 0]} c="#15803d" r={0.02} /><Bx a={[0.3, 0.3, 0.3]} at={[0, 0.7, 0]} c={['#f43f5e', '#fde047', '#fff', '#f9a8d4', '#a78bfa'][i]} r={0.14} /></group>)}</>;
  if (t < w('había', 2)) return {sky: DAWN, cam: mx({p: [0.3, 3.4, 8.6], l: [0.1, 1.7, -0.4], fov: 47}, {p: [0.2, 3, 7.2], l: [0.1, 1.4, 0], fov: 45}, t, w('por', 3), w('había', 2)), set: <Station t={t} season="snow" />, actors: [{look: NB[0], p: [-1.5, 0, -0.6], ry: 0.5, face: 'sad', headX: 0.4}, {look: NB[1], p: [1.5, 0, -0.6], ry: -0.5, face: 'sad', headX: 0.4}, {look: KID, p: [0, 0, -1.2], s: 0.7, face: 'sad', headX: 0.3}], extra: <>{flowers}<Bx a={[0.7, 0.14, 0.7]} at={[0.1, 0.1, 0.35]} c="#dc2626" r={0.06} /><Bx a={[0.46, 0.18, 0.46]} at={[0.1, 0.11, 0.35]} c="#f8fbff" r={0.05} /></>};
  if (t < w('y', 7)) { const s2 = t < w('casi', 2) ? 'spring' : t < w('10', 2) ? 'summer' : t < w('años', 3) ? 'autumn' : 'snow'; return {sky: {spring: SKY, summer: SKY, autumn: SKYA, snow: SKYS}[s2], cam: mx(WIDE, WIDE2, t, w('había', 2), w('y', 7)), set: <Station t={t} season={s2 as 'spring'} />, dogs: [sit({ry: 0.5, headY: 0.2, old: s2 !== 'spring', sad: s2 === 'snow'})]}; }
  if (t < w('hoy')) return {...meet(w('y', 7) - 0.6, 'spring', SKYA, M1, w('hoy')), warm: true};
  if (t < w('en', 5)) return {sky: SKY, cam: mx({p: [-1.6, 3.8, 11], l: [0.2, 2.2, 0], fov: 46}, {p: [-0.6, 2.6, 7.2], l: [0.2, 1.7, 0], fov: 45}, t, w('hoy'), w('en', 5)), set: <Graves t={t} />};
  // --- 2015 ---
  const jumpStatue = <><Pedestal at={[0, 0, 0]} hh={1.1} w={3.6} txt="2015" /><Blocky look={BRONZE} p={[0.75, 1.1, 0]} ry={-1.0} face="joy" arm={-1.2} armL={-1.2} headX={0.25} /><group position={[-0.85, 1.12, 0.25]} rotation={[0, 0, 0.75]}><Hachi t={0} p={[0, 0, 0]} s={0.78} ry={1.45} pose="stand" bronze headX={0.1} walk={-0.35} /></group></>;
  if (t < w('hizo', 2)) return {sky: SKY, cam: mx({p: [-3, 5.4, 17], l: [0, 5, -6], fov: 52}, {p: [-2.4, 4.6, 14], l: [0, 4.2, -4], fov: 50}, t, w('en', 5), w('hizo', 2)), set: <Uni t={t} />, extra: <><Pedestal at={[0, 0, 0]} hh={1.1} w={3.6} txt="2015" /><Bx a={[3.7, 3.9, 2.6]} at={[0, 2.95, 0]} c="#ffffff" r={0.5} rough={1} /></>, actors: [{look: KID, p: [-2.8, 0, 2.4], ry: 2.6, s: 0.7}, {look: NB[5], p: [2.9, 0, 2.4], ry: 3.7}]};
  if (t < w('en', 6)) return {sky: SKY, cam: mx({p: [0.6, 3.6, 9.6], l: [0, 2.6, 0], fov: 47}, {p: [0.4, 3.4, 8.6], l: [0, 2.6, 0], fov: 46}, t, w('hizo', 2), w('en', 6)), set: <Uni t={t} />, extra: <>{jumpStatue}<Bx a={[3.7, 3.9, 2.6]} at={[0, 2.95 + 9 * ramp(t, w('hizo', 2), w('hizo', 2) + 0.5) ** 1.5, 0]} c="#ffffff" r={0.5} rough={1} /></>};
  if (t < w('y', 8)) return {sky: SKY, cam: mx({p: [-1.8, 3.4, 8], l: [0.1, 2.7, 0], fov: 45}, {p: [-1.5, 3.4, 6.8], l: [0.15, 2.8, 0], fov: 44}, t, w('en', 6), w('y', 8)), set: <Uni t={t} />, extra: jumpStatue};
  if (t < w('chuchú', 5)) return {sky: SKY, cam: mx({p: [1.6, 3, 7.4], l: [-0.1, 2.7, 0], fov: 46}, {p: [1.2, 2.8, 6], l: [-0.1, 2.7, 0], fov: 44}, t, w('y', 8), w('chuchú', 5)), set: <Uni t={t} />, extra: jumpStatue};
  // --- esta vez, sí era él ---
  if (t < w('esta', 2)) return {warm: true, sky: SKYA, cam: mx({p: [-4.6, 2.2, 5.6], l: [1.6, 2.1, -2.6], fov: 52}, {p: [-4.0, 2.0, 5.0], l: [1.5, 2.1, -2.6], fov: 50}, t, w('chuchú', 5), w('esta', 2)), set: <Station t={t} season="spring" trainX={trainIn(t, w('chuchú', 5) - 0.15, 0.9)} />, dogs: [sit({ry: 0.9, wag: 1, pose: 'stand', p: [-0.2, 0, -0.2]})]};
  const k = easeOut(ramp(t, w('sí') - 0.1, w('sí') + 0.35)), hop = Math.abs(Math.sin(Math.max(0, t - w('sí') - 0.35) * 5)) * 0.08;
  return {warm: true, sky: SKYA, cam: mx({p: [-1.3, 3, 8.4], l: [0.3, 1.8, -0.8], fov: 46}, {p: [-0.9, 2.6, 7], l: [0.3, 1.5, -0.6], fov: 45}, t, w('esta', 2), HACHIKO_DUR), set: <Station t={t} season="spring" trainX={-5} moving={false} />, actors: [{look: PROF, p: [1.0, 0, -1.4 + 0.5 * k], ry: -0.75, face: 'joy', arm: -1.2, armL: -1.3, headX: 0.2}],
    extra: k > 0.05 ? <group position={[-1.7 + 1.25 * k, 0.02 + Math.sin(k * Math.PI) * 0.4 + hop, 0.1 - 0.25 * k]} rotation={[0, 0.45, 0.72 * k]}><Hachi t={t} p={[0, 0, 0]} s={S} ry={1.4} pose="stand" wag={1.4} walk={0.4} headX={0.1} /></group> : <Hachi t={t} p={[-1.7, 0, 0.1]} s={S} ry={1.4} pose="stand" wag={1} headY={-0.5} />};
};

const OneWord: React.FC<{t: number}> = ({t}) => {
  const ms = t * 1000;
  const x = WS.find((v, i) => ms >= v.start_ms - 30 && ms < (WS[i + 1] ? Math.min(WS[i + 1].start_ms - 30, v.end_ms + 400) : v.end_ms + 400));
  if (!x) return null;
  const txt = x.text.replace(/[,.;!?¿¡"]/g, '').toLowerCase(); const chu = txt === 'chuchú';
  const k = easeOut(ramp(t, x.start_ms / 1000 - 0.03, x.start_ms / 1000 + 0.12));
  return <div style={{position: 'absolute', left: 0, right: 0, top: chu ? 1290 : 1350, textAlign: 'center', transform: chu ? `scale(${1.35 - 0.35 * k}) rotate(${Math.sin(t * 30) * 2}deg)` : undefined}}><span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: chu ? 176 : txt.length > 11 ? 96 : 116, color: chu ? '#ffd23f' : '#fff', WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', textShadow: '0 7px 0 #111, 0 0 20px rgba(0,0,0,0.45)'}}>{chu ? '¡CHU CHU!' : txt === 'hachi' ? 'Hachi' : txt}</span></div>;
};
const Big: React.FC<{text: React.ReactNode; t: number; a: number; b: number; color?: string; size?: number; top?: number}> = ({text, t, a, b, color = '#fff', size = 130, top = 230}) => t < a || t >= b ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', lineHeight: 1, fontFamily: 'Baloo', fontWeight: 800, fontSize: size, color, WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', textShadow: '0 10px 0 #111', transform: `scale(${1.3 - 0.3 * easeOut(ramp(t, a, a + 0.15))})`}}>{text}</div>
);

const Scene: React.FC<{sh: Shot; t: number}> = ({sh, t}) => (
  <World cam={sh.cam} sky={sh.sky} night={sh.night}>
    {sh.set}
    {(sh.actors ?? []).map((a, i) => <Blocky key={i} t={t} ph={i * 1.7} life={1} {...a} />)}
    {(sh.dogs ?? []).map((d, i) => <Hachi key={'d' + i} t={t} {...d} />)}
    {sh.extra}
  </World>
);

export const HachikoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const sh = shotAt(t);
  const chu = [1, 2, 3, 4, 5].map((n) => w('chuchú', n));
  const cuts = [w('misma'), w('su'), w('tokio'), w('un'), w('desde'), w('todos'), w('hasta', 2), w('menos'), w('el', 6), w('lo', 4), w('1'), w('3'), w('la', 4), w('hasta', 3), w('una', 5), w('por', 3), w('hoy'), w('en', 5), w('esta', 2)];
  const punches = [0.02, w('10'), ...chu, w('cachorro'), w('famoso'), w('dueño', 2), w('sí')];
  const impacts = [0.02, chu[0], chu[1], w('menos'), w('patadas'), w('agua')];
  const stickers: Sticker[] = [{at: w('cachorro'), e: '🥺', x: 790, y: 470, s: 0.8}, {at: w('estaba'), e: '❤️', x: 790, y: 470, s: 0.8}, {at: w('él', 3), e: '💔', x: 790, y: 470, s: 0.8, dur: 0.6}, {at: w('él', 4), e: '💔', x: 790, y: 470, s: 0.8, dur: 0.6}, {at: w('famoso'), e: '📸', x: 790, y: 470, s: 0.8}, {at: w('sí'), e: '❤️', x: 790, y: 500, s: 0.9, dur: 1.2}];
  const fin = LAST + 0.5;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('hachiko/mezcla.wav')} />
      <Dopa t={t} dur={HACHIKO_DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar="#ffd23f">
        <Scene sh={sh} t={t} />
        {sh.warm && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(255,214,120,0.10) 40%, rgba(255,160,60,0.42) 100%)'}} />}
      </Dopa>
      <Big t={t} a={-1} b={w('casi')} text={<>HISTORIA<br />REAL</>} color="#ffd23f" size={140} top={170} />
      <Big t={t} a={w('casi')} b={w('y')} text="10 AÑOS" color="#ffd23f" size={190} />
      <Big t={t} a={w('es')} b={w('tokio')} text={<>HISTORIA<br />REAL</>} color="#ffd23f" size={150} top={200} />
      <Big t={t} a={w('tokio')} b={w('un')} text={<>TOKIO<br />1924</>} size={150} top={190} />
      <Big t={t} a={w('hachi')} b={w('desde')} text="HACHI" color="#ffd23f" size={220} />
      <Big t={t} a={w('21')} b={w('chuchú', 2)} text={<>21 DE MAYO<br />1925</>} size={130} top={190} />
      <Big t={t} a={w('1')} b={w('no', 2)} text="1 AÑO" size={190} />
      <Big t={t} a={w('3')} b={w('no', 3)} text="3 AÑOS" size={190} />
      <Big t={t} a={w('1935')} b={w('ya')} text="1935" size={190} />
      <Big t={t} a={w('10', 2)} b={w('y', 7)} text="10 AÑOS" color="#ffd23f" size={190} />
      <Big t={t} a={w('15')} b={w('hoy')} text="15 MESES" color="#ff8fa3" size={180} />
      {t < fin && <OneWord t={t} />}
      <Big t={t} a={fin} b={999} text={<>¿Quién te esperaría<br />10 años a TI? 👇</>} color="#ffd23f" size={98} top={1340} />
    </AbsoluteFill>
  );
};

export const HachikoThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Scene t={2.2} sh={{sky: SKYS, cam: {p: [-1.5, 1.8, 5], l: [0.35, 1.75, -0.8], fov: 46}, set: <Station t={2.2} season="snow" trainX={-1.5} />, dogs: [{p: H0, s: 0.95, ry: 0.05, sad: true, old: true}]}} />
      <Big t={1} a={0} b={9} text={<>ESPERÓ<br /><span style={{color: '#ffd23f'}}>10 AÑOS</span></>} size={210} top={150} />
    </AbsoluteFill>
  );
};
