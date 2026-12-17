import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { T, W, H } from './theme.js';

/**
 * Adapted from ../opendesign-video/src/draw.ts for the Definitive Edition.
 * Pre-rendered background: gradient + faint grid + soft glows (drawn once).
 * Animated orbs/particles are layered per-frame by motion.ts.
 */
let bg: Canvas | null = null;
export function background(): Canvas {
  if (bg) return bg;
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, T.bgTop);
  g.addColorStop(1, T.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Soft neon glow, top-right.
  const glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 40, W * 0.82, H * 0.16, 640);
  glow.addColorStop(0, 'rgba(94, 234, 212, 0.10)');
  glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Secondary glow, bottom-left.
  const glow2 = ctx.createRadialGradient(W * 0.12, H * 0.9, 40, W * 0.12, H * 0.9, 560);
  glow2.addColorStop(0, 'rgba(56, 120, 255, 0.07)');
  glow2.addColorStop(1, 'rgba(56, 120, 255, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Faint grid.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  bg = c;
  return c;
}

export function roundRect(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { fill?: string; stroke?: string; r?: number } = {},
): void {
  roundRect(ctx, x, y, w, h, opts.r ?? 16);
  ctx.fillStyle = opts.fill ?? T.panel;
  ctx.fill();
  ctx.strokeStyle = opts.stroke ?? T.panelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function arrowHead(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  angle: number,
  size = 14,
  color: string = T.accent,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, size * 0.55);
  ctx.lineTo(-size, -size * 0.55);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Draw an arrow from (x1,y1) to (x2,y2) with a head at the end. */
export function arrow(
  ctx: SKRSContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: { color?: string; width?: number; dashed?: boolean; head?: boolean } = {},
): void {
  const color = opts.color ?? T.accent;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const shrink = opts.head === false ? 0 : 12;
  const ex = x2 - Math.cos(angle) * shrink;
  const ey = y2 - Math.sin(angle) * shrink;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = opts.width ?? 3;
  if (opts.dashed) ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.restore();
  if (opts.head !== false) arrowHead(ctx, x2, y2, angle, 14, color);
}

/** Small uppercase kicker label above titles. */
export function kicker(ctx: SKRSContext2D, text: string, x: number, y: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold 24px ${T.font}`;
  ctx.fillStyle = T.accent;
  ctx.textAlign = 'left';
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

/** Big section title, auto-shrunk to fit width. */
export function title(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  opts: { size?: number; alpha?: number; dy?: number; color?: string } = {},
): number {
  let size = opts.size ?? 58;
  ctx.save();
  ctx.font = `bold ${size}px ${T.font}`;
  while (ctx.measureText(text).width > maxWidth && size > 30) {
    size -= 2;
    ctx.font = `bold ${size}px ${T.font}`;
  }
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.fillStyle = opts.color ?? T.text;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y + (opts.dy ?? 0));
  ctx.restore();
  return size;
}

/** Footer chrome: part name, scene counter, progress bar. */
export function chrome(
  ctx: SKRSContext2D,
  opts: { partLabel: string; index: number; total: number; progress: number; t?: number },
): void {
  ctx.save();
  ctx.font = `600 22px ${T.font}`;
  ctx.fillStyle = T.faint;
  ctx.textAlign = 'left';
  ctx.fillText(`THE SYSTEM DESIGN PRIMER  ·  ${opts.partLabel}`, 72, H - 44);
  ctx.textAlign = 'right';
  const counter = `${String(opts.index + 1).padStart(2, '0')} / ${String(opts.total).padStart(2, '0')}`;
  ctx.fillText(counter, W - 72, H - 44);
  // Progress bar.
  ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.fillRect(0, H - 6, W, 6);
  ctx.fillStyle = T.accent;
  ctx.fillRect(0, H - 6, W * Math.max(0.01, opts.progress), 6);
  // Travelling shimmer on the progress bar (moves every frame).
  if (opts.t !== undefined) {
    const sx = ((opts.t * 260) % (W + 240)) - 120;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#CCFBF1';
    ctx.fillRect(sx, H - 6, 110, 6);
    ctx.restore();
  }
  ctx.restore();
}
