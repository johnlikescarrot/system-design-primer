import { GlobalFonts, type SKRSContext2D } from '@napi-rs/canvas';

/**
 * Cinematic dark theme — the open-design video-hyperframes signature:
 * deep space navy + a single neon accent, extended with amber/violet
 * secondaries for data-heavy scenes.
 */
export const T = {
  bgTop: '#070B16',
  bgBottom: '#0E1526',
  panel: 'rgba(148, 163, 184, 0.06)',
  panelBorder: 'rgba(148, 163, 184, 0.20)',
  text: '#F8FAFC',
  dim: '#A5B4CB',
  faint: '#64748B',
  accent: '#5EEAD4',
  accentDim: 'rgba(94, 234, 212, 0.14)',
  amber: '#FBBF24',
  amberDim: 'rgba(251, 191, 36, 0.14)',
  violet: '#A78BFA',
  violetDim: 'rgba(167, 139, 250, 0.14)',
  danger: '#F87171',
  warn: '#FBBF24',
  codeBg: '#0A0F1E',
  font: '"DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
  serif: '"DejaVu Serif", serif',
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const M = 72; // left/right margin
export const CONTENT_TOP = 250;

const FONT_DIR = '/usr/share/fonts/truetype/dejavu';

let registered = false;
export function registerFonts(): void {
  if (registered) return;
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans.ttf`, 'DejaVu Sans');
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans-Bold.ttf`, 'DejaVu Sans', { weight: 'bold' });
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSansMono.ttf`, 'DejaVu Sans Mono');
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSansMono-Bold.ttf`, 'DejaVu Sans Mono', { weight: 'bold' });
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif.ttf`, 'DejaVu Serif');
  GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif-Bold.ttf`, 'DejaVu Serif', { weight: 'bold' });
  registered = true;
}

/* ---------------------------------- math ---------------------------------- */

export function easeOut(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutQuint(x: number): number {
  return 1 - Math.pow(1 - x, 5);
}

export function easeInOut(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Gentle overshoot for springy entrances. */
export function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Deterministic pseudo-random in [0, 1) from an integer seed. */
export function rnd(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ---------------------------------- text ---------------------------------- */

const wrapCache = new Map<string, string[]>();

/** Word-wrap helper with memoization (called every frame during reveals). */
export function wrapText(
  ctx: SKRSContext2D,
  text: string,
  maxWidth: number,
  font: string,
): string[] {
  const key = `${font} ${maxWidth} ${text}`;
  const hit = wrapCache.get(key);
  if (hit) return hit;
  ctx.save();
  ctx.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (ctx.measureText(trial).width <= maxWidth || !line) {
      line = trial;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  ctx.restore();
  wrapCache.set(key, lines);
  return lines;
}

/* -------------------------------- animation ------------------------------- */

/**
 * Staggered entrance progress for element `i`.
 * Returns alpha 0..1 and a small upward slide in px.
 */
export function appear(
  t: number,
  i: number,
  start = 0.35,
  stagger = 0.32,
  dur = 0.55,
): { a: number; dy: number } {
  const local = clamp01((t - (start + i * stagger)) / dur);
  const e = easeOut(local);
  return { a: e, dy: (1 - e) * 26 };
}

/** Fade-out factor for the last `d` seconds of a scene. */
export function exitFade(t: number, dur: number, d = 0.45): number {
  if (t <= dur - d) return 1;
  return 1 - clamp01((t - (dur - d)) / d);
}

/** 0..1 phase of a periodic light sweep (period seconds). */
export function sweepPhase(t: number, period = 6, offset = 0): number {
  return ((t + offset) % period) / period;
}

/** Value that counts up with an ease-out over `dur` seconds. */
export function countUp(t: number, from: number, to: number, start = 0.4, dur = 1.2): number {
  const p = easeOutQuint(clamp01((t - start) / dur));
  return from + (to - from) * p;
}

/** Formats a large number compactly: 1234567 → 1.23M. */
export function compact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(abs >= 1e10 ? 0 : 2)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(abs >= 1e7 ? 0 : 2)}M`;
  if (abs >= 1e4) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}
