import { GlobalFonts } from '@napi-rs/canvas';

/** Ultimate Masterclass design system — cinematic dark + neon teal + gold. */
export const T = {
  bgTop: '#070B16',
  bgMid: '#0B1226',
  bgBottom: '#101A36',
  panel: 'rgba(148, 184, 255, 0.055)',
  panelBorder: 'rgba(148, 184, 255, 0.20)',
  text: '#F4F7FF',
  dim: '#A9B6D3',
  faint: '#5E6B8C',
  accent: '#5EEAD4',
  accentSoft: 'rgba(94, 234, 212, 0.14)',
  accentMid: 'rgba(94, 234, 212, 0.45)',
  gold: '#FBBF24',
  goldSoft: 'rgba(251, 191, 36, 0.14)',
  violet: '#A78BFA',
  violetSoft: 'rgba(167, 139, 250, 0.12)',
  danger: '#F87171',
  codeBg: 'rgba(4, 8, 18, 0.72)',
  font: '"DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const SR = 48000; // soundtrack sample rate

const FONT_DIR = '/usr/share/fonts/truetype/dejavu';
let registered = false;
export function registerFonts(): void {
  if (registered) return;
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans.ttf`, 'DejaVu Sans');
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans-Bold.ttf`, 'DejaVu Sans', { weight: 'bold' });
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSansMono.ttf`, 'DejaVu Sans Mono');
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSansMono-Bold.ttf`, 'DejaVu Sans Mono', { weight: 'bold' });
  registered = true;
}

/** Deterministic RNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export function easeOut(x: number): number { const t = clamp01(x); return 1 - Math.pow(1 - t, 3); }
export function easeInOut(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function easeOutBack(x: number): number {
  const t = clamp01(x); const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}
/** Smooth pulse 0..1 from a phase. */
export function pulse(phase: number): number { return 0.5 - 0.5 * Math.cos(phase * Math.PI * 2); }

/** Staggered entrance: delay per index, each entrance `span` long (fractions of `window`). */
export function appear(t: number, i: number, step = 0.09, span = 0.16, start = 0.02): number {
  return easeOut((t - start - i * step) / span);
}

export type Ctx = import('@napi-rs/canvas').SKRSContext2D;

const wrapCache = new Map<string, string[]>();
export function wrapText(ctx: Ctx, text: string, maxWidth: number, font: string): string[] {
  const key = `${font}|${maxWidth}|${text}`;
  const hit = wrapCache.get(key);
  if (hit) return hit;
  ctx.save(); ctx.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (ctx.measureText(trial).width <= maxWidth || !line) line = trial;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  ctx.restore();
  wrapCache.set(key, lines);
  return lines;
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Format seconds as M:SS. */
export function fmtTime(s: number): string {
  const m = Math.floor(s / 60); const ss = Math.floor(s % 60);
  return `${m}:${ss.toString().padStart(2, '0')}`;
}
