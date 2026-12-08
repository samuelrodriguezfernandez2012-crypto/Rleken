import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, Sticker} from '../dopa';
import {World, Church, Blocky, Look, Face, Cam, mixCam, toScreen, W} from './kit';
import wordsEs from './words.json';
import wordsEn from '../puebloen/words.json';

/** «En este pueblo, todos ven tu saldo encima de la cabeza» (ES + EN) */
type Wd = {text: string; start_ms: number; end_ms: number};
const F = 'Montserrat';
type V3 = [number, number, number];

// ---------- reparto ----------
const L: Record<string, Look> = {
  me: {shirt: '#f8fafc', pants: '#3b5b8c', jeans: true, hair: 'cap', hairColor: '#1d4ed8', capUnder: '#4a2c14', iris: '#5b3a1e', shoes: '#f1f1f1', pattern: 'stripe'},
  dad: {shirt: '#4d5b3a', pattern: 'plaid', pants: '#1c1c1c', hair: 'short', hairColor: '#2b1b10', iris: '#5b3a1e'},
  mom: {shirt: '#ec4899', pants: '#111827', hair: 'long', hairColor: '#111111', lashes: true, iris: '#7c3a10', shoes: '#be185d'},
  kevin: {shirt: '#18181b', jacket: '#3f3f46', pants: '#27272a', hair: 'spiky', hairColor: '#2563eb', chain: true, glasses: true, shoes: '#f5f5f5'},
  lopez: {shirt: '#15803d', pants: '#14532d', hair: 'cap', hairColor: '#6b7280', capUnder: '#1c1917', mop: true, skin: '#c98a55'},
  grandma: {shirt: '#a21caf', pants: '#4a044e', hair: 'bun', hairColor: '#d4d4d8', lashes: true, iris: '#3b82f6'},
  priest: {shirt: '#111111', pants: '#111111', hair: 'bald', collar: true, skin: '#e8b98a'},
};
const P: Record<string, V3> = {
  dad: [-5.7, 0, 1.75], mom: [-4.5, 0, 1.75], me: [-3.3, 0, 1.75],
  kevin: [4.5, 0, -1.25], grandma: [3.3, 0, 4.75], lopez: [8.6, 0, 2.5], priest: [6.2, 0, -7.2],
};
const EXTRAS: {p: V3; look: Look}[] = [
  [-5.5, -4.25, '#f59e0b', 'short'], [-3.6, -4.25, '#06b6d4', 'long'], [3.6, -4.25, '#84cc16', 'spiky'], [5.6, -4.25, '#f97316', 'short'],
  [-5.6, -1.25, '#64748b', 'bun'], [-3.4, -1.25, '#eab308', 'short'], [5.8, -1.25, '#8b5cf6', 'long'],
  [5.9, 1.75, '#0ea5e9', 'short'], [5.4, 4.75, '#fb923c', 'short'],
].map(([x, z, c, h], i) => ({p: [x as number, 0, z as number], look: {shirt: c as string, pants: '#27272a', hair: (h === 'long' ? 'long' : h === 'bun' ? 'bob' : i % 2 ? 'swoop' : h) as Look['hair'], hairColor: ['#3b2412', '#111', '#c2410c', '#fde68a'][i % 4], lashes: h === 'long' || h === 'bun', iris: ['#5b3a1e', '#2563eb', '#16a34a'][i % 3]}}));

const head = (p: V3, dy = 2.5): V3 => [p[0], dy, p[2]];
const close = (p: V3, d = 2.7, side = 0.4, h = 2.7, fov = 50): Cam => ({p: [p[0] + side, h, p[2] + d], l: head(p, 2.45), fov});

// ---------- textos por idioma ----------
type Lang = {words: Wd[]; money: (n: number) => string; audio: string; k: Record<string, [RegExp, number?]>; end: [string, string]; hook: string; toys: string};
const usd = (n: number) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
const eur = (n: number) => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('de-DE', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + ' €';
const EN: Lang = {
  words: wordsEn, money: usd, audio: 'puebloen/mezcla.wav', hook: 'IN THIS TOWN…', toys: 'NO',
  end: ['WHAT WOULD', 'YOURS SAY? 👇'],
  k: {today: [/^today/i], church: [/^church/i], kevin: [/^Kevin/], cash1: [/3\.12/], says: [/^says/], janitor: [/^janitor/], m42: [/^\$42/], mopping: [/^mopping/], grandma: [/^Grandma/], g11: [/^\$11/], happiest: [/^happiest/], priest: [/^priest/], up1: [/^up\./], everyone: [/^Everyone/], worst: [/^worst/], whole: [/^whole/], toys: [/^toys/], vac: [/^vacations/], pizza: [/^pizza/], walked: [/^walked/, 2], gasp: [/^gasped/], d900: [/900,000/], mom: [/^Mom$/], phone: [/^phone/], dropping: [/^dropping/], d400: [/400,000/], d200: [/^\$200/], d0: [/^\$0/], momup: [/^up\./, 2], me: [/^me\?/], looked: [/^looked/], m40: [/-\$40/], owe: [/^owe/], what: [/^What/]},
};
const ES: Lang = {
  words: wordsEs, money: eur, audio: 'pueblo/mezcla.wav', hook: 'EN ESTE PUEBLO…', toys: 'SIN',
  end: ['¿QUÉ PONDRÍA', 'ENCIMA DE TI? 👇'],
  k: {today: [/^hoy/i], church: [/^iglesia/i], kevin: [/^Kevin/], cash1: [/3,12/], says: [/^Dice/], janitor: [/^conserje/], m42: [/^42/], mopping: [/^fregando/], grandma: [/^abuela/], g11: [/^11/], happiest: [/^feliz/], priest: [/^cura/], up1: [/^subió/], everyone: [/^mundo/], worst: [/^peor/], whole: [/^vida/], toys: [/^juguetes/], vac: [/^vacaciones/], pizza: [/^pizza/], walked: [/^Entró/], gasp: [/^aire/], d900: [/^900/], mom: [/^madre/], phone: [/^móvil/], dropping: [/^bajar/], d400: [/^400/], d200: [/^200/], d0: [/^0\./], momup: [/^subió/, 2], me: [/^yo\?/], looked: [/^arriba/], m40: [/^Menos/], owe: [/^debo/], what: [/^¿Qué/]},
};

const timesOf = (lg: Lang) => {
  const T: Record<string, number> = {};
  for (const [name, [re, n = 1]] of Object.entries(lg.k)) {
    let c = 0;
    const w = lg.words.find((x) => re.test(x.text) && ++c === n);
    if (!w) throw new Error('falta palabra ' + name);
    T[name] = w.start_ms / 1000;
  }
  return T;
};

/** etiqueta de saldo flotando sobre la cabeza */
const Tag: React.FC<{cam: Cam; p: V3; txt: string; t: number; at: number; color?: string; big?: number; y?: number}> = ({cam, p, txt, t, at, color = '#16a34a', big = 1, y = 3.35}) => {
  if (t < at) return null;
  const s = toScreen(cam, [p[0], y, p[2]]);
  if (!s.vis || s.x < -300 || s.x > W + 300) return null;
  const k = easeOut(ramp(t, at, at + 0.18));
  const pop = 1 + 0.25 * Math.max(0, 1 - (t - at) / 0.25);
  return (
    <div style={{position: 'absolute', left: s.x, top: s.y, transform: `translate(-50%, -100%) scale(${k * pop * big})`, transformOrigin: '50% 100%',
      background: '#fff', borderRadius: 60, padding: '10px 30px 10px 18px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
      <svg width={44} height={44} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={color} /><text x={12} y={17} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff" fontFamily={F}>$</text></svg>
      <span style={{fontFamily: F, fontWeight: 900, fontSize: 52, color}}>{txt}</span>
    </div>
  );
};

/** subtitulo de una palabra (como el formato de referencia) */
const OneWord: React.FC<{t: number; words: Wd[]}> = ({t, words}) => {
  const ms = t * 1000;
  const w = words.find((x, i) => ms >= x.start_ms - 40 && ms < (words[i + 1] ? Math.min(words[i + 1].start_ms - 40, x.end_ms + 500) : x.end_ms + 500));
  if (!w) return null;
  const k = easeOut(ramp(t, w.start_ms / 1000 - 0.04, w.start_ms / 1000 + 0.06));
  const money = /[$€\d]/.test(w.text);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', transform: `scale(${0.8 + 0.2 * k})`}}>
      <span style={{fontFamily: F, fontWeight: 900, fontSize: money ? 110 : 96, color: money ? '#4ade80' : '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000'}}>{w.text.replace(/[,.;]$/, '')}</span>
    </div>
  );
};

const make = (lg: Lang) => {
  const T = timesOf(lg);
  const last = lg.words[lg.words.length - 1].end_ms / 1000;
  const DUR = Math.ceil((last + 2.6) * 10) / 10;
  // "huss huss" del protagonista a camara
  const HU = lg.words.find((w) => w.text.startsWith('HUSS'))!.start_ms / 1000 - 0.3;
  const HE = last + 0.35;
  const m = lg.money;

  const Short: React.FC = () => {
    loadFonts();
    const t = useCurrentFrame() / FPS;
    const sh = (a: number, b: number) => t >= a && t < b;
    const loc = (a: number, b: number) => easeOut(ramp(t, a, b));
    // ---------- estado de cada personaje ----------
    const faces: Record<string, Face> = {me: 'smile', dad: 'smile', mom: 'smile', kevin: 'smug', lopez: 'smile', grandma: 'grin', priest: 'smile'};
    const st: Record<string, {ry?: number; headY?: number; headX?: number; arm?: number; armL?: number; jump?: number; walk?: number; p?: V3}> = {};
    const crowdFace: Face = sh(T.everyone, T.worst) ? 'stare' : sh(T.gasp - 0.3, T.mom) ? 'shock' : 'smile';
    if (t < 0.75 || sh(T.d900, T.mom)) { faces.dad = 'grin'; }
    if (sh(T.today, T.church)) { faces.me = 'sad'; faces.dad = 'stare'; faces.mom = 'stare'; }
    if (sh(T.says, T.janitor)) { st.kevin = {arm: -1.2}; }
    if (sh(T.janitor, T.grandma)) { faces.lopez = 'smug'; st.lopez = {arm: -0.6 + Math.sin(t * 9) * 0.5}; }
    if (sh(T.happiest, T.priest)) { st.grandma = {jump: Math.abs(Math.sin(t * 10)) * 0.5, arm: -2.6, armL: -2.6}; }
    // el cura pasa por la caja
    const pk = ramp(t, T.priest, T.up1 + 0.3);
    st.priest = {p: [6.2 + pk * 1.3, 0, -7.2 + pk * 1.2], walk: sh(T.priest, T.up1 + 0.3) ? Math.sin(t * 18) * 0.6 : 0, ry: sh(T.priest, T.everyone) ? 0.9 : 0};
    if (sh(T.up1, T.worst)) faces.priest = 'shock';
    if (sh(T.worst, T.walked)) { faces.me = 'sad'; }
    // papa entra por la puerta
    const wk = ramp(t, T.walked, T.gasp);
    if (sh(T.walked, T.d900)) st.dad = {p: [-0.5, 0, 12 - wk * 4], walk: Math.sin(t * 18) * 0.6, ry: Math.PI};
    if (sh(T.d900, T.mom)) st.dad = {p: [-0.5, 0, 8], ry: Math.PI, arm: -2.4, armL: -2.4};
    if (sh(T.mom, T.what)) { faces.mom = sh(T.phone, T.what) ? 'smug' : 'stare'; }
    if (t >= T.phone && t < T.what) st.mom = {arm: -1.4};
    if (sh(T.dropping, T.me)) { faces.dad = t > T.d0 ? 'shock' : 'sad'; }
    if (t >= T.me) { faces.me = t > T.m40 ? 'shock' : 'stare'; st.me = {headX: -0.35 * loc(T.looked, T.looked + 0.3)}; }
    const huss = t >= HU && t < HE;
    if (huss) { faces.me = 'grin'; st.me = {jump: Math.abs(Math.sin(t * 9)) * 0.35, arm: -0.9 + Math.sin(t * 14) * 0.5, armL: -0.9 - Math.sin(t * 14) * 0.5, headX: Math.sin(t * 12) * 0.25}; }
    if (t >= T.owe && t < T.what) { faces.kevin = 'smug'; st.kevin = {arm: -2.2 + Math.sin(t * 10) * 0.3}; }
    // en el hook (flash-forward) y en la sorpresa todos miran hacia la puerta
    const turnK = sh(T.priest, T.everyone) ? 1 : sh(T.everyone, T.worst) ? 1 - easeOut(ramp(t, T.everyone + 0.1, T.everyone + 0.7)) : 0;
    
    // quien esta en foco (se mueve mas)
    const focus = t < 0.75 ? 'dad' : t < T.church ? 'me' : t < T.kevin ? 'all' : t < T.janitor ? 'kevin' : t < T.grandma ? 'lopez' : t < T.priest ? 'grandma' : t < T.everyone ? 'priest' : t < T.worst ? 'all' : t < T.walked ? 'me' : t < T.mom ? 'dad' : t < T.dropping ? 'mom' : t < T.me ? 'both' : t < T.owe ? 'me' : t < T.what ? 'kevin' : huss ? 'me' : 'all';
    const act = (n: string) => (focus === n || (focus === 'both' && (n === 'dad' || n === 'mom')) ? 1 : focus === 'all' ? 0.55 : 0.25);
    // ---------- plano segun el momento ----------
    let cam: Cam;
    const dadPos: V3 = (st.dad?.p ?? P.dad);
    const mixT = (a: Cam, b: Cam, t0: number, t1: number) => mixCam(a, b, easeOut(ramp(t, t0, t1)));
    if (t < 0.75) cam = mixT(close([-0.5, 0, 8], 4.2, 0, 2.6, 46), close([-0.5, 0, 8], 3.2, 0, 2.6, 46), 0, 0.75);
    else if (t < T.today) cam = mixT({p: [0, 7.5, 13], l: [0, 1.5, -2], fov: 50}, {p: [0, 5.5, 10.5], l: [0, 2, -2], fov: 50}, 0.75, T.today);
    else if (t < T.church) cam = mixT(close(P.mom, 4.0, 0, 2.8, 42), close(P.mom, 3.5, 0, 2.8, 42), T.today, T.church);
    else if (t < T.kevin) cam = mixT({p: [0, 3.5, 12], l: [0, 3, -8], fov: 55}, {p: [0, 4, 9], l: [0, 3.5, -8], fov: 55}, T.church, T.kevin);
    else if (t < T.janitor) cam = mixT(close(P.kevin, 3.0, -0.3), close(P.kevin, 2.5, -0.2), T.kevin, T.janitor);
    else if (t < T.grandma) cam = mixT(close(P.lopez, 3.9, -1.2), close(P.lopez, 3.0, -0.8), T.janitor, T.grandma);
    else if (t < T.priest) cam = mixT(close(P.grandma, 3.6, 0.8), close(P.grandma, 2.8, 0.4), T.grandma, T.priest);
    else if (t < T.everyone) cam = mixT({p: [9.2, 3.2, -2.4], l: [7.0, 2.2, -6.8], fov: 50}, {p: [9.0, 3.0, -3.2], l: [7.2, 2.2, -6.6], fov: 46}, T.priest, T.everyone);
    else if (t < T.worst) cam = mixT({p: [0, 3.8, 8.5], l: [0, 2.2, -2], fov: 54}, {p: [0, 3.5, 7.2], l: [0, 2.2, -2], fov: 52}, T.everyone, T.worst);
    else if (t < T.walked) cam = mixT(close(P.me, 3.2, 0.5), close(P.me, 2.7, 0.2), T.worst, T.walked);
    else if (t < T.d900) cam = mixT({p: [0, 3.2, 2], l: [-0.5, 2.2, 12], fov: 50}, {p: [-0.3, 3, 4], l: [-0.5, 2.3, 12], fov: 46}, T.walked, T.d900);
    else if (t < T.mom) cam = mixT({p: [-0.5, 2.7, 4.6], l: [-0.5, 2.6, 8], fov: 46}, {p: [-0.5, 2.7, 5.4], l: [-0.5, 2.7, 8], fov: 46}, T.d900, T.mom);
    else if (t < T.dropping) cam = mixT(close(P.mom, 2.4, -0.4), close(P.mom, 1.9, -0.2), T.mom, T.dropping);
    else if (t < T.me) cam = mixT({p: [-5.1, 3.1, 6.8], l: [-5.1, 2.8, 1.75], fov: 50}, {p: [-5.1, 3.1, 6.2], l: [-5.1, 2.8, 1.75], fov: 50}, T.dropping, T.me);
    else if (t < T.owe) cam = mixT(close(P.me, 3.0, 0.3, 2.4), close(P.me, 2.6, 0.1, 2.2), T.me, T.owe);
    else if (t < T.what) cam = close(P.kevin, 2.7, -0.3);
    else if (huss) cam = mixT(close(P.me, 3.6, 0, 2.3, 48), close(P.me, 3.0, 0, 2.3, 48), HU, HE);
    else cam = mixT({p: [0, 7, 14], l: [0, 1.5, -2], fov: 50}, {p: [0, 6, 12], l: [0, 2, -2], fov: 50}, T.what, DUR);

    {
      const z = Math.floor(t / 0.85) % 2 ? 0.86 : 1;
      cam = {p: [cam.p[0] + Math.sin(t * 2.1) * 0.05, cam.p[1] + Math.sin(t * 2.7) * 0.04, cam.p[2]], l: cam.l, fov: (cam.fov ?? 45) * z};
    }
    // papa sentado en su sitio salvo cuando entra
    const dadP: V3 = t < 0.75 ? [-0.5, 0, 8] : dadPos;
    const dadRy = t < 0.75 ? Math.PI : st.dad?.ry ?? 0;
    // el papa mira a la camara: en el hook y en la revelacion
    const facingDad = t < 0.75;

    // ---------- saldos ----------
    const dadMoney = t < T.d400 ? 900000 : t < T.d200 ? 400000 : t < T.d0 ? 200 : 0;
    const momMoney = t < T.momup - 0.6 ? 2350 : Math.round(2350 + 900000 * easeOut(ramp(t, T.momup - 0.6, T.momup + 0.2)));
    const priestMoney = Math.round(85 + 5000 * easeOut(ramp(t, T.up1 - 0.4, T.up1 + 0.2)));
    const showAll = t >= 0.75 && t < T.today + 0.2;
    const pop0 = (i: number) => 0.9 + i * 0.12;

    const scene = (
      <World cam={cam}>
        <Church />
        {EXTRAS.map((e, i) => <Blocky key={i} look={e.look} p={e.p} face={crowdFace} t={t} act={focus === 'all' ? 0.6 : 0.3} ph={i * 1.3} ry={Math.PI * turnK} headY={Math.sin(t * 2 + i) * 0.08} />)}
        <Blocky look={L.me} p={P.me} face={faces.me} t={t} act={act('me')} ph={0.0} {...st.me} ry={Math.PI * turnK} />
        <Blocky look={L.mom} p={P.mom} face={faces.mom} t={t} act={act('mom')} ph={1.7} {...st.mom} ry={Math.PI * turnK} />
        <Blocky look={L.dad} p={dadP} face={faces.dad} t={t} act={act('dad')} ph={4.1} {...st.dad} ry={facingDad ? 0 : dadRy} />
        <Blocky look={L.kevin} p={P.kevin} face={faces.kevin} t={t} act={act('kevin')} ph={3.4} {...st.kevin} ry={Math.PI * turnK} />
        <Blocky look={L.grandma} p={P.grandma} face={faces.grandma} t={t} act={act('grandma')} ph={5.1} {...st.grandma} ry={Math.PI * turnK} />
        <Blocky look={L.lopez} p={P.lopez} face={faces.lopez} t={t} act={act('lopez')} ph={6.8} {...st.lopez} ry={turnK > 0 ? Math.PI * turnK : -0.4} />
        <Blocky look={L.priest} p={st.priest.p ?? P.priest} face={faces.priest} t={t} act={act('priest')} ph={2.9} walk={st.priest.walk} ry={st.priest.ry} />
      </World>
    );
    const priestP = st.priest.p ?? P.priest;
    const tags = (
      <>
        {/* hook: flash-forward del saldo del padre */}
        {t < 0.75 && <Tag cam={cam} p={[-0.5, 0, 8]} txt={m(900000)} t={t} at={0} color="#ca8a04" big={1.5} />}
        {showAll && <>
          <Tag cam={cam} p={P.kevin} txt={m(3.12)} t={t} at={pop0(0)} />
          <Tag cam={cam} p={P.lopez} txt={m(42000000)} t={t} at={pop0(1)} />
          <Tag cam={cam} p={P.grandma} txt={m(11)} t={t} at={pop0(2)} />
          <Tag cam={cam} p={P.dad} txt="???" t={t} at={pop0(3)} color="#71717a" />
          <Tag cam={cam} p={P.mom} txt={m(2350)} t={t} at={pop0(4)} />
          {EXTRAS.slice(0, 7).map((e, i) => <Tag key={i} cam={cam} p={e.p} txt={m([12, 830, 4.5, 65000, 230, 19, 1200][i])} t={t} at={pop0(5 + i)} />)}
        </>}
        {sh(T.kevin, T.janitor) && <Tag cam={cam} p={P.kevin} txt={m(3.12)} t={t} at={T.cash1} color="#dc2626" big={1.2} />}
        {sh(T.janitor, T.grandma) && <Tag cam={cam} p={P.lopez} txt={m(42000000)} t={t} at={T.m42} color="#ca8a04" big={1.15} />}
        {sh(T.grandma, T.priest) && <Tag cam={cam} p={P.grandma} txt={m(11) + ' 🎟️'} t={t} at={T.g11} big={1.2} />}
        {sh(T.priest, T.everyone) && <Tag cam={cam} p={priestP} txt={m(priestMoney)} t={t} at={T.priest + 0.3} color={t > T.up1 - 0.4 ? '#ca8a04' : '#16a34a'} big={1.1} />}
        {sh(T.everyone, T.worst) && <Tag cam={cam} p={[7.5, 0, -6]} txt={m(5085)} t={t} at={T.everyone} color="#ca8a04" big={0.9} />}
        {sh(T.d900, T.mom) && <Tag cam={cam} p={[-0.5, 0, 8]} txt={m(900000)} t={t} at={T.d900} color="#ca8a04" big={1.4} />}
        {sh(T.mom, T.dropping) && <Tag cam={cam} p={P.mom} txt={m(2350)} t={t} at={T.mom} big={1.2} />}
        {sh(T.dropping, T.me) && <>
          <Tag cam={cam} p={P.dad} txt={m(dadMoney)} t={t} at={T.dropping} color={dadMoney > 1000 ? '#ca8a04' : '#dc2626'} big={1.05} />
          <Tag cam={cam} p={P.mom} txt={m(momMoney)} t={t} at={T.dropping} color={momMoney > 1000000 ? '#ca8a04' : '#16a34a'} big={1.05} />
        </>}
        {sh(T.me, T.owe) && <Tag cam={cam} p={P.me} txt={m(-40)} t={t} at={T.m40} color="#dc2626" big={1.35} />}
        {sh(T.owe, T.what) && <Tag cam={cam} p={P.kevin} txt={m(43.12)} t={t} at={T.owe} big={1.2} />}
      </>
    );

    // ---------- efectos ----------
    const cuts = [0.75, T.today, T.church, T.kevin, T.janitor, T.grandma, T.priest, T.everyone, T.worst, T.walked, T.d900, T.mom, T.dropping, T.me, T.owe, T.what, HU, HE];
    const punches = [0.02, T.cash1, T.m42, T.g11, T.up1, T.gasp, T.d900, T.d400, T.d200, T.d0, T.m40, HU + 0.3];
    const impacts = [0.02, T.d900, T.d0, T.m40];
    const stickers: Sticker[] = [
      {at: T.cash1 + 0.2, e: '🤡', x: 780, y: 520, s: 0.8}, {at: T.m42 + 0.2, e: '🤑', x: 120, y: 520, s: 0.8}, {at: T.g11 + 0.3, e: '👵', x: 800, y: 560, s: 0.7},
      {at: T.up1, e: '😳', x: 120, y: 600, s: 0.8}, {at: T.toys, e: '🧸', x: 200, y: 700, s: 1}, {at: T.vac, e: '🏖️', x: 540, y: 700, s: 1}, {at: T.pizza, e: '🍕', x: 860, y: 700, s: 1},
      {at: T.gasp, e: '😱', x: 820, y: 520, s: 0.9}, {at: T.d0 + 0.1, e: '💀', x: 140, y: 520, s: 0.9}, {at: T.m40 + 0.2, e: '😭', x: 820, y: 560, s: 0.9},
    ];
    const noLife = sh(T.whole, T.walked);
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <Audio src={staticFile(lg.audio)} />
        <Dopa t={t} dur={DUR} cuts={cuts} punches={punches} impacts={impacts} stickers={stickers} bar="#4ade80">
          <AbsoluteFill>{scene}{tags}
            {/* flash blanco en el gancho y en la revelacion */}
            <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - t / 0.12) * 0.8 + Math.max(0, 1 - Math.abs(t - T.d900) / 0.1) * 0.7}} />
            {noLife && <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />}
            {noLife && [T.toys, T.vac, T.pizza].map((a, i) => t >= a && (
              <div key={i} style={{position: 'absolute', left: 90 + i * 320, top: 560, width: 260, textAlign: 'center', transform: `scale(${easeOut(ramp(t, a, a + 0.15))})`}}>
                <div style={{fontSize: 150}}>{['🧸', '🏖️', '🍕'][i]}</div>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, color: '#ef4444', fontFamily: F, fontWeight: 900}}>✕</div>
              </div>
            ))}
          </AbsoluteFill>
        </Dopa>
        {/* titulo de la serie */}
        {t < T.church && <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 82, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', transform: `scale(${t < 0.12 ? 1.5 - t * 4 : 1})`}}>{lg.hook}</div>}
        <OneWord t={t} words={lg.words} />
        {huss && (
          <div style={{position: 'absolute', left: 140, right: 140, top: 230, background: '#fff', border: '10px solid #000', borderRadius: 60, padding: '26px 20px', textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 80, lineHeight: 1, color: '#111', transform: `scale(${easeOut(ramp(t, HU, HU + 0.2))}) rotate(${Math.sin(t * 20) * 3}deg)`}}>
            HUSS HUSS<br />HUSSS HUSSS!
            <div style={{position: 'absolute', left: '46%', bottom: -58, width: 0, height: 0, borderLeft: '34px solid transparent', borderRight: '34px solid transparent', borderTop: '58px solid #000'}} />
          </div>
        )}
        {t >= T.what && !huss && (
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
            <div style={{fontFamily: F, fontWeight: 900, fontSize: 96, color: '#fff', textAlign: 'center', lineHeight: 1.05, WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', transform: `scale(${0.6 + 0.4 * easeOut(ramp(t, T.what, T.what + 0.25))})`, marginTop: -300}}>
              {lg.end[0]}<br />{lg.end[1]}
            </div>
            <div style={{fontSize: 170, marginTop: 30, transform: `translateY(${Math.abs(Math.sin(t * 6)) * 40}px)`}}>👇</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  };

  const Thumb: React.FC = () => {
    loadFonts();
    const cam = close([-0.5, 0, 8], 4.0, 0, 2.6, 46);
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <World cam={cam}>
          <Church />
          <Blocky look={L.dad} p={[-0.5, 0, 8]} face="grin" arm={-2.4} armL={-2.4} />
          <Blocky look={L.mom} p={[1.6, 0, 9.2]} face="shock" ry={-0.5} />
        </World>
        <Tag cam={cam} p={[-0.5, 0, 8]} txt={m(900000)} t={1} at={0} color="#ca8a04" big={1.6} />
        <div style={{position: 'absolute', left: 30, right: 30, top: 140, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
          {lg === EN ? <>EVERYONE SEES<br />YOUR <span style={{color: '#4ade80'}}>MONEY</span></> : <>TODOS VEN<br />TU <span style={{color: '#4ade80'}}>DINERO</span></>}
        </div>
      </AbsoluteFill>
    );
  };
  return {Short, Thumb, DUR};
};

const RES = make(ES), REN = make(EN);
export const PuebloShort = RES.Short, PuebloThumb = RES.Thumb, PUEBLO_DUR = RES.DUR;
export const PuebloEnShort = REN.Short, PuebloEnThumb = REN.Thumb, PUEBLOEN_DUR = REN.DUR;
