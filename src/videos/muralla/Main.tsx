import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Blocky, Look, Face, Cam, mixCam} from '../pueblo/kit';
import {WallWorld, WALL_H, WALL_T, Shoe, Sandwich, TV, Junk, GoldStairs, HighClouds} from './set';
import words from './words.json';
import wordsEs from '../murallaes/words.json';

/** «In this town, there's a wall» (Parte 1) */
type Wd = {text: string; start_ms: number; end_ms: number};
type V3 = [number, number, number];
const WS = words as Wd[];
const LAST = WS[WS.length - 1].end_ms / 1000;
export const MURALLA_DUR = Math.ceil((LAST + 2.6) * 10) / 10;

const at = (pre: string, n = 1) => { let c = 0; const w = WS.find((x) => x.text.startsWith(pre) && ++c === n); if (!w) throw new Error('falta ' + pre); return w.start_ms / 1000; };
const T = {
  giant: at('a', 2), nobody: at('Nobody'), they: at('They'), night: at('And', 1), shoes: at('old'), sandwich: at('half'), tv: at('a', 4), us: at('For'),
  rosa: at('Grandma'), fell: at('It'), sam: at('My'), rule: at('And', 2), ever: at('ever.'), because: at('Because'), starve: at('starve.'),
  tired: at('But'), oneNight: at('So'), started: at('started'), day1: at('Day', 1), day2: at('Day', 2), day3: at('Day', 3), fellD: at('fell.'),
  fourth: at('On'), looked: at('looked') - 0.15, there: at('There'), same: at('same', 2), kid: at('kid') - 0.07, look: at('Look,'), waiting: at('They', 2),
  back: at('back') - 0.25, then: at('then', 1), shine: at('And', 3), stair: at('staircase'), going: at('going'), part: at('Part'),
};
const FACE_Z = WALL_T / 2;

// ---------- reparto (pueblo pobre: ropa gastada) ----------
const L: Record<string, Look> = {
  me: {shirt: '#b45309', pants: '#57534e', hair: 'swoop', hairColor: '#4a2c14', iris: '#5b3a1e', shoes: '#44403c'},
  meClimb: {shirt: '#b45309', pants: '#57534e', hair: 'swoop', hairColor: '#4a2c14', iris: '#5b3a1e', shoes: '#44403c', stick: true},
  rosa: {shirt: '#a8a29e', pants: '#57534e', hair: 'bun', hairColor: '#e5e7eb', glasses: true, skin: '#e8c4a0', blanket: '#9f1239', lashes: true},
  sam: {shirt: '#0e7490', pants: '#3f3f46', hair: 'short', hairColor: '#111827', iris: '#16a34a', can: true},
  kid: {shirt: '#65a30d', pants: '#44403c', hair: 'spiky', hairColor: '#7c2d12', iris: '#2563eb'},
};
const NB: Look[] = [
  {shirt: '#78716c', pants: '#44403c', hair: 'short', hairColor: '#3b2412'}, {shirt: '#a16207', pants: '#3f3f46', hair: 'long', hairColor: '#57534e', lashes: true},
  {shirt: '#64748b', pants: '#292524', hair: 'bald', skin: '#c68e5e'}, {shirt: '#9f1239', pants: '#44403c', hair: 'bob', hairColor: '#1c1917', lashes: true},
  {shirt: '#4d7c0f', pants: '#292524', hair: 'swoop', hairColor: '#a16207'}, {shirt: '#57534e', pants: '#78716c', hair: 'short', hairColor: '#e5e7eb', glasses: true},
  {shirt: '#0f766e', pants: '#3f3f46', hair: 'spiky', hairColor: '#111'}, {shirt: '#92400e', pants: '#1f2937', hair: 'long', hairColor: '#111', lashes: true},
];

type Actor = {look: Look; p: V3; ry?: number; face?: Face; arm?: number; armL?: number; walk?: number; headX?: number; headY?: number; s?: number; act?: number};
type Shot = {cam: Cam; actors: Actor[]; extra?: React.ReactNode; sky?: string; tint?: number; other?: boolean; clouds?: boolean};

const face = (p: V3, d = 3, side = 0, h = 2.6, fov = 46, dir = 1): Cam => ({p: [p[0] + side, p[1] + h, p[2] + d * dir], l: [p[0], p[1] + 2.3, p[2]], fov});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** objeto que cae desde lo alto de la muralla y aterriza en t1 */
const fallY = (t: number, t1: number, y0 = WALL_H + 2, d = 1.3) => { const k = (t - (t1 - d)) / d; return k <= 0 ? y0 : k >= 1 ? 0 : y0 * (1 - k * k); };
const SKY_NIGHT = '#0f1b3d', SKY_DAY = '#8fd0ff', SKY_DAWN = '#fb923c';

// gente de nuestro lado mirando la muralla (de espaldas a la camara que esta detras)
const ourCrowd = (fc: Face, hx = 0): Actor[] => [[-4, 13], [-1.5, 14.5], [1.6, 13.4], [4.2, 14.8], [-6.5, 15.5], [6.6, 13.2], [0, 16.6], [-3, 17.2]].map(([x, z], i) => ({look: NB[i], p: [x, 0, z], ry: Math.PI, face: fc, headX: hx}));
// gente del otro lado (identica) mirando la muralla desde z<0
const theirCrowd = (fc: Face, hx = 0, arms = 0): Actor[] => [[-4, -13], [-1.5, -14.5], [1.6, -13.4], [4.2, -14.8], [-6.5, -15.5], [6.6, -13.2], [0, -16.6], [-3, -17.2]].map(([x, z], i) => ({look: NB[(i + 3) % NB.length], p: [x, 0, z], ry: 0, face: fc, headX: hx, arm: arms, armL: arms}));

/** altura del protagonista en la muralla */
const climbY = (t: number) => {
  if (t < T.started) return 0;
  const k = [[T.started, 0], [T.day1, 6], [T.day2, 26], [T.day3, 48], [T.fellD - 0.1, 62], [T.fellD + 0.35, 57], [T.fourth, 66], [T.fourth + 0.9, WALL_H - 2.6]] as [number, number][];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return WALL_H - 2.6;
};
const climber = (t: number, x = 0): Actor => {
  const y = climbY(t);
  const sw = Math.sin(t * 9);
  const slip = t > T.fellD - 0.1 && t < T.fellD + 0.5;
  return {look: L.meClimb, p: [x, y, FACE_Z + 0.75], ry: Math.PI, face: slip ? 'shock' : t > T.day1 ? 'frown' : 'stare', arm: -2.7 + sw * 0.45, armL: -2.7 - sw * 0.45, walk: sw * 0.3, headX: -0.35};
};

const shotAt = (t: number): Shot => {
  const mx = (a: Cam, b: Cam, t0: number, t1: number) => mixCam(a, b, easeOut(ramp(t, t0, t1)));
  // 1. gancho: una tele cae desde lo alto de la muralla y revienta
  if (t < T.giant) {
    const y = fallY(t, 0.75, WALL_H, 1.35);
    return {cam: mx({p: [4, 1.4, 17], l: [0, 30, 4], fov: 62}, {p: [4, 1.2, 15.5], l: [0.5, 6, 6], fov: 58}, 0, 0.85),
      actors: [{look: NB[0], p: [-3, 0, 12], ry: Math.PI * 0.85, face: t > 0.8 ? 'shock' : 'stare', headX: -0.4}, {look: NB[1], p: [4.5, 0, 11.5], ry: -Math.PI * 0.8, face: t > 0.8 ? 'shock' : 'stare', headX: -0.4}],
      extra: <><TV at={[0.5, y, 8]} rot={[t * 3, t * 2, 0.3]} broken={t > 0.75} /><Junk at={[-6, 0, 6.5]} /></>};
  }
  // 2. muralla gigante de piedra: la camara sube por la pared (con una persona abajo para la escala)
  if (t < T.nobody) {
    return {cam: mx({p: [-10, 2, 24], l: [0, 5, 4], fov: 55}, {p: [-16, 28, 58], l: [0, 62, 4], fov: 55}, T.giant, T.nobody + 0.3),
      actors: [{look: L.me, p: [2, 0, 9], ry: Math.PI, face: 'stare', headX: -0.5}]};
  }
  // 3. nadie sabe quien la construyo: vista aerea del pueblo grande y la muralla
  if (t < T.they) {
    return {cam: mx({p: [70, 70, 120], l: [0, 25, 10], fov: 50}, {p: [55, 62, 105], l: [0, 28, 6], fov: 50}, T.nobody, T.they), actors: []};
  }
  // 4. dicen que al otro lado vive el pueblo rico: resplandor dorado tras la muralla
  if (t < T.night) {
    const k = ramp(t, T.they, T.night);
    return {cam: mx({p: [8, 2.5, 30], l: [0, 40, 0], fov: 55}, {p: [6, 2.2, 26], l: [0, 55, 0], fov: 55}, T.they, T.night),
      actors: ourCrowd('smile', -0.5).slice(0, 5),
      extra: <mesh position={[0, WALL_H + 6, -30]}><sphereGeometry args={[40, 24, 16]} /><meshBasicMaterial color="#fde047" transparent opacity={0.35 * k} /></mesh>};
  }
  // 5. cada noche tiran su basura por encima
  if (t < T.shoes) {
    const items = [0, 1, 2, 3, 4, 5, 6].map((i) => { const t1 = T.night + 0.5 + i * 0.25; const y = fallY(t, t1, WALL_H + 3, 1.6); return <Junk key={i} at={[-12 + i * 4, y, 7 + (i % 3)]} s={0.6} k={i} />; });
    return {sky: SKY_NIGHT, tint: 0.45, cam: mx({p: [14, 6, 34], l: [0, 34, 4], fov: 56}, {p: [12, 4, 30], l: [0, 20, 5], fov: 56}, T.night, T.shoes), actors: ourCrowd('stare', -0.4).slice(0, 4), extra: <>{items}</>};
  }
  // 6. zapatos viejos, medio sandwich, una tele rota
  if (t < T.us) {
    return {sky: SKY_NIGHT, tint: 0.4, cam: mx({p: [3, 3.2, 15], l: [0.5, 0.6, 8], fov: 50}, {p: [2.4, 2.6, 13.4], l: [0.5, 0.5, 8], fov: 48}, T.shoes, T.us),
      actors: [{look: NB[2], p: [-2.6, 0, 9.5], ry: Math.PI / 2, face: 'stare', arm: -0.9}],
      extra: <><Shoe at={[-0.6, fallY(t, T.shoes + 0.25), 8.4]} rot={[0, 0.7, 0]} /><Shoe at={[0.2, fallY(t, T.shoes + 0.45), 9.2]} rot={[0, -0.4, 0.2]} />
        <Sandwich at={[1.6, fallY(t, T.sandwich + 0.3), 8.6]} rot={[0, 0.5, 0]} /><TV at={[2.6, fallY(t, T.tv + 0.3), 7.2]} rot={[0, -0.5, 0]} broken={t > T.tv + 0.3} /></>};
  }
  // 7. para nosotros no es basura: es la cena (alrededor de la hoguera)
  if (t < T.rosa) {
    const ring = [[-7.2, 9.4], [-2.8, 9.6], [-6.4, 12], [-3.4, 12.2]] as const;
    return {sky: SKY_NIGHT, tint: 0.35, cam: mx({p: [-5, 6, 21], l: [-5, 1.4, 10.5], fov: 48}, {p: [-5, 4.8, 18], l: [-5, 1.6, 10.5], fov: 46}, T.us, T.rosa),
      actors: ring.map(([x, z], i): Actor => ({look: [L.me, L.sam, NB[1], NB[3]][i], p: [x, 0, z], ry: Math.atan2(-5 - x, 10 - z), face: i === 0 && t > at('dinner.') - 0.2 ? 'grin' : 'smile', arm: -1.0, armL: -0.6})),
      extra: <Sandwich at={[-6.7, 1.45, 9.9]} />};
  }
  // 8. la abuela Rosa con la misma manta desde hace 20 años... cayo del cielo
  const pR: V3 = [-11, 0, 12.4];
  if (t < T.sam) {
    const cam = t < T.fell ? mx(face(pR, 7, 2.2, 3.2, 46, -1), face(pR, 5.5, 1.5, 2.9, 44, -1), T.rosa, T.fell) : mx(face(pR, 5.5, 1.5, 2.9, 44, -1), {p: [pR[0] + 1.5, 2.2, pR[2] + 0.8], l: [pR[0] + 1, 40, pR[2] + 22], fov: 60}, T.fell, T.sam);
    return {cam, actors: [{look: L.rosa, p: pR, ry: Math.PI - 0.15, face: 'smile', arm: -0.5, armL: -0.5}, {look: NB[4], p: [pR[0] + 3, 0, pR[2] + 0.6], ry: Math.PI + 0.6, face: 'smile'}]};
  }
  // 9. Sam y su corona de lata de sopa
  const pS: V3 = [6, 0, 12];
  if (t < T.rule) {
    return {cam: mx(face(pS, 7.5, -2, 3.2, 46), face(pS, 5.5, -1.2, 2.9, 44), T.sam, T.rule), actors: [{look: L.sam, p: pS, ry: -0.2, face: t > at('crown') ? 'smug' : 'smile', arm: t > at('crown') ? -0.6 : 0}, {look: NB[6], p: [pS[0] + 2.6, 0, pS[2] - 1], ry: -0.7, face: 'stare'}]};
  }
  // 10. una regla: nadie escala la muralla. Nunca.
  if (t < T.because) {
    const shake = t > T.ever ? Math.sin(t * 14) * 0.35 : 0;
    return {cam: mx({p: [-3, 4.5, 26], l: [-8, 5, 4], fov: 50}, {p: [-6, 3.6, 18], l: [-9, 4.2, 4], fov: 46}, T.rule, T.because), actors: ourCrowd('stare').map((a) => ({...a, headY: shake}))};
  }
  // 11. si los ricos nos ven, la basura deja de caer y nos morimos de hambre (miran al cielo vacio)
  if (t < T.tired) {
    const sad: Face = t > T.starve - 0.2 ? 'sad' : 'frown';
    return {cam: mx({p: [0, 1.2, 6.2], l: [0, 4.2, 15], fov: 52}, {p: [0, 1.4, 7.2], l: [0, 3.6, 15], fov: 50}, T.because, T.tired), actors: ourCrowd(sad, -0.45)};
  }
  // 12. yo: harto de comer sus sobras
  const pM: V3 = [2, 0, 12];
  if (t < T.oneNight) {
    return {cam: mx(face(pM, 5, 1.2, 2.8, 46), face(pM, 3.4, 0.6, 2.6, 42), T.tired, T.oneNight), actors: [{look: L.me, p: pM, face: t > at('leftovers.') - 0.1 ? 'angry' : 'frown', arm: -0.9}],
      extra: <Sandwich at={[pM[0] + 0.75, t > at('leftovers.') ? Math.max(0, 1.3 - (t - at('leftovers.')) * 6) : 1.3, pM[2] + 0.6]} />};
  }
  // 13. una noche cogi dos palos y empece a escalar
  if (t < T.day1) {
    const c = climber(t);
    return {sky: SKY_NIGHT, tint: 0.35, cam: mx({p: [9, 3, 17], l: [0, 3.5, 4], fov: 52}, {p: [8, 4, 15], l: [0, 7, 4], fov: 52}, T.oneNight, T.day1),
      actors: [t < T.started ? {look: L.meClimb, p: [0, 0, FACE_Z + 1.6], ry: Math.PI, face: 'stare', headX: -0.45, arm: -0.4, armL: -0.4} : c]};
  }
  // 14. dia 1, 2, 3: el muro es enorme y yo diminuto
  if (t < T.fourth) {
    const c = climber(t);
    const y = c.p[1];
    const sky = t < T.day2 ? SKY_DAY : t < T.day3 ? '#f9a86b' : '#7c6bb0';
    const wide = t < T.day2 ? {p: [34, y + 4, 46] as V3, l: [0, y + 2, 4] as V3, fov: 50} : t < T.day3 ? {p: [-30, y + 10, 40] as V3, l: [0, y, 4] as V3, fov: 50} : {p: [8, y + 3, 14] as V3, l: [0, y + 1.2, 4] as V3, fov: 52};
    return {sky, cam: wide, actors: [c]};
  }
  // 15. la cuarta mañana llegue arriba
  if (t < T.looked) {
    const y = climbY(t);
    const onTop = t > T.fourth + 0.9;
    const me: Actor = onTop ? {look: L.meClimb, p: [0, WALL_H, 1.5], ry: Math.PI, face: 'stare', arm: -0.3, armL: -0.3} : climber(t);
    return {sky: SKY_DAWN, cam: mx({p: [12, y + 4, 16], l: [0, y, 3], fov: 50}, {p: [10, WALL_H + 5, 13], l: [0, WALL_H + 1.5, 0], fov: 50}, T.fourth, T.looked), actors: [me]};
  }
  // 16. y mire hacia abajo (por encima del hombro)
  if (t < T.there) {
    return {sky: SKY_DAWN, cam: mx({p: [0.4, WALL_H + 4.4, 5.5], l: [0, WALL_H + 1, -10], fov: 52}, {p: [0.4, WALL_H + 5, 5], l: [0, WALL_H - 30, -40], fov: 54}, T.looked, T.there),
      actors: [{look: L.me, p: [0, WALL_H, 0.5], ry: Math.PI, face: 'stare', headX: 0.4}]};
  }
  // 17. un pueblo exactamente igual: mismas casas rotas, misma basura, mismas caras cansadas
  if (t < T.kid) {
    if (t < T.same + 0.0) return {sky: SKY_DAWN, cam: mx({p: [0, WALL_H + 20, 4], l: [0, 0, -40], fov: 55}, {p: [0, WALL_H + 14, 0], l: [0, 0, -46], fov: 55}, T.there, T.same), actors: theirCrowd('stare')};
    return {sky: SKY_DAWN, cam: mx({p: [0, 3, -5.5], l: [0, 2.3, -15], fov: 52}, {p: [0, 2.8, -7.5], l: [0, 2.4, -15], fov: 48}, T.same, T.kid), actors: theirCrowd(t > at('tired', 2) ? 'sad' : 'stare')};
  }
  // 18. un niño del otro lado me señala: «¡Mira! ¡Uno de los ricos!»
  const pK: V3 = [1, 0, -10.5];
  if (t < T.waiting) {
    const kid: Actor = {look: L.kid, p: pK, ry: 0.1, face: t > at('pointed') ? 'shock' : 'stare', arm: t > at('pointed') ? -2.9 : 0, headX: -0.5};
    if (t < T.look) return {sky: SKY_DAWN, cam: mx(face(pK, 4, 1.2, 2.2, 46), face(pK, 3, 0.8, 2.2, 44), T.kid, T.look), actors: [kid, ...theirCrowd('stare').slice(3)]};
    return {sky: SKY_DAWN, cam: mx({p: [1, 1.4, -15], l: [0, WALL_H - 10, 0], fov: 50}, {p: [1, 1.6, -13], l: [0, WALL_H, 0], fov: 46}, T.look, T.waiting),
      actors: [kid, ...theirCrowd('joy', -0.6), {look: L.me, p: [0, WALL_H, -1.5], ry: Math.PI, face: 'shock'}]};
  }
  // 19. estaban esperando nuestra basura (manos vacias hacia arriba)
  if (t < T.back) {
    return {sky: SKY_DAWN, cam: mx({p: [0, 14, -3], l: [0, 2, -15], fov: 52}, {p: [0, 10, -4], l: [0, 2, -15], fov: 50}, T.waiting, T.back), actors: [...theirCrowd('smile', -0.6, -2.2), {look: L.kid, p: pK, face: 'joy', arm: -2.6, armL: -2.6, headX: -0.6}]};
  }
  // 20. mire mi pueblo... y luego el suyo (vista que muestra los dos lados identicos)
  if (t < T.shine) {
    if (t < T.then) {
      const turn = ramp(t, T.back, T.back + 0.35);
      return {sky: SKY_DAWN, cam: {p: [6.5, WALL_H + 4, 3], l: [0, WALL_H + 2.3, 0.5], fov: 48}, actors: [{look: L.me, p: [0, WALL_H, 0.5], ry: lerp(Math.PI, 0.2, turn) + 0.0, face: 'stare'}]};
    }
    return {sky: SKY_DAWN, cam: mx({p: [-140, 130, 0], l: [0, 10, 0], fov: 50}, {p: [-125, 120, 0], l: [0, 12, 0], fov: 50}, T.then, T.shine), actors: [{look: L.me, p: [0, WALL_H, 0.5], ry: Math.PI, face: 'stare'}]};
  }
  // 21. algo empezo a brillar: una escalera de oro hasta las nubes
  const k = easeOut(ramp(t, T.stair, T.going + 0.8));
  const me: Actor = {look: L.me, p: [0, WALL_H, 1.5], ry: Math.PI, face: 'shock', headX: -0.6, arm: t > T.stair ? -0.6 : 0};
  if (t < T.stair) return {sky: SKY_DAWN, cam: mx({p: [0.5, WALL_H + 4.2, 11], l: [0, WALL_H + 2.4, 1], fov: 46}, {p: [0.4, WALL_H + 3.6, 8], l: [0, WALL_H + 3, 1], fov: 46}, T.shine, T.stair),
    actors: [{...me, ry: 0}], extra: <GoldStairs k={0.02 + 0.03 * ramp(t, T.shine, T.stair)} t={t} />};
  return {sky: t < T.going ? SKY_DAWN : '#fcd9a0', clouds: true,
    cam: mx({p: [28, WALL_H + 1, 32], l: [0, WALL_H + 20, -4], fov: 56}, {p: [34, WALL_H + 40, 60], l: [0, WALL_H + 75, -8], fov: 58}, T.stair, T.part + 0.6),
    actors: [me], extra: <GoldStairs k={k} t={t} />};
};

// ---------- subtitulo de una palabra (amarillo, centro) ----------
const OneWord: React.FC<{t: number; ws?: Wd[]}> = ({t, ws = WS}) => {
  const ms = t * 1000;
  const w = ws.find((x, i) => ms >= x.start_ms - 30 && ms < (ws[i + 1] ? Math.min(ws[i + 1].start_ms - 30, x.end_ms + 400) : x.end_ms + 400));
  if (!w) return null;
  const k = easeOut(ramp(t, w.start_ms / 1000 - 0.03, w.start_ms / 1000 + 0.05));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`}}>
      <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 104, letterSpacing: 1, color: '#ecff3d', WebkitTextStroke: '8px #1c1f00', paintOrder: 'stroke fill', textShadow: '0 6px 0 #1c1f00, 0 0 18px rgba(0,0,0,0.45)'}}>{w.text.replace(/[,.;!?¿¡]/g, '').toLowerCase()}</span>
    </div>
  );
};

const Big: React.FC<{text: string; t: number; t0: number; color?: string; top?: number}> = ({text, t, t0, color = '#fff', top = 230}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 120, color, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', transform: `scale(${1.35 - 0.35 * easeOut(ramp(t, t0, t0 + 0.18))})`}}>{text}</div>
);

/** es: version en espanol (misma imagen, voz y textos en espanol) */
export const MurallaShort: React.FC<{es?: boolean}> = ({es = false}) => {
  const tr = (en: string, sp: string) => (es ? sp : en);
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const sh = shotAt(t);
  const cam: Cam = {p: [sh.cam.p[0] + Math.sin(t * 1.3) * 0.04, sh.cam.p[1] + Math.sin(t * 1.7) * 0.03, sh.cam.p[2]], l: sh.cam.l, fov: sh.cam.fov};
  const cuts = [T.giant, T.nobody, T.they, T.night, T.shoes, T.us, T.rosa, T.fell, T.sam, T.rule, T.because, T.tired, T.oneNight, T.day1, T.day2, T.day3, T.fourth, T.looked, T.there, T.same, T.kid, T.look, T.waiting, T.back, T.then, T.shine, T.stair];
  const punches = [0.75, T.tv + 0.3, T.fellD, T.look, T.stair, T.part];
  const impacts = [0.75, T.tv + 0.3, T.fellD];
  const stickers: Sticker[] = [{at: at('rich'), e: '💰', x: 800, y: 520, s: 0.9}, {at: T.sandwich, e: '🥪', x: 820, y: 560, s: 0.8}, {at: at('crown'), e: '👑', x: 800, y: 520, s: 0.8},
    {at: T.ever, e: '🚫', x: 820, y: 540, s: 0.9}, {at: T.fellD, e: '😱', x: 800, y: 560, s: 0.9}, {at: T.shine + 0.4, e: '✨', x: 820, y: 520, s: 1}];
  const scene = (
    <World cam={cam} sky={sh.sky}>
      <WallWorld es={es} />
      {sh.clouds && <HighClouds y={WALL_H + 110} />}
      {sh.actors.map((a, i) => <Blocky key={i} t={t} ph={i * 1.7} life={1} {...a} />)}
      {sh.extra}
    </World>
  );
  const day = t >= T.day1 && t < T.fourth ? (t < T.day2 ? tr('DAY 1', 'DÍA 1') : t < T.day3 ? tr('DAY 2', 'DÍA 2') : tr('DAY 3', 'DÍA 3')) : t >= T.fourth && t < T.looked ? tr('DAY 4', 'DÍA 4') : null;
  const day0 = t < T.day2 ? T.day1 : t < T.day3 ? T.day2 : t < T.fourth ? T.day3 : T.fourth;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(es ? 'murallaes/mezcla.wav' : 'muralla/mezcla.wav')} />
      <Dopa t={t} dur={MURALLA_DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar="#ecff3d">
        <AbsoluteFill>{scene}
          {(sh.tint ?? 0) > 0 && <AbsoluteFill style={{background: '#0b1640', opacity: sh.tint, mixBlendMode: 'multiply'}} />}
          <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - Math.abs(t - 0.75) / 0.12) * 0.6}} />
          {t >= T.shine && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, rgba(255,226,120,0.55), rgba(255,200,60,0) 60%)', opacity: easeOut(ramp(t, T.shine, T.stair))}} />}
        </AbsoluteFill>
      </Dopa>
      {t < T.giant && <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 84, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', transform: `scale(${t < 0.12 ? 1.4 - t * 3.3 : 1})`}}>{tr('IN THIS TOWN…', 'EN ESTE PUEBLO…')}</div>}
      {t >= T.giant && t < T.nobody && <Big text={tr('50 METERS', '50 METROS')} t={t} t0={at('50')} color="#ecff3d" top={330} />}
      {day && <Big text={day} t={t} t0={day0} />}
      {t < T.part && <OneWord t={t} ws={es ? (wordsEs as Wd[]) : WS} />}
      {t >= T.part && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 190, color: '#ffd84a', textAlign: 'center', lineHeight: 0.95, WebkitTextStroke: '12px #3b2400', paintOrder: 'stroke fill', textShadow: '0 12px 0 #3b2400', transform: `scale(${0.5 + 0.5 * easeOut(ramp(t, T.part, T.part + 0.3))})`, marginTop: -200}}>
            {tr('PART 2', 'PARTE 2')}
          </div>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 78, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', marginTop: 20, opacity: ramp(t, T.part + 0.4, T.part + 0.7)}}>
            {tr("follow so you don't miss it 🔔", 'sígueme para verla 🔔')}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const MurallaThumb: React.FC = () => {
  loadFonts();
  const cam: Cam = {p: [30, 18, 70], l: [0, 42, 4], fov: 55};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam} sky={SKY_DAWN}>
        <WallWorld />
        <Blocky look={L.meClimb} p={[2, 44, FACE_Z + 0.75]} ry={Math.PI} face="frown" arm={-2.9} armL={-2.4} s={2.4} />
        <GoldStairs k={1} t={0.3} />
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 120, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        DON'T CLIMB<br /><span style={{color: '#ecff3d'}}>THE WALL</span>
      </div>
    </AbsoluteFill>
  );
};

export const MurallaEsShort: React.FC = () => <MurallaShort es />;

export const MurallaEsThumb: React.FC = () => {
  loadFonts();
  const cam: Cam = {p: [30, 18, 70], l: [0, 42, 4], fov: 55};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <World cam={cam} sky={SKY_DAWN}>
        <WallWorld es />
        <Blocky look={L.meClimb} p={[2, 44, FACE_Z + 0.75]} ry={Math.PI} face="frown" arm={-2.9} armL={-2.4} s={2.4} />
        <GoldStairs k={1} t={0.3} />
      </World>
      <div style={{position: 'absolute', left: 30, right: 30, top: 150, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 118, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        NO ESCALES<br /><span style={{color: '#ecff3d'}}>EL MURO</span>
      </div>
    </AbsoluteFill>
  );
};
