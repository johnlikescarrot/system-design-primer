import { type SKRSContext2D } from '@napi-rs/canvas';
import type { Diagram, Visual } from './types.js';
import { COLORS, FONT_DISPLAY, FONT_MONO, clamp01, easeOutCubic, hash, reveal, rgba, toneColor } from './theme.js';
import { panel, roundRect, arrow, label, tracked, bracket, hairline } from './draw.js';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawVisual(
  ctx: SKRSContext2D,
  visual: Visual,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  switch (visual.kind) {
    case 'diagram':
      return drawDiagram(ctx, visual.diagram, t, rect, actTone);
    case 'bars':
      return drawBars(ctx, visual.bars, visual.caption, t, rect, actTone);
    case 'shards':
      return drawShards(ctx, visual.caption, t, rect, actTone);
    case 'quorum':
      return drawQuorum(ctx, visual, t, rect, actTone);
    case 'nines':
      return drawNines(ctx, visual.caption, t, rect, actTone);
    case 'spectrum':
      return drawSpectrum(ctx, visual.position, visual.caption, t, rect, actTone);
    case 'strip':
      return drawStrip(ctx, visual.items, t, rect, actTone);
    default:
      return;
  }
}

/* ------------------------------------------------------------------ diagram */

interface NodeBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Diagram renderer.
 *
 * Node positions are authored in a 1600 × 560 design space, but node *sizes*
 * and type are resolved in screen pixels. That keeps diagrams legible at any
 * panel width and removes the class of bug where boxes collide because two
 * independent scales disagree.
 */
function drawDiagram(
  ctx: SKRSContext2D,
  diagram: Diagram,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const insetX = rect.x + 18;
  const insetY = rect.y + 18;
  const innerW = rect.w - 36;
  const innerH = rect.h - 60;
  const s = Math.min(innerW / 1600, innerH / 560);
  const originX = insetX + (innerW - 1600 * s) / 2;
  const originY = insetY + (innerH - 560 * s) / 2;

  const px = (x: number) => originX + x * s;
  const py = (y: number) => originY + y * s;

  const map = new Map(diagram.nodes.map((n) => [n.id, n]));
  const boxes = new Map<string, NodeBox>();

  // Resolve screen boxes first, shrinking width so neighbours cannot collide.
  diagram.nodes.forEach((node) => {
    const cx = px(node.x);
    const cy = py(node.y);
    let nearest = 320 * s;
    for (const other of diagram.nodes) {
      if (other.id === node.id) continue;
      const dy = Math.abs(py(other.y) - cy);
      if (dy > 96) continue;
      const dx = Math.abs(px(other.x) - cx);
      if (dx > 4 && dx < nearest) nearest = dx;
    }
    const w = Math.max(132, Math.min(node.w ?? 236, nearest * 0.92));
    const h = 78;
    boxes.set(node.id, { x: cx, y: cy - h / 2, w, h });
  });

  const anchor = (id: string, side: 'left' | 'right' | 'center'): { x: number; y: number } | null => {
    const box = boxes.get(id);
    if (!box) return null;
    if (side === 'left') return { x: box.x - box.w / 2, y: box.y + box.h / 2 };
    if (side === 'right') return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    return { x: box.x, y: box.y + box.h / 2 };
  };

  // Edges: drawn first so nodes sit above them.
  diagram.edges.forEach((edge, i) => {
    const a = map.get(edge.from);
    const b = map.get(edge.to);
    if (!a || !b) return;
    const appear = reveal(t, 0.4 + i * 0.11, 0.7);
    if (appear <= 0) return;
    const forward = b.x >= a.x;
    const start = anchor(edge.from, forward ? 'right' : 'left');
    const end = anchor(edge.to, forward ? 'left' : 'right');
    if (!start || !end) return;
    // Offset vertically so reciprocal edges do not overlap.
    const yNudge = (i % 3 - 1) * 5;
    const x1 = start.x;
    const y1 = start.y + yNudge;
    const x2 = end.x;
    const y2 = end.y + yNudge;
    const tone = toneColor(a.tone ?? (edge.kind === 'replica' ? 'blue' : actTone));
    const edgeTone = edge.kind === 'async' ? 'amber' : edge.kind === 'replica' ? 'blue' : (a.tone ?? actTone);
    const color =
      edge.kind === 'async'
        ? rgba(toneColor('amber'), 0.9)
        : edge.kind === 'replica'
          ? rgba(toneColor('blue'), 0.85)
          : rgba(tone, 0.8);
    const ex = x1 + (x2 - x1) * appear;
    const ey = y1 + (y2 - y1) * appear;
    arrow(ctx, x1, y1, ex, ey, {
      color,
      width: edge.kind === 'async' ? 2.6 : 2,
      dash: edge.kind === 'async' ? [14, 10] : edge.kind === 'replica' ? [3, 8] : undefined,
      offset: -t * 46,
      head: appear > 0.97 ? 11 : 0,
    });

    if (appear > 0.75) {
      const count = edge.kind === 'async' ? 3 : 2;
      for (let k = 0; k < count; k++) {
        const phase = (t * (edge.kind === 'async' ? 0.32 : 0.44) + k / count + i * 0.13) % 1;
        const cx = x1 + (x2 - x1) * phase;
        const cy = y1 + (y2 - y1) * phase;
        const alpha = Math.sin(phase * Math.PI) * 0.95;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(toneColor(edgeTone), 0.95 * alpha);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = rgba(toneColor(edgeTone), 0.14 * alpha);
        ctx.fill();
      }
    }

    if (edge.label && Math.hypot(x2 - x1, y2 - y1) > 118) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - 13;
      ctx.save();
      ctx.font = `400 12px ${FONT_MONO}`;
      const labelW = ctx.measureText(edge.label).width + 14;
      roundRect(ctx, mx - labelW / 2, my - 11, labelW, 20, 10);
      ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
      ctx.fill();
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = COLORS.faint;
      ctx.textAlign = 'center';
      ctx.fillText(edge.label, mx, my + 3);
      ctx.restore();
    }
  });

  diagram.nodes.forEach((node, i) => {
    const box = boxes.get(node.id);
    if (!box) return;
    const p = reveal(t, 0.12 + i * 0.08, 0.5, easeOutCubic);
    if (p <= 0) return;
    const tone = toneColor(node.tone ?? actTone);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(box.x, box.y + box.h / 2);
    const scale = 0.9 + 0.1 * p;
    ctx.scale(scale, scale);
    const glow = 0.3 + 0.14 * Math.sin(t * 1.3 + i);
    panel(ctx, -box.w / 2, -box.h / 2, box.w, box.h, {
      fill: 'rgba(13, 23, 38, 0.95)',
      stroke: rgba(tone, 0.4 + glow * 0.3),
      r: node.shape === 'circle' ? box.h / 2 : 11,
      glow: rgba(tone, 0.1),
      glowSize: 20,
    });
    roundRect(ctx, -box.w / 2, -box.h / 2 + 12, 3, box.h - 24, 2);
    ctx.fillStyle = rgba(tone, 0.9);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    const mainSize = node.sub ? 17 : 19;
    ctx.font = `500 ${mainSize}px ${FONT_DISPLAY}`;
    let text = node.label;
    const maxW = box.w - 22;
    while (ctx.measureText(text).width > maxW && text.length > 4) text = text.slice(0, -2);
    if (text !== node.label) text = `${text}…`;
    ctx.fillText(text, 0, node.sub ? -3 : 6);
    if (node.sub) {
      ctx.font = `400 10.5px ${FONT_MONO}`;
      ctx.fillStyle = rgba(tone, 0.85);
      let sub = node.sub;
      while (ctx.measureText(sub).width > maxW && sub.length > 4) sub = sub.slice(0, -2);
      if (sub !== node.sub) sub = `${sub}…`;
      ctx.fillText(sub, 0, 15);
    }
    ctx.restore();
  });

  diagram.notes?.forEach((note, i) => {
    const p = reveal(t, 0.9 + i * 0.2, 0.6);
    if (p <= 0) return;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.font = `500 12px ${FONT_MONO}`;
    let text = note.text;
    const maxW = innerW - 20;
    while (ctx.measureText(text).width > maxW && text.length > 8) text = text.slice(0, -2);
    ctx.fillStyle = toneColor(note.tone ?? 'slate');
    ctx.fillText(text, insetX + 4, py(note.y));
    ctx.restore();
  });

  if (diagram.caption) {
    const p = reveal(t, 1.0, 0.6);
    ctx.save();
    ctx.globalAlpha = p * 0.85;
    ctx.font = `400 11px ${FONT_MONO}`;
    let text = diagram.caption.toUpperCase();
    while (ctx.measureText(text).width > innerW - 10 && text.length > 10) text = text.slice(0, -2);
    ctx.fillStyle = COLORS.faint;
    ctx.fillText(text, insetX + 2, rect.y + rect.h - 20);
    ctx.restore();
  }
}

/* -------------------------------------------------------------------- charts */

function drawBars(
  ctx: SKRSContext2D,
  bars: NonNullable<Extract<Visual, { kind: 'bars' }>>['bars'],
  caption: string | undefined,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const top = rect.y + 76;
  const rowH = Math.min(104, (rect.h - 150) / Math.max(1, bars.length));
  const labelW = 330;
  const valueW = 150;
  const trackX = rect.x + labelW;
  const trackW = rect.w - labelW - valueW - 24;
  bars.forEach((bar, i) => {
    const p = reveal(t, 0.2 + i * 0.16, 0.9, easeOutCubic);
    const tone = toneColor(bar.tone ?? actTone);
    const y = top + i * rowH;
    ctx.save();
    ctx.globalAlpha = Math.max(0.001, p);
    ctx.font = `500 23px ${FONT_DISPLAY}`;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(bar.label, rect.x + 4, y + 34);
    const trackY = y + 22;
    roundRect(ctx, trackX, trackY, trackW, 14, 7);
    ctx.fillStyle = 'rgba(148,178,208,0.09)';
    ctx.fill();
    const w = Math.max(10, trackW * clamp01(bar.value) * p);
    const g = ctx.createLinearGradient(trackX, 0, trackX + Math.max(w, 1), 0);
    g.addColorStop(0, rgba(tone, 0.42));
    g.addColorStop(1, rgba(tone, 0.95));
    roundRect(ctx, trackX, trackY, w, 14, 7);
    ctx.fillStyle = g;
    ctx.fill();
    const tipX = trackX + w;
    ctx.beginPath();
    ctx.arc(tipX, trackY + 7, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.text;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tipX, trackY + 7, 11, 0, Math.PI * 2);
    ctx.fillStyle = rgba(tone, 0.16);
    ctx.fill();
    ctx.textAlign = 'right';
    ctx.font = `500 23px ${FONT_MONO}`;
    ctx.fillStyle = rgba(tone, 0.98);
    ctx.fillText(bar.display, rect.x + rect.w - 4, y + 34);
    // Baseline grid for the row.
    hairline(ctx, rect.x + 4, y + rowH - 16, rect.x + rect.w - 4, y + rowH - 16, 'rgba(148,178,208,0.09)');
    ctx.restore();
  });
  if (caption) {
    ctx.save();
    ctx.globalAlpha = reveal(t, 1.0, 0.6);
    tracked(ctx, caption.toUpperCase(), rect.x + 4, rect.y + rect.h - 22, 12, COLORS.faint, 2.4);
    ctx.restore();
  }
}

function drawShards(
  ctx: SKRSContext2D,
  caption: string | undefined,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const cols = 16;
  const rows = 9;
  const gap = 7;
  const cw = (rect.w - gap * (cols - 1)) / cols;
  const ch = (rect.h - 46 - gap * (rows - 1)) / rows;
  const accent = toneColor(actTone);
  const hot = 3 * cols + 11;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const delay = 0.2 + (c * 0.028 + r * 0.035);
      const p = reveal(t, delay, 0.5);
      if (p <= 0) continue;
      const base = hash(i * 3.7);
      const wave = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i * 0.21));
      const isHot = i === hot;
      const intensity = isHot ? 1 : 0.18 + base * 0.5;
      const w = cw * p;
      const hh = ch * p;
      roundRect(ctx, rect.x + c * (cw + gap), rect.y + r * (ch + gap), w, hh, 5);
      ctx.fillStyle = isHot
        ? rgba(COLORS.rose, 0.55 + 0.25 * wave)
        : rgba(accent, 0.2 + intensity * 0.55 * wave);
      ctx.fill();
      if (isHot) {
        ctx.strokeStyle = rgba(COLORS.rose, 0.9);
        ctx.lineWidth = 2;
        ctx.stroke();
        const pr = reveal(t, 1.1, 0.6);
        if (pr > 0) {
          ctx.save();
          ctx.globalAlpha = pr;
          label(ctx, 'HOT KEY → ONE SHARD SATURATES', rect.x + c * (cw + gap) - 30, rect.y - 14, {
            font: `500 17px ${FONT_MONO}`,
            color: COLORS.rose,
          });
          ctx.restore();
        }
      }
    }
  }
  ctx.save();
  tracked(
    ctx,
    (caption ?? 'HASH DISTRIBUTION · ONE KEY CAN STILL MELT A SHARD').toUpperCase(),
    rect.x + 2,
    rect.y + rect.h - 6,
    14,
    COLORS.faint,
    2.4,
  );
  ctx.restore();
}

function drawQuorum(
  ctx: SKRSContext2D,
  visual: Extract<Visual, { kind: 'quorum' }>,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const { n, r, w } = visual;
  const accent = toneColor(actTone);
  const cy = rect.y + rect.h * 0.4;
  const margin = 70;
  const spacing = Math.min(190, (rect.w - margin * 2) / Math.max(1, n - 1));
  const startX = rect.x + rect.w / 2 - (spacing * (n - 1)) / 2;
  const radius = 25;

  // Overlap zone behind the replicas.
  const overlapFrom = Math.max(0, n - r);
  const overlapTo = Math.min(n - 1, w - 1);
  if (overlapTo >= overlapFrom) {
    const x1 = startX + overlapFrom * spacing - radius - 12;
    const x2 = startX + overlapTo * spacing + radius + 12;
    const p = reveal(t, 0.9, 0.7);
    ctx.save();
    ctx.globalAlpha = p;
    roundRect(ctx, x1, cy - radius - 34, Math.max(10, x2 - x1), radius * 2 + 68, 14);
    ctx.fillStyle = rgba(COLORS.text, 0.05);
    ctx.fill();
    ctx.setLineDash([7, 8]);
    ctx.lineDashOffset = -t * 30;
    ctx.strokeStyle = rgba(COLORS.text, 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `500 13px ${FONT_MONO}`;
    ctx.fillStyle = rgba(COLORS.text, 0.8);
    ctx.textAlign = 'center';
    ctx.fillText('OVERLAP', (x1 + x2) / 2, cy - radius - 46);
    ctx.restore();
  }

  for (let i = 0; i < n; i++) {
    const p = reveal(t, 0.2 + i * 0.08, 0.5);
    const x = startX + i * spacing;
    const writeOn = i < w;
    const readOn = i >= n - r;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 0.7);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.beginPath();
    ctx.arc(x, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = writeOn
      ? rgba(accent, 0.32 + pulse * 0.26)
      : readOn
        ? rgba(COLORS.blue, 0.26 + pulse * 0.22)
        : 'rgba(148,178,208,0.08)';
    ctx.fill();
    ctx.strokeStyle = writeOn ? rgba(accent, 0.95) : readOn ? rgba(COLORS.blue, 0.85) : COLORS.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = `500 16px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`R${i + 1}`, x, cy + 6);
    ctx.restore();
  }

  const bandY = cy + radius + 34;
  const wx = startX + Math.max(0, w - 1) * spacing;
  const rx = startX + (n - Math.min(n, r)) * spacing;
  ctx.save();
  ctx.globalAlpha = reveal(t, 0.7, 0.6);
  arrow(ctx, startX - radius, bandY, wx + radius, bandY, { color: rgba(accent, 0.9), width: 2.4, head: 0 });
  arrow(ctx, rx - radius, bandY + 34, startX + (n - 1) * spacing + radius, bandY + 34, {
    color: rgba(COLORS.blue, 0.9),
    width: 2.4,
    head: 0,
  });
  ctx.font = `500 14px ${FONT_MONO}`;
  ctx.fillStyle = accent;
  ctx.textAlign = 'left';
  ctx.fillText(`WRITE QUORUM  W=${w}`, startX - radius, bandY + 56);
  ctx.fillStyle = COLORS.blue;
  ctx.fillText(`READ QUORUM  R=${r}`, rx - radius, bandY + 34 + 56);
  ctx.restore();

  if (visual.caption) {
    ctx.save();
    ctx.globalAlpha = reveal(t, 1.0, 0.6);
    tracked(ctx, visual.caption.toUpperCase(), rect.x + 20, rect.y + rect.h - 24, 12, COLORS.faint, 2.4);
    ctx.restore();
  }
}

function drawNines(
  ctx: SKRSContext2D,
  caption: string | undefined,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const rows = [
    { nines: '99%', downtime: '3.65 days / year', v: 0.24, tone: 'rose' },
    { nines: '99.9%', downtime: '8.77 hours / year', v: 0.46, tone: 'amber' },
    { nines: '99.95%', downtime: '4.38 hours / year', v: 0.62, tone: 'amber' },
    { nines: '99.99%', downtime: '52.6 minutes / year', v: 0.78, tone: 'mint' },
    { nines: '99.999%', downtime: '5.26 minutes / year', v: 0.93, tone: 'blue' },
  ];
  const rowH = Math.min(84, (rect.h - 120) / rows.length);
  const top = rect.y + 64;
  rows.forEach((row, i) => {
    const p = reveal(t, 0.25 + i * 0.16, 0.7);
    const tone = toneColor(row.tone);
    const y = top + i * rowH;
    ctx.save();
    ctx.globalAlpha = p;
    label(ctx, row.nines, rect.x + 2, y + 22, {
      font: `500 26px ${FONT_MONO}`,
      color: COLORS.text,
    });
    const trackX = rect.x + 190;
    const trackW = rect.w - 400;
    roundRect(ctx, trackX, y + 10, trackW, 10, 5);
    ctx.fillStyle = 'rgba(148,178,208,0.09)';
    ctx.fill();
    roundRect(ctx, trackX, y + 10, Math.max(4, trackW * row.v * p), 10, 5);
    ctx.fillStyle = rgba(tone, 0.9);
    ctx.fill();
    // A tick marker sliding along the filled track.
    const slide = ((t * 0.25 + i * 0.17) % 1) * row.v;
    ctx.beginPath();
    ctx.arc(trackX + trackW * slide, y + 15, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = rgba(COLORS.text, 0.75);
    ctx.fill();
    label(ctx, row.downtime, rect.x + rect.w - 2, y + 22, {
      font: `400 19px ${FONT_MONO}`,
      color: COLORS.dim,
      align: 'right',
    });
    ctx.restore();
  });
  ctx.save();
  ctx.globalAlpha = reveal(t, 1.2, 0.6);
  tracked(
    ctx,
    (caption ?? 'AVAILABILITY IS A BUDGET, NOT A SLOGAN').toUpperCase(),
    rect.x + 2,
    rect.y + rect.h - 22,
    14,
    COLORS.faint,
    2.4,
  );
  ctx.restore();
}

function drawSpectrum(
  ctx: SKRSContext2D,
  position: number,
  caption: string | undefined,
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const y = rect.y + Math.max(150, rect.h * 0.42);
  const x1 = rect.x + 70;
  const x2 = rect.x + rect.w - 70;
  const tone = toneColor(actTone);
  const p = reveal(t, 0.2, 0.8, easeOutCubic);
  ctx.save();
  // Axis.
  ctx.strokeStyle = COLORS.lineStrong;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x1 + (x2 - x1) * p, y);
  ctx.stroke();
  const stops = ['EVENTUAL', 'CAUSAL', 'SESSION', 'READ-YOUR-WRITES', 'LINEARIZABLE'];
  stops.forEach((s, i) => {
    const x = x1 + ((x2 - x1) * i) / (stops.length - 1);
    const pp = reveal(t, 0.4 + i * 0.12, 0.6);
    ctx.globalAlpha = pp;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.surface2;
    ctx.fill();
    ctx.strokeStyle = rgba(tone, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, s, x, y + 46, {
      font: `500 15px ${FONT_MONO}`,
      color: COLORS.dim,
      align: i === 0 ? 'left' : i === stops.length - 1 ? 'right' : 'center',
    });
  });
  // Position marker glides to its slot.
  const target = x1 + (x2 - x1) * clamp01(position);
  const ease = easeOutCubic(clamp01((t - 0.9) / 1.1));
  const mx = x1 + (target - x1) * ease;
  const glow = 0.6 + 0.4 * Math.sin(t * 3.2);
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(mx, y, 0, mx, y, 70);
  g.addColorStop(0, rgba(tone, 0.5 * glow));
  g.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = g;
  ctx.fillRect(mx - 70, y - 70, 140, 140);
  ctx.beginPath();
  ctx.moveTo(mx, y - 16);
  ctx.lineTo(mx + 14, y - 44);
  ctx.lineTo(mx - 14, y - 44);
  ctx.closePath();
  ctx.fillStyle = tone;
  ctx.fill();
  ctx.restore();
  if (caption) {
    ctx.save();
    ctx.globalAlpha = reveal(t, 1.2, 0.6);
    tracked(ctx, caption.toUpperCase(), rect.x + 2, rect.y + rect.h - 22, 12, COLORS.faint, 2.4);
    ctx.restore();
  }
}

function drawStrip(
  ctx: SKRSContext2D,
  items: { title: string; detail: string }[],
  t: number,
  rect: Rect,
  actTone?: string,
): void {
  const gap = 22;
  const w = (rect.w - gap * (items.length - 1)) / items.length;
  const tone = toneColor(actTone);
  const active = Math.floor(t * 0.8) % items.length;
  items.forEach((item, i) => {
    const p = reveal(t, 0.2 + i * 0.14, 0.6);
    const x = rect.x + i * (w + gap);
    const isActive = i === active;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(0, (1 - p) * 18);
    panel(ctx, x, rect.y, w, rect.h - 40, {
      fill: isActive ? 'rgba(20, 38, 58, 0.95)' : 'rgba(12, 20, 33, 0.72)',
      stroke: isActive ? rgba(tone, 0.65) : COLORS.line,
      r: 16,
      glow: isActive ? rgba(tone, 0.18) : undefined,
    });
    tracked(ctx, `STEP ${String(i + 1).padStart(2, '0')}`, x + 24, rect.y + 36, 13, rgba(tone, 0.9), 2);
    ctx.fillStyle = COLORS.text;
    ctx.font = `500 26px ${FONT_DISPLAY}`;
    ctx.fillText(item.title, x + 24, rect.y + 84);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 18px ${FONT_DISPLAY}`;
    const words = item.detail.split(' ');
    let line = '';
    let ly = rect.y + 120;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > w - 48) {
        ctx.fillText(line, x + 24, ly);
        ly += 24;
        line = word;
      } else line = trial;
    }
    if (line) ctx.fillText(line, x + 24, ly);
    // Active progress underline.
    if (isActive) {
      const q = (t * 0.8) % 1;
      roundRect(ctx, x + 24, rect.y + rect.h - 66, (w - 48) * q, 3, 2);
      ctx.fillStyle = rgba(tone, 0.85);
      ctx.fill();
    }
    ctx.restore();
  });
  void bracket;
  void panel;
  void COLORS;
}
