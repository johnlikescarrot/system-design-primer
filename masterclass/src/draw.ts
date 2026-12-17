import { type SKRSContext2D } from '@napi-rs/canvas';
import { COLORS, FONT_DISPLAY, FONT_MONO, W, H, rgba, toneColor, wrapText, fitFont } from './theme.js';

export function roundRect(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function panel(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { fill?: string; stroke?: string; r?: number; glow?: string; glowSize?: number } = {},
): void {
  ctx.save();
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = opts.glowSize ?? 42;
  }
  roundRect(ctx, x, y, w, h, opts.r ?? 18);
  ctx.fillStyle = opts.fill ?? 'rgba(12, 20, 33, 0.72)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.stroke ?? COLORS.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function hairline(
  ctx: SKRSContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string = COLORS.line,
  width = 1,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function label(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    font?: string;
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    alpha?: number;
    tracking?: number;
  } = {},
): void {
  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  ctx.font = opts.font ?? `500 18px ${FONT_MONO}`;
  ctx.fillStyle = opts.color ?? COLORS.dim;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (opts.tracking) ctx.letterSpacing = `${opts.tracking}px`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Mono label with fixed letter spacing, used for kickers / HUD. */
export function tracked(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  spacing = 3,
  weight = '500',
): void {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT_MONO}`;
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Right-aligned tracked label with manual width maths (letter spacing safe). */
export function trackedRight(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  spacing = 3,
  weight = '500',
): void {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT_MONO}`;
  ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(text).width - spacing;
  ctx.textAlign = 'left';
  ctx.fillStyle = color;
  ctx.fillText(text, x - w, y);
  ctx.restore();
}

/**
 * Display headline with a slow travelling sheen. The gradient keeps moving for
 * the whole beat, so even a static headline carries continuous motion.
 */
export function headline(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  opts: {
    size?: number;
    min?: number;
    color?: string;
    accent?: string;
    t?: number;
    alpha?: number;
    align?: CanvasTextAlign;
    weight?: string;
    family?: string;
  } = {},
): number {
  const size = fitFont(
    ctx,
    text,
    maxWidth,
    opts.size ?? 82,
    opts.min ?? 42,
    opts.weight ?? '700',
    opts.family ?? FONT_DISPLAY,
  );
  const font = `${opts.weight ?? '700'} ${size}px ${opts.family ?? FONT_DISPLAY}`;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = opts.align ?? 'left';
  ctx.globalAlpha *= opts.alpha ?? 1;
  const phase = ((opts.t ?? 0) * 0.11) % 1;
  const span = Math.max(420, ctx.measureText(text).width);
  const gx = x - 60 + span * (phase * 1.6 - 0.3);
  const grad = ctx.createLinearGradient(gx, y - size, gx + span * 0.9, y + size * 0.2);
  grad.addColorStop(0, opts.color ?? COLORS.text);
  grad.addColorStop(0.45, opts.accent ?? COLORS.mint);
  grad.addColorStop(0.62, opts.color ?? COLORS.text);
  grad.addColorStop(1, opts.color ?? COLORS.text);
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
  ctx.restore();
  return size;
}

/** Body copy with wrapping and a per-line reveal progress. */
export function paragraph(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  opts: {
    size?: number;
    lineHeight?: number;
    color?: string;
    font?: string;
    maxLines?: number;
    align?: CanvasTextAlign;
  } = {},
): void {
  const size = opts.size ?? 30;
  const font = opts.font ?? `400 ${size}px ${FONT_DISPLAY}`;
  const lines = wrapText(ctx, text, maxWidth, font);
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = opts.color ?? COLORS.dim;
  ctx.textAlign = opts.align ?? 'left';
  const lh = opts.lineHeight ?? size * 1.36;
  lines.slice(0, opts.maxLines ?? 6).forEach((line, i) => ctx.fillText(line, x, y + i * lh));
  ctx.restore();
}

export function arrow(
  ctx: SKRSContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: { color?: string; width?: number; head?: number; dash?: number[]; offset?: number } = {},
): void {
  const color = opts.color ?? COLORS.mint;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = opts.head ?? 13;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = opts.width ?? 2;
  if (opts.dash) {
    ctx.setLineDash(opts.dash);
    ctx.lineDashOffset = opts.offset ?? 0;
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(angle) * head * 0.9, y2 - Math.sin(angle) * head * 0.9);
  ctx.stroke();
  ctx.restore();
  if (head > 0) {
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-head, head * 0.52);
    ctx.lineTo(-head, -head * 0.52);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }
}

export function chip(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  opts: { tone?: string; size?: number; filled?: boolean; alpha?: number } = {},
): number {
  const tone = toneColor(opts.tone);
  const size = opts.size ?? 16;
  const font = `500 ${size}px ${FONT_MONO}`;
  ctx.save();
  ctx.font = font;
  ctx.globalAlpha *= opts.alpha ?? 1;
  const padX = size * 0.7;
  const w = ctx.measureText(text.toUpperCase()).width + padX * 2;
  const h = size * 2.05;
  roundRect(ctx, x, y - h / 2, w, h, h / 2);
  ctx.fillStyle = opts.filled ? rgba(tone, 0.16) : 'rgba(255,255,255,0.02)';
  ctx.fill();
  ctx.strokeStyle = rgba(tone, 0.45);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = tone;
  ctx.letterSpacing = '1.5px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), x + w / 2, y + 1);
  ctx.restore();
  return w;
}

/** Rotating diamond marker used before bullets. */
export function marker(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  t: number,
  color: string,
  scale = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.9);
  const s = 7 * scale;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function bracket(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  len = 22,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  ctx.moveTo(x + w, y + h - len);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - len, y + h);
  ctx.moveTo(x + len, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - len);
  ctx.stroke();
  ctx.restore();
}

export function clipText(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  progress: number,
  font: string,
  color: string,
  align: CanvasTextAlign = 'left',
): void {
  if (progress <= 0) return;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.beginPath();
  const width = ctx.measureText(text).width;
  const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  ctx.rect(left - 8, y - 120, (width + 16) * progress, 180);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export const HUD = {
  top: 92,
  left: 104,
  right: W - 104,
  bottomRail: 1022,
  contentTop: 168,
  takeawayY: 890,
} as const;
