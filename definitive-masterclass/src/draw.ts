import type { SKRSContext2D } from '@napi-rs/canvas';
import { FONT, H, INK, W, toneOf } from './theme.js';
import type { Tone } from './types.js';

export type Ctx = SKRSContext2D;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t), 5);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t: number) => {
  const c = 1.70158, x = clamp(t) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};

/** Deterministic 32-bit PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** #rrggbb + alpha -> rgba(). Also accepts rgba()/$hex8 input unchanged. */
export function alpha(color: string, a: number): string {
  if (color.startsWith('rgba(') || color.startsWith('rgb(')) return color;
  const hex = color.replace('#', '');
  const n = parseInt(hex.length === 8 ? hex.slice(0, 6) : hex, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
}

export function roundRect(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y);
  c.quadraticCurveTo(x + w, y, x + w, y + rr);
  c.lineTo(x + w, y + h - rr);
  c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  c.lineTo(x + rr, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - rr);
  c.lineTo(x, y + rr);
  c.quadraticCurveTo(x, y, x + rr, y);
  c.closePath();
}

export function panel(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { r?: number; tone?: Tone; fill?: string; border?: number; glow?: boolean; alpha?: number } = {},
): void {
  const r = opts.r ?? 22;
  const t = toneOf(opts.tone);
  const a = opts.alpha ?? 1;
  c.save();
  if (opts.glow) {
    c.shadowColor = alpha(t.base, 0.28 * a);
    c.shadowBlur = 42;
  }
  const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, opts.fill ?? alpha('#101a2e', 0.92 * a));
  g.addColorStop(1, alpha('#0a1220', 0.88 * a));
  c.fillStyle = g;
  roundRect(c, x, y, w, h, r);
  c.fill();
  c.restore();
  c.save();
  const bg = c.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, alpha(t.base, 0.4 * a));
  bg.addColorStop(0.55, alpha('#7d96c0', 0.14 * a));
  bg.addColorStop(1, alpha(t.base, 0.26 * a));
  c.strokeStyle = bg;
  c.lineWidth = opts.border ?? 1.5;
  roundRect(c, x, y, w, h, r);
  c.stroke();
  c.restore();
}

export function glowDot(c: Ctx, x: number, y: number, r: number, color: string, strength = 1): void {
  c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, r * 6);
  g.addColorStop(0, alpha(color, 0.85 * strength));
  g.addColorStop(0.35, alpha(color, 0.28 * strength));
  g.addColorStop(1, alpha(color, 0));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r * 6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export interface TextOpts {
  size?: number;
  weight?: 'normal' | 'bold';
  family?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;
  lineHeight?: number;
  letter?: number;
  baseline?: CanvasTextBaseline;
  shadow?: boolean;
  maxLines?: number;
}

export function wrapText(c: Ctx, text: string, maxWidth: number, o: TextOpts = {}): string[] {
  c.save();
  c.font = `${o.weight ?? 'normal'} ${o.size ?? 24}px ${o.family ?? FONT.body}`;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (c.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  c.restore();
  if (o.maxLines && lines.length > o.maxLines) {
    const kept = lines.slice(0, o.maxLines);
    kept[kept.length - 1] = kept[kept.length - 1].replace(/[.,;:]?\s*\w*$/, '') + '…';
    return kept;
  }
  return lines;
}

/** Draws text with optional letter spacing (canvas letterSpacing is not portable). */
export function text(c: Ctx, value: string, x: number, y: number, o: TextOpts = {}): number {
  c.save();
  c.font = `${o.weight ?? 'normal'} ${o.size ?? 24}px ${o.family ?? FONT.body}`;
  c.fillStyle = o.color ?? INK.text;
  c.textBaseline = o.baseline ?? 'alphabetic';
  if (o.shadow) {
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 12;
    c.shadowOffsetY = 2;
  }
  const letter = o.letter ?? 0;
  let width: number;
  if (!letter) {
    c.textAlign = o.align ?? 'left';
    const lines = o.maxWidth ? wrapText(c, value, o.maxWidth, o) : [value];
    const lh = o.lineHeight ?? (o.size ?? 24) * 1.3;
    lines.forEach((ln, i) => c.fillText(ln, x, y + i * lh));
    width = c.measureText(value).width;
  } else {
    const chars = [...value];
    const widths = chars.map((ch) => c.measureText(ch).width);
    width = widths.reduce((s, wv) => s + wv, 0) + letter * (chars.length - 1);
    let cx = x;
    if ((o.align ?? 'left') === 'center') cx = x - width / 2;
    if (o.align === 'right') cx = x - width;
    c.textAlign = 'left';
    chars.forEach((ch, i) => {
      c.fillText(ch, cx, y);
      cx += widths[i] + letter;
    });
  }
  c.restore();
  return width;
}

export function line(
  c: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
  dash: number[] = [],
): void {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
}

export function arrow(c: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 12): void {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - Math.cos(ang) * head * 0.6;
  const hy = y2 - Math.sin(ang) * head * 0.6;
  line(c, x1, y1, hx, hy, color, width);
  c.save();
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(hx - Math.sin(ang) * head * 0.55, hy + Math.cos(ang) * head * 0.55);
  c.lineTo(hx + Math.sin(ang) * head * 0.55, hy - Math.cos(ang) * head * 0.55);
  c.closePath();
  c.fill();
  c.restore();
}

export function curveArrow(
  c: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
  bend = 0.35,
  dash: number[] = [],
): { mid: [number, number]; angle: number } {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.stroke();
  c.restore();
  return { mid: [0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2], angle: Math.atan2(y2 - cy, x2 - cx) };
}

export function quadraticPoint(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, t: number): [number, number] {
  const u = 1 - t;
  return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
}

export function chip(
  c: Ctx,
  label: string,
  x: number,
  y: number,
  opts: { tone?: Tone; size?: number; mono?: boolean; padX?: number; fill?: string; align?: 'left' | 'center' } = {},
): number {
  const t = toneOf(opts.tone);
  const size = opts.size ?? 16;
  const font = opts.mono ? FONT.monoBold : FONT.bodySemi;
  c.save();
  c.font = `${size}px ${font}`;
  const w = c.measureText(label).width;
  c.restore();
  const padX = opts.padX ?? 16;
  const width = w + padX * 2;
  const height = size + 20;
  const px = opts.align === 'center' ? x - width / 2 : x;
  c.save();
  c.fillStyle = opts.fill ?? alpha(t.base, 0.13);
  roundRect(c, px, y, width, height, height / 2);
  c.fill();
  c.strokeStyle = alpha(t.base, 0.45);
  c.lineWidth = 1.2;
  roundRect(c, px, y, width, height, height / 2);
  c.stroke();
  c.restore();
  text(c, label, px + padX, y + height / 2 + size * 0.35, { size, family: font, color: t.soft });
  return width;
}

/** Thin decorative rule with a bright travelling highlight. */
export function scanRule(c: Ctx, x: number, y: number, w: number, color: string, phase: number, thickness = 2): void {
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, alpha(color, 0));
  g.addColorStop(0.5, alpha(color, 0.55));
  g.addColorStop(1, alpha(color, 0));
  c.fillStyle = g;
  c.fillRect(x, y, w, thickness);
  const hx = x + ((phase % 1) * w);
  const hg = c.createLinearGradient(hx - 160, y, hx + 160, y);
  hg.addColorStop(0, alpha(color, 0));
  hg.addColorStop(0.5, alpha(color, 0.95));
  hg.addColorStop(1, alpha(color, 0));
  c.fillStyle = hg;
  c.fillRect(hx - 160, y - 1, 320, thickness + 2);
}

export function dottedGrid(c: Ctx, offset: number, color: string, gap = 48, alphaValue = 0.5, maskTop = 0): void {
  c.save();
  c.fillStyle = color;
  const oy = ((offset % gap) + gap) % gap;
  for (let y = maskTop - gap + oy; y < H + gap; y += gap) {
    for (let x = 0; x < W + gap; x += gap) {
      c.globalAlpha = alphaValue;
      c.fillRect(x, y, 1.6, 1.6);
    }
  }
  c.restore();
}

export function sparkline(c: Ctx, pts: number[], x: number, y: number, w: number, h: number, color: string, width = 3, progress = 1): void {
  if (pts.length < 2) return;
  const n = Math.max(2, Math.floor(pts.length * clamp(progress)));
  const min = Math.min(...pts), max = Math.max(...pts);
  const norm = (v: number) => (max === min ? 0.5 : (v - min) / (max - min));
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const px = x + (i / (pts.length - 1)) * w;
    const py = y + h - norm(pts[i]) * h;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.stroke();
  c.restore();
}
