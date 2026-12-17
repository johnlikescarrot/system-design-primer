import type { SKRSContext2D } from '@napi-rs/canvas';
import { T, W, H, appear, easeOut, clamp01, sweepPhase, wrapText } from './theme.js';

/* ------------------------------- primitives -------------------------------- */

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

/* ------------------------------ animated parts ----------------------------- */

/** Pulsing halo ring — ongoing micro-motion for nodes and dots. */
export function pulseRing(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  phase = 0,
  color = '94, 234, 212',
): void {
  const k = 0.5 + 0.5 * Math.sin(t * 2.4 + phase);
  ctx.save();
  ctx.strokeStyle = `rgba(${color}, ${(0.10 + 0.25 * k).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r + 6 + k * 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A glowing packet traveling along a polyline (points[] = [x,y,...]). */
export function flowPackets(
  ctx: SKRSContext2D,
  pts: number[],
  t: number,
  opts: { count?: number; speed?: number; phase?: number; color?: string } = {},
): void {
  const count = opts.count ?? 1;
  const speed = opts.speed ?? 0.22; // loops per second
  const color = opts.color ?? '148, 255, 235';
  // Segment lengths.
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const d = Math.hypot(pts[i + 2] - pts[i], pts[i + 3] - pts[i + 1]);
    segs.push(d);
    total += d;
  }
  if (total <= 0) return;
  for (let k = 0; k < count; k++) {
    let u = ((t * speed + k / count + (opts.phase ?? 0)) % 1 + 1) % 1;
    let target = u * total;
    let i = 0;
    while (i < segs.length && target > segs[i]) {
      target -= segs[i];
      i++;
    }
    if (i >= segs.length) i = segs.length - 1;
    const f = segs[i] > 0 ? target / segs[i] : 0;
    const x = pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * f;
    const y = pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * f;
    // Tail.
    const tailU = Math.max(0, u - 0.05);
    let tt = tailU * total;
    let j = 0;
    while (j < segs.length && tt > segs[j]) {
      tt -= segs[j];
      j++;
    }
    if (j >= segs.length) j = segs.length - 1;
    const tf = segs[j] > 0 ? tt / segs[j] : 0;
    const tx = pts[j * 2] + (pts[j * 2 + 2] - pts[j * 2]) * tf;
    const ty = pts[j * 2 + 1] + (pts[j * 2 + 3] - pts[j * 2 + 1]) * tf;
    const grad = ctx.createLinearGradient(x, y, tx, ty);
    grad.addColorStop(0, `rgba(${color}, 0.95)`);
    grad.addColorStop(1, `rgba(${color}, 0)`);
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = `rgba(${color}, 1)`;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Marching-dash offset for dashed edges (continuous motion). */
export function marchDash(t: number): number {
  return -(t * 34) % 18;
}

/* --------------------------------- text ----------------------------------- */

export function kicker(ctx: SKRSContext2D, text: string, x: number, y: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold 24px ${T.mono}`;
  ctx.fillStyle = T.accent;
  ctx.textAlign = 'left';
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

/**
 * Big section title with a periodic specular light sweep across the glyphs —
 * the title itself is always subtly animating.
 */
export function title(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  opts: { size?: number; alpha?: number; dy?: number; color?: string; t?: number } = {},
): number {
  let size = opts.size ?? 58;
  ctx.save();
  ctx.font = `bold ${size}px ${T.font}`;
  while (ctx.measureText(text).width > maxWidth && size > 30) {
    size -= 2;
    ctx.font = `bold ${size}px ${T.font}`;
  }
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.textAlign = 'left';
  const yy = y + (opts.dy ?? 0);
  if (opts.t !== undefined && opts.t >= 0) {
    // Light sweep: gradient fill whose highlight travels across the text.
    const tw = ctx.measureText(text).width;
    const p = sweepPhase(opts.t, 7);
    const sx = x - 120 + p * (tw + 240);
    const grad = ctx.createLinearGradient(sx - 130, 0, sx + 130, 0);
    grad.addColorStop(0, opts.color ?? T.text);
    grad.addColorStop(0.5, '#FFFFFF');
    grad.addColorStop(1, opts.color ?? T.text);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = opts.color ?? T.text;
  }
  ctx.fillText(text, x, yy);
  ctx.restore();
  return size;
}

/** Footer chrome: chapter name, scene counter (progress drawn by motion layer). */
export function chrome(
  ctx: SKRSContext2D,
  opts: { partLabel: string; index: number; total: number; progress: number },
): void {
  ctx.save();
  ctx.font = `600 21px ${T.mono}`;
  ctx.fillStyle = T.faint;
  ctx.textAlign = 'left';
  ctx.fillText(`SYSTEM DESIGN MASTERCLASS  ·  ${opts.partLabel}`, 72, H - 34);
  ctx.textAlign = 'right';
  const counter = `${String(opts.index + 1).padStart(2, '0')} / ${String(opts.total).padStart(2, '0')}`;
  ctx.fillText(counter, W - 72, H - 34);
  ctx.restore();
}

/* ------------------------------- scene head -------------------------------- */

/** Shared chrome (kicker + title + underline) used by most scene kinds. */
export function head(
  ctx: SKRSContext2D,
  t: number,
  kickerText: string | undefined,
  titleText: string,
): void {
  const y = 250 - 60;
  if (kickerText) {
    const k = appear(t, 0, 0.2, 0, 0.5);
    kicker(ctx, kickerText, 72, y - 46, k.a);
  }
  const ti = appear(t, kickerText ? 1 : 0, 0.28, 0, 0.55);
  title(ctx, titleText, 72, y + 30, W - 144, {
    alpha: ti.a,
    dy: ti.dy,
    t: t - 0.6, // sweep begins once the title has landed
  });
  // Accent underline that draws itself in.
  const uw = easeOut(clamp01((t - 0.5) / 0.7)) * 132;
  ctx.save();
  ctx.globalAlpha = ti.a;
  ctx.fillStyle = T.accent;
  roundRect(ctx, 72, y + 64, uw, 5, 3);
  ctx.fill();
  ctx.restore();
}

/** Wrapped paragraph helper (memoized). */
export function wrapPara(
  ctx: SKRSContext2D,
  text: string,
  maxWidth: number,
  font: string,
): string[] {
  return wrapText(ctx, text, maxWidth, font);
}

/** Wrapped italic caption (max 2 lines) shared by several scene kinds. */
export function captionText(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  alpha: number,
): void {
  const font = `italic 500 27px ${T.font}`;
  const lines = wrapText(ctx, text, W - 144, font).slice(0, 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = T.warn;
  ctx.textAlign = 'left';
  let ly = y;
  for (const line of lines) {
    ctx.fillText(line, x, ly);
    ly += 37;
  }
  ctx.restore();
}
