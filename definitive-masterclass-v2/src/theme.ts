import { GlobalFonts, type SKRSContext2D } from '@napi-rs/canvas';

/** Cinematic dark theme + neon accent (open-design video-hyperframes signature).
 *  Adapted from ../opendesign-video/src/theme.ts for the Definitive Edition:
 *  same dark/neon identity, plus secondary hues used only by the continuous
 *  motion layer (packets, particles, highlights). */
export const T = {
  bgTop: '#0B1020',
  bgBottom: '#111A33',
  panel: 'rgba(148, 163, 184, 0.07)',
  panelBorder: 'rgba(148, 163, 184, 0.22)',
  text: '#F8FAFC',
  dim: '#94A3B8',
  faint: '#64748B',
  accent: '#5EEAD4',
  accentDim: 'rgba(94, 234, 212, 0.16)',
  warn: '#FBBF24',
  codeBg: '#0A0F1E',
  font: '"DejaVu Sans", sans-serif',
  mono: '"DejaVu Sans Mono", monospace',
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 30;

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

/** Word-wrap helper with memoization (called every frame during reveals). */
const wrapCache = new Map<string, string[]>();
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

/** Ease-out cubic. */
export function easeOut(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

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
