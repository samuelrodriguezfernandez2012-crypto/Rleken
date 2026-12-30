import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Blocky, Look, Face, Cam, mixCam} from '../pueblo/kit';
import {Bx} from '../pueblo/town';
import {Ball, Dog, Hachi, Pedestal, Train, V3} from '../hachiko/set';
import {BALTO, Bed, Cabin, IceSea, Inside, LEO, MedBox, Nome, OldCar, Paper, Park, Pine, Plane, RouteMap, Snowland, TOGO, Team} from './set';
import words from './words.json';

/** «Togo»: historia real en 3D de bloques. El perro que hizo la parte más dura de la carrera de la medicina a Nome (Alaska, 1925) */
type Wd = {text: string; start_ms: number; end_ms: number};
const WS = words as Wd[];
const LAST = WS[WS.length - 1].end_ms / 1000;
export const TOGO_DUR = Math.ceil((LAST + 2.8) * 10) / 10;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, '');
const w = (word: string, n = 1) => { let c = 0; const x = WS.find((v) => norm(v.text) === word && ++c === n); if (!x) throw new Error('falta ' + word + n); return x.start_ms / 1000 - 0.03; };

const NB: Look[] = [
  {shirt: '#dc2626', pants: '#1f2937', hair: 'short', hairColor: '#3b2412'}, {shirt: '#db2777', pants: '#be185d', hair: 'bun', hairColor: '#7c2d12', lashes: true},
  {shirt: '#15803d', pants: '#334155', hair: 'cap', hairColor: '#15803d', capUnder: '#111'}, {shirt: '#7c3aed', pants: '#6d28d9', hair: 'bob', hairColor: '#1c1917', lashes: true},
  {shirt: '#ea580c', pants: '#44403c', hair: 'spiky', hairColor: '#111'}, {shirt: '#0891b2', pants: '#1e3a5f', hair: 'short', hairColor: '#e5e7eb', glasses: true},
];
const KIDS: Look[] = [{shirt: '#60a5fa', pants: '#2563eb', hair: 'spiky', hairColor: '#7c4a24'}, {shirt: '#fda4af', pants: '#be185d', hair: 'bob', hairColor: '#111', lashes: true}, {shirt: '#facc15', pants: '#a16207', hair: 'short', hairColor: '#111'}];
const KAAS: Look = {...LEO, jacket: '#166534', shirt: '#facc15', hairColor: '#166534'};
type Shot = {cam: Cam; el: React.ReactNode; sky?: string; night?: boolean; warm?: boolean; fog?: [string, number, number]};
const SKY = '#7cc8ff', DUSK = '#ffb07c', PALE = '#b7d3ee';
const S = 0.75;
const mx = (a: Cam, b: Cam, t: number, t0: number, t1: number): Cam => { const c = mixCam(a, b, ramp(t, t0, t1)); const k = 1 - easeOut(ramp(t, t0, t0 + 0.1)); return {...c, fov: (c.fov ?? 45) * (1 + 0.1 * k)}; };
const cm = (p: V3, l: V3, fov = 46): Cam => ({p, l, fov});
const wk = (t: number, sp = 12) => Math.sin(t * sp) * 0.6;
const pop = (t: number, a: number, d = 0.25) => easeOut(ramp(t, a, a + d)) + 0.001;
const GG = [1, 2, 3, 4].map((n) => w('guauguau', n));
const barkAt = (t: number) => { for (const g of GG) if (t >= g && t < g + 0.45) return Math.abs(Math.sin((t - g) * 14)); return 0; };

const shotAt = (t: number): Shot => {
  const D = (o: Partial<Dog>) => <Hachi t={t} p={[0, 0, 0]} s={S} {...TOGO} bark={barkAt(t)} {...o} />;
  const pup = (o: Partial<Dog>) => D({s: 0.5, puppy: true, ...o});
  // --- GANCHO ---
  if (t < w('pueblo')) return {night: true, cam: mx(cm([-1.7, 1.7, 5.4], [0.1, 1.5, -1], 52), cm([-1.2, 1.4, 4.0], [0.1, 1.4, -1], 50), t, -0.1, w('pueblo')), el: <><IceSea t={t} scroll={-t * 16} open={0} /><pointLight position={[1, 3.4, 4]} intensity={60} distance={18} color="#cfe4ff" /><Team t={t} lead={TOGO} leadExtra={{bark: Math.abs(Math.sin(t * 9))}} face="shock" /></>};
  if (t < w('y')) return {sky: SKY, cam: mx(cm([0.4, 3.4, 10.5], [0, 2.6, -2], 50), cm([0.3, 3.0, 9], [0, 2.6, -2], 48), t, w('pueblo'), w('y')), el: <><Nome t={t} />{NB.slice(0, 4).map((l, i) => <Blocky key={i} look={l} t={t} ph={i} life={1} face="joy" p={[[-1.5, 1.5, -2.3, 2.3][i], 0, [0.6, 0.6, -0.8, -0.8][i]]} ry={[0.3, -0.3, 0.3, -0.3][i]} jump={Math.abs(Math.sin(t * 6 + i)) * 0.15} />)}{D({p: [0, 0, 1.6], wag: 1})}</>};
  const statue = (o: Partial<Dog>, txt: string, hh = 1.9) => <><Pedestal at={[0.7, 0, -1.2]} hh={hh} w={2.2} txt={txt} /><Hachi t={0} p={[0.7, hh, -1.2]} s={0.95} bronze pose="stand" ry={-0.35} {...o} /></>;
  if (t < w('es')) return {sky: SKY, cam: mx(cm([-1.4, 2.4, 8.6], [0.2, 2.3, -1], 48), cm([-1.1, 2.0, 7.2], [0.1, 2.1, -1], 46), t, w('y'), w('es')), el: <><Park t={t} />{statue({}, 'BALTO')}{D({p: [-0.75, 0, 0.9], ry: 2.6, headY: 0.2 + 1.0 * ramp(t, w('otro'), w('otro') + 0.25), sad: true})}</>};
  if (t < w('alaska')) return {sky: SKY, cam: mx(cm([0.4, 1.6, 3.9], [0, 1.45, 0], 44), cm([0.3, 1.5, 3.2], [0, 1.4, 0], 42), t, w('es'), w('alaska')), el: <><Snowland t={t} />{D({ry: 0.1, wag: 1})}</>};
  // --- cachorro ---
  if (t < w('togo')) return {sky: SKY, cam: mx(cm([-5, 5.4, 17], [0.4, 3, -4], 50), cm([-4, 4.4, 14], [0.4, 2.8, -4], 48), t, w('alaska'), w('togo')), el: <><Snowland t={t} trees={false} /><Cabin at={[0.6, 0, -4]} t={t} ry={0.25} />{[[-4, -7], [5, -8], [-7, -12], [8.5, -13], [-2.4, -13], [3, -15], [-5.5, -2]].map(([x, z], i) => <Pine key={i} at={[x, 0, z]} s={1.1} />)}<Blocky look={LEO} t={t} life={1} p={[-0.9, 0, 0.8]} ry={0.2} /></>};
  const BL = <Bx a={[2, 0.2, 1.9]} at={[0, 0.17, 1.6]} c="#93c5fd" r={0.09} rough={1} />;
  if (t < w('su')) return {sky: '#ffe9c4', cam: mx(cm([0.5, 2.7, 6.4], [0, 1.0, 1.2], 46), cm([0.35, 1.9, 4.6], [0, 0.75, 1.5], 44), t, w('togo'), w('su')), el: <><Inside fire={t} />{BL}{pup({p: [0, 0.27, 1.5], pose: 'lie', ry: 0.35, closed: t > w('enfermo'), sad: true, headX: 0.25})}</>};
  const crew = (z: number) => <>{[-1.7, 0, 1.7].map((x, i) => <Hachi key={x} t={t} p={[x, 0, z - (i % 2) * 0.6]} s={0.95} pose="sit" col={(['#374151', '#a8754a', '#9ca3af'] as const).map((c) => [c, '#f5f5f4'] as [string, string])[i]} mask eye="#7a5230" collar={false} harness="#dc2626" />)}</>;
  if (t < w('no')) return {sky: SKY, cam: mx(cm([0.4, 3.0, 10.6], [0, 1.9, -0.6], 46), cm([0.3, 2.7, 9.4], [-0.1, 1.8, -0.6], 45), t, w('su'), w('no')), el: <><Snowland t={t} />{crew(-1.6)}<Blocky look={LEO} t={t} life={1} p={[-0.95, 0, 0.1]} ry={0.35} arm={-1.0} /></>};
  if (t < w('así')) return {sky: SKY, cam: mx(cm([0.7, 2.8, 9.2], [-0.1, 1.7, -0.3], 46), cm([0.5, 2.3, 7.8], [-0.1, 1.5, 0], 45), t, w('no'), w('así')), el: <><Snowland t={t} />{crew(-2.2)}<Blocky look={LEO} t={t} life={0.5} face="frown" p={[-1.1, 0, 0]} ry={0.7} headX={0.35} headY={Math.sin(t * 9) * 0.35} />{pup({p: [0.55, 0, 1.1], ry: -0.5, sad: true, headX: -0.2, headY: -0.3})}</>};
  if (t < w('y', 3)) { const k = ramp(t, w('así'), w('y', 3)); return {sky: SKY, cam: mx(cm([0.2, 3.0, 10], [0, 1.8, 0], 46), cm([0.1, 2.7, 9], [0, 1.7, 0], 45), t, w('así'), w('y', 3)), el: <><Snowland t={t} trees={false} /><Cabin at={[1.2, 0, -6]} c="#3b82c4" t={t} /><Blocky look={LEO} t={t} life={0.4} p={[-1.35, 0, 0]} ry={0.95} arm={-1.4} armL={-1.4} /><Blocky look={NB[1]} t={t} ph={2} life={0.4} face="joy" p={[1.35, 0, 0]} ry={-0.95} arm={-1.4} armL={-1.4} />{pup({p: [-0.45 + 0.9 * easeOut(k), 1.15, 0.75], ry: 0.2, sad: true, headY: -0.7})}<Bx a={[1.3, 0.12, 1.1]} at={[-0.45 + 0.9 * easeOut(k), 1.1, 0.7]} c="#93c5fd" r={0.05} rough={1} /></>}; }
  if (t < GG[0]) return {sky: '#ffe9c4', cam: mx(cm([-0.6, 2.9, 7], [0.9, 2, -1.5], 46), cm([-0.3, 2.6, 5.8], [1.1, 2, -1.8], 45), t, w('y', 3), GG[0]), el: <><Inside /><Bx a={[1.5, 1, 1.1]} at={[1.9, 0.5, -2.4]} c="#8a4f2a" />{pup({p: [1.9, 1, -2.4], s: 0.65, ry: Math.PI - 0.35, headY: 0.9 * ramp(t, w('hizo'), w('hizo') + 0.3), wag: 1})}</>};
  // --- rompe la ventana ---
  if (t < w('y', 4)) { const k = ramp(t, w('atravesó') - 0.25, w('atravesó') + 0.75), pre = t < w('atravesó') - 0.25, run = Math.max(0, t - w('atravesó') - 0.6), y = 1.35 + Math.sin(Math.min(1, k * 1.05) * Math.PI) * 1.0 - 1.35 * k;
    return {sky: SKY, cam: mx(cm([-1.6, 1.9, 5.6], [0.9, 1.9, -1.5], 50), cm([-1.2, 1.8, 6.8], [0.6, 1.5, -0.6], 50), t, GG[0], w('y', 4)), el: <><Snowland t={t} trees={false} /><Cabin at={[0, 0, -4]} c="#3b82c4" t={t} hole={!pre} />{!pre && pup({p: [1.3 - 1.75 * k - 0.25 * run, Math.max(0, y) + (run > 0 ? Math.abs(Math.sin(run * 12)) * 0.3 : 0), -1.9 + 3.7 * k + 2.4 * run], s: 0.62, ry: -0.2, pose: 'stand', walk: run > 0 ? 0.9 * Math.cos(run * 12) : 0.9, tilt: run > 0 ? 0.25 * Math.max(0, 1 - run * 6) : -0.35 + 0.6 * k, bark: 0.8})}{pre && pup({p: [1.32, 1.0, -2.1], s: 0.55, headX: -0.1})}
      {!pre && Array.from({length: 34}, (_, i) => { const a = i * 2.4, q = k, v = 1 + (i % 5) * 0.5; return <Bx key={i} a={[0.1 + (i % 3) * 0.09, 0.14 + (i % 4) * 0.06, 0.03]} at={[1.3 + Math.cos(a) * v * q * 1.4, Math.max(0.05, 1.9 + Math.sin(a) * v * q + 1.2 * q - 4 * q * q), -1.9 + q * v * 2.1]} rot={[a + q * 9, q * 11, a]} c="#d9f4ff" emissive="#8fd0ff" r={0.01} rough={0.05} />; })}</>}; }
  if (t < w('con')) { const z = t * 13; return {sky: SKY, cam: mx(cm([-2.5, 1.6, 4.9], [0.15, 1.05, -0.1], 50), cm([-2.1, 1.4, 4.2], [0.15, 1.0, -0.1], 48), t, w('y', 4), w('con')), el: <><Snowland t={t} scroll={-z} />{pup({p: [0, Math.abs(Math.sin(t * 15)) * 0.38, 0], s: 0.68, pose: 'stand', walk: Math.sin(t * 15), wag: 1, ry: 0.05})}</>}; }
  // --- 8 meses ---
  if (t < w('para')) { const k = ramp(t, w('con'), w('para')); return {sky: SKY, cam: mx(cm([-3.4, 2.4, 8], [0, 2.1, 0], 50), cm([-3, 2.1, 7.4], [0.1, 2.0, 0], 48), t, w('con'), w('para')), el: <><Snowland t={t} trees={false} /><Cabin at={[-2, 0, -8]} t={t} />{Array.from({length: 13}, (_, i) => <Bx key={i} a={[0.5, 1.7, 0.16]} at={[-3.9 + i * 0.65, 0.85, 0]} c={i % 2 ? '#c98d58' : '#b87a45'} />)}<Bx a={[8.6, 0.18, 0.12]} at={[0, 1.2, 0.14]} c="#8a4f2a" />{D({p: [0.1, Math.sin(k * Math.PI) * 1.75, -2.4 + 4.8 * k], s: 0.66, pose: 'stand', walk: 0.9, tilt: -0.5 + k, ry: 0.1})}</>}; }
  if (t < w('leonhard', 2)) return {sky: SKY, cam: mx(cm([1.8, 2.2, 6.8], [0, 1.2, -3], 52), cm([1.5, 2.0, 6.2], [0, 1.2, -3], 50), t, w('para'), w('leonhard', 2)), el: <><Snowland t={t} scroll={t * 13} /><group position={[0, 0, -13.5]} rotation={[0, Math.PI, 0]}><Team t={t} lead={{col: ['#374151', '#f5f5f4'], mask: true, collar: false}} pairs={2} med={false} /></group>{D({p: [0.1, Math.abs(Math.sin(t * 15)) * 0.3, 1.2], s: 0.7, ry: Math.PI, pose: 'stand', walk: Math.sin(t * 15), wag: 1})}</>};
  if (t < GG[1]) { const on = t > w('arnés'); return {sky: SKY, cam: mx(cm([1.0, 2.7, 8.4], [-0.1, 1.6, 0], 46), cm([0.7, 2.4, 7.4], [-0.1, 1.55, 0.1], 45), t, w('leonhard', 2), GG[1]), el: <><Snowland t={t} /><Blocky look={LEO} t={t} life={0.4} face={on ? 'smug' : 'frown'} p={[-1.05, 0, 0]} ry={0.85} arm={-1.2} armL={-1.1} headX={0.3} />{D({p: [0.55, on ? 0 : Math.abs(Math.sin(t * 10)) * 0.3, 0.7], ry: -0.25, wag: 1, harness: on ? '#fbbf24' : undefined, headY: on ? 0 : Math.sin(t * 12) * 0.5})}</>}; }
  if (t < w('ese')) return {sky: SKY, cam: mx(cm([0.4, 1.5, 3.2], [0, 1.4, 0], 44), cm([0.3, 1.45, 2.7], [0, 1.4, 0], 42), t, GG[1], w('ese')), el: <><Snowland t={t} />{D({harness: '#fbbf24', wag: 1})}</>};
  if (t < w('y', 5)) return {sky: SKY, cam: mx(cm([-4.0, 2.8, 6.6], [0.1, 1.1, -1.2], 52), cm([-3.4, 2.4, 6.0], [0.1, 1.1, -1.0], 50), t, w('ese'), w('y', 5)), el: <><Snowland t={t} scroll={-t * 17} trees /><Team t={t} lead={TOGO} pairs={2} med={false} /></>};
  if (t < w('enero')) return {sky: DUSK, cam: mx(cm([0.9, 1.5, 5.2], [0, 1.5, -1], 48), cm([0.6, 1.3, 3.9], [0, 1.4, -1], 47), t, w('y', 5), w('enero')), el: <><Snowland t={t} scroll={-t * 17} /><Team t={t} lead={TOGO} med={false} face="shock" /></>, warm: true};
  // --- Nome, 1925 ---
  if (t < w('en', 2)) return {night: true, cam: mx(cm([-1.4, 6.6, 15], [0, 2.4, -4], 50), cm([-1, 5.2, 12.5], [0, 2.4, -4], 48), t, w('enero'), w('en', 2)), el: <Nome t={t} night sign={false} fall={110} />};
  if (t < w('los')) return {sky: PALE, cam: mx(cm([0.4, 2.7, 6.4], [0, 3.2, -2.6], 48), cm([0.3, 2.7, 5.2], [0, 3.3, -2.6], 46), t, w('en', 2), w('los')), el: <Nome t={t} />};
  if (t < w('y', 6)) return {sky: '#ffe9c4', cam: mx(cm([0.4, 6.4, 11], [0, 1.4, -0.4], 48), cm([0.3, 5.6, 9.4], [0, 1.4, -0.4], 46), t, w('los'), w('y', 6)), el: <><Inside fire={t} win={false} /><Bed at={[-1.35, 0, 1]} c="#60a5fa" look={KIDS[0]} t={t} ph={0} /><Bed at={[1.35, 0, 1]} c="#f472b6" look={KIDS[1]} t={t} ph={2} /><Blocky look={{...NB[5], jacket: '#f8fafc'}} t={t} life={0.6} face="sad" p={[0, 0, -1.9]} headX={0.3} /></>};
  if (t < w('no', 2)) return {sky: SKY, cam: mx(cm([0, 10.2, 7.6], [0, 0.5, -0.3], 48), cm([0, 9.4, 6.8], [0, 0.5, -0.3], 47), t, w('y', 6), w('no', 2)), el: <RouteMap k={ramp(t, w('más'), w('kilómetros', 2) + 0.2)} t={t} />};
  if (t < w('no', 3)) return {sky: PALE, cam: mx(cm([2.6, 2.6, 7.2], [0, 1.5, 0], 46), cm([2.2, 2.4, 6.4], [0, 1.5, 0], 45), t, w('no', 2), w('no', 3)), el: <><Snowland t={t} fall={130} speed={3} /><OldCar at={[0, 0, 0]} ry={0.4} /></>};
  if (t < w('los', 2)) return {sky: PALE, cam: mx(cm([-2.4, 2.7, 6.4], [1.3, 1.9, -4], 50), cm([-2, 2.5, 5.6], [1.3, 1.9, -4], 48), t, w('no', 3), w('los', 2)), el: <><Snowland t={t} fall={130} speed={3} trees={false} /><group position={[0, 0.9, 0]}><Train x={0.8} t={t} moving={false} /></group>{[[-0.5, -4.2, 1.6], [-1.8, -5.4, 2], [0.2, -3.6, 1.1], [2.4, -3.4, 1.0], [4.6, -3.4, 1.2], [-3.6, -5, 2]].map(([x, z, r], i) => <Ball key={i} at={[x, 0, z]} r={r} c="#ffffff" sc={[1.2, 0.8, 1]} />)}{[[-7, -12], [7, -13], [2, -15], [-3, -15]].map(([x, z], i) => <Pine key={i} at={[x, 0, z]} s={1.3} />)}</>};
  if (t < w('solo', 2)) return {sky: PALE, cam: mx(cm([-3.6, 3.8, 14], [-0.2, 2.1, 0], 48), cm([-3.2, 3.4, 12.6], [-0.2, 2.1, 0], 47), t, w('los', 2), w('solo', 2)), el: <><Snowland t={t} fall={130} speed={3} /><Plane at={[0, 0, 0]} ry={-0.35} /><Blocky look={NB[4]} t={t} face="frown" life={0.6} p={[-2.3, 0, 3.4]} ry={2.4} armL={-2.6} s={0.95} /></>};
  if (t < w('20')) return {sky: DUSK, warm: true, cam: mx(cm([0.3, 1.0, 8.2], [0, 1.8, 0], 48), cm([0.2, 0.85, 7.0], [0, 1.7, 0], 47), t, w('solo', 2), w('20')), el: <><Snowland t={t} fall={40} />{crew(-1.9)}{D({p: [0, 0, 0.6], ry: 0, harness: '#fbbf24'})}</>};
  // --- relevos ---
  if (t < w('como')) return {sky: SKY, cam: mx(cm([0, 9.5, 11], [0, 0.6, -2.4], 50), cm([0, 8.4, 9.4], [0, 0.6, -2.2], 48), t, w('20'), w('como')), el: <><Snowland t={t} trees={false} fall={40} />{Array.from({length: 20}, (_, i) => { const q = pop(t, w('20') + i * 0.045, 0.2); return <Hachi key={i} t={t} p={[-1.95 + (i % 4) * 1.3, 0, 1.6 - Math.floor(i / 4) * 2.4]} s={0.6 * q} pose="sit" mask eye="#7a5230" collar={false} harness={['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#9333ea'][i % 5]} col={(['#374151', '#a8754a', '#9ca3af', '#23252b', '#e5e7eb'].map((c) => [c, '#fbfaf5'] as [string, string]))[(i * 3) % 5]} />; })}</>};
  if (t < w('cada')) { const k = easeOut(ramp(t, w('carrera'), w('relevos'))); return {sky: SKY, cam: mx(cm([0.3, 3, 10], [0, 1.8, 0], 46), cm([0.2, 2.7, 9], [0, 1.7, 0], 45), t, w('como'), w('cada')), el: <><Snowland t={t} /><Blocky look={KAAS} t={t} life={0.4} p={[-1.45, 0, 0]} ry={1.2} arm={-1.45} armL={-1.45} /><Blocky look={{...LEO, jacket: '#1e3a8a', hairColor: '#1e3a8a'}} t={t} ph={2} life={0.4} face="joy" p={[1.45, 0, 0]} ry={-1.2} arm={-1.45} armL={-1.45} /><MedBox at={[-0.45 + 0.9 * k, 1.75, 0.5]} s={0.75} /></>}; }
  const T0 = w('cada'), T1 = w('togo', 3), T2 = w('420');
  if (t < w('y', 7)) { const a = 1.0 * easeOut(ramp(t, w('50') - 0.1, w('50') + 0.4)) + 0.05, b = t < T1 ? 0.05 : 0.05 + 8.4 * easeOut(ramp(t, T2, T2 + 1.1));
    const y = Math.max(0, b - 1.2) * 0.62; return {sky: SKY, cam: mx(t < T1 ? cm([-0.3, 2.6, 8.8], [-0.9, 1.6, 0], 46) : cm([0.3, 2.6, 9.6], [0, 1.7, 0], 46), t < T1 ? cm([-0.4, 2.5, 7.8], [-0.9, 1.6, 0], 45) : cm([0.2, 2.6 + y, 9 + y * 1.5], [0, 1.9 + y * 1.12, 0], 48), t, t < T1 ? T0 : T1, t < T1 ? T1 : T2 + 1.1), el: <><Snowland t={t} fall={30} /><Bx a={[1.6, a, 1.6]} at={[-1.1, a / 2, 0]} c="#60a5fa" /><Hachi t={t} p={[-1.1, a, 0]} s={0.7} col={['#9ca3af', '#fff']} mask eye="#7a5230" collar={false} harness="#dc2626" headX={t > T2 ? -0.4 : 0} headY={t > T2 ? 0.6 : 0} />{t >= T1 && <><Bx a={[1.6, b, 1.6]} at={[1.1, b / 2, 0]} c="#fbbf24" />{D({p: [1.1, b, 0], s: 0.7, harness: '#fbbf24', wag: 1})}</>}</>}; }
  if (t < w('para', 3)) return {sky: DUSK, warm: true, cam: mx(cm([0.5, 1.6, 4.4], [0, 1.35, 0], 44), cm([0.35, 1.5, 3.4], [0, 1.4, 0], 42), t, w('y', 7), w('para', 3)), el: <><Snowland t={t} />{D({ry: 0.15, col: ['#8b8783', '#ffffff'], harness: '#fbbf24'})}{t > w('era') && <group rotation={[0, 0.15, 0]} scale={S}>{[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 2.02, 0.88]}><torusGeometry args={[0.17, 0.028, 8, 28]} /><meshStandardMaterial color="#b45309" /></mesh>)}<Bx a={[0.1, 0.035, 0.04]} at={[0, 2.02, 0.9]} c="#b45309" r={0.01} /></group>}</>};
  // --- mar congelado ---
  if (t < w('de', 7)) return {sky: '#8fb6e8', cam: mx(cm([4.6, 6.4, 13], [0, 1, -3], 50), cm([4, 5.6, 11.4], [0, 1, -3], 48), t, w('para', 3), w('de', 7)), el: <><IceSea t={t} night={false} storm={70} scroll={-t * 13} /><Team t={t} lead={TOGO} /></>};
  const ice = <pointLight position={[1, 4, 4]} intensity={60} distance={20} color="#cfe4ff" />;
  if (t < w('con', 2)) return {night: true, cam: mx(cm([-2.2, 2.0, 5.2], [0.2, 1.4, -1.4], 50), cm([-1.7, 1.7, 4.4], [0.2, 1.4, -1.4], 48), t, w('de', 7), w('con', 2)), el: <><IceSea t={t} scroll={-t * 14} />{ice}<Team t={t} lead={TOGO} face="frown" /></>};
  if (t < w('su', 3)) { const k = ramp(t, w('hielo'), w('romperse') + 0.35); return {night: true, cam: mx(cm([3.4, 6.2, 8.4], [0.4, 0.4, -2], 50), cm([2.8, 5.2, 7.2], [0.4, 0.4, -2], 48), t, w('con', 2), w('su', 3)), el: <>{<IceSea t={t} scroll={-t * 14} />}{ice}<group position={[-2.35, 0.02, 0]}>{Array.from({length: Math.round(13 * k)}, (_, i) => <Bx key={i} a={[0.35 + 0.75 * k, 0.05, 1.7]} at={[Math.sin(i * 2.1) * 0.35, 0.03, 5 - i * 1.4]} rot={[0, Math.sin(i * 4.7) * 0.6, 0]} c="#0c4270" r={0.02} rough={0.1} />)}</group><group position={[0.8, 0, 0]}><Team t={t} lead={TOGO} face="shock" /></group></>}; }
  if (t < w('pero')) return {sky: '#dfe9f4', fog: ['#e6eef7', 3, 13], cam: mx(cm([0.5, 2.5, 5.2], [0, 2.3, 0], 46), cm([0.4, 2.45, 4.3], [0, 2.3, 0], 44), t, w('su', 3), w('pero')), el: <><Snowland t={t} fall={190} speed={5} trees={false} /><Blocky look={LEO} t={t} face="shock" p={[0, 0, 0]} arm={-2.1} headY={Math.sin(t * 5) * 0.5} /></>};
  if (t < w('y', 8)) return {night: true, cam: mx(cm([0.6, 1.5, 3.5], [0, 1.42, 0], 44), cm([0.35, 1.45, 2.7], [0, 1.42, 0], 42), t, w('pero'), w('y', 8)), el: <><IceSea t={t} />{ice}<pointLight position={[0, 2, 3]} intensity={12} distance={8} color="#fff" />{D({harness: '#fbbf24', headY: t < w('sí') ? 0.5 * Math.sin(t * 5) : 0})}</>};
  if (t < w('el', 6)) return {night: true, cam: mx(cm([-3, 3.2, 8.6], [0.6, 1.9, -3], 50), cm([-2.6, 2.8, 7.4], [0.5, 1.8, -3], 48), t, w('y', 8), w('el', 6)), el: <><Snowland t={t} night trees={false} fall={90} speed={3} /><Cabin at={[3.6, 0, -7]} lit t={t} ry={-0.35} />{ice}<group position={[-0.2, 0, 1.6 - 1.8 * (1 - easeOut(ramp(t, w('y', 8), w('el', 6))))]}><Team t={t} lead={TOGO} run={1 - ramp(t, w('sacó'), w('el', 6))} face="joy" /></group></>};
  // --- Balto ---
  if (t < w('él')) return {sky: SKY, cam: mx(cm([0.5, 1.6, 4.0], [0, 1.45, 0], 44), cm([0.35, 1.5, 3.3], [0, 1.4, 0], 42), t, w('el', 6), w('él')), el: <><Snowland t={t} /><Hachi t={t} p={[0, 0, 0]} s={S} {...BALTO} harness="#2563eb" ry={0.1} wag={0.6} /></>};
  if (t < w('salió')) return {sky: SKY, cam: mx(cm([0.7, 3.2, 9.4], [0, 2.3, -1], 50), cm([0.5, 2.8, 8], [0, 2.1, -1], 48), t, w('él'), w('salió')), el: <><Nome t={t} /><group position={[0, 0, 1.6]}><Team t={t} lead={BALTO} musher={KAAS} pairs={1} face="joy" run={0.6} /></group>{NB.slice(0, 4).map((l, i) => <Blocky key={i} look={l} t={t} ph={i} life={1} face="joy" p={[[-1.75, 1.75, -2.1, 2.1][i], 0, [0.6, 0.6, -1.6, -1.6][i]]} ry={[0.8, -0.8, 0.8, -0.8][i]} jump={Math.abs(Math.sin(t * 7 + i)) * 0.2} />)}</>};
  if (t < w('y', 9)) { const k = pop(t, w('salió'), 0.5); return {sky: SKY, cam: mx(cm([0, 2.6, 8], [0, 2.4, 0], 46), cm([0, 2.6, 7.2], [0, 2.4, 0], 45), t, w('salió'), w('y', 9)), el: <><Nome t={t} sign={false} /><Paper at={[0, 2.6, 1]} rot={[0, (1 - k) * 9, (1 - k) * 2]} s={0.12 + 0.68 * k} /></>}; }
  if (t < w('y', 10)) return {sky: SKY, cam: mx(cm([-0.9, 3.1, 12], [0.4, 2.7, -1], 48), cm([-0.6, 2.7, 10.6], [0.4, 2.5, -1], 47), t, w('y', 9), w('y', 10)), el: <><Park t={t} />{statue({}, 'BALTO')}{[0, 1, 5].map((n, i) => <Blocky key={n} look={NB[n]} t={t} ph={i} life={1} face="joy" p={[[-1.5, -0.6, 2.4][i], 0, [0.6, -1.6, 0.6][i]]} ry={[1.9, 1.3, -2.0][i]} />)}</>};
  if (t < w('pero', 2)) return {night: true, cam: mx(cm([-1.8, 2.8, 8.4], [0.2, 1.6, -1], 46), cm([-1.5, 2.3, 6.8], [0.1, 1.4, -0.6], 45), t, w('y', 10), w('pero', 2)), el: <><Snowland t={t} night trees={false} fall={90} /><Cabin at={[2.2, 0, -5]} lit t={t} ry={-0.2} />{ice}{D({p: [0, 0, 0.5], ry: 0.2, sad: true, headX: 0.15})}</>};
  if (t < w('tuvieron')) return {sky: '#ffe9c4', warm: true, cam: mx(cm([0.6, 2.9, 7.6], [0, 1.6, 0.2], 46), cm([0.45, 2.4, 5.7], [0.05, 1.45, 0.4], 45), t, w('pero', 2), w('tuvieron')), el: <><Inside fire={t} /><Blocky look={LEO} t={t} life={0.4} face={t > w('dijo') ? 'joy' : 'smile'} p={[-0.95, 0, 0]} ry={0.8} arm={-1.15 - 0.12 * Math.sin(t * 6)} armL={-0.6} headX={0.3} />{D({p: [0.45, 0, 0.85], ry: -0.35, wag: 1, headX: -0.15, headY: -0.3, closed: t > w('dijo') && t < w('nunca')})}</>};
  // --- 76 años ---
  if (t < w('en', 7)) { const a = w('tuvieron'), b = w('en', 7), i = Math.min(3, Math.floor(ramp(t, a, b) * 4)); return {sky: [SKY, '#ffc78a', PALE, SKY][i], cam: mx(cm([-1, 2.8, 9.6], [0.4, 2.6, -1], 48), cm([-0.7, 2.5, 8.2], [0.4, 2.4, -1], 47), t, a, b), el: <><Park t={t} season={i} modern={i > 1} />{statue({}, 'BALTO')}</>}; }
  const tg = <><Pedestal at={[0, 0, -0.6]} hh={1.5} w={2.3} txt="TOGO" /><Hachi t={0} p={[0, 1.5, -0.6]} s={1.0} bronze pose="stand" ry={-0.5} headY={0.35} /></>;
  if (t < w('puso', 2)) return {sky: SKY, cam: mx(cm([0.8, 3.2, 9.8], [0, 2.4, -0.6], 47), cm([0.6, 2.9, 8.6], [0, 2.3, -0.6], 46), t, w('en', 7), w('puso', 2)), el: <><Park t={t} season={3} modern />{tg}<Bx a={[3.3, 2.9, 3.5]} at={[0, 2.85, -0.6]} c="#ffffff" r={0.5} rough={1} /><Blocky look={KIDS[1]} s={0.7} t={t} life={1} p={[-1.7, 0, 0.8]} ry={2.4} /><Blocky look={NB[4]} t={t} life={1} p={[1.9, 0, 0.6]} ry={-2.3} /></>};
  if (t < w('el', 8)) return {sky: SKY, cam: mx(cm([0.6, 2.9, 8], [0, 2.4, -0.6], 46), cm([0.4, 2.5, 5.8], [0, 2.4, -0.6], 45), t, w('puso', 2), w('el', 8)), el: <><Park t={t} season={3} modern />{tg}<Bx a={[3.3, 2.9, 3.5]} at={[0, 2.85 + 10 * ramp(t, w('puso', 2), w('puso', 2) + 0.5) ** 1.5, -0.6]} c="#ffffff" r={0.5} rough={1} /></>};
  // --- cierre: el cachorro que nadie quería ---
  if (t < GG[3]) return {sky: SKY, warm: true, cam: mx(cm([0.6, 1.5, 4.0], [0, 0.95, 0], 44), cm([0.45, 1.3, 3.1], [0, 0.9, 0], 42), t, w('el', 8), GG[3]), el: <><Snowland t={t} trees fall={50} />{pup({p: [0, 0, 0], s: 0.62, ry: 0.15, sad: true, headX: -0.1})}</>};
  if (t < w('el', 9)) return {sky: SKY, warm: true, cam: mx(cm([-1.9, 1.5, 4.8], [0.15, 1.0, -0.1], 50), cm([-1.6, 1.4, 4.2], [0.15, 1.0, -0.1], 48), t, GG[3], w('el', 9)), el: <><Snowland t={t} scroll={-t * 13} />{pup({p: [0, Math.abs(Math.sin(t * 15)) * 0.36, 0], s: 0.68, pose: 'stand', walk: Math.sin(t * 15), wag: 1})}</>};
  const k = easeOut(ramp(t, w('el', 9), w('casa', 2))), hop = Math.abs(Math.sin(t * 9)) * 0.16;
  return {sky: SKY, warm: true, cam: mx(cm([0.9, 3.1, 9.4], [0, 1.9, -0.6], 47), cm([0.6, 2.5, 7], [0, 1.6, -0.2], 45), t, w('el', 9), TOGO_DUR), el: <><Snowland t={t} trees={false} fall={50} /><Cabin at={[1.4, 0, -6]} t={t} />{[[-4.4, -7], [-6.5, -11], [6.5, -10]].map(([x, z], i) => <Pine key={i} at={[x, 0, z]} s={1.2} />)}<Blocky look={LEO} t={t} life={0.6} face="joy" p={[-0.95, 0, 0]} ry={0.85} arm={-1.25} armL={-1.25} headX={0.3} />{pup({p: [2.6 - 2.1 * k, hop, 0.7], s: 0.66, ry: -1.45 + 0.55 * k, pose: 'stand', walk: k < 1 ? Math.sin(t * 15) : 0.1, wag: 1.4, headX: -0.25 * k, headY: 0.35 * k})}</>};
};

const OneWord: React.FC<{t: number}> = ({t}) => {
  const ms = t * 1000;
  const x = WS.find((v, i) => ms >= v.start_ms - 30 && ms < (WS[i + 1] ? Math.min(WS[i + 1].start_ms - 30, v.end_ms + 400) : v.end_ms + 400));
  if (!x) return null;
  const txt = x.text.replace(/[,.;!?¿¡"]/g, '').toLowerCase(), gg = txt === 'guauguau';
  const k = easeOut(ramp(t, x.start_ms / 1000 - 0.03, x.start_ms / 1000 + 0.12));
  const show: Record<string, string> = {togo: 'Togo', balto: 'Balto', leonhard: 'Leonhard', alaska: 'Alaska', nome: 'Nome', nueva: 'Nueva', york: 'York', '1000': '1.000'};
  return <div style={{position: 'absolute', left: 0, right: 0, top: gg ? 1290 : 1350, textAlign: 'center', transform: gg ? `scale(${1.35 - 0.35 * k}) rotate(${Math.sin(t * 30) * 2}deg)` : undefined}}><span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: gg ? 158 : txt.length > 11 ? 96 : 116, color: gg ? '#ffd23f' : '#fff', WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', textShadow: '0 7px 0 #111, 0 0 20px rgba(0,0,0,0.45)'}}>{gg ? '¡GUAU GUAU!' : show[txt] ?? txt}</span></div>;
};
const Big: React.FC<{text: React.ReactNode; t: number; a: number; b: number; color?: string; size?: number; top?: number}> = ({text, t, a, b, color = '#fff', size = 130, top = 230}) => t < a || t >= b ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', lineHeight: 1, fontFamily: 'Baloo', fontWeight: 800, fontSize: size, color, WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', textShadow: '0 10px 0 #111', transform: `scale(${1.3 - 0.3 * easeOut(ramp(t, a, a + 0.15))})`}}>{text}</div>
);
const Scene: React.FC<{sh: Shot}> = ({sh}) => <World cam={sh.cam} sky={sh.sky} night={sh.night}>{sh.fog && <fog attach="fog" args={sh.fog} />}{sh.el}</World>;

export const TogoShort: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS, sh = shotAt(t), Y = '#ffd23f', fin = LAST + 0.5;
  const cuts = [w('pueblo'), w('y'), w('alaska'), w('su'), w('y', 3), w('con'), w('leonhard', 2), w('enero'), w('los'), w('y', 6), w('no', 2), w('no', 3), w('los', 2), w('solo', 2), w('20'), w('cada'), w('y', 7), w('para', 3), w('su', 3), w('el', 6), w('salió'), w('y', 10), w('pero', 2), w('tuvieron'), w('en', 7), w('el', 8)];
  const punches = [0.02, ...GG, w('cristal'), w('120'), w('420'), w('12'), w('34'), w('sí'), w('balto'), w('puso', 2)];
  const impacts = [0.02, w('atravesó') - 0.22, w('no', 2), w('no', 3), w('los', 2), w('romperse'), w('puso', 2)];
  const stickers: Sticker[] = [{at: w('enfermo'), e: '🥺', x: 790, y: 470, s: 0.8}, {at: w('regaló'), e: '💔', x: 790, y: 470, s: 0.8}, {at: w('primero'), e: '👑', x: 790, y: 470, s: 0.8}, {at: w('abuelo'), e: '👴', x: 790, y: 470, s: 0.8, dur: 0.6}, {at: w('mejor'), e: '❤️', x: 790, y: 470, s: 0.8, dur: 0.5}, {at: w('casa', 2), e: '❤️', x: 790, y: 500, s: 0.9, dur: 1.2}];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('togo/mezcla.wav')} />
      <Dopa t={t} dur={TOGO_DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar={Y}>
        <Scene sh={sh} />
        {sh.warm && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(255,214,120,0.08) 40%, rgba(255,160,60,0.36) 100%)'}} />}
      </Dopa>
      <Big t={t} a={-1} b={w('y')} text={<>HISTORIA<br />REAL</>} color={Y} size={150} top={170} />
      <Big t={t} a={w('alaska')} b={w('togo')} text="ALASKA" size={190} />
      <Big t={t} a={w('togo')} b={w('su')} text="TOGO" color={Y} size={220} />
      <Big t={t} a={w('8')} b={w('leonhard', 2)} text="8 MESES" size={180} top={170} />
      <Big t={t} a={w('120')} b={w('y', 5)} text="120 KM" color={Y} size={200} />
      <Big t={t} a={w('enero')} b={w('en', 2)} text={<>ENERO<br />1925</>} size={170} top={190} />
      <Big t={t} a={w('más')} b={w('no', 2)} text="+1.000 KM" color={Y} size={180} />
      <Big t={t} a={w('no', 2)} b={w('no', 3)} text="❌ CARRETERA" size={130} /><Big t={t} a={w('no', 3)} b={w('los', 2)} text="❌ TREN" size={160} /><Big t={t} a={w('los', 2)} b={w('solo', 2)} text="❌ AVIONES" size={150} />
      <Big t={t} a={w('20')} b={w('como')} text="20 EQUIPOS" size={160} />
      <Big t={t} a={w('50')} b={w('togo', 3)} text="50 KM" color="#93c5fd" size={200} />
      <Big t={t} a={w('420')} b={w('y', 7)} text="420 KM" color={Y} size={200} top={130} />
      <Big t={t} a={w('12')} b={w('para', 3)} text="12 AÑOS" size={190} />
      <Big t={t} a={w('34')} b={w('con', 2)} text="-34 °C" color="#a5e3ff" size={230} />
      <Big t={t} a={w('balto')} b={w('él')} text="BALTO" color="#93c5fd" size={210} />
      <Big t={t} a={w('76')} b={w('en', 7)} text="76 AÑOS" size={190} top={200} />
      <Big t={t} a={w('2001')} b={w('puso', 2)} text="2001" color={Y} size={220} top={200} />
      {t < fin && <OneWord t={t} />}
      <Big t={t} a={fin} b={999} text={<>¿Quién fue el héroe:<br />TOGO o BALTO? 👇</>} color={Y} size={98} top={1340} />
    </AbsoluteFill>
  );
};
export const TogoThumb: React.FC = () => {
  loadFonts(); const t = 1.1;
  return <AbsoluteFill style={{background: '#000'}}><Scene sh={{night: true, cam: cm([-1.0, 1.4, 4.1], [0.05, 1.75, -1], 50), el: <><IceSea t={t} /><pointLight position={[1, 3.4, 4]} intensity={70} distance={18} color="#e6f1ff" /><Team t={t} lead={TOGO} face="shock" /></>}} /><Big t={1} a={0} b={9} text={<>EL VERDADERO<br /><span style={{color: '#ffd23f', fontSize: 270}}>HÉROE</span></>} size={135} top={150} /></AbsoluteFill>;
};
