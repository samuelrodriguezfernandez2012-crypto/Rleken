import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * Kit "dopamina" para Shorts: envuelve el video ya montado y le añade
 * - zoom de golpe (punch) en palabras clave
 * - barrido rapido con desenfoque en cada corte (whip-pan)
 * - aberracion cromatica + sacudida en impactos
 * - lineas de velocidad en los cortes
 * - pegatinas emoji que entran con rebote
 * - barra de progreso arriba
 */

const decay = (t: number, at: number, d: number) => (t < at || t > at + d ? 0 : Math.exp(-((t - at) / d) * 4) * (1 - (t - at) / d));
const near = (t: number, list: number[], d: number) => list.reduce((m, a) => Math.max(m, decay(t, a, d)), 0);

export type Sticker = {at: number; e: string; x?: number; y?: number; dur?: number; s?: number};

const StickerEl: React.FC<{t: number; s: Sticker}> = ({t, s}) => {
  const dur = s.dur ?? 1.1;
  if (t < s.at || t > s.at + dur) return null;
  const p = (t - s.at) / 0.25;
  const sc = p < 1 ? 0.2 + 1.15 * Math.sin((p * Math.PI) / 2) + 0.15 * Math.sin(p * Math.PI) : 1 + 0.04 * Math.sin((t - s.at) * 14);
  const out = Math.min(1, (s.at + dur - t) / 0.18);
  return <div style={{position: 'absolute', left: s.x ?? 760, top: s.y ?? 520, fontSize: 250 * (s.s ?? 1), transform: `scale(${sc * out}) rotate(${Math.sin((t - s.at) * 9) * 10}deg)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.6))'}}>{s.e}</div>;
};

const SpeedLines: React.FC<{k: number; seed: number}> = ({k, seed}) => k <= 0.02 ? null : (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: k}}>
    {Array.from({length: 26}).map((_, i) => { const a = ((i * 137.5 + seed * 53) % 360) * Math.PI / 180; const r0 = 420 + ((i * 71) % 200); return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0} x2={540 + Math.cos(a) * 1300} y2={960 + Math.sin(a) * 1300} stroke="#fff" strokeWidth={4 + (i % 3) * 3} opacity={0.75} />; })}
  </svg>
);

export const Dopa: React.FC<{t: number; dur: number; cuts?: number[]; punches?: number[]; impacts?: number[]; stickers?: Sticker[]; bar?: string; children: React.ReactNode}> = ({t, dur, cuts = [], punches = [], impacts = [], stickers = [], bar = '#FF4FA3', children}) => {
  const p = near(t, punches, 0.35);
  const im = near(t, impacts, 0.4);
  // whip: justo antes y despues del corte
  let wx = 0, wb = 0, cutIdx = -1;
  cuts.forEach((c, i) => {
    const d = t - c;
    if (d > -0.08 && d < 0.14) { const k = d < 0 ? (d + 0.08) / 0.08 : 1 - d / 0.14; const dir = i % 2 ? 1 : -1; wx = dir * (d < 0 ? -1 : 1) * k * 140; wb = k * 14; cutIdx = i; }
  });
  const sl = cutIdx >= 0 ? 1 - Math.abs(wx) / 140 * 0.2 : 0;
  const sx = Math.sin(t * 73) * 22 * im, sy = Math.cos(t * 61) * 16 * im;
  const scale = 1 + 0.09 * p + 0.05 * im;
  const rgb = im > 0.05 ? `drop-shadow(${10 * im}px 0 0 rgba(255,0,90,0.75)) drop-shadow(${-10 * im}px 0 0 rgba(0,240,255,0.75))` : '';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#05050F'}}>
      <AbsoluteFill style={{transform: `translate(${wx + sx}px, ${sy}px) scale(${scale})`, filter: `${wb > 0.5 ? `blur(${wb}px)` : ''} ${rgb}`.trim() || undefined}}>
        {children}
      </AbsoluteFill>
      <SpeedLines k={cutIdx >= 0 ? sl * 0.8 : im * 0.6} seed={cutIdx >= 0 ? cutIdx : Math.floor(t * 3)} />
      {stickers.map((s, i) => <StickerEl key={i} t={t} s={s} />)}
      <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${Math.min(100, (t / dur) * 100)}%`, background: bar, boxShadow: `0 0 18px ${bar}`}} />
    </AbsoluteFill>
  );
};

/** tiempos de las palabras que encajan con una expresion */
export const wordTimes = (words: {text: string; start_ms: number}[], re: RegExp) => words.filter((w) => re.test(w.text)).map((w) => w.start_ms / 1000);
