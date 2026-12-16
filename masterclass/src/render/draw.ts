/**
 * Canvas drawing primitives shared by every scene.
 * All motion is a pure function of scene-local time `t` (seconds), eased with
 * GSAP easings so frames are deterministic and seekable.
 */
import gsapPkg from 'gsap';
const gsap = (gsapPkg as unknown as { gsap: typeof gsapPkg }).gsap ?? gsapPkg;
import { createCanvas, type Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { COLOR, FONT, H, W, rgba } from './theme.js';

export type Ctx = SKRSContext2D;

const easeCache = new Map<string, (p: number) => number>();
export function ease(name: string): (p: number) => number {
  let fn = easeCache.get(name);
  if (!fn) {
    const parsed = gsap.parseEase(name);
    fn = parsed ?? ((p: number) => p);
    easeCache.set(name, fn as (p: number) => number);
  }
  return fn!;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Eased progress of an element that starts at `start` and lasts `dur`. */
export function prog(t: number, start: number, dur: number, easeName = 'power3.out'): number {
  return ease(easeName)(clamp01((t - start) / dur));
}

export interface TextOpts {
  font: string;
  color: string;
  size?: number;
  lineHeight?: number;
  maxWidth?: number;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  alpha?: number;
  baseline?: 'alphabetic' | 'middle' | 'top';
  maxLines?: number;
}

export function setFont(ctx: Ctx, font: string, size: number, letterSpacing = 0): void {
  ctx.font = `${size}px ${font}`;
  ctx.letterSpacing = `${letterSpacing}px`;
}

export function measure(ctx: Ctx, text: string, font: string, size: number, letterSpacing = 0): number {
  setFont(ctx, font, size, letterSpacing);
  return ctx.measureText(text).width;
}

export function wrapLines(ctx: Ctx, text: string, font: string, size: number, maxWidth: number, letterSpacing = 0): string[] {
  setFont(ctx, font, size, letterSpacing);
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draw wrapped text. Returns the y coordinate after the last line. */
export function drawText(ctx: Ctx, text: string, x: number, y: number, opts: TextOpts): number {
  const { font, color, size = 32, lineHeight = Math.round(size * 1.32), maxWidth = 1600, align = 'left', letterSpacing = 0, alpha = 1, maxLines = 12 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, font, size, letterSpacing);
  ctx.fillStyle = color;
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  ctx.textAlign = align;
  const lines = maxWidth ? wrapLines(ctx, text, font, size, maxWidth, letterSpacing) : text.split('\n');
  const shown = lines.slice(0, maxLines);
  for (let i = 0; i < shown.length; i++) {
    ctx.fillText(shown[i]!, x, y + i * lineHeight);
  }
  ctx.restore();
  return y + shown.length * lineHeight;
}

/** Draw text with a mixed-emphasis model: [[text, emphasis?], ...] segments in one flow. */
export interface RichSegment {
  text: string;
  color?: string;
  font?: string;
}
export function drawRichText(ctx: Ctx, segments: RichSegment[], x: number, y: number, base: { font: string; size: number; color: string; maxWidth: number; lineHeight?: number }, alpha = 1): number {
  ctx.save();
  ctx.globalAlpha = alpha;
  const lineHeight = base.lineHeight ?? Math.round(base.size * 1.34);
  const maxWidth = base.maxWidth;
  let cx = x;
  let cy = y;
  let lineStartX = x;
  const spaceW = measure(ctx, ' ', base.font, base.size);
  for (const seg of segments) {
    const font = seg.font ?? base.font;
    const color = seg.color ?? base.color;
    const words = seg.text.split(' ');
    for (let wi = 0; wi < words.length; wi++) {
      const word = words[wi]!;
      if (word === '') {
        cx += spaceW;
        continue;
      }
      const w = measure(ctx, word, font, base.size);
      if (cx + w > lineStartX + maxWidth && cx > lineStartX) {
        cx = lineStartX;
        cy += lineHeight;
      }
      setFont(ctx, font, base.size);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(word, cx, cy);
      cx += w + spaceW;
    }
  }
  ctx.restore();
  return cy + lineHeight;
}

export interface PanelOpts {
  fill?: string;
  stroke?: string;
  lineWidth?: number;
  radius?: number;
  alpha?: number;
  shadow?: boolean;
}

export function panel(ctx: Ctx, x: number, y: number, w: number, h: number, opts: PanelOpts = {}): void {
  const { fill = COLOR.panel, stroke, lineWidth = 2, radius = 18, alpha = 1, shadow = false } = opts;
  if (w <= 0 || h <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function hairline(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, alpha = 1, dash?: number[]): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function arrow(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, opts: { color?: string; width?: number; alpha?: number; progress?: number; dashed?: boolean; head?: number } = {}): void {
  const { color = COLOR.ice, width = 3, alpha = 1, progress = 1, dashed = false, head = 11 } = opts;
  if (progress <= 0.001 || alpha <= 0.001) return;
  const ex = x1 + (x2 - x1) * progress;
  const ey = y1 + (y2 - y1) * progress;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - head * Math.cos(ang - 0.42), ey - head * Math.sin(ang - 0.42));
  ctx.lineTo(ex - head * Math.cos(ang + 0.42), ey - head * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function dot(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Chamfered "technical" chip used for tags, labels and API verbs. */
export function chip(ctx: Ctx, text: string, x: number, y: number, opts: { font?: string; size?: number; color?: string; bg?: string; stroke?: string; padX?: number; h?: number; alpha?: number; letterSpacing?: number } = {}): number {
  const { font = FONT.monoSemi, size = 22, color = COLOR.text, bg = COLOR.panelHi, stroke, padX = 18, h = Math.round(size * 2), alpha = 1, letterSpacing = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, font, size, letterSpacing);
  const w = ctx.measureText(text).width + padX * 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = bg;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + padX, y + h / 2 + 1);
  ctx.restore();
  return w;
}

export function chipWidth(ctx: Ctx, text: string, size = 22, padX = 18, letterSpacing = 1, font = FONT.monoSemi): number {
  setFont(ctx, font, size, letterSpacing);
  return ctx.measureText(text).width + padX * 2;
}

// ---------------------------------------------------------------------------
// Full-frame canvas factory
// ---------------------------------------------------------------------------

let canvas: Canvas | null = null;
export function getFrameCanvas(): { canvas: Canvas; ctx: Ctx } {
  if (!canvas) canvas = createCanvas(W, H);
  return { canvas, ctx: canvas.getContext('2d') as unknown as Ctx };
}

/** Convert `#RRGGBB` to an rgba string with alpha. */
export { rgba };
