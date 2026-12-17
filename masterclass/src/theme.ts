import { GlobalFonts, type SKRSContext2D } from '@napi-rs/canvas';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Visual system for the definitive System Design Masterclass.
 *
 * One editorial idea: a dark "control room" surface, a mint signal accent,
 * a periwinkle secondary, amber for risk and rose for failure. Display type is
 * Space Grotesk; every machine-readable value is set in JetBrains Mono so the
 * film reads like an instrument panel rather than a slide deck.
 */
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const COLORS = {
  ink: '#05080E',
  ink2: '#080D16',
  surface: '#0B1220',
  surface2: '#0E1727',
  line: 'rgba(148, 178, 208, 0.16)',
  lineStrong: 'rgba(148, 178, 208, 0.32)',
  text: '#F3F7FB',
  dim: '#9DB0C6',
  faint: '#6B7F97',
  mint: '#4FE3C1',
  blue: '#7AA2FF',
  amber: '#FFC46B',
  rose: '#FF7B94',
  violet: '#B79CFF',
  slate: '#8FA6BE',
} as const;

export const TONE: Record<string, string> = {
  mint: COLORS.mint,
  blue: COLORS.blue,
  amber: COLORS.amber,
  rose: COLORS.rose,
  violet: COLORS.violet,
  slate: COLORS.slate,
};

export function toneColor(tone?: string): string {
  return TONE[tone ?? 'mint'] ?? COLORS.mint;
}

export function rgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const FONT_DISPLAY = '"Space Grotesk", "DejaVu Sans", sans-serif';
export const FONT_MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
export const FONT_BODY = '"Space Grotesk", "DejaVu Sans", sans-serif';

let registered = false;

export function registerFonts(): void {
  if (registered) return;
  const dirs = [
    resolve(process.cwd(), 'tutorial-video/assets/fonts'),
    resolve(process.cwd(), '../tutorial-video/assets/fonts'),
  ];
  const dir = dirs.find((d) => existsSync(`${d}/SpaceGrotesk_700Bold.ttf`));
  const dejavu = '/usr/share/fonts/truetype/dejavu';
  if (dir) {
    GlobalFonts.registerFromPath(`${dir}/SpaceGrotesk_400Regular.ttf`, 'Space Grotesk');
    GlobalFonts.registerFromPath(`${dir}/SpaceGrotesk_500Medium.ttf`, 'Space Grotesk');
    GlobalFonts.registerFromPath(`${dir}/SpaceGrotesk_700Bold.ttf`, 'Space Grotesk');
    GlobalFonts.registerFromPath(`${dir}/JetBrainsMono_400Regular.ttf`, 'JetBrains Mono');
    GlobalFonts.registerFromPath(`${dir}/JetBrainsMono_500Medium.ttf`, 'JetBrains Mono');
    GlobalFonts.registerFromPath(`${dir}/JetBrainsMono_700Bold.ttf`, 'JetBrains Mono');
  } else {
    // Fallback: keep the film renderable on a bare host.
    GlobalFonts.registerFromPath(`${dejavu}/DejaVuSans.ttf`, 'Space Grotesk');
    GlobalFonts.registerFromPath(`${dejavu}/DejaVuSansMono.ttf`, 'JetBrains Mono');
  }
  registered = true;
}

export const clamp = (x: number, lo = 0, hi = 1): number => (x < lo ? lo : x > hi ? hi : x);
export const clamp01 = (x: number): number => clamp(x, 0, 1);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOutQuint = (x: number): number => 1 - Math.pow(1 - x, 5);
export const easeOutBack = (x: number): number => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** Eased 0..1 progress for a delayed element. */
export function reveal(t: number, delay: number, dur = 0.55, ease = easeOutCubic): number {
  return ease(clamp01((t - delay) / dur));
}

/** Deterministic hash noise in 0..1 (stable across processes/frames). */
export function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const wrapCache = new Map<string, string[]>();

export function wrapText(ctx: SKRSContext2D, text: string, maxWidth: number, font: string): string[] {
  const key = `${font}|${maxWidth}|${text}`;
  const hit = wrapCache.get(key);
  if (hit) return hit;
  const prev = ctx.font;
  ctx.font = font;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width <= maxWidth || !line) line = trial;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  ctx.font = prev;
  wrapCache.set(key, lines);
  return lines;
}

/** Shrink a display font until the string fits. */
export function fitFont(
  ctx: SKRSContext2D,
  text: string,
  maxWidth: number,
  start: number,
  min: number,
  weight = '700',
  family = FONT_DISPLAY,
): number {
  let size = start;
  for (;;) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth || size <= min) break;
    size -= 2;
  }
  return size;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
