// Scene-level components built on lib.ts. Everything is driven by explicit time `t`
// so every frame is a pure function of time (deterministic, seekable).
import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import {
  ease, lerp, prog, tw, clamp,
  P, W, H, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, pill, packet,
  bullets, codeBlock, node, mix, fmt,
} from './lib';
import type { Box } from './lib';

export { bullets, codeBlock, node, pill };

/* ---------- entrance transform helper ---------- */
export type Ent = { a: number; dx: number; dy: number; s: number };

export function ent(
  t: number,
  t0: number,
  o: { dur?: number; dir?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none'; dist?: number; e?: typeof ease.outCubic } = {}
): Ent {
  const { dur = 0.5, dir = 'up', dist = 26, e = ease.outCubic } = o;
  const p = e(prog(t, t0, dur));
  const a = clamp(prog(t, t0, dur * 0.8));
  let dx = 0;
  let dy = 0;
  let s = 1;
  const d = (1 - p) * dist;
  if (dir === 'up') dy = d;
  else if (dir === 'down') dy = -d;
  else if (dir === 'left') dx = d;
  else if (dir === 'right') dx = -d;
  else if (dir === 'scale') s = lerp(0.9, 1, p);
  return { a, dx, dy, s };
}

export function withEnt(ctx: Ctx, e: Ent, cx: number, cy: number, fn: () => void) {
  if (e.a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(e.a);
  ctx.translate(cx + e.dx, cy + e.dy);
  ctx.scale(e.s, e.s);
  ctx.translate(-cx, -cy);
  fn();
  ctx.restore();
}

/* ---------- cards ---------- */
export type CardSpec = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  tag?: string;
  lines?: string[];
  accent?: string;
  t0?: number;
  bodySize?: number;
  titleSize?: number;
  mono?: boolean;
  fill?: string;
  icon?: string;
  align?: 'left' | 'center';
};

export function card(ctx: Ctx, t: number, c: CardSpec) {
  const accent = c.accent ?? P.cyan;
  const e = ent(t, c.t0 ?? 0.1, { dir: 'up', dist: 34, dur: 0.55 });
  if (e.a <= 0) return;
  withEnt(ctx, e, c.x + c.w / 2, c.y + c.h / 2, () => {
    panel(ctx, c.x, c.y, c.w, c.h, {
      r: 18,
      fill: c.fill ?? P.panel,
      stroke: rgba(accent, 0.42),
      lw: 1.4,
      glow: rgba(accent, 0.12),
      glowBlur: 26,
    });
    // top hairline accent
    roundRect(ctx, c.x + 26, c.y, Math.min(c.w - 52, 120), 4, 2);
    ctx.fillStyle = accent;
    ctx.fill();

    let ty = c.y + 58;
    if (c.icon) {
      roundRect(ctx, c.x + 28, c.y + 30, 46, 46, 12);
      ctx.fillStyle = rgba(accent, 0.16);
      ctx.fill();
      ctx.font = mono(21, 700);
      ctx.fillStyle = accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.icon, c.x + 51, c.y + 54);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ty = c.y + 122;
    }
    text(ctx, c.title, c.x + 30, ty, {
      font: sans(c.titleSize ?? 31, 700),
      color: P.fg,
      maxW: c.w - 60,
      lh: 1.16,
    });
    const titleLines = countLines(ctx, c.title, sans(c.titleSize ?? 31, 700), c.w - 60);
    let ly = ty + (titleLines - 1) * (c.titleSize ?? 31) * 1.16 + 42;
    if (c.lines?.length) {
      const fs = c.bodySize ?? 24;
      const f = c.mono ? mono(fs, 400) : sans(fs, 400);
      ctx.font = f;
      c.lines.forEach((ln) => {
        const wrapped = wrapText(ctx, ln, c.w - 60);
        ctx.fillStyle = P.fgDim;
        wrapped.forEach((w) => {
          if (ly < c.y + c.h - 14) ctx.fillText(w, c.x + 30, ly);
          ly += fs * 1.36;
        });
        ly += 6;
      });
    }
  });
}

function countLines(ctx: Ctx, s: string, font: string, maxW: number): number {
  const prev = ctx.font;
  ctx.font = font;
  const n = wrapText(ctx, s, maxW).length;
  ctx.font = prev;
  return n;
}
function wrapText(ctx: Ctx, s: string, maxW: number): string[] {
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

/* ---------- big stat ---------- */
export function bigStat(
  ctx: Ctx,
  t: number,
  o: {
    x: number;
    y: number;
    value: string;
    label: string;
    sub?: string;
    color?: string;
    t0?: number;
    size?: number;
    align?: CanvasTextAlign;
    fill?: boolean;
    w?: number;
  }
) {
  const { x, y, value, label, sub, color = P.amber, t0 = 0.1, size = 96, align = 'left' } = o;
  const e = ent(t, t0, { dir: 'up', dist: 30, dur: 0.6 });
  if (e.a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= e.a;
  const yy = y + e.dy;
  // value uses tabular-ish mono for digits? headline uses sans bold
  const a2 = clamp(prog(t, t0 + 0.05, 0.5));
  const s = lerp(0.92, 1, ease.outBack(prog(t, t0 + 0.05, 0.55)));
  ctx.translate(x, yy);
  ctx.scale(s, s);
  ctx.globalAlpha *= a2;
  text(ctx, value, 0, 0, { font: sans(size, 700), color, align, ls: -1 });
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= clamp(prog(t, t0 + 0.18, 0.5)) * e.a;
  text(ctx, label, x + e.dx, y + e.dy + 44, { font: sans(27, 700), color: P.fg, align, maxW: 520 });
  if (sub) {
    ctx.globalAlpha *= clamp(prog(t, t0 + 0.3, 0.5));
    text(ctx, sub, x + e.dx, y + e.dy + 82, { font: sans(22, 400), color: P.fgDim, align, maxW: 520, lh: 1.3 });
  }
  ctx.restore();
}

/* ---------- numbered step list with active highlight ---------- */
export type Step = { n?: string; t: string; d?: string };
export function steps(
  ctx: Ctx,
  t: number,
  items: Step[],
  o: {
    x: number;
    y: number;
    w?: number;
    t0?: number;
    stagger?: number;
    step?: number; // active index (or -1)
    accent?: string;
    size?: number;
    gap?: number;
  }
) {
  const { x, y, w = 1100, t0 = 0.1, stagger = 0.45, step = -1, accent = P.amber, size = 29, gap = 18 } = o;
  let cy = y;
  const dFont = sans(21, 400);
  items.forEach((it, i) => {
    const e = ent(t, t0 + i * stagger, { dir: 'left', dist: 26, dur: 0.45 });
    const dLines = it.d ? wrapText(ctx, it.d, w - 100).length : 0;
    const rowH = 54 + dLines * 23 * 1.3 + 22;
    if (e.a <= 0) {
      cy += rowH;
      return;
    }
    const active = step === i;
    const dim = step >= 0 && !active ? 0.42 : 1;
    ctx.save();
    ctx.globalAlpha *= e.a * dim;
    const yy = cy + e.dy;
    const xx = x + e.dx;
    if (active) {
      roundRect(ctx, xx - 16, yy - 46, w, rowH - 8, 14);
      ctx.fillStyle = rgba(accent, 0.13);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.5);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // number bubble
    const bx = xx + 26;
    const by = yy - 6;
    ctx.beginPath();
    ctx.arc(bx, by, 24, 0, Math.PI * 2);
    ctx.fillStyle = active ? accent : rgba(accent, 0.18);
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.75);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, it.n ?? String(i + 1), bx, by + 1, {
      font: mono(20, 700),
      color: active ? P.bg : accent,
      align: 'center',
      baseline: 'middle',
    });
    text(ctx, it.t, xx + 68, yy + 2, { font: sans(size, 700), color: P.fg, maxW: w - 90 });
    if (it.d) {
      text(ctx, it.d, xx + 68, yy + 36, { font: dFont, color: P.fgDim, maxW: w - 100, lh: 1.3 });
    }
    ctx.restore();
    cy += rowH;
  });
  return cy;
}

/* ---------- two / three column comparison ---------- */
export function columns(
  ctx: Ctx,
  t: number,
  cols: {
    title: string;
    accent?: string;
    items: string[];
    verdict?: string;
    icon?: string;
  }[],
  o: { x?: number; y?: number; w?: number; h?: number; t0?: number; gap?: number; stagger?: number; size?: number } = {}
) {
  const { x = 100, y = 300, w = 1720, h = 560, t0 = 0.1, gap = 30, stagger = 0.16, size = 23 } = o;
  const n = cols.length;
  const cw = (w - gap * (n - 1)) / n;
  cols.forEach((c, i) => {
    const accent = c.accent ?? [P.cyan, P.amber, P.violet][i % 3];
    const e = ent(t, t0 + i * stagger, { dir: 'up', dist: 34, dur: 0.55 });
    if (e.a <= 0) return;
    withEnt(ctx, e, x + i * (cw + gap) + cw / 2, y + h / 2, () => {
      const cx = x + i * (cw + gap);
      panel(ctx, cx, y, cw, h, {
        r: 20,
        fill: i === 0 ? rgba(accent, 0.07) : P.panel,
        stroke: rgba(accent, 0.45),
        lw: 1.5,
        glow: rgba(accent, 0.1),
        glowBlur: 24,
      });
      roundRect(ctx, cx + 28, y, cw - 56, 5, 2.5);
      ctx.fillStyle = accent;
      ctx.fill();
      // title: shrink to fit one line, then wrap (and push the body down) if it still does not fit
      let titleSize = 34;
      ctx.font = sans(titleSize, 700);
      while (titleSize > 24 && ctx.measureText(c.title).width > cw - 64) {
        titleSize -= 2;
        ctx.font = sans(titleSize, 700);
      }
      ctx.font = sans(titleSize, 700);
      const titleLines = wrapText(ctx, c.title, cw - 64);
      titleLines.forEach((tl, k) => {
        text(ctx, tl, cx + 32, y + 66 + k * titleSize * 1.16, { font: sans(titleSize, 700), color: P.fg, maxW: cw - 64 });
      });
      const bodyTop = 110 + (titleLines.length - 1) * titleSize * 1.16;

      // fit pass: shrink text size and item gap until every item clears the verdict pill
      const padBottom = c.verdict ? 96 : 28;
      const avail = h - bodyTop - padBottom;
      const layout = (sz: number, gapY: number) => {
        ctx.font = sans(sz, 400);
        const lines = c.items.map((it) => wrapText(ctx, it, cw - 92));
        const total = lines.reduce((a, l) => a + l.length * sz * 1.34 + gapY, 0) - gapY;
        return { lines, total };
      };
      let sz = size;
      let gapY = 12;
      let lay = layout(sz, gapY);
      while (lay.total > avail && sz > 17) {
        sz -= 1;
        lay = layout(sz, gapY);
      }
      while (lay.total > avail && gapY > 4) {
        gapY -= 2;
        lay = layout(sz, gapY);
      }

      let yy = y + bodyTop;
      ctx.font = sans(sz, 400);
      c.items.forEach((it, k) => {
        const ia = clamp(prog(t, t0 + 0.35 + i * stagger + k * 0.12, 0.35));
        if (ia <= 0) return;
        ctx.save();
        ctx.globalAlpha *= ia;
        // tick
        ctx.beginPath();
        ctx.arc(cx + 40, yy - sz * 0.32 + 2, 4, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        wrapText(ctx, it, cw - 92);
        ctx.font = sans(sz, 400);
        ctx.fillStyle = P.fgDim;
        lay.lines[k].forEach((wline) => {
          ctx.fillText(wline, cx + 56, yy);
          yy += sz * 1.34;
        });
        yy += gapY;
        ctx.restore();
      });
      if (c.verdict) {
        const va = clamp(prog(t, t0 + 0.7 + i * stagger, 0.45));
        if (va > 0) {
          ctx.save();
          ctx.globalAlpha *= va;
          roundRect(ctx, cx + 24, y + h - 78, cw - 48, 52, 12);
          ctx.fillStyle = rgba(accent, 0.14);
          ctx.fill();
          ctx.strokeStyle = rgba(accent, 0.5);
          ctx.lineWidth = 1.3;
          ctx.stroke();
          text(ctx, c.verdict, cx + cw / 2, y + h - 44, {
            font: sans(22, 700),
            color: accent,
            align: 'center',
            maxW: cw - 72,
          });
          ctx.restore();
        }
      }
    });
  });
}

/* ---------- horizontal bar chart ---------- */
export function bars(
  ctx: Ctx,
  t: number,
  rows: { label: string; value: number; display: string; color?: string; note?: string }[],
  o: {
    x?: number;
    y?: number;
    w?: number;
    rowH?: number;
    t0?: number;
    stagger?: number;
    max?: number;
    labelW?: number;
    log?: boolean;
    size?: number;
    valueColor?: string;
  } = {}
) {
  const {
    x = 100, y = 340, w = 1500, rowH = 62, t0 = 0.15, stagger = 0.12,
    labelW = 400, log = false, size = 23, valueColor = P.fg,
  } = o;
  const maxV = o.max ?? Math.max(...rows.map((r) => r.value));
  const bx = x + labelW + 24;
  const bw = w - labelW - 170;
  rows.forEach((r, i) => {
    const t1 = t0 + i * stagger;
    const e = ent(t, t1, { dir: 'left', dist: 20, dur: 0.45 });
    if (e.a <= 0) return;
    const yy = y + i * rowH;
    const p = ease.outQuint(prog(t, t1 + 0.05, 0.9));
    const norm = log
      ? (Math.log10(Math.max(1, r.value)) - Math.log10(Math.max(1, Math.min(...rows.map((q) => q.value))))) /
        Math.max(1e-6, Math.log10(maxV) - Math.log10(Math.max(1, Math.min(...rows.map((q) => q.value)))))
      : r.value / maxV;
    const col = r.color ?? P.cyan;
    ctx.save();
    ctx.globalAlpha *= e.a;
    text(ctx, r.label, x, yy + e.dy, { font: sans(size, 500), color: P.fgDim, maxW: labelW });
    // track
    roundRect(ctx, bx, yy - 20, bw, 22, 11);
    ctx.fillStyle = rgba(P.hair2, 0.35);
    ctx.fill();
    // bar
    const bwv = Math.max(6, bw * clamp(norm) * p);
    const grad = ctx.createLinearGradient(bx, 0, bx + bwv, 0);
    grad.addColorStop(0, rgba(col, 0.45));
    grad.addColorStop(1, col);
    roundRect(ctx, bx, yy - 20, bwv, 22, 11);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= clamp(prog(t, t1 + 0.35, 0.5)) * e.a;
    text(ctx, r.display, bx + bw + 22, yy + e.dy, { font: mono(23, 700), color: valueColor });
    if (r.note) {
      text(ctx, r.note, bx + bwv + 14, yy + e.dy, { font: mono(16, 500), color: P.fgMute });
    }
    ctx.restore();
  });
}

/* ---------- flow diagram: row- or column-based boxes with connectors ---------- */
export type FlowBox = {
  id?: string;
  label: string;
  sub?: string;
  color?: string;
  icon?: string;
  w?: number;
  h?: number;
  parts?: string[]; // chips inside
};

export function flowRow(
  ctx: Ctx,
  t: number,
  boxes: FlowBox[],
  o: {
    x?: number;
    y?: number;
    w?: number;
    t0?: number;
    gap?: number;
    h?: number;
    stagger?: number;
    packets?: { color?: string; speed?: number; start?: number; count?: number; every?: number }[];
    size?: number;
    arrowP?: number; // 0..1 manual arrow progress
  } = {}
): { centers: { x: number; y: number; w: number; h: number }[]; bottom: number } {
  const { x = 100, y = 380, w = 1720, t0 = 0.1, gap = 64, h = 104, stagger = 0.5, size = 26 } = o;
  const n = boxes.length;
  const bw = o.w ? (w - gap * (n - 1)) / n : (w - gap * (n - 1)) / n;
  const centers: { x: number; y: number; w: number; h: number }[] = [];
  boxes.forEach((b, i) => {
    const bx = x + i * (bw + gap);
    const boxH = b.h ?? h;
    const by = y + (h - boxH) / 2;
    centers.push({ x: bx, y: by, w: b.w ?? bw, h: boxH });
  });
  // arrows first (under boxes)
  for (let i = 0; i < n - 1; i++) {
    const a0 = t0 + i * stagger + 0.38;
    const p = o.arrowP !== undefined ? o.arrowP : ease.outCubic(prog(t, a0, 0.4));
    const c0 = centers[i];
    const c1 = centers[i + 1];
    const yMid = y + h / 2;
    if (p > 0) {
      arrow(ctx, c0.x + c0.w + 8, yMid, c1.x - 10, yMid, rgba(P.fgMute, 0.85), { lw: 2.4, p, head: 12 });
    }
    if (o.packets && p >= 1) {
      o.packets.forEach((pk, pi) => {
        const speed = pk.speed ?? 0.75;
        const col = pk.color ?? boxes[i + 1].color ?? P.amber;
        const count = pk.count ?? 1;
        const every = pk.every ?? 1;
        for (let k = 0; k < count; k++) {
          const phase = ((t * speed + pi * 0.37 + k * every) % 1 + 1) % 1;
          if (prog(t, a0 + 0.45, 0.3) <= 0) continue;
          packet(ctx, c0.x + c0.w + 8, yMid, c1.x - 10, yMid, phase, col, 6.5);
        }
      });
    }
  }
  // boxes
  boxes.forEach((b, i) => {
    const c = centers[i];
    const e = ent(t, t0 + i * stagger, { dir: 'up', dist: 26, dur: 0.45 });
    const col = b.color ?? P.cyan;
    const bd: Box = {
      x: c.x, y: c.y, w: c.w, h: c.h,
      title: b.label, sub: b.sub, color: col, icon: b.icon,
      a: e.a, scale: e.s,
    };
    node(ctx, bd);
    if (b.parts?.length) {
      const pa = clamp(prog(t, t0 + i * stagger + 0.3, 0.4));
      if (pa > 0) {
        ctx.save();
        ctx.globalAlpha *= pa;
        let px = c.x + 20;
        b.parts.forEach((part) => {
          const wch = measure(ctx, part, mono(16, 500)) + 22;
          if (px + wch > c.x + c.w - 12) return;
          roundRect(ctx, px, c.y + c.h + 12, wch, 30, 8);
          ctx.fillStyle = rgba(col, 0.12);
          ctx.fill();
          text(ctx, part, px + 11, c.y + c.h + 32, { font: mono(16, 500), color: P.fgDim });
          px += wch + 8;
        });
        ctx.restore();
      }
    }
  });
  return { centers, bottom: y + h };
}

/* ---------- generic architecture map (free coordinates) ---------- */
export type MapNode = {
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  color?: string;
  icon?: string;
  t?: number; // entrance time
  badge?: string;
};
export type MapEdge = {
  from: string;
  to: string;
  color?: string;
  dash?: number[];
  label?: string;
  labelPos?: number; // 0..1
  t?: number;
  packets?: number;
  speed?: number;
  bidir?: boolean;
  curve?: number; // vertical offset for a quadratic-ish midpoint
  lw?: number;
};
export type ArchMap = { nodes: Record<string, MapNode>; edges: MapEdge[] };

export function archMap(
  ctx: Ctx,
  t: number,
  m: ArchMap,
  o: { t0?: number; packetStart?: number; showEdges?: boolean; alpha?: number } = {}
) {
  const t0 = o.t0 ?? 0.1;
  const P0: Record<string, { x: number; y: number; cx: number; cy: number; w: number; h: number }> = {};
  for (const [id, n] of Object.entries(m.nodes)) {
    const w = n.w ?? 220;
    const h = n.h ?? 92;
    P0[id] = { x: n.x, y: n.y, w, h, cx: n.x + w / 2, cy: n.y + h / 2 };
  }
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  // edges
  if (o.showEdges !== false) {
    m.edges.forEach((e, i) => {
      const a = P0[e.from];
      const b = P0[e.to];
      if (!a || !b) return;
      const et = e.t ?? t0 + 0.5 + i * 0.12;
      const p = ease.outCubic(prog(t, et, 0.55));
      if (p <= 0) return;
      const col = e.color ?? P.cyan;
      // pick anchor points (center-to-center clipped by boxes)
      const { x1, y1, x2, y2 } = anchor(a, b, e.curve);
      arrow(ctx, x1, y1, x2, y2, rgba(col, 0.9), { lw: e.lw ?? 2.6, p, head: 13, dash: e.dash });
      if (e.bidir && p >= 1) {
        arrow(ctx, x2, y2, x1, y1, rgba(col, 0.55), { lw: (e.lw ?? 2.6) * 0.8, p: 1, head: 11 });
      }
      if (e.label) {
        const la = clamp(prog(t, et + 0.35, 0.4));
        if (la > 0) {
          const lp = e.labelPos ?? 0.5;
          const mx = lerp(x1, x2, lp);
          const my = lerp(y1, y2, lp) - 12;
          ctx.save();
          ctx.globalAlpha *= la;
          const tw_ = measure(ctx, e.label, mono(17, 500)) + 20;
          roundRect(ctx, mx - tw_ / 2, my - 24, tw_, 30, 8);
          ctx.fillStyle = P.bg;
          ctx.fill();
          ctx.strokeStyle = rgba(col, 0.35);
          ctx.lineWidth = 1;
          ctx.stroke();
          text(ctx, e.label, mx, my - 2, { font: mono(17, 500), color: P.fgDim, align: 'center' });
          ctx.restore();
        }
      }
      if (e.packets && p >= 0.92) {
        const speed = e.speed ?? 0.6;
        for (let k = 0; k < e.packets; k++) {
          const phase = ((t * speed + k / e.packets + i * 0.21) % 1 + 1) % 1;
          if (prog(t, et + 0.5, 0.2) <= 0) continue;
          packet(ctx, x1, y1, x2, y2, phase, col, 6.5);
        }
      }
    });
  }
  // nodes
  for (const [id, n] of Object.entries(m.nodes)) {
    const nt = n.t ?? t0;
    const e = ent(t, nt, { dir: 'up', dist: 22, dur: 0.45 });
    if (e.a <= 0) continue;
    const p = P0[id];
    node(ctx, {
      x: p.x, y: p.y, w: p.w, h: p.h,
      title: n.label, sub: n.sub, color: n.color ?? P.cyan, icon: n.icon,
      a: e.a, scale: e.s, badge: n.badge,
    });
    // dim label under node
    if (n.id === '') continue;
  }
  ctx.restore();
}

function anchor(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
  curve?: number
): { x1: number; y1: number; x2: number; y2: number } {
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  const dx = bcx - acx;
  const dy = bcy - acy;
  // For mostly-horizontal connections use box edges; for vertical use top/bottom.
  if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
    const right = dx >= 0;
    const x1 = right ? a.x + a.w : a.x;
    const x2 = right ? b.x : b.x + b.w;
    return { x1: x1 + (right ? 4 : -4), y1: acy, x2: x2 + (right ? -6 : 6), y2: bcy };
  }
  const down = dy >= 0;
  const y1 = down ? a.y + a.h : a.y;
  const y2 = down ? b.y : b.y + b.h;
  return { x1: acx, y1: y1 + (down ? 4 : -4), x2: bcx, y2: y2 + (down ? -8 : 8) };
}

/* ---------- callout strip ---------- */
export function callout(
  ctx: Ctx,
  t: number,
  o: {
    text: string;
    sub?: string;
    x?: number;
    y?: number;
    w?: number;
    t0?: number;
    color?: string;
    icon?: string;
    h?: number;
    size?: number;
  }
) {
  const {
    text: txt, sub, x = 100, y = 880, w = 1720, t0 = 0.5, color = P.amber,
    icon = '!', h, size = 26,
  } = o;
  const e = ent(t, t0, { dir: 'up', dist: 24, dur: 0.5 });
  if (e.a <= 0) return;
  const lines = sub ? 2 : 1;
  const hh = h ?? (sub ? 104 : 76);
  withEnt(ctx, e, x + w / 2, y + hh / 2, () => {
    panel(ctx, x, y, w, hh, {
      r: 16,
      fill: rgba(color, 0.09),
      stroke: rgba(color, 0.45),
      lw: 1.5,
    });
    // icon diamond
    const ix = x + 44;
    const iy = y + hh / 2;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(Math.PI / 4);
    roundRect(ctx, -17, -17, 34, 34, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    text(ctx, icon, ix, iy + 1, { font: mono(22, 700), color: P.bg, align: 'center', baseline: 'middle' });
    text(ctx, txt, x + 86, y + (sub ? 46 : hh / 2 + 9), {
      font: sans(size, 700),
      color: P.fg,
      maxW: w - 120,
    });
    if (sub) {
      text(ctx, sub, x + 86, y + 82, { font: sans(21, 400), color: P.fgDim, maxW: w - 120 });
    }
  });
}

/* ---------- small labeled chip row ---------- */
export function chips(
  ctx: Ctx,
  t: number,
  labels: string[],
  o: { x?: number; y?: number; t0?: number; stagger?: number; color?: string; size?: number; gap?: number; align?: 'left' | 'center' } = {}
): number {
  const { x = 100, y = 500, t0 = 0.2, stagger = 0.12, color = P.cyan, size = 22, gap = 14, align = 'left' } = o;
  let cx = x;
  if (align === 'center') {
    let total = 0;
    labels.forEach((l) => (total += measure(ctx, l, mono(size, 700)) + 34 + gap));
    total -= gap;
    cx = x - total / 2;
  }
  let endX = cx;
  labels.forEach((l, i) => {
    const a = clamp(prog(t, t0 + i * stagger, 0.35));
    const w = measure(ctx, l, mono(size, 700)) + 34;
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      const yy = y + (1 - ease.outCubic(prog(t, t0 + i * stagger, 0.4))) * 14;
      roundRect(ctx, cx, yy, w, size + 18, (size + 18) / 2);
      ctx.fillStyle = rgba(color, 0.13);
      ctx.fill();
      ctx.strokeStyle = rgba(color, 0.5);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      text(ctx, l, cx + 17, yy + size + 4, { font: mono(size, 700), color });
      ctx.restore();
    }
    cx += w + gap;
    endX = cx;
  });
  return endX;
}

/* ---------- generic table ---------- */
export function table(
  ctx: Ctx,
  t: number,
  o: {
    x?: number;
    y?: number;
    w?: number;
    cols: { label: string; flex?: number; align?: CanvasTextAlign }[];
    rows: string[][];
    t0?: number;
    stagger?: number;
    rowH?: number;
    size?: number;
    headColor?: string;
    accentCol?: number;
    rowColors?: (string | undefined)[];
  }
) {
  const {
    x = 100, y = 340, w = 1720, cols, rows, t0 = 0.15, stagger = 0.16,
    rowH = 62, size = 24, headColor = P.amber, accentCol = -1,
  } = o;
  const totalFlex = cols.reduce((a, c) => a + (c.flex ?? 1), 0);
  const colX: number[] = [];
  const colW: number[] = [];
  let cx = x;
  cols.forEach((c, i) => {
    const cw = ((w - 32) * (c.flex ?? 1)) / totalFlex;
    colX.push(cx);
    colW.push(cw);
    cx += cw;
  });
  // header
  const ha = clamp(prog(t, t0 - 0.05, 0.4));
  if (ha > 0) {
    ctx.save();
    ctx.globalAlpha *= ha;
    cols.forEach((c, i) => {
      const tx = c.align === 'right' ? colX[i] + colW[i] - 12 : c.align === 'center' ? colX[i] + colW[i] / 2 : colX[i];
      text(ctx, c.label.toUpperCase(), tx, y, {
        font: mono(17, 700),
        color: headColor,
        ls: 1.8,
        align: c.align ?? 'left',
      });
    });
    line(ctx, x, y + 18, x + w - 32, y + 18, rgba(P.hair2, 0.8), 1.6);
    ctx.restore();
  }
  rows.forEach((r, ri) => {
    const t1 = t0 + 0.15 + ri * stagger;
    const e = ent(t, t1, { dir: 'left', dist: 18, dur: 0.4 });
    if (e.a <= 0) return;
    const yy = y + 34 + ri * rowH;
    ctx.save();
    ctx.globalAlpha *= e.a;
    if (ri % 2 === 0) {
      roundRect(ctx, x, yy - 6, w - 32, rowH - 4, 8);
      ctx.fillStyle = rgba(P.panel2, 0.45);
      ctx.fill();
    }
    r.forEach((cell, ci) => {
      const c = cols[ci];
      const tx = c.align === 'right' ? colX[ci] + colW[ci] - 12 : c.align === 'center' ? colX[ci] + colW[ci] / 2 : colX[ci] + 12;
      const color = ci === accentCol ? (o.rowColors?.[ri] ?? P.amber) : P.fg;
      const f = ci === 0 ? sans(size, 700) : mono(size - 3, 500);
      text(ctx, cell, tx + e.dx, yy + rowH * 0.5 + 12, {
        font: f,
        color,
        align: c.align ?? 'left',
        maxW: colW[ci] - 24,
      });
    });
    ctx.restore();
  });
  return y + 34 + rows.length * rowH;
}

/* ---------- animated dot grid "cluster" for people/users ---------- */
export function dotCluster(
  ctx: Ctx,
  t: number,
  o: { x: number; y: number; cols: number; rows: number; gap?: number; r?: number; color?: string; active?: number; t0?: number; alpha?: number }
) {
  const { x, y, cols, rows, gap = 26, r = 6, color = P.cyan, t0 = 0.1, alpha = 1 } = o;
  const total = cols * rows;
  const activeN = o.active ?? total;
  for (let i = 0; i < total; i++) {
    const cxi = i % cols;
    const cyi = Math.floor(i / cols);
    const delay = (i / total) * 0.9;
    const p = prog(t, t0 + delay, 0.35);
    if (p <= 0) continue;
    const on = i < activeN;
    const pulse = on ? 0.75 + 0.25 * Math.sin(t * 2 + i * 0.6) : 0.25;
    ctx.save();
    ctx.globalAlpha *= clamp(p) * alpha * pulse;
    ctx.beginPath();
    ctx.arc(x + cxi * gap, y + cyi * gap, r * ease.outBack(p), 0, Math.PI * 2);
    ctx.fillStyle = on ? color : P.hair2;
    ctx.fill();
    ctx.restore();
  }
}

/* ---------- split panel: text left, diagram right (utility) ---------- */
export const LAYOUT = {
  padX: 100,
  contentTop: 300,
  contentBottom: 900,
  width: 1720,
};

/* ---------- key-value "cache hit/miss" lamp ---------- */
export function lamp(ctx: Ctx, x: number, y: number, on: boolean, color = P.green, label = '') {
  ctx.save();
  if (on) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 22;
  }
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = on ? color : rgba(P.hair2, 0.9);
  ctx.fill();
  ctx.restore();
  if (label) text(ctx, label, x + 20, y + 7, { font: mono(19, 700), color: on ? color : P.fgMute });
}

/* ---------- metric delta badge ---------- */
export function delta(ctx: Ctx, x: number, y: number, s: string, color = P.green) {
  const w = measure(ctx, s, mono(20, 700)) + 26;
  roundRect(ctx, x, y - 24, w, 34, 9);
  ctx.fillStyle = rgba(color, 0.16);
  ctx.fill();
  text(ctx, s, x + 13, y, { font: mono(20, 700), color });
  return w;
}

/* ---------- animation helpers ---------- */
export function pulse(t: number, period = 2.4, phase = 0): number {
  return 0.5 + 0.5 * Math.sin(((t / period) + phase) * Math.PI * 2);
}
export { ease, lerp, prog, tw, clamp, P, W, H, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, mix, fmt };
