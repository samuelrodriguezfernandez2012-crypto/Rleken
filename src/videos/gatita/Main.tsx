import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from '../../fonts';
import {FPS} from '../../fx';
import {Captions} from '../../Captions';
import {ramp, easeOut} from '../futuro/vkit';
import {Dopa, wordTimes} from '../dopa';
import words from './words.json';

/** «La gatita de Nochebuena»: escenas 3D generadas con IA (Canva H3 Max / vidIQ MiniMax H3) + voces Speko */
export const DURATION_S = 55.5;
const W = 1080, H = 1920, F = 'Montserrat';
// duraciones reales de las escenas 3 y 4 (se generan aparte)
const C3 = 11, C4 = 13;

/** un plano: clip de origen, segundo de origen, inicio y fin en el video, encuadre (zoom y centro en % del clip) */
type Shot = {clip: string; src: number; at: number; end: number; z?: number; cx?: number; cy?: number; z2?: number; cx2?: number; cy2?: number};
const T3 = 30.4, T4 = T3 + C3;
const SHOTS: Shot[] = [
  // GANCHO: flash-forward (la puerta se le cierra en la cara + su cara)
  {clip: 'c1', src: 12.4, at: 0, end: 0.55, z: 1.5, z2: 1.25},
  {clip: 'c2', src: 8.6, at: 0.55, end: 1.1, z: 1.6, cy: 45, z2: 1.35},
  // la caja en la nieve
  {clip: 'c1', src: 0.4, at: 1.1, end: 3.0, z: 1.25, z2: 1.05},
  {clip: 'c1', src: 2.3, at: 3.0, end: 5.2, z: 1.0, z2: 1.2, cy: 60, cy2: 60},
  {clip: 'c1', src: 4.5, at: 5.2, end: 7.7, z: 1.15, z2: 1.3, cy: 55},
  // sale y recorre la calle
  {clip: 'c1', src: 7.0, at: 7.7, end: 9.8, z: 1.35, z2: 1.1},
  {clip: 'c1', src: 9.1, at: 9.8, end: 12.0, z: 1.0, z2: 1.15},
  {clip: 'c1', src: 11.3, at: 12.0, end: 13.6, z: 1.2, z2: 1.0},
  {clip: 'c1', src: 12.9, at: 13.6, end: 15.78, z: 1.0, z2: 1.35, cy2: 55},
  // la casa sin adornos
  {clip: 'c2', src: 0, at: 15.78, end: 17.4, z: 1.0, z2: 1.12},
  {clip: 'c2', src: 1.62, at: 17.4, end: 18.78, z: 1.15, z2: 1.3},
  // por la ventana: solo el abuelo de la izquierda (la IA puso dos)
  {clip: 'c2', src: 3.0, at: 18.78, end: 21.4, z: 2.5, cx: 30, cy: 47, z2: 2.7, cx2: 30, cy2: 46},
  {clip: 'c2', src: 5.6, at: 21.4, end: 23.4, z: 3.4, cx: 27, cy: 42, z2: 3.7, cx2: 27, cy2: 41},
  {clip: 'c2', src: 8.0, at: 23.4, end: 26.4, z: 1.0, z2: 1.2, cy: 45},
  {clip: 'c2', src: 11.0, at: 26.4, end: 28.4, z: 1.1, z2: 1.0},
  {clip: 'c2', src: 13.0, at: 28.4, end: T3, z: 1.0, z2: 1.3, cy2: 60},
  // escena 3: abre la puerta y la recoge
  {clip: 'c3', src: 0, at: T3, end: T3 + 3.6, z: 1.0, z2: 1.12},
  {clip: 'c3', src: 3.0, at: T3 + 3.6, end: T3 + 7.2, z: 1.2, z2: 1.0},
  {clip: 'c3', src: 6.0, at: T3 + 7.2, end: T4, z: 1.0, z2: 1.15},
  // escena 4: chimenea, leche, se duerme en su regazo, la camara sale por la ventana
  // (c4 solo vale hasta 7,8 s: despues la IA vuelve a la imagen de referencia)
  {clip: 'c4', src: 0, at: T4, end: T4 + 3.6, z: 1.0, z2: 1.12},
  {clip: 'c3', src: 6.8, at: T4 + 3.6, end: T4 + 6.1, z: 1.25, z2: 1.1, cy: 40},
  {clip: 'c4', src: 5.2, at: T4 + 6.1, end: T4 + 8.6, z: 1.6, z2: 1.85, cy: 26, cy2: 25},
  {clip: 'c4', src: 2.3, at: T4 + 8.6, end: DURATION_S, z: 1.1, z2: 1.35, cy: 62, cy2: 64},
];

const Clip: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const k = easeOut(Math.min(1, f / ((s.end - s.at) * FPS)));
  const z = (s.z ?? 1) + ((s.z2 ?? s.z ?? 1) - (s.z ?? 1)) * k;
  const cx = (s.cx ?? 50) + ((s.cx2 ?? s.cx ?? 50) - (s.cx ?? 50)) * k;
  const cy = (s.cy ?? 50) + ((s.cy2 ?? s.cy ?? 50) - (s.cy ?? 50)) * k;
  // lleva el punto (cx,cy) al centro de la pantalla y amplia
  const tx = 50 - cx, ty = 50 - cy;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo
        src={staticFile(`gatita/${s.clip}.mp4`)}
        startFrom={Math.round(s.src * FPS)}
        muted
        style={{width: W, height: H, objectFit: 'cover', transform: `translate(${tx}%, ${ty}%) scale(${z})`, transformOrigin: `${cx}% ${cy}%`}}
      />
    </AbsoluteFill>
  );
};

const Big: React.FC<{t: number; at: number; until: number; children: React.ReactNode; y?: number; size?: number; color?: string}> = ({t, at, until, children, y = 260, size = 120, color = '#fff'}) => {
  if (t < at || t >= until) return null;
  const k = easeOut(ramp(t, at, at + 0.12));
  const out = ramp(t, until - 0.15, until);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 1.02, color,
      WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000, 0 0 40px rgba(0,0,0,0.7)', transform: `scale(${1.6 - 0.6 * k})`, opacity: k * (1 - out)}}>
      {children}
    </div>
  );
};

/** etiqueta de quien habla (los personajes no salen hablando: bocadillo) */
const Who: React.FC<{t: number}> = ({t}) => {
  const w = (words as {text: string; start_ms: number; end_ms: number; v: number}[]).find((x) => t * 1000 >= x.start_ms - 80 && t * 1000 < x.end_ms + 300);
  if (!w || (w.v !== 1 && w.v !== 4 && w.v !== 6)) return null;
  const [name, bg] = w.v === 1 ? ['🐱 GATITA', '#fb923c'] : ['👴 ABUELO', '#93c5fd'];
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center'}}><span style={{fontFamily: F, fontWeight: 900, fontSize: 44, background: bg, color: '#111', padding: '8px 22px', borderRadius: 16, border: '4px solid #111'}}>{name}</span></div>;
};

const Snow: React.FC<{t: number; o?: number}> = ({t, o = 0.8}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
    {Array.from({length: 70}).map((_, i) => {
      const sp = 60 + ((i * 37) % 90), r = 2 + ((i * 13) % 6);
      const x = ((i * 157) % W) + Math.sin(t * 0.8 + i) * 30;
      const y = (((i * 263) % H) + t * sp) % H;
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + ((i * 7) % 5) / 10} />;
    })}
  </svg>
);

export const GatitaShort: React.FC = () => {
  loadFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cuts = SHOTS.slice(1).map((s) => s.at);
  const w = words as {text: string; start_ms: number; end_ms: number}[];
  const punches = wordTimes(w, /Nochebuena|Cuatro|caja|Hola|ninguna|única|solo|pequeña|dos|hogar|sonreír|salvó/i);
  const endCard = t > 52.6;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('gatita/mezcla.wav')} />
      <Dopa t={t} dur={DURATION_S} cuts={cuts} punches={punches} impacts={[0.02, 0.55, 14.0, T3 + 1.2]}
        stickers={[{at: 8.2, e: '🥺', x: 780, y: 600, s: 0.8}, {at: 14.1, e: '💔', x: 140, y: 700, s: 0.8}, {at: 23.0, e: '😢', x: 800, y: 560, s: 0.7}, {at: T3 + 6, e: '🥹', x: 120, y: 620, s: 0.8}, {at: T4 + 5, e: '❤️', x: 800, y: 600, s: 0.9}]}
        bar="#fb923c">
        <AbsoluteFill>
          {SHOTS.map((s, i) => (
            <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.max(1, Math.round((s.end - s.at) * FPS))}>
              <Clip s={s} />
            </Sequence>
          ))}
          <Snow t={t} o={t < T4 ? 0.7 : 0.25} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
        </AbsoluteFill>
      </Dopa>
      {/* gancho: texto gigante desde el frame 0 */}
      <Big t={t} at={0} until={1.1} size={108}>LA ABANDONARON<br />EN NOCHEBUENA</Big>
      <Big t={t} at={1.1} until={3.6} y={230} size={150} color="#7dd3fc">-4 °C ❄️</Big>
      <Big t={t} at={3.6} until={7.6} y={240} size={74}>Y lo que pasó al final…<br />nadie lo esperaba</Big>
      <Big t={t} at={10.4} until={15.7} y={240} size={86}>0 PUERTAS<br />ABIERTAS 🚪</Big>
      <Big t={t} at={18.0} until={21.4} y={240} size={80}>LA ÚNICA CASA<br />SIN ADORNOS</Big>
      <Big t={t} at={23.6} until={26.4} y={240} size={92} color="#fde68a">3 NAVIDADES<br />SOLO</Big>
      <Big t={t} at={27.0} until={T3} y={240} size={110}>¿LE ABRIRÁ? 😰</Big>
      <Big t={t} at={T4 + 0.5} until={T4 + 2.6} y={240} size={96} color="#fde68a">AHORA SON DOS ❤️</Big>
      <Who t={t} />
      <Captions t={t} words={w} y={1500} keys={/Nochebuena|cuatro|bajo|cero|caja|ninguna|única|tres|solo|dos|hogar|sonreír|salvó|quién|comentarios/i} hidden={endCard || !w.some((x) => t * 1000 >= x.start_ms - 100 && t * 1000 < x.end_ms + 900)} />
      {endCard && (
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300}}>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', textAlign: 'center', WebkitTextStroke: '5px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', opacity: ramp(t, 52.6, 52.9)}}>
            ¿QUIÉN SALVÓ<br />A QUIÉN? 💬
          </div>
          <div style={{fontSize: 150, transform: `translateY(${Math.abs(Math.sin(t * 6)) * 40}px)`, marginTop: 20}}>👇</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const GatitaThumb: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile('gatita/thumb.jpg')} style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.15)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7) 100%)'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 150, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 124, lineHeight: 1.02, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        LA ABANDONARON EN <span style={{color: '#fb923c'}}>NOCHEBUENA</span>
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 230, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 96, color: '#fde68a', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        -4 °C 🥺
      </div>
    </AbsoluteFill>
  );
};

/** PARTE 1 (cliffhanger): acaba en "¿le abrirá?" y promete la parte 2 */
export const P1_DURATION_S = 34;
export const GatitaP1: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const shots: Shot[] = [...SHOTS.filter((s) => s.at < T3), {clip: 'c2', src: 8.6, at: T3, end: P1_DURATION_S, z: 1.25, z2: 1.6, cy: 45}];
  const cuts = shots.slice(1).map((s) => s.at);
  const w = (words as {text: string; start_ms: number; end_ms: number; v: number}[]).filter((x) => x.start_ms < T3 * 1000);
  const punches = wordTimes(w, /Nochebuena|Cuatro|caja|Hola|ninguna|única|solo/i);
  const end = t >= T3;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('gatita1/mezcla.wav')} />
      <Dopa t={t} dur={P1_DURATION_S} cuts={cuts} punches={[...punches, T3 + 0.1]} impacts={[0.02, 0.55, 14.0, T3]}
        stickers={[{at: 8.2, e: '🥺', x: 780, y: 600, s: 0.8}, {at: 14.1, e: '💔', x: 140, y: 700, s: 0.8}, {at: 23.0, e: '😢', x: 800, y: 560, s: 0.7}]}
        bar="#fb923c">
        <AbsoluteFill>
          {shots.map((s, i) => (
            <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.max(1, Math.round((s.end - s.at) * FPS))}>
              <Clip s={s} />
            </Sequence>
          ))}
          <Snow t={t} o={0.7} />
          <AbsoluteFill style={{background: end ? 'rgba(0,0,0,0.45)' : 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
        </AbsoluteFill>
      </Dopa>
      <Big t={t} at={0} until={1.1} size={108}>LA ABANDONARON<br />EN NOCHEBUENA</Big>
      <Big t={t} at={1.1} until={3.6} y={230} size={150} color="#7dd3fc">-4 °C ❄️</Big>
      <Big t={t} at={3.6} until={7.6} y={240} size={74}>Y lo que pasó después…<br />nadie lo esperaba</Big>
      <Big t={t} at={10.4} until={15.7} y={240} size={86}>0 PUERTAS<br />ABIERTAS 🚪</Big>
      <Big t={t} at={18.0} until={21.4} y={240} size={80}>LA ÚNICA CASA<br />SIN ADORNOS</Big>
      <Big t={t} at={23.6} until={26.4} y={240} size={92} color="#fde68a">3 NAVIDADES<br />SOLO</Big>
      <Big t={t} at={27.0} until={T3} y={240} size={110}>¿LE ABRIRÁ? 😰</Big>
      {t < T3 && <Who t={t} />}
      <Captions t={t} words={w} y={1500} keys={/Nochebuena|cuatro|bajo|cero|caja|ninguna|única|tres|solo/i} hidden={end || !w.some((x) => t * 1000 >= x.start_ms - 100 && t * 1000 < x.end_ms + 900)} />
      {end && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 30}}>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 104, color: '#fff', textAlign: 'center', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', transform: `scale(${1.4 - 0.4 * easeOut(ramp(t, T3, T3 + 0.2))})`}}>
            ¿LE ABRIRÁ<br />LA PUERTA?
          </div>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 64, color: '#111', background: '#fb923c', padding: '14px 34px', borderRadius: 22, border: '6px solid #111', opacity: ramp(t, T3 + 0.6, T3 + 0.9)}}>
            PARTE 2 MAÑANA 🎄
          </div>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 56, color: '#fff', background: '#e11d48', padding: '14px 34px', borderRadius: 60, opacity: ramp(t, T3 + 1.2, T3 + 1.5), transform: `scale(${t > T3 + 2.2 && t < T3 + 2.5 ? 0.9 : 1})`}}>
            ▶ SUSCRÍBETE PARA VERLA
          </div>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 52, color: '#fde68a', WebkitTextStroke: '4px #000', paintOrder: 'stroke fill', textAlign: 'center', opacity: ramp(t, T3 + 1.8, T3 + 2.1)}}>
            Comenta: ¿sí o no? 👇
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** PARTE 2: avance de 1 s (dormida en su regazo) + desde "Lo que ella no sabía…" hasta el final */
const P2_OPEN = 1.0, P2_FROM = 21.3; // segundo del video completo donde empieza la parte 2
const P2_SHIFT = P2_FROM - P2_OPEN; // t(parte 2) = t(completo) - P2_SHIFT
export const P2_DURATION_S = P2_OPEN + (DURATION_S - P2_FROM);
export const GatitaP2: React.FC = () => {
  loadFonts();
  const t = useCurrentFrame() / FPS;
  const ft = t < P2_OPEN ? -1 : t + P2_SHIFT; // tiempo en el video completo
  const shots: Shot[] = [
    {clip: 'c4', src: 6.6, at: 0, end: P2_OPEN, z: 1.45, z2: 1.2, cy: 62},
    ...SHOTS.filter((s) => s.end > P2_FROM).map((s) => ({...s, src: s.src + Math.max(0, P2_FROM - s.at), at: Math.max(P2_OPEN, s.at - P2_SHIFT), end: s.end - P2_SHIFT})),
  ];
  const cuts = shots.slice(1).map((s) => s.at);
  const w = (words as {text: string; start_ms: number; end_ms: number; v: number}[])
    .filter((x) => x.start_ms >= P2_FROM * 1000)
    .map((x) => ({...x, start_ms: x.start_ms - P2_SHIFT * 1000, end_ms: x.end_ms - P2_SHIFT * 1000}));
  const punches = wordTimes(w, /tres|solo|pequeña|dos|hogar|sonreír|salvó/i);
  const T3p = T3 - P2_SHIFT, T4p = T4 - P2_SHIFT, endAt = 52.6 - P2_SHIFT;
  const endCard = t > endAt;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('gatita2/mezcla.wav')} />
      <Dopa t={t} dur={P2_DURATION_S} cuts={cuts} punches={[...punches, T3p + 0.2]} impacts={[0.02, P2_OPEN, T3p + 1.2]}
        stickers={[{at: T3p + 6, e: '🥹', x: 120, y: 620, s: 0.8}, {at: T4p + 5, e: '❤️', x: 800, y: 600, s: 0.9}, {at: T4p + 9, e: '🏠', x: 150, y: 640, s: 0.8}]}
        bar="#fb923c">
        <AbsoluteFill>
          {shots.map((s, i) => (
            <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.max(1, Math.round((s.end - s.at) * FPS))}>
              <Clip s={s} />
            </Sequence>
          ))}
          <Snow t={t} o={t > P2_OPEN && t < T4p ? 0.7 : 0.25} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
        </AbsoluteFill>
      </Dopa>
      <Big t={t} at={0} until={P2_OPEN} size={104} color="#fde68a">PARTE 2 🎄<br />¿LE ABRIÓ?</Big>
      <Big t={t} at={23.6 - P2_SHIFT} until={26.4 - P2_SHIFT} y={240} size={92} color="#fde68a">3 NAVIDADES<br />SOLO</Big>
      <Big t={t} at={T3p + 2.8} until={T3p + 4.8} y={240} size={110}>SE ABRIÓ 🚪</Big>
      <Big t={t} at={T4p + 0.5} until={T4p + 2.6} y={240} size={96} color="#fde68a">AHORA SON DOS ❤️</Big>
      {ft >= 0 && <Who t={ft} />}
      <Captions t={t} words={w} y={1500} keys={/tres|solo|dos|hogar|sonreír|salvó|quién|comentarios/i} hidden={endCard || !w.some((x) => t * 1000 >= x.start_ms - 100 && t * 1000 < x.end_ms + 900)} />
      {endCard && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 26}}>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', textAlign: 'center', WebkitTextStroke: '5px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', opacity: ramp(t, endAt, endAt + 0.3)}}>
            ¿QUIÉN SALVÓ<br />A QUIÉN? 💬
          </div>
          <div style={{fontFamily: F, fontWeight: 900, fontSize: 56, color: '#fff', background: '#e11d48', padding: '14px 34px', borderRadius: 60, opacity: ramp(t, endAt + 0.6, endAt + 0.9), transform: `scale(${t > endAt + 1.6 && t < endAt + 1.9 ? 0.9 : 1})`}}>
            ▶ SUSCRÍBETE ❤️
          </div>
          <div style={{fontSize: 140, transform: `translateY(${Math.abs(Math.sin(t * 6)) * 40}px)`}}>👇</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const GatitaThumb2: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile('gatita2/thumb.jpg')} style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.2)', transformOrigin: '50% 60%'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7) 100%)'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 150, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 118, lineHeight: 1.02, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        ¿LE ABRIÓ LA <span style={{color: '#fb923c'}}>PUERTA?</span>
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 230, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 96, color: '#fde68a', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>
        PARTE 2 🥹
      </div>
    </AbsoluteFill>
  );
};
