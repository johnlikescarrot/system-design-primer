/**
 * Sprite helpers — expensive text/panel rasterization happens ONCE per scene
 * at build time; per-frame drawing is cheap drawImage + alpha/offset animation.
 */
import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { T, roundRect, wrapText, type Ctx } from './theme.js';

export interface Sprite { c: Canvas; w: number; h: number }

export function makeCanvas(w: number, h: number): { c: Canvas; x: Ctx } {
  const c = new Canvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
  return { c, x: c.getContext('2d') as unknown as Ctx };
}

export interface TextOpts {
  font: string; color: string; maxWidth?: number; lineHeight?: number;
  align?: 'left' | 'center' | 'right'; pad?: number; weight?: string;
}

/** Render (possibly wrapped, multi-line) text to a sprite. Supports \n. */
export function textSprite(text: string, o: TextOpts): Sprite {
  const pad = o.pad ?? 4;
  const meas = new Canvas(8, 8).getContext('2d') as unknown as Ctx;
  const lh = o.lineHeight ?? parseInt(o.font.match(/(\d+)px/)?.[1] ?? '32', 10) * 1.32;
  const paras = text.split('\n');
  const lines: string[] = [];
  for (const p of paras) {
    if (o.maxWidth) lines.push(...wrapText(meas, p, o.maxWidth, o.font));
    else lines.push(p);
  }
  meas.font = o.font;
  let w = 0;
  for (const l of lines) w = Math.max(w, meas.measureText(l).width);
  const h = lines.length * lh;
  const { c, x } = makeCanvas(w + pad * 2, h + pad * 2);
  x.font = o.font; x.fillStyle = o.color;
  x.textBaseline = 'top';
  x.textAlign = o.align ?? 'left';
  const tx = (o.align ?? 'left') === 'left' ? pad : (o.align === 'center' ? (w + pad * 2) / 2 : w + pad);
  lines.forEach((l, i) => x.fillText(l, tx, pad + i * lh));
  return { c, w: w + pad * 2, h: h + pad * 2 };
}

export interface PanelOpts { w: number; h: number; r?: number; fill?: string; border?: string; accent?: string; accentW?: number }

export function panelSprite(o: PanelOpts): Sprite {
  const { c, x } = makeCanvas(o.w, o.h);
  roundRect(x, 1, 1, o.w - 2, o.h - 2, o.r ?? 18);
  x.fillStyle = o.fill ?? T.panel; x.fill();
  x.strokeStyle = o.border ?? T.panelBorder; x.lineWidth = 2; x.stroke();
  if (o.accent) {
    x.fillStyle = o.accent;
    const aw = o.accentW ?? 6;
    roundRect(x, 1, 14, aw, o.h - 28, aw / 2); x.fill();
  }
  return { c, w: o.w, h: o.h };
}

/** Small pill / tag sprite. */
export function pillSprite(text: string, font: string, fg: string, bg: string, border: string): Sprite {
  const inner = textSprite(text, { font, color: fg, pad: 2 });
  const px = 26; const py = 12;
  const { c, x } = makeCanvas(inner.w + px * 2, inner.h + py * 2);
  roundRect(x, 1, 1, inner.w + px * 2 - 2, inner.h + py * 2 - 2, (inner.h + py * 2) / 2);
  x.fillStyle = bg; x.fill();
  x.strokeStyle = border; x.lineWidth = 2; x.stroke();
  x.drawImage(inner.c, px, py);
  return { c, w: inner.w + px * 2, h: inner.h + py * 2 };
}

/** Diamond (for VS badges etc). */
export function diamondSprite(size: number, fill: string, border: string): Sprite {
  const { c, x } = makeCanvas(size, size);
  x.beginPath();
  x.moveTo(size / 2, 3); x.lineTo(size - 3, size / 2); x.lineTo(size / 2, size - 3); x.lineTo(3, size / 2);
  x.closePath();
  x.fillStyle = fill; x.fill();
  x.strokeStyle = border; x.lineWidth = 3; x.stroke();
  return { c, w: size, h: size };
}

export function drawSprite(ctx: Ctx, s: Sprite, x: number, y: number, alpha = 1, scale = 1): void {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  if (scale === 1) ctx.drawImage(s.c, x, y);
  else {
    const w = s.w * scale; const h = s.h * scale;
    ctx.drawImage(s.c, x + (s.w - w) / 2, y + (s.h - h) / 2, w, h);
  }
  ctx.globalAlpha = 1;
}
