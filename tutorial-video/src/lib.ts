// Pure drawing + animation helpers. No DOM, no dependencies beyond @napi-rs/canvas types.
import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';

export const W = 1920;
export const H = 1080;
export const FPS = 24;

/* ---------- palette (single source of truth, "deep service map" theme) ---------- */
export const P = {
  bg: '#08101F',
  bgDeep: '#050A15',
  panel: '#0E1A2F',
  panel2: '#13223D',
  panel3: '#182B4C',
  hair: '#1E3556',
  hair2: '#2A4A78',
  fg: '#ECF2FF',
  fgDim: '#AFC0DD',
  fgMute: '#7C90B4',
  amber: '#FFB454',
  cyan: '#5AC8FF',
  green: '#5BE0A8',
  red: '#FF6B7D',
  violet: '#B59CFF',
  pink: '#FF8AC2',
  yellow: '#FFE07A',
} as const;

export type PaletteKey = keyof typeof P;

/* ---------- fonts ---------- */
export const F = {
  sans: 'Space Grotesk',
  mono: 'JetBrains Mono',
};

export function sans(px: number, weight = 500) {
  return `${weight} ${px}px "${F.sans}"`;
}
export function mono(px: number, weight = 500) {
  return `${weight} ${px}px "${F.mono}"`;
}

/* ---------- math ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, start: number, dur: number) =>
  clamp((t - start) / Math.max(1e-6, dur), 0, 1);

/** deterministic PRNG (mulberry32) — no Math.random anywhere in a composition */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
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

/* ---------- easing ---------- */
export type Ease = (x: number) => number;
export const ease = {
  linear: ((x) => x) as Ease,
  outCubic: ((x) => 1 - Math.pow(1 - x, 3)) as Ease,
  outQuint: ((x) => 1 - Math.pow(1 - x, 5)) as Ease,
  outExpo: ((x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x))) as Ease,
  inOutCubic: ((x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)) as Ease,
  inOutQuint: ((x) =>
    x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2) as Ease,
  inCubic: ((x) => x * x * x) as Ease,
  outBack: ((x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }) as Ease,
};

/** animated value between a and b starting at `start` for `dur` seconds */
export function tw(
  t: number,
  start: number,
  dur: number,
  a = 0,
  b = 1,
  e: Ease = ease.outCubic
): number {
  return lerp(a, b, e(prog(t, start, dur)));
}

/* ---------- color helpers ---------- */
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex: string, a = 1): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/* ---------- canvas primitives ---------- */
export function roundRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function panel(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    r?: number;
    fill?: string;
    stroke?: string;
    lw?: number;
    glow?: string;
    glowBlur?: number;
  } = {}
) {
  const { r = 16, fill = P.panel, stroke = P.hair, lw = 1.5, glow, glowBlur = 26 } = opts;
  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = glowBlur;
  }
  roundRect(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

export function line(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lw = 2,
  dash: number[] = []
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dash.length) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/** arrow from (x1,y1) to (x2,y2); p in 0..1 draws it progressively */
export function arrow(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  opts: { lw?: number; p?: number; head?: number; dash?: number[]; alpha?: number } = {}
) {
  const { lw = 2.5, p = 1, head = 14, dash = [], alpha = 1 } = opts;
  if (p <= 0) return;
  const ex = lerp(x1, x2, p);
  const ey = lerp(y1, y2, p);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dash.length) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);
  if (p > 0.92 || head === 0) {
    const ang = Math.atan2(ey - y1, ex - x1);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - head * Math.cos(ang - 0.42), ey - head * Math.sin(ang - 0.42));
    ctx.lineTo(ex - head * Math.cos(ang + 0.42), ey - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** text with optional wrap, alignment, letter-spacing-ish, entry alpha & slide */
export function text(
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  o: {
    font?: string;
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    alpha?: number;
    maxW?: number;
    ls?: number;
    lh?: number;
  } = {}
) {
  const {
    font = sans(36),
    color = P.fg,
    align = 'left',
    baseline = 'alphabetic',
    alpha = 1,
    maxW,
    ls = 0,
    lh = 1.28,
  } = o;
  if (alpha <= 0 || !s) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const lines = maxW ? wrapLines(ctx, s, maxW) : s.split('\n');
  if (ls === 0) {
    lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * fontSizeOf(font) * lh));
  } else {
    lines.forEach((ln, i) => drawTracked(ctx, ln, x, y + i * lh * fontSizeOf(font), ls, align));
  }
  ctx.restore();
  return lines.length;
}

function fontSizeOf(font: string): number {
  const m = /(\d+(?:\.\d+)?)px/.exec(font);
  return m ? parseFloat(m[1]) : 32;
}

export function wrapLines(ctx: Ctx, s: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of s.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push('');
      continue;
    }
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxW) cur = test;
      else {
        out.push(cur);
        cur = words[i];
      }
    }
    out.push(cur);
  }
  return out;
}

function drawTracked(
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  ls: number,
  align: CanvasTextAlign
) {
  const total = ctx.measureText(s).width + ls * Math.max(0, s.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const ch of s) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + ls;
  }
  ctx.textAlign = prev;
}

export function measure(ctx: Ctx, s: string, font: string): number {
  ctx.save();
  ctx.font = font;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

/** pill / tag */
export function pill(
  ctx: Ctx,
  label: string,
  x: number,
  y: number,
  o: {
    color?: string;
    bg?: string;
    size?: number;
    padX?: number;
    h?: number;
    alpha?: number;
    align?: 'left' | 'center' | 'right';
    mono?: boolean;
  } = {}
): number {
  const {
    color = P.cyan,
    bg = rgba(P.cyan, 0.12),
    size = 22,
    padX = 16,
    h = 38,
    alpha = 1,
    align = 'left',
    mono: isMono = true,
  } = o;
  if (alpha <= 0) return 0;
  const f = isMono ? mono(size, 700) : sans(size, 700);
  const wTxt = measure(ctx, label, f);
  const w = wTxt + padX * 2;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  roundRect(ctx, x0, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = rgba(color, 0.55);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // text on top of alpha-independent fill
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x0 + padX, y + h / 2 + 1);
  ctx.restore();
  return w;
}

/* ---------- node / edge helpers used across diagram scenes ---------- */
export type Box = {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  color?: string;
  fill?: string;
  icon?: string; // short glyph in a tile
  a?: number; // alpha
  scale?: number; // entrance scale
  badge?: string;
};

export function node(ctx: Ctx, b: Box) {
  const a = b.a ?? 0;
  if (a <= 0) return;
  const s = b.scale ?? 1;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
  const col = b.color ?? P.cyan;
  panel(ctx, b.x, b.y, b.w, b.h, {
    r: 14,
    fill: b.fill ?? P.panel2,
    stroke: rgba(col, 0.65),
    lw: 1.6,
    glow: rgba(col, 0.22),
    glowBlur: 22,
  });
  // color chip
  roundRect(ctx, b.x, b.y, 6, b.h, 3);
  ctx.fillStyle = col;
  ctx.fill();
  let tx = b.x + 22;
  if (b.icon) {
    // icon tile
    roundRect(ctx, b.x + 18, b.y + b.h / 2 - 22, 44, 44, 10);
    ctx.fillStyle = rgba(col, 0.16);
    ctx.fill();
    ctx.font = mono(20, 700);
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.icon, b.x + 40, b.y + b.h / 2 + 1);
    tx = b.x + 78;
  }
  const hasSub = !!b.sub;
  ctx.font = sans(hasSub ? 24 : 25, 700);
  ctx.fillStyle = P.fg;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(b.title, tx, b.y + (hasSub ? b.h / 2 - 6 : b.h / 2 + 8));
  if (b.sub) {
    ctx.font = mono(16, 500);
    ctx.fillStyle = P.fgDim;
    ctx.fillText(b.sub, tx, b.y + b.h / 2 + 22);
  }
  if (b.badge) {
    pill(ctx, b.badge, b.x + b.w - 12, b.y - 14, {
      color: col,
      bg: P.bg,
      size: 15,
      h: 28,
      padX: 10,
      align: 'right',
    });
  }
  ctx.restore();
}

/** animated particle along a straight segment */
export function packet(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  p: number,
  color: string,
  r = 8
) {
  const x = lerp(x1, x2, p);
  const y = lerp(y1, y2, p);
  const a = Math.sin(Math.PI * clamp(p));
  ctx.save();
  ctx.globalAlpha *= clamp(a * 1.4);
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/* ---------- text-flow helpers ---------- */
export type Item = { text: string; sub?: string; color?: string; mono?: boolean };

/** bullet list with staggered entry; returns y after list */
export function bullets(
  ctx: Ctx,
  items: (string | Item)[],
  x: number,
  y: number,
  t: number,
  t0: number,
  o: {
    size?: number;
    gap?: number;
    maxW?: number;
    color?: string;
    dot?: string;
    stagger?: number;
    dur?: number;
    lh?: number;
    mono?: boolean;
  } = {}
): number {
  const {
    size = 30,
    gap = 22,
    maxW = 1500,
    color = P.fg,
    dot = P.amber,
    stagger = 0.28,
    dur = 0.45,
    lh = 1.32,
    mono: isMono = false,
  } = o;
  let cy = y;
  const font = isMono ? mono(size, 500) : sans(size, 500);
  items.forEach((raw, i) => {
    const it: Item = typeof raw === 'string' ? { text: raw } : raw;
    const a = tw(t, t0 + i * stagger, dur, 0, 1, ease.outCubic);
    const slide = tw(t, t0 + i * stagger, dur, 14, 0, ease.outCubic);
    const f = it.mono || isMono ? mono(size, 500) : font;
    ctx.save();
    ctx.font = f;
    const lines = wrapLines(ctx, it.text, maxW);
    const lineH = size * lh;
    if (a > 0) {
      ctx.globalAlpha *= a;
      // dot
      ctx.beginPath();
      ctx.arc(x + 8, cy + slide - size * 0.32, Math.max(4, size * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = it.color ?? dot;
      ctx.fill();
      ctx.font = f;
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      lines.forEach((ln, li) => ctx.fillText(ln, x + 34, cy + slide + li * lineH));
    }
    cy += lines.length * lineH + gap;
    if (it.sub) {
      if (a > 0) {
        ctx.globalAlpha *= a;
        ctx.font = mono(Math.max(16, size * 0.58), 500);
        ctx.fillStyle = P.fgMute;
        ctx.fillText(it.sub, x + 34, cy + slide - gap * 0.4);
      }
      cy += Math.max(18, size * 0.72);
    }
    ctx.restore();
  });
  return cy;
}

/** labelled multi-line code block */
export function codeBlock(
  ctx: Ctx,
  lines: string[],
  x: number,
  y: number,
  o: {
    w?: number;
    size?: number;
    alpha?: number;
    title?: string;
    lh?: number;
    pad?: number;
    colors?: boolean;
  } = {}
): number {
  const {
    w = 900,
    size = 24,
    alpha = 1,
    title,
    lh = 1.5,
    pad = 22,
    colors = true,
  } = o;
  if (alpha <= 0) return 0;
  const lineH = size * lh;
  const titleH = title ? 40 : 0;
  const h = pad * 2 + titleH + lines.length * lineH;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  panel(ctx, x, y, w, h, { r: 14, fill: P.bgDeep, stroke: P.hair2, lw: 1.4 });
  if (title) {
    ctx.font = mono(17, 700);
    ctx.fillStyle = P.fgMute;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title.toUpperCase(), x + pad, y + pad + 16);
    line(ctx, x + pad, y + pad + 28, x + w - pad, y + pad + 28, P.hair, 1.2);
  }
  ctx.font = mono(size, 500);
  lines.forEach((ln, i) => {
    const yy = y + pad + titleH + lineH * (i + 0.78);
    if (colors && /^\s*(#|\/\/)/.test(ln)) {
      ctx.fillStyle = P.fgMute;
      ctx.fillText(ln, x + pad, yy);
    } else if (colors && /^(SELECT|INSERT|UPDATE|DELETE|CREATE|GET|POST|PUT|PATCH|TAIL|curl|while|return|if)\b/.test(ln.trim())) {
      ctx.fillStyle = P.amber;
      ctx.fillText(ln, x + pad, yy);
    } else {
      ctx.fillStyle = P.fg;
      ctx.fillText(ln, x + pad, yy);
    }
  });
  ctx.restore();
  return h;
}

/* ---------- number formatting ---------- */
export function fmt(n: number): string {
  if (!isFinite(n)) return String(n);
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(abs >= 1e13 ? 0 : 1).replace(/\.0$/, '') + 'T';
  if (abs >= 1e9) return (n / 1e9).toFixed(abs >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B';
  if (abs >= 1e6) return (n / 1e6).toFixed(abs >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (abs >= 1e4) return Math.round(n).toLocaleString('en-US');
  return Math.round(n * 100) / 100 + '';
}
