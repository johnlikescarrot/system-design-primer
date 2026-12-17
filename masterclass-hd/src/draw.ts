import { createCanvas, GlobalFonts, type Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { existsSync } from 'node:fs';

export type Ctx = SKRSContext2D;

export const W = 1920;
export const H = 1080;

export const COL = {
  ink: '#eef3ff',
  muted: '#93a4c4',
  cyan: '#38d9ff',
  violet: '#8f7bff',
  green: '#5ff0a8',
  amber: '#ffc65c',
  pink: '#ff7aa8',
  panel: '#0c1426',
} as const;

const FAM = 'DejaVu Sans';
const FONT_REG = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const FONT_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
if (existsSync(FONT_REG)) GlobalFonts.registerFromPath(FONT_REG, FAM);
if (existsSync(FONT_BOLD)) GlobalFonts.registerFromPath(FONT_BOLD, FAM);

export function setFont(ctx: Ctx, px: number, bold = false): void {
  ctx.font = `${bold ? 'bold ' : ''}${px}px "${FAM}"`;
}

export function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function clamp(x: number, lo = 0, hi = 1): number {
  return Math.min(hi, Math.max(lo, x));
}
export function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}
export function smooth(x: number): number {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
}

/** Deterministic PRNG (mulberry32) so every render is reproducible. */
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

export function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapLines(ctx: Ctx, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(test).width > maxW) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws text with explicit alignment so no helper leaks state into another. */
export function text(
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  px: number,
  color: string,
  opts: { bold?: boolean; align?: 'left' | 'center' | 'right'; baseline?: 'top' | 'middle' | 'alphabetic'; alpha?: number } = {},
): void {
  ctx.save();
  setFont(ctx, px, opts.bold ?? false);
  ctx.fillStyle = rgba(color, opts.alpha ?? 1);
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'top';
  ctx.fillText(s, x, y);
  ctx.restore();
}

export function paragraph(
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  maxW: number,
  px: number,
  lh: number,
  color: string,
  opts: { bold?: boolean; alpha?: number } = {},
): number {
  ctx.save();
  setFont(ctx, px, opts.bold ?? false);
  const lines = wrapLines(ctx, s, maxW);
  ctx.fillStyle = rgba(color, opts.alpha ?? 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lh));
  ctx.restore();
  return y + lines.length * lh;
}

const PARTS = (() => {
  const r = rng(20261217);
  return Array.from({ length: 180 }, () => ({
    x: r(),
    y: r(),
    s: 0.4 + r() * 1.6,
    ph: r() * Math.PI * 2,
    c: r(),
  }));
})();

let baseCanvas: Canvas | null = null;
function baseGradient(): Canvas {
  if (baseCanvas) return baseCanvas;
  baseCanvas = createCanvas(W, H);
  const bc = baseCanvas.getContext('2d');
  const g = bc.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#05080f');
  g.addColorStop(0.55, '#0b1226');
  g.addColorStop(1, '#1b0f3a');
  bc.fillStyle = g;
  bc.fillRect(0, 0, W, H);
  return baseCanvas;
}

/** Animated backdrop: drifting glows, scrolling grid and rising particles. Moves every frame. */
export function background(ctx: Ctx, t: number): void {
  ctx.drawImage(baseGradient(), 0, 0);

  const glowCols = ['56,217,255', '143,123,255', '95,240,168'];
  for (let i = 0; i < 3; i++) {
    const cx = W * (0.5 + 0.42 * Math.sin(t * 0.05 * (i + 1) + i));
    const cy = H * (0.5 + 0.36 * Math.cos(t * 0.04 * (i + 1) + i * 2));
    const rad = 720 + 110 * Math.sin(t * 0.3 + i);
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    rg.addColorStop(0, `rgba(${glowCols[i]},0.16)`);
    rg.addColorStop(1, `rgba(${glowCols[i]},0)`);
    ctx.fillStyle = rg;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  ctx.strokeStyle = 'rgba(120,150,220,0.07)';
  ctx.lineWidth = 1;
  const off = (t * 40) % 80;
  ctx.beginPath();
  for (let x = -80 + off; x < W + 80; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = -80 + off; y < H + 80; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();

  for (const p of PARTS) {
    const x = (((p.x * W + Math.sin(t * 0.3 + p.ph) * 40) % W) + W) % W;
    const y = (((p.y * H - t * 18 * p.s) % H) + H) % H;
    ctx.fillStyle = p.c < 0.5 ? rgba(COL.cyan, 0.25 + (0.35 * p.s) / 2) : rgba(COL.violet, 0.25 + (0.3 * p.s) / 2);
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + p.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function panel(ctx: Ctx, x: number, y: number, w: number, h: number, accent: string, t: number, alpha = 1): void {
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = rgba(COL.panel, 0.78 * alpha);
  ctx.fill();
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  ctx.strokeStyle = rgba(accent, (0.3 + 0.3 * pulse) * alpha);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Scanner light sweeping across the top edge: constant motion inside every panel.
  const sx = x + ((t * 180) % (w + 260)) - 130;
  const sg = ctx.createLinearGradient(sx - 130, 0, sx + 130, 0);
  sg.addColorStop(0, rgba(accent, 0));
  sg.addColorStop(0.5, rgba(accent, 0.55 * alpha));
  sg.addColorStop(1, rgba(accent, 0));
  ctx.save();
  rr(ctx, x, y, w, h, 22);
  ctx.clip();
  ctx.fillStyle = sg;
  ctx.fillRect(x, y, w, 3);
  ctx.restore();
}

export function glowDot(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, rgba(color, 0.55 * alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(color, alpha);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function arrow(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, alpha = 0.6): void {
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 13;
  ctx.fillStyle = rgba(color, alpha);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hs * Math.cos(ang - 0.45), y2 - hs * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - hs * Math.cos(ang + 0.45), y2 - hs * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
}

/** Rounded labelled node with optional glow strength in [0,1]. */
export function box(
  ctx: Ctx,
  cx: number,
  cy: number,
  bw: number,
  bh: number,
  label: string,
  color: string,
  glowAmt = 0,
  px = 24,
): void {
  rr(ctx, cx - bw / 2, cy - bh / 2, bw, bh, 16);
  ctx.fillStyle = rgba(COL.panel, 0.95);
  ctx.fill();
  if (glowAmt > 0.01) {
    ctx.save();
    rr(ctx, cx - bw / 2 - 6, cy - bh / 2 - 6, bw + 12, bh + 12, 22);
    ctx.fillStyle = rgba(color, 0.22 * glowAmt);
    ctx.fill();
    ctx.restore();
  }
  ctx.lineWidth = 2 + 2 * glowAmt;
  ctx.strokeStyle = rgba(color, 0.55 + 0.45 * glowAmt);
  ctx.stroke();

  ctx.save();
  setFont(ctx, px, true);
  ctx.fillStyle = COL.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, label, bw - 22);
  const lh = px * 1.2;
  const y0 = cy - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, cx, y0 + i * lh));
  ctx.restore();
}
