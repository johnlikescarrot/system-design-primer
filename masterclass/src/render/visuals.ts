/**
 * Visual components for the masterclass stage.
 *
 * Every component renders declaratively from a `Visual` spec and receives a
 * `Reveal` schedule: an array of scene-local start times (one per narration
 * sentence). Elements appear in reading order, synchronized to the sentences
 * that describe them.
 */
import { COLOR, FONT, LAYOUT, W, rgba, tone } from './theme.js';
import {
  type Ctx,
  type RichSegment,
  arrow,
  chip,
  chipWidth,
  clamp01,
  dot,
  drawRichText,
  drawText,
  hairline,
  measure,
  panel,
  prog,
  setFont,
  wrapLines,
} from './draw.js';
import type {
  BulletItem,
  CardSpec,
  FlowNode,
  Visual,
  VisualArch,
  VisualBars,
  VisualBullets,
  VisualCards,
  VisualCode,
  VisualCompare,
  VisualFlow,
  VisualFormula,
  VisualGraph,
  VisualSplit,
  VisualStats,
  VisualSteps,
  VisualTable,
} from '../content/types.js';

export interface Reveal {
  /** Scene-local time when each sentence starts (and the narration begins). */
  marks: number[];
  /** Scene-local time of the first content mark. */
  t0: number;
  /** Scene-local end time (used to clamp late reveals so nothing is cut off). */
  end: number;
  /** True while rendering a static preview (everything visible). */
  preview?: boolean;
}

export const STAGE: { x: number; y: number; w: number; h: number } = {
  x: LAYOUT.margin,
  y: LAYOUT.contentTop,
  w: W - LAYOUT.margin * 2,
  h: LAYOUT.contentBottom - LAYOUT.contentTop,
};

function markT(r: Reveal, i: number, fallbackStep = 0.42): number {
  if (r.preview) return -100;
  let at: number;
  if (r.marks.length === 0) {
    at = r.t0 + i * fallbackStep;
  } else if (i < r.marks.length) {
    at = r.marks[i]!;
  } else {
    // More visual items than sentences: keep pacing after the last sentence mark.
    const last = r.marks[r.marks.length - 1]!;
    at = last + (i - r.marks.length + 1) * fallbackStep;
  }
  return Math.min(at, Math.max(0, r.end - 1.15));
}

/** Stagger helper: p in [0,1] for element i revealed after mark `m`. */
function revealAt(t: number, r: Reveal, markIndex: number, offset = 0, dur = 0.62, easeName = 'power3.out'): number {
  const m = markT(r, markIndex);
  return prog(t, m + 0.08 + offset, dur, easeName);
}

// ---------------------------------------------------------------------------
// HERO
// ---------------------------------------------------------------------------

function drawHero(ctx: Ctx, visual: Extract<Visual, { kind: 'hero' }>, t: number, r: Reveal): void {
  const cx = W / 2;
  const hasChips = !!visual.chips && visual.chips.length > 0;
  // Chips row above
  if (hasChips) {
    const sizes = visual.chips!.map((c) => chipWidth(ctx, c, 24, 20, 1.5));
    const gap = 18;
    const totalW = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1);
    let x = cx - totalW / 2;
    visual.chips!.forEach((c, i) => {
      const p = revealAt(t, r, 0, 0.12 + i * 0.09, 0.5, 'expo.out');
      if (p <= 0) return;
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      const y = 470 - (1 - p) * 16;
      chip(ctx, c, x, y, { font: FONT.monoSemi, size: 24, color: COLOR.amberHi, bg: rgba(COLOR.amber, 0.12), stroke: rgba(COLOR.amber, 0.55), h: 54, padX: 20 });
      ctx.restore();
      x += sizes[i]! + gap;
    });
  }
  // Big statement line centered — used for chapter cards/cover tagline
  const p = revealAt(t, r, 1, 0, 0.7, 'power3.out');
  if (p > 0) {
    setFont(ctx, FONT.serifItalic, 46, 0);
    ctx.globalAlpha = clamp01(p) * 0.9;
    ctx.fillStyle = COLOR.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(visual.eyebrow ?? '', cx, 640);
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------
// BULLETS
// ---------------------------------------------------------------------------

function drawBullets(ctx: Ctx, items: BulletItem[], opts: { x: number; y: number; w: number; size?: number; note?: string; accent?: string; t: number; r: Reveal; markBase?: number }): void {
  const { x, y, w, size = 37, note, accent, t, r, markBase = 0 } = opts;
  const accentTone = tone(accent ?? 'amber');
  let cy = y;
  items.forEach((item, i) => {
    const p = revealAt(t, r, markBase + i, 0, 0.58, 'power3.out');
    if (p <= 0) {
      cy += Math.round(size * 1.9) + (item.sub ? 44 : 0);
      return;
    }
    const lines = wrapLines(ctx, item.text, FONT.bodyMed, size, w - 56);
    const lineH = Math.round(size * 1.3);
    const subLines = item.sub ? wrapLines(ctx, item.sub, FONT.body, Math.round(size * 0.74), w - 56) : [];
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    const slide = (1 - p) * 26;
    // marker: amber square with tone override
    const itemTone = tone(item.tone ?? accent ?? 'amber');
    ctx.fillStyle = itemTone.main;
    ctx.save();
    ctx.translate(x + 12 + slide, cy - 10);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    // text
    ctx.globalAlpha = clamp01(p);
    drawText(ctx, item.text, x + 48 + slide, cy, { font: FONT.bodyMed, size, color: COLOR.text, maxWidth: w - 56, lineHeight: lineH });
    if (subLines.length > 0) {
      drawText(ctx, item.sub!, x + 48 + slide, cy + lines.length * lineH - 4, { font: FONT.body, size: Math.round(size * 0.74), color: COLOR.muted, maxWidth: w - 56, lineHeight: Math.round(size * 0.96) });
    }
    ctx.restore();
    cy += lines.length * lineH + (subLines.length > 0 ? subLines.length * Math.round(size * 0.96) + 10 : 0) + Math.round(size * 0.52);
  });
  if (note) {
    const p = revealAt(t, r, markBase + items.length, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 24, 0.4);
      ctx.fillStyle = accentTone.main;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(note, x + 48, Math.min(cy + 6, STAGE.y + STAGE.h - 16));
      ctx.restore();
    }
  }
}

function drawBulletsVisual(ctx: Ctx, v: VisualBullets, t: number, r: Reveal): void {
  drawBullets(ctx, v.items, { x: STAGE.x, y: STAGE.y + 26, w: STAGE.w - 60, size: 39, note: v.note, accent: v.accent, t, r });
}

// ---------------------------------------------------------------------------
// COMPARE (two columns)
// ---------------------------------------------------------------------------

function drawCompare(ctx: Ctx, v: VisualCompare, t: number, r: Reveal): void {
  const gap = 44;
  const colW = (STAGE.w - gap) / 2;
  const colY = STAGE.y + 6;
  const colH = STAGE.h - 78;
  const sides: { data: VisualCompare['left']; x: number; markBase: number }[] = [
    { data: v.left, x: STAGE.x, markBase: 0 },
    { data: v.right, x: STAGE.x + colW + gap, markBase: Math.max(1, Math.ceil((v.left.items.length) / 1)) },
  ];
  sides.forEach(({ data, x, markBase }, si) => {
    const p = revealAt(t, r, Math.min(si, Math.max(0, r.marks.length - 1)), si === 1 ? 0.12 : 0, 0.66, 'expo.out');
    if (p <= 0) return;
    const cTone = tone(data.tone ?? (si === 0 ? 'mint' : 'rose'));
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    const slide = (1 - p) * (si === 0 ? -30 : 30);
    ctx.translate(slide, 0);
    panel(ctx, x, colY, colW, colH, { fill: COLOR.panel, stroke: cTone.main, lineWidth: 2, radius: 22, alpha: 0.92 });
    // header
    panel(ctx, x, colY, colW, 78, { fill: cTone.soft, radius: 22 });
    ctx.fillStyle = cTone.main;
    ctx.beginPath();
    ctx.roundRect(x + 26, colY + 24, 8, 30, 4);
    ctx.fill();
    drawText(ctx, data.title, x + 52, colY + 51, { font: FONT.bodySemi, size: 34, color: COLOR.text, maxWidth: colW - 80, maxLines: 1 });
    ctx.restore();

    // items drawn sequentially; use global marks mapped by index
    let cy = colY + 132;
    data.items.forEach((item, i) => {
      const ip = r.preview ? 1 : prog(t, markT(r, i + 1) + (si === 1 ? 0.18 : 0.08) + i * 0.02, 0.5, 'power3.out');
      const lines = wrapLines(ctx, item.text, FONT.bodyMed, 31, colW - 110);
      const lineH = 42;
      const subLines = item.sub ? wrapLines(ctx, item.sub, FONT.body, 24, colW - 110) : [];
      if (ip > 0) {
        ctx.save();
        ctx.globalAlpha = clamp01(ip);
        dot(ctx, x + 40, cy - 11, 5.5, cTone.main);
        drawText(ctx, item.text, x + 62, cy, { font: FONT.bodyMed, size: 31, color: COLOR.text, maxWidth: colW - 110, lineHeight: lineH });
        if (subLines.length) {
          drawText(ctx, item.sub!, x + 62, cy + lines.length * lineH - 2, { font: FONT.body, size: 24, color: COLOR.muted, maxWidth: colW - 110, lineHeight: 32 });
        }
        ctx.restore();
      }
      cy += lines.length * lineH + subLines.length * 32 + 16;
    });
  });

  if (v.verdict) {
    const p = revealAt(t, r, r.marks.length - 1, 0.25, 0.6, 'power3.out');
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.serifItalic, 31, 0);
      ctx.fillStyle = COLOR.amberHi;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.verdict, W / 2, STAGE.y + STAGE.h - 14 + (1 - p) * 12);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// CARDS
// ---------------------------------------------------------------------------

function drawCards(ctx: Ctx, v: VisualCards, t: number, r: Reveal, area = STAGE): void {
  const cols = v.cols ?? Math.min(3, v.cards.length);
  const gap = 28;
  const cardW = (area.w - gap * (cols - 1)) / cols;
  const rows = Math.ceil(v.cards.length / cols);
  const noteH = v.note ? 46 : 0;
  const availH = (area.h - noteH - gap * (rows - 1)) / rows;
  // Content-driven card height: measure the tallest card, clamp to available space.
  let needed = 0;
  for (const card of v.cards) {
    let h = 52;
    if (card.tag) h += 76;
    const titleLines = wrapLines(ctx, card.title, FONT.bodySemi, 32, cardW - 52).length;
    h += titleLines * 40;
    const bodyLines = wrapLines(ctx, card.body, FONT.body, 25, cardW - 52).length;
    h += bodyLines * 33 + 28;
    needed = Math.max(needed, h);
  }
  const cardH = Math.min(Math.max(needed, 180), Math.min(320, availH));
  v.cards.forEach((card, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = area.x + col * (cardW + gap);
    const y = area.y + 6 + row * (cardH + gap);
    const markIdx = Math.min(i + 1, Math.max(0, r.marks.length - 1));
    const p = revealAt(t, r, markIdx, (i % cols) * 0.08, 0.6, 'expo.out');
    if (p <= 0) return;
    const cTone = tone(card.tone ?? ['amber', 'ice', 'mint', 'violet'][i % 4]);
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(0, (1 - p) * 28);
    panel(ctx, x, y, cardW, cardH, { fill: COLOR.panel, stroke: COLOR.border, radius: 20 });
    // top accent wash
    panel(ctx, x, y, cardW, 8, { fill: cTone.main, radius: 4 });
    let ty = y + 52;
    if (card.tag) {
      chip(ctx, card.tag, x + 26, y + 28, { font: FONT.monoSemi, size: 19, color: cTone.main, bg: cTone.soft, h: 36, padX: 14, letterSpacing: 1.2 });
      ty = y + 106;
    }
    ty = drawText(ctx, card.title, x + 26, ty, { font: FONT.bodySemi, size: 32, color: COLOR.text, maxWidth: cardW - 52, lineHeight: 40, maxLines: 2 }) - 8;
    drawText(ctx, card.body, x + 26, ty, { font: FONT.body, size: 25, color: COLOR.muted, maxWidth: cardW - 52, lineHeight: 33, maxLines: 6 });
    ctx.restore();
  });
  if (v.note) {
    const p = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 24, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, area.x, area.y + area.h - 12);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// FLOW
// ---------------------------------------------------------------------------

function nodeBox(ctx: Ctx, x: number, y: number, w: number, h: number, node: FlowNode, alpha: number, scale = 1): void {
  const nTone = tone(node.tone ?? 'ice');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);
  panel(ctx, 0, 0, w, h, { fill: COLOR.panel, stroke: nTone.main, lineWidth: 2, radius: 16 });
  panel(ctx, 0, 0, 10, h, { fill: nTone.main, radius: 5 });
  const hasSub = !!node.sub;
  const titleY = hasSub ? h / 2 - 10 : h / 2 + 1;
  setFont(ctx, FONT.bodySemi, 29, 0);
  ctx.fillStyle = COLOR.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = node.label.length > 26 ? wrapLines(ctx, node.label, FONT.bodySemi, 29, w - 44)[0]! : node.label;
  setFont(ctx, FONT.bodySemi, node.label.length > 22 ? 25 : 29, 0);
  ctx.fillText(label, w / 2 + 4, titleY);
  if (hasSub) {
    setFont(ctx, FONT.monoMed, 20, 0.4);
    ctx.fillStyle = COLOR.muted;
    ctx.fillText(node.sub!, w / 2 + 4, titleY + 32);
  }
  ctx.restore();
}

function drawFlow(ctx: Ctx, v: VisualFlow, t: number, r: Reveal, area = STAGE): void {
  const direction = v.direction ?? 'h';
  const n = v.nodes.length;
  const noteH = v.note ? 44 : 0;
  if (direction === 'h') {
    const gap = Math.min(86, (area.w * 0.22) / Math.max(1, n - 1) + 30);
    const nodeW = (area.w - gap * (n - 1)) / n;
    const nodeH = Math.min(140, area.h - noteH - 60);
    const y = area.y + (area.h - noteH - nodeH) / 2;
    v.nodes.forEach((node, i) => {
      const p = revealAt(t, r, i, 0, 0.55, 'expo.out');
      if (p <= 0) return;
      const x = area.x + i * (nodeW + gap);
      if (i > 0) {
        const ap = revealAt(t, r, i, -0.14, 0.4, 'power2.out');
        arrow(ctx, x - gap + 10, y + nodeH / 2, x - 8, y + nodeH / 2, { color: COLOR.dim, width: 3, progress: ap, alpha: clamp01(ap) });
      }
      nodeBox(ctx, x, y, nodeW, nodeH, node, clamp01(p), 0.94 + 0.06 * p);
    });
  } else {
    const gap = 34;
    const nodeH = Math.min(96, (area.h - noteH - gap * (n - 1)) / n);
    const nodeW = Math.min(area.w * 0.62, 900);
    const x = area.x + (area.w - nodeW) / 2;
    const startY = area.y + 4 + (area.h - noteH - (nodeH * n + gap * (n - 1))) / 2;
    v.nodes.forEach((node, i) => {
      const p = revealAt(t, r, i, 0, 0.55, 'expo.out');
      if (p <= 0) return;
      const y = startY + i * (nodeH + gap);
      if (i > 0) {
        const ap = revealAt(t, r, i, -0.15, 0.36, 'power2.out');
        arrow(ctx, x + nodeW / 2, y - gap + 6, x + nodeW / 2, y - 4, { color: COLOR.dim, width: 3, progress: ap, alpha: clamp01(ap) });
      }
      nodeBox(ctx, x, y, nodeW, nodeH, node, clamp01(p), 0.96 + 0.04 * p);
    });
  }
  if (v.note) {
    const p = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 24, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, area.x + area.w / 2, area.y + area.h - 10);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// ARCH (tiered architecture diagram)
// ---------------------------------------------------------------------------

function drawArch(ctx: Ctx, v: VisualArch, t: number, r: Reveal, area = STAGE): void {
  const noteH = v.note ? 42 : 0;
  const tiers = v.tiers;
  const tierGap = 50;
  const labelW = 190;
  const usableH = area.h - noteH - tierGap * (tiers.length - 1);
  const tierH = usableH / tiers.length;
  let markCursor = 0;
  tiers.forEach((tier, ti) => {
    const y = area.y + ti * (tierH + tierGap);
    const cTone = tone(tier.tone ?? 'ice');
    // tier label on the left
    const lp = r.preview ? 1 : prog(t, markT(r, Math.min(markCursor, Math.max(0, r.marks.length - 1))), 0.5, 'power2.out');
    if (tier.label) {
      ctx.save();
      ctx.globalAlpha = clamp01(lp) * 0.95;
      setFont(ctx, FONT.monoSemi, 20, 2.4);
      ctx.fillStyle = cTone.main;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tier.label.toUpperCase(), area.x, y + tierH / 2);
      hairline(ctx, area.x, y + tierH / 2 + 18, area.x + labelW - 26, y + tierH / 2 + 18, rgba(cTone.main, 0.5), 2, clamp01(lp));
      ctx.restore();
    }
    // nodes
    const nodeAreaX = area.x + labelW;
    const nodeAreaW = area.w - labelW;
    const n = tier.nodes.length;
    const gap = Math.min(40, nodeAreaW * 0.06);
    const nodeW = (nodeAreaW - gap * (n - 1)) / n;
    const nodeH = Math.min(112, tierH - 8);
    tier.nodes.forEach((node, ni) => {
      const p = revealAt(t, r, Math.min(markCursor + ni, Math.max(0, r.marks.length - 1)), 0.05 * ni, 0.52, 'expo.out');
      if (p <= 0) return;
      const x = nodeAreaX + ni * (nodeW + gap);
      const ny = y + (tierH - nodeH) / 2;
      nodeBox(ctx, x, ny, nodeW, nodeH, node, clamp01(p), 0.95 + 0.05 * p);
      // vertical connector to next tier (drawn faint)
      if (ti < tiers.length - 1) {
        const cp = r.preview ? 1 : prog(t, markT(r, Math.min(markCursor + ni + 1, Math.max(0, r.marks.length - 1))), 0.45, 'power2.out');
        if (cp > 0) {
          hairline(ctx, x + nodeW / 2, ny + nodeH + 4, x + nodeW / 2, ny + nodeH + tierGap - 6, rgba(cTone.main, 0.35), 2, clamp01(cp), [6, 6]);
        }
      }
    });
    markCursor = Math.min(markCursor + 1, Math.max(0, r.marks.length - 1));
  });
  if (v.note) {
    const p = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, area.x, area.y + area.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// TABLE
// ---------------------------------------------------------------------------

function drawTable(ctx: Ctx, v: VisualTable, t: number, r: Reveal): void {
  const nCols = v.columns.length;
  const weights = v.colWeights ?? v.columns.map(() => 1);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const noteH = v.note ? 46 : 0;
  const headH = 64;
  const rows = v.rows.length;
  // Fit rows inside the stage: head + 10 gap + rows*(rowH+4) <= STAGE.h - noteH
  const avail = STAGE.h - noteH - headH - 18;
  const rowH = Math.max(44, Math.min(84, Math.floor((avail - 4 * rows) / rows)));
  const x = STAGE.x;
  const w = STAGE.w;
  // header
  const hp = revealAt(t, r, 0, 0, 0.5, 'power3.out');
  ctx.save();
  ctx.globalAlpha = clamp01(hp);
  panel(ctx, x, STAGE.y + 6, w, headH, { fill: COLOR.panelHi, radius: 14 });
  let cx = x;
  v.columns.forEach((col, ci) => {
    const cw = (w * weights[ci]!) / totalWeight;
    setFont(ctx, FONT.monoSemi, 21, 2);
    ctx.fillStyle = COLOR.amber;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(col.toUpperCase(), cx + 24, STAGE.y + 6 + headH / 2 + 1);
    cx += cw;
  });
  ctx.restore();
  // rows
  v.rows.forEach((row, ri) => {
    const p = revealAt(t, r, Math.min(ri + 1, Math.max(0, r.marks.length - 1)), 0, 0.5, 'power3.out');
    if (p <= 0) return;
    const y = STAGE.y + 6 + headH + 10 + ri * (rowH + 5);
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    panel(ctx, x, y, w, rowH, { fill: ri % 2 === 0 ? COLOR.panel : 'rgba(21,26,34,0.72)', stroke: COLOR.border, lineWidth: 1.5, radius: 12 });
    let rx = x;
    row.forEach((cell, ci) => {
      const cw = (w * weights[ci]!) / totalWeight;
      const isHighlight = v.highlightCol === ci;
      const lines = wrapLines(ctx, cell, isHighlight ? FONT.monoMed : FONT.bodyMed, isHighlight ? 25 : 27, cw - 40).slice(0, rowH > 64 ? 2 : 1);
      setFont(ctx, isHighlight ? FONT.monoMed : FONT.bodyMed, isHighlight ? 25 : 27, 0);
      ctx.fillStyle = isHighlight ? COLOR.ice : ci === 0 ? COLOR.text : COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      lines.forEach((line, li) => {
        const ly = y + rowH / 2 + (li - (lines.length - 1) / 2) * 32;
        ctx.fillText(line, rx + 24, ly, cw - 40);
      });
      rx += cw;
    });
    ctx.restore();
  });
  if (v.note) {
    const p = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, STAGE.x, STAGE.y + STAGE.h - 8);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// STATS
// ---------------------------------------------------------------------------

function drawStats(ctx: Ctx, v: VisualStats, t: number, r: Reveal): void {
  const n = v.stats.length;
  const gap = 30;
  const boxW = (STAGE.w - gap * (n - 1)) / n;
  const noteH = v.note ? 50 : 0;
  const boxH = Math.min(320, STAGE.h - noteH - 40);
  const y = STAGE.y + 10 + (STAGE.h - noteH - boxH) / 2;
  v.stats.forEach((stat, i) => {
    const p = revealAt(t, r, Math.min(i, Math.max(0, r.marks.length - 1)), 0.06 * i, 0.62, 'expo.out');
    if (p <= 0) return;
    const x = STAGE.x + i * (boxW + gap);
    const cTone = tone(stat.tone ?? ['amber', 'ice', 'mint', 'violet'][i % 4]);
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(0, (1 - p) * 24);
    panel(ctx, x, y, boxW, boxH, { fill: COLOR.panel, stroke: COLOR.border, radius: 20 });
    panel(ctx, x, y, boxW, 8, { fill: cTone.main, radius: 4 });
    // big value — auto-fit down if needed
    let size = 96;
    setFont(ctx, FONT.displayBlack, size, -2);
    while (ctx.measureText(stat.value).width > boxW - 64 && size > 46) {
      size -= 4;
      setFont(ctx, FONT.displayBlack, size, -2);
    }
    ctx.fillStyle = cTone.main;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(stat.value, x + 32, y + 48 + size * 0.82);
    let ty = y + 78 + size * 0.82;
    ty = drawText(ctx, stat.label, x + 32, ty, { font: FONT.bodySemi, size: 30, color: COLOR.text, maxWidth: boxW - 64, lineHeight: 37, maxLines: 2 }) - 4;
    if (stat.sub) drawText(ctx, stat.sub, x + 32, ty, { font: FONT.body, size: 24, color: COLOR.muted, maxWidth: boxW - 64, lineHeight: 31, maxLines: 4 });
    ctx.restore();
  });
  if (v.note) {
    const p = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      setFont(ctx, FONT.monoMed, 24, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, STAGE.x, STAGE.y + STAGE.h - 10);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// CODE
// ---------------------------------------------------------------------------

/** Tiny syntax highlighter: comments, strings, numbers, keywords, types. */
const KEYWORDS = new Set([
  'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await', 'new', 'def', 'yield', 'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'PRIMARY', 'KEY', 'NOT', 'NULL', 'AND', 'OR', 'ORDER', 'BY', 'LIMIT', 'GROUP', 'JOIN', 'ON',
]);

function drawCodeLine(ctx: Ctx, line: string, x: number, y: number, size: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, FONT.monoMed, size, 0);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // tokenize conservatively: comments, strings, numbers, words, punctuation, whitespace
  const re = /(#.*$|\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\sA-Za-z0-9_]+)/g;
  let cx = x;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    let color: string = COLOR.codeText;
    const tok = m[0];
    if (m[1]) color = COLOR.codeComment;
    else if (m[2]) color = COLOR.mint;
    else if (m[3]) color = COLOR.amberHi;
    else if (m[4]) color = KEYWORDS.has(m[4]) ? COLOR.amber : /^[A-Z]/.test(m[4]) ? COLOR.ice : COLOR.codeText;
    ctx.fillStyle = color;
    ctx.fillText(tok, cx, y);
    cx += ctx.measureText(tok).width;
  }
  ctx.restore();
}

function drawCode(ctx: Ctx, v: VisualCode, t: number, r: Reveal, area = STAGE): void {
  const hasBullets = !!v.bullets && v.bullets.length > 0;
  const codeArea = hasBullets ? { x: area.x, y: area.y + 4, w: area.w * 0.60, h: area.h - (v.note ? 44 : 0) } : { x: area.x, y: area.y + 4, w: area.w, h: area.h - (v.note ? 44 : 0) };
  const p = revealAt(t, r, 0, 0, 0.6, 'power3.out');
  if (p > 0) {
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    panel(ctx, codeArea.x, codeArea.y, codeArea.w, codeArea.h, { fill: COLOR.codeBg, stroke: COLOR.borderHi, radius: 18 });
    // window chrome dots
    const dotColors = [COLOR.rose, COLOR.amber, COLOR.mint];
    dotColors.forEach((c, i) => dot(ctx, codeArea.x + 30 + i * 24, codeArea.y + 30, 7, c, 0.85));
    if (v.title) {
      setFont(ctx, FONT.monoMed, 20, 0.6);
      ctx.fillStyle = COLOR.dim;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(v.title, codeArea.x + 110, codeArea.y + 31);
    }
    hairline(ctx, codeArea.x, codeArea.y + 58, codeArea.x + codeArea.w, codeArea.y + 58, COLOR.border, 1.5);
    // code lines
    const lines = v.code.replace(/\t/g, '  ').split('\n');
    const maxLineLen = Math.max(...lines.map((l) => l.length), 1);
    let size = 27;
    setFont(ctx, FONT.monoMed, size, 0);
    const availW = codeArea.w - 84;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest > availW) size = Math.max(15, Math.floor(size * (availW / widest)));
    const lineH = Math.round(size * 1.48);
    const startY = codeArea.y + 58 + 48;
    const shown = lines.slice(0, Math.floor((codeArea.h - 112) / lineH));
    shown.forEach((line, i) => {
      const lp = r.preview ? 1 : prog(t, markT(r, 0) + 0.2 + i * 0.035, 0.35, 'power2.out');
      if (lp <= 0) return;
      // line numbers
      ctx.save();
      ctx.globalAlpha = clamp01(lp) * 0.45;
      setFont(ctx, FONT.mono, Math.round(size * 0.82), 0);
      ctx.fillStyle = COLOR.dim;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(i + 1), codeArea.x + 50, startY + i * lineH);
      ctx.restore();
      drawCodeLine(ctx, line, codeArea.x + 70, startY + i * lineH, size, clamp01(lp));
    });
    ctx.restore();
  }
  if (hasBullets) {
    const bx = codeArea.x + codeArea.w + 40;
    const bw = area.x + area.w - bx;
    drawBullets(ctx, (v.bullets ?? []).map((text) => ({ text })), { x: bx, y: area.y + 36, w: bw, size: 30, t, r, markBase: 1 });
  }
  if (v.note) {
    const np = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (np > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(np);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, area.x, area.y + area.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// FORMULA
// ---------------------------------------------------------------------------

function drawFormula(ctx: Ctx, v: VisualFormula, t: number, r: Reveal): void {
  const boxY = STAGE.y + 10;
  const boxH = 210;
  const p = revealAt(t, r, 0, 0, 0.62, 'expo.out');
  if (p > 0) {
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(0, (1 - p) * 20);
    panel(ctx, STAGE.x, boxY, STAGE.w, boxH, { fill: COLOR.panel, stroke: rgba(COLOR.amber, 0.55), lineWidth: 2, radius: 22 });
    // formula text auto-fit
    let size = 62;
    setFont(ctx, FONT.monoBold, size, 0);
    while (ctx.measureText(v.formula).width > STAGE.w - 100 && size > 28) {
      size -= 2;
      setFont(ctx, FONT.monoBold, size, 0);
    }
    ctx.fillStyle = COLOR.amberHi;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(v.formula, W / 2, boxY + boxH / 2 + 2);
    ctx.restore();
  }
  // terms grid
  const termY = boxY + boxH + 40;
  const cols = Math.min(v.terms.length, 3);
  const gap = 22;
  const cellW = (STAGE.w - gap * (cols - 1)) / cols;
  const rows = Math.ceil(v.terms.length / cols);
  const noteH = v.note || v.example ? 46 : 0;
  const cellH = Math.min(120, (STAGE.y + STAGE.h - noteH - termY - gap * (rows - 1)) / rows);
  v.terms.forEach((term, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = STAGE.x + col * (cellW + gap);
    const y = termY + row * (cellH + gap);
    const tp = revealAt(t, r, Math.min(i + 1, Math.max(0, r.marks.length - 1)), 0.04 * i, 0.5, 'power3.out');
    if (tp <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp01(tp);
    panel(ctx, x, y, cellW, cellH, { fill: 'rgba(21,26,34,0.75)', stroke: COLOR.border, radius: 16 });
    setFont(ctx, FONT.monoBold, 30, 0);
    ctx.fillStyle = COLOR.ice;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(term.sym, x + 22, y + cellH / 2 + 1);
    const symW = ctx.measureText(term.sym).width;
    setFont(ctx, FONT.body, 24, 0);
    ctx.fillStyle = COLOR.muted;
    const lines = wrapLines(ctx, term.meaning, FONT.body, 24, cellW - symW - 74).slice(0, 2);
    lines.forEach((line, li) => {
      ctx.fillText(line, x + symW + 42, y + cellH / 2 + (li - (lines.length - 1) / 2) * 30 + 1);
    });
    ctx.restore();
  });
  if (v.example || v.note) {
    const ep = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (ep > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(ep);
      setFont(ctx, FONT.monoMed, 24, 0.2);
      ctx.fillStyle = COLOR.mint;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const exLines = wrapLines(ctx, (v.example ?? v.note!), FONT.monoMed, 24, STAGE.w - 40, 0.2).slice(0, 2);
      exLines.forEach((line, i) => ctx.fillText(line, W / 2, STAGE.y + STAGE.h - 12 - (exLines.length - 1 - i) * 34));
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// BARS (log-scale latency chart, etc.)
// ---------------------------------------------------------------------------

function drawBars(ctx: Ctx, v: VisualBars, t: number, r: Reveal): void {
  const noteH = v.note ? 46 : 0;
  // Only reserve the "LOG SCALE" caption when the chart actually is logarithmic.
  const showScaleLabel = v.scale === 'log';
  const labelW = 470;
  const valueW = 250;
  const chartX = STAGE.x + labelW;
  const chartW = STAGE.w - labelW - valueW;
  const n = v.bars.length;
  const rowH = Math.min(72, (STAGE.h - noteH - 20) / n);
  const barH = Math.min(40, rowH * 0.62);
  const top = STAGE.y + 16;
  const values = v.bars.map((b) => b.value);
  const maxV = Math.max(...values);
  const minV = Math.min(...values.filter((x) => x > 0));
  const scale = v.scale ?? 'log';
  const norm = (val: number) => {
    if (scale === 'linear') return Math.max(0.02, val / maxV);
    const lo = Math.log10(Math.max(minV * 0.5, 1e-9));
    const hi = Math.log10(maxV * 4);
    return Math.max(0.03, (Math.log10(Math.max(val, 1e-9)) - lo) / (hi - lo));
  };
  // axis hint
  const axisP = revealAt(t, r, 0, 0, 0.4);
  if (axisP > 0) {
    ctx.save();
    ctx.globalAlpha = clamp01(axisP) * 0.8;
    setFont(ctx, FONT.monoMed, 19, 2);
    ctx.fillStyle = COLOR.dim;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    if (showScaleLabel) ctx.fillText('LOG SCALE', chartX, top - 4);
    ctx.restore();
  }
  v.bars.forEach((bar, i) => {
    const p = revealAt(t, r, Math.min(i, Math.max(0, r.marks.length - 1)), 0, 0.6, 'power3.out');
    if (p <= 0) return;
    const y = top + 18 + i * rowH;
    const cTone = tone(bar.tone ?? 'ice');
    const target = norm(bar.value);
    const current = target * p;
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    // label
    setFont(ctx, FONT.bodyMed, 26, 0);
    ctx.fillStyle = COLOR.text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(bar.label, chartX - 24, y + rowH / 2);
    // track
    panel(ctx, chartX, y + (rowH - barH) / 2, chartW, barH, { fill: 'rgba(243,240,234,0.05)', radius: barH / 2 });
    // bar with rounded ends
    const bw = Math.max(6, chartW * current);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(chartX, y + (rowH - barH) / 2, bw, barH, barH / 2);
    ctx.fillStyle = cTone.main;
    ctx.globalAlpha = clamp01(p) * 0.92;
    ctx.fill();
    ctx.restore();
    // value
    setFont(ctx, FONT.monoSemi, 24, 0);
    ctx.fillStyle = cTone.main;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(bar.display, chartX + chartW + 20, y + rowH / 2);
    ctx.restore();
  });
  if (v.note) {
    const np = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (np > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(np);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, STAGE.x, STAGE.y + STAGE.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// GRAPH (node-link; x,y normalized 0..1 inside the stage)
// ---------------------------------------------------------------------------

function drawGraph(ctx: Ctx, v: VisualGraph, t: number, r: Reveal, area = STAGE): void {
  const noteH = v.note ? 42 : 0;
  const pad = 60;
  const pos = new Map<string, { x: number; y: number }>();
  const nodeW = 220;
  const nodeH = 66;
  const halfW = nodeW / 2 + 16;
  const insetX = Math.max(pad, halfW);
  v.nodes.forEach((n) => {
    const x = area.x + insetX + n.x * (area.w - insetX * 2);
    const y = area.y + nodeH / 2 + 8 + n.y * (area.h - noteH - nodeH - 16);
    pos.set(n.id, { x, y });
  });
  // edges first
  v.edges.forEach(([a, b], ei) => {
    const pa = pos.get(a);
    const pb = pos.get(b);
    if (!pa || !pb) return;
    const idx = Math.max(v.nodes.findIndex((n) => n.id === a), v.nodes.findIndex((n) => n.id === b));
    const ep = revealAt(t, r, Math.min(idx, Math.max(0, r.marks.length - 1)), -0.1, 0.4, 'power2.out');
    if (ep <= 0) return;
    hairline(ctx, pa.x, pa.y, pa.x + (pb.x - pa.x) * ep, pa.y + (pb.y - pa.y) * ep, rgba(COLOR.ice, 0.55), 3, 1);
  });
  // nodes
  let markCursor = 0;
  v.nodes.forEach((node, i) => {
    const p = revealAt(t, r, Math.min(markCursor, Math.max(0, r.marks.length - 1)), 0.03 * i, 0.5, 'expo.out');
    if (p <= 0) return;
    const pt = pos.get(node.id)!;
    const cTone = tone(node.tone ?? 'ice');
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    const s = 0.86 + 0.14 * p;
    ctx.translate(pt.x, pt.y);
    ctx.scale(s, s);
    panel(ctx, -nodeW / 2, -nodeH / 2, nodeW, nodeH, { fill: COLOR.panel, stroke: cTone.main, lineWidth: 2.2, radius: 32 });
    setFont(ctx, FONT.bodySemi, node.label.length > 14 ? 20 : 23, 0);
    ctx.fillStyle = COLOR.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, 0, 1);
    ctx.restore();
  });
  if (v.note) {
    const np = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (np > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(np);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, area.x, area.y + area.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// STEPS (numbered process)
// ---------------------------------------------------------------------------

function drawSteps(ctx: Ctx, v: VisualSteps, t: number, r: Reveal): void {
  const horizontal = (v.orientation ?? 'h') === 'h';
  const n = v.steps.length;
  const noteH = v.note ? 44 : 0;
  if (horizontal) {
    const gap = 30;
    const colW = (STAGE.w - gap * (n - 1)) / n;
    const top = STAGE.y + 14;
    let needed = 0;
    for (const step of v.steps) {
      const tl = wrapLines(ctx, step.title, FONT.bodySemi, 30, colW - 56).length;
      const bl = wrapLines(ctx, step.body, FONT.body, 24, colW - 56).length;
      needed = Math.max(needed, 128 + tl * 37 + 12 + bl * 32 + 34);
    }
    const h = Math.min(Math.max(needed, 220), STAGE.h - noteH - 40);
    v.steps.forEach((step, i) => {
      const p = revealAt(t, r, Math.min(i, Math.max(0, r.marks.length - 1)), 0.05 * i, 0.58, 'expo.out');
      if (p <= 0) return;
      const x = STAGE.x + i * (colW + gap);
      const cTone = tone(step.tone ?? ['amber', 'ice', 'mint', 'violet'][i % 4]);
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      ctx.translate(0, (1 - p) * 24);
      panel(ctx, x, top, colW, h, { fill: COLOR.panel, stroke: COLOR.border, radius: 20 });
      // step number circle
      dot(ctx, x + 50, top + 54, 30, cTone.main);
      setFont(ctx, FONT.monoBold, 30, 0);
      ctx.fillStyle = COLOR.bg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 50, top + 56);
      // connecting chevron to next
      if (i < n - 1) {
        arrow(ctx, x + colW + 4, top + 54, x + colW + gap - 6, top + 54, { color: COLOR.dim, width: 2.5, alpha: 0.8 });
      }
      const ty = drawText(ctx, step.title, x + 28, top + 128, { font: FONT.bodySemi, size: 30, color: COLOR.text, maxWidth: colW - 56, lineHeight: 37, maxLines: 2 }) - 10;
      drawText(ctx, step.body, x + 28, ty, { font: FONT.body, size: 24, color: COLOR.muted, maxWidth: colW - 56, lineHeight: 32, maxLines: 8 });
      ctx.restore();
    });
  } else {
    const gap = 20;
    const rowH = Math.min(124, (STAGE.h - noteH - gap * (n - 1)) / n);
    v.steps.forEach((step, i) => {
      const p = revealAt(t, r, Math.min(i, Math.max(0, r.marks.length - 1)), 0.04 * i, 0.55, 'power3.out');
      if (p <= 0) return;
      const y = STAGE.y + 6 + i * (rowH + gap);
      const cTone = tone(step.tone ?? ['amber', 'ice', 'mint', 'violet'][i % 4]);
      ctx.save();
      ctx.globalAlpha = clamp01(p);
      ctx.translate((1 - p) * -24, 0);
      panel(ctx, STAGE.x, y, STAGE.w, rowH, { fill: COLOR.panel, stroke: COLOR.border, radius: 18 });
      dot(ctx, STAGE.x + 54, y + rowH / 2, 28, cTone.main);
      setFont(ctx, FONT.monoBold, 28, 0);
      ctx.fillStyle = COLOR.bg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), STAGE.x + 54, y + rowH / 2 + 2);
      drawText(ctx, step.title, STAGE.x + 110, y + rowH / 2 - 10, { font: FONT.bodySemi, size: 31, color: COLOR.text, maxWidth: 620, maxLines: 1 });
      drawText(ctx, step.body, STAGE.x + 760, y + rowH / 2 + 2, { font: FONT.body, size: 25, color: COLOR.muted, maxWidth: STAGE.w - 800, maxLines: 2, lineHeight: 32 });
      ctx.restore();
    });
  }
  if (v.note) {
    const np = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (np > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(np);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, STAGE.x, STAGE.y + STAGE.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// SPLIT (bullets left, diagram right)
// ---------------------------------------------------------------------------

function drawSplit(ctx: Ctx, v: VisualSplit, t: number, r: Reveal): void {
  const leftW = STAGE.w * 0.40;
  const gap = 48;
  const rightX = STAGE.x + leftW + gap;
  const rightW = STAGE.w - leftW - gap;
  drawBullets(ctx, v.bullets, { x: STAGE.x, y: STAGE.y + 20, w: leftW - 8, size: 32, t, r, markBase: 0 });
  const area = { x: rightX, y: STAGE.y + 10, w: rightW, h: STAGE.h - (v.note ? 48 : 8) };
  const offsetReveal: Reveal = { ...r, marks: r.marks.map((m, i) => (i === 0 ? m : m)) };
  switch (v.diagram.kind) {
    case 'flow':
      drawFlow(ctx, v.diagram, t, offsetReveal, area);
      break;
    case 'arch':
      drawArch(ctx, v.diagram, t, offsetReveal, area);
      break;
    case 'graph':
      drawGraph(ctx, v.diagram, t, offsetReveal, area);
      break;
    case 'cards':
      drawCards(ctx, { kind: 'cards', cards: v.diagram.cards, cols: v.diagram.cols ?? 2 }, t, offsetReveal, area);
      break;
  }
  if (v.note) {
    const np = revealAt(t, r, r.marks.length - 1, 0, 0.5);
    if (np > 0) {
      ctx.save();
      ctx.globalAlpha = clamp01(np);
      setFont(ctx, FONT.monoMed, 23, 0.3);
      ctx.fillStyle = COLOR.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(v.note, STAGE.x, STAGE.y + STAGE.h - 6);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// Dispatch
// ---------------------------------------------------------------------------

export function drawVisual(ctx: Ctx, visual: Visual, t: number, reveal: Reveal): void {
  switch (visual.kind) {
    case 'hero':
      drawHero(ctx, visual, t, reveal);
      break;
    case 'bullets':
      drawBulletsVisual(ctx, visual, t, reveal);
      break;
    case 'compare':
      drawCompare(ctx, visual, t, reveal);
      break;
    case 'cards':
      drawCards(ctx, visual, t, reveal);
      break;
    case 'flow':
      drawFlow(ctx, visual, t, reveal);
      break;
    case 'arch':
      drawArch(ctx, visual, t, reveal);
      break;
    case 'table':
      drawTable(ctx, visual, t, reveal);
      break;
    case 'stats':
      drawStats(ctx, visual, t, reveal);
      break;
    case 'code':
      drawCode(ctx, visual, t, reveal);
      break;
    case 'formula':
      drawFormula(ctx, visual, t, reveal);
      break;
    case 'bars':
      drawBars(ctx, visual, t, reveal);
      break;
    case 'graph':
      drawGraph(ctx, visual, t, reveal);
      break;
    case 'steps':
      drawSteps(ctx, visual, t, reveal);
      break;
    case 'split':
      drawSplit(ctx, visual, t, reveal);
      break;
  }
}
