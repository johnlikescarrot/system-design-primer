import { type SKRSContext2D } from '@napi-rs/canvas';
import type { Beat, PlacedBeat, Timeline } from './types.js';
import {
  COLORS,
  FONT_DISPLAY,
  FONT_MONO,
  H,
  W,
  clamp01,
  easeOutBack,
  easeOutCubic,
  fitFont,
  formatTime,
  reveal,
  rgba,
  toneColor,
  wrapText,
} from './theme.js';
import { panel, roundRect, hairline, label, tracked, trackedRight, marker, headline, chip, bracket, clipText } from './draw.js';
import { drawAudioMeter, drawOrbit } from './ambient.js';
import { drawVisual, type Rect } from './visuals.js';

const M = 104;
const CONTENT_W = W - M * 2;
const TITLE_Y = 270;
const BODY_TOP = 392;
const BODY_BOTTOM = 872;

const LEFT_W = 660;
const RIGHT_X = 792;

/* --------------------------------------------------------------------- HUD */

export function drawChrome(
  ctx: SKRSContext2D,
  placed: PlacedBeat,
  timeline: Timeline,
  globalT: number,
): void {
  const tone = toneColor(placed.act.tone);
  ctx.save();

  // Wordmark.
  ctx.translate(M, 46);
  ctx.strokeStyle = rgba(tone, 0.85);
  ctx.lineWidth = 1.6;
  roundRect(ctx, 0, 0, 30, 30, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(15, 15, 6.5, globalT * 1.6, globalT * 1.6 + Math.PI * 1.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(15, 15, 2, 0, Math.PI * 2);
  ctx.fillStyle = tone;
  ctx.fill();
  ctx.translate(46, 21);
  tracked(ctx, 'SYSTEM DESIGN MASTERCLASS', 0, 0, 15, COLORS.text, 2.6, '500');
  tracked(ctx, 'DEFINITIVE EDITION', 322, 0, 13, COLORS.faint, 2.4, '400');
  ctx.restore();

  ctx.save();
  trackedRight(ctx, `ACT ${placed.act.number} · ${placed.act.name}`, W - M, 68, 15, rgba(tone, 0.9), 2.4);
  trackedRight(
    ctx,
    `${String(placed.index + 1).padStart(3, '0')} / ${timeline.beats.length}`,
    W - M - 168,
    44,
    12,
    COLORS.faint,
    2,
    '400',
  );
  trackedRight(
    ctx,
    `${formatTime(globalT)} / ${formatTime(timeline.duration)}`,
    W - M,
    44,
    14,
    COLORS.faint,
    1.6,
    '400',
  );
  ctx.restore();

  hairline(ctx, M, 92, W - M, 92, 'rgba(148,178,208,0.14)');

  // Bottom rail with act segments and a travelling playhead.
  const railY = 1018;
  const railH = 3;
  ctx.save();
  ctx.fillStyle = 'rgba(148,178,208,0.10)';
  ctx.fillRect(M, railY, CONTENT_W, railH);
  const progress = clamp01(globalT / timeline.duration);
  // Completed portion.
  const grad = ctx.createLinearGradient(M, 0, M + CONTENT_W * progress, 0);
  grad.addColorStop(0, rgba(toneColor('blue'), 0.5));
  grad.addColorStop(1, rgba(tone, 0.95));
  ctx.fillStyle = grad;
  ctx.fillRect(M, railY, CONTENT_W * progress, railH);
  // Act ticks.
  timeline.acts.forEach(({ act, start }) => {
    const x = M + (start / timeline.duration) * CONTENT_W;
    ctx.fillStyle = 'rgba(148,178,208,0.3)';
    ctx.fillRect(x, railY - 5, 1, 13);
    if (act.number !== placed.act.number) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      tracked(ctx, act.number, x + 6, railY + 22, 10, COLORS.faint, 1.4, '400');
      ctx.restore();
    }
  });
  // Playhead.
  const px = M + CONTENT_W * progress;
  ctx.beginPath();
  ctx.arc(px, railY + 1.5, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.text;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px, railY + 1.5, 12, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(tone, 0.45);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  tracked(ctx, placed.act.name, M, railY + 40, 12, COLORS.faint, 3, '400');
  trackedRight(
    ctx,
    `BEAT ${String(placed.beatInAct + 1).padStart(2, '0')} / ${String(placed.act.beats.length).padStart(2, '0')}`,
    W - M,
    railY + 40,
    12,
    COLORS.faint,
    3,
    '400',
  );
  drawAudioMeter(ctx, globalT, M + 300, railY + 42, 14, placed.act.tone);
  ctx.restore();
}

/* ---------------------------------------------------------------- fragments */

function kickerLine(ctx: SKRSContext2D, text: string, x: number, y: number, t: number, tone: string): void {
  const p = reveal(t, 0.05, 0.5);
  ctx.save();
  ctx.globalAlpha = p;
  const w = 26 * p;
  ctx.fillStyle = tone;
  ctx.fillRect(x, y - 7, w, 3);
  tracked(ctx, text.toUpperCase(), x + 38, y, 15, rgba(tone, 0.95), 3.2, '500');
  ctx.restore();
}

function bulletList(
  ctx: SKRSContext2D,
  bullets: string[],
  x: number,
  y: number,
  width: number,
  t: number,
  opts: { size?: number; gap?: number; color?: string; tone: string; begin?: number },
): number {
  const size = opts.size ?? 31;
  const gap = opts.gap ?? 74;
  let cursor = y;
  bullets.forEach((bullet, i) => {
    const p = reveal(t, (opts.begin ?? 0.35) + i * 0.16, 0.55, easeOutCubic);
    const font = `400 ${size}px ${FONT_DISPLAY}`;
    const lines = wrapText(ctx, bullet, width - 40, font);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(0, (1 - p) * 22);
    marker(ctx, x + 9, cursor - size * 0.32 + 4, t, rgba(opts.tone, 0.95), 0.9);
    // Accent rule grows with the bullet.
    ctx.fillStyle = rgba(opts.tone, 0.22);
    ctx.fillRect(x + 26, cursor - size * 0.32 + 3, 2, size * 0.62);
    ctx.font = font;
    ctx.fillStyle = opts.color ?? COLORS.text;
    lines.forEach((line, li) => ctx.fillText(line, x + 44, cursor + li * size * 1.32));
    ctx.restore();
    cursor += lines.length * size * 1.32 + (gap - size * 1.32);
  });
  return cursor - y;
}

function takeaway(
  ctx: SKRSContext2D,
  text: string,
  t: number,
  tone: string,
  y = 890,
): void {
  const p = reveal(t, 0.9, 0.7, easeOutCubic);
  if (p <= 0.001) return;
  const x = M;
  const w = CONTENT_W;
  const h = 78;
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(0, (1 - p) * 26);
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(9, 16, 27, 0.82)';
  ctx.fill();
  ctx.strokeStyle = rgba(tone, 0.28);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = rgba(tone, 0.16);
  ctx.fillRect(x, y, 5, h);
  tracked(ctx, 'TAKEAWAY', x + 34, y + 32, 12, rgba(tone, 0.95), 3.4, '500');
  ctx.font = `500 25px ${FONT_DISPLAY}`;
  ctx.fillStyle = COLORS.text;
  const maxW = w - 250;
  let text2 = text;
  while (ctx.measureText(text2).width > maxW && text2.length > 10) text2 = text2.slice(0, -2);
  if (text2 !== text) text2 = `${text2}…`;
  ctx.fillText(text2, x + 34, y + 60);
  // Small moving chevrons on the right edge: motion even in the footer.
  const shift = (t * 40) % 18;
  ctx.strokeStyle = rgba(tone, 0.5);
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const cx = x + w - 66 + i * 18 + shift - 9;
    ctx.beginPath();
    ctx.moveTo(cx, y + h / 2 - 7);
    ctx.lineTo(cx + 7, y + h / 2);
    ctx.lineTo(cx, y + h / 2 + 7);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------- beats */

export function drawBeat(
  ctx: SKRSContext2D,
  placed: PlacedBeat,
  t: number,
  globalT: number,
  timeline?: Timeline,
): void {
  const beat = placed.beat;
  const tone = toneColor(placed.act.tone);
  const hasVisual = Boolean(beat.visual && beat.visual.kind !== 'none');
  const showIndex = beat.kind === 'list' && !hasVisual && Boolean(timeline);
  const textW = hasVisual ? LEFT_W - M : showIndex ? 1260 : CONTENT_W;

  drawOrbit(ctx, globalT, placed.act.tone, 0.55);

  if (beat.kind === 'thesis' || beat.kind === 'closing') {
    drawThesis(ctx, beat, t, tone);
    if (beat.takeaway) takeaway(ctx, beat.takeaway, t, tone);
    return;
  }

  if (beat.kind !== 'stats' && beat.kind !== 'steps') {
    kickerLine(ctx, beat.kicker, M, 190, t, tone);
  }

  // Headline (all beats except the centred statement).
  const titleSize = beat.kind === 'matrix' || beat.kind === 'case' ? 62 : 68;
  const titleMax = hasVisual ? textW : showIndex ? 1240 : CONTENT_W - 20;
  const tp = reveal(t, 0.1, 0.65, easeOutCubic);
  ctx.save();
  ctx.globalAlpha = Math.max(0.001, tp);
  ctx.translate(0, (1 - tp) * 20);
  headline(ctx, beat.title, M, TITLE_Y, titleMax, {
    size: titleSize,
    min: 40,
    t,
    accent: rgba(tone, 0.95),
  });
  if (beat.lead) {
    const lp = reveal(t, 0.28, 0.6);
    ctx.globalAlpha = lp * 0.95;
    const leadW = hasVisual ? (beat.bullets?.length ? LEFT_W - M : CONTENT_W - 240) : titleMax;
    const leadFont = `400 22px ${FONT_DISPLAY}`;
    const leadLines = wrapText(ctx, beat.lead, leadW, leadFont);
    ctx.font = leadFont;
    ctx.fillStyle = COLORS.dim;
    leadLines.slice(0, 3).forEach((line, i) => ctx.fillText(line, M, TITLE_Y + 42 + i * 29));
  }
  ctx.restore();

  const bodyTop = beat.lead ? BODY_TOP + 26 : BODY_TOP;

  if (beat.kind === 'stats' && beat.stats) {
    drawStats(ctx, beat, t, tone);
  } else if (beat.kind === 'compare' && beat.compare) {
    drawCompare(ctx, beat, t, tone);
  } else if (beat.kind === 'code' && beat.code) {
    if (beat.bullets) bulletList(ctx, beat.bullets, M, bodyTop + 10, 520, t, { size: 27, gap: 66, tone });
    drawCode(ctx, beat.code, t, { x: 640, y: bodyTop - 20, w: W - 640 - M, h: 470 }, tone);
  } else if (beat.kind === 'steps' && beat.steps) {
    drawSteps(ctx, beat, t, tone);
  } else if (beat.kind === 'matrix' && beat.matrix) {
    drawMatrix(ctx, beat, t, tone);
  } else {
    // list / diagram / case
    if (beat.bullets?.length) {
      const size = hasVisual ? 28 : 34;
      bulletList(ctx, beat.bullets, M, bodyTop + 16, hasVisual ? LEFT_W - M : showIndex ? 1230 : CONTENT_W - 40, t, {
        size,
        gap: hasVisual ? 70 : 84,
        tone,
      });
    }
    if (hasVisual) {
      const fullArt = !beat.bullets?.length;
      const rect: Rect = {
        x: fullArt ? M : RIGHT_X,
        y: bodyTop - 22,
        w: fullArt ? CONTENT_W : W - RIGHT_X - M,
        h: BODY_BOTTOM - bodyTop + 10,
      };
      drawArtPanel(ctx, rect, t, tone);
      ctx.save();
      ctx.translate(rect.x + 24, rect.y + 24);
      drawVisual(ctx, beat.visual!, t, { x: 0, y: 0, w: rect.w - 48, h: rect.h - 48 }, placed.act.tone);
      ctx.restore();
    }
  }

  if (showIndex && timeline) drawActIndex(ctx, timeline, placed, t, tone);

  if (beat.takeaway) takeaway(ctx, beat.takeaway, t, tone);
}

/**
 * Flight plan: a persistent map of the whole film for text-only beats. It gives
 * the empty column a job and makes the running order legible at a glance.
 */
function drawActIndex(
  ctx: SKRSContext2D,
  timeline: Timeline,
  placed: PlacedBeat,
  t: number,
  tone: string,
): void {
  const x = 1400;
  const y = 380;
  const w = W - M - x;
  const h = 496;
  const p = reveal(t, 0.25, 0.7);
  ctx.save();
  ctx.globalAlpha = p;
  panel(ctx, x, y, w, h, { fill: 'rgba(9, 16, 27, 0.66)', stroke: rgba(tone, 0.16), r: 16 });
  tracked(ctx, 'FLIGHT PLAN', x + 22, y + 34, 12, rgba(tone, 0.9), 2.8, '400');
  ctx.textAlign = 'right';
  ctx.font = `400 11px ${FONT_MONO}`;
  ctx.fillStyle = COLORS.faint;
  ctx.fillText(`${timeline.acts.length} ACTS · ${timeline.beats.length} BEATS`, x + w - 22, y + 32);
  ctx.textAlign = 'left';
  const rows = timeline.acts.length;
  const rowH = (h - 64) / rows;
  timeline.acts.forEach(({ act, start, end }, i) => {
    const active = act.number === placed.act.number;
    const ry = y + 46 + i * rowH;
    const rp = reveal(t, 0.35 + i * 0.04, 0.4);
    ctx.globalAlpha = p * rp;
    if (active) {
      roundRect(ctx, x + 14, ry, w - 28, rowH - 4, 7);
      ctx.fillStyle = rgba(tone, 0.12);
      ctx.fill();
      ctx.fillStyle = rgba(tone, 0.9);
      ctx.fillRect(x + 14, ry + 4, 2.5, rowH - 12);
    }
    ctx.font = `400 12px ${FONT_MONO}`;
    ctx.fillStyle = active ? rgba(tone, 0.95) : 'rgba(148,178,208,0.4)';
    ctx.fillText(act.number, x + 24, ry + rowH * 0.55);
    let name = act.name;
    ctx.font = `500 15px ${FONT_DISPLAY}`;
    while (ctx.measureText(name).width > w - 98 && name.length > 4) name = name.slice(0, -2);
    ctx.fillStyle = active ? COLORS.text : 'rgba(157,176,198,0.62)';
    ctx.fillText(name, x + 58, ry + rowH * 0.55);
    // Progress bar for the current act.
    if (active) {
      const q = clamp01((placed.start + t - start) / Math.max(1, end - start));
      roundRect(ctx, x + 58, ry + rowH - 10, (w - 100) * q, 2, 1);
      ctx.fillStyle = rgba(tone, 0.55);
      ctx.fill();
    }
    ctx.globalAlpha = p;
  });
  ctx.restore();
}

function drawArtPanel(ctx: SKRSContext2D, rect: Rect, t: number, tone: string): void {
  const p = reveal(t, 0.2, 0.7);
  ctx.save();
  ctx.globalAlpha = p;
  panel(ctx, rect.x, rect.y, rect.w, rect.h, {
    fill: 'rgba(8, 14, 24, 0.62)',
    stroke: rgba(tone, 0.18),
    r: 18,
  });
  bracket(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, rgba(tone, 0.32), 26);
  // Panel header strip.
  ctx.save();
  ctx.globalAlpha = p * 0.9;
  tracked(ctx, 'SYSTEM VIEW', rect.x + 24, rect.y + 26, 11, COLORS.faint, 3, '400');
  const dots = [COLORS.rose, COLORS.amber, COLORS.mint];
  dots.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 30 - i * 14, rect.y + 22, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = rgba(c, 0.55 + 0.25 * Math.sin(t * 2 + i));
    ctx.fill();
  });
  ctx.restore();
  ctx.restore();
}

function drawThesis(ctx: SKRSContext2D, beat: Beat, t: number, tone: string): void {
  const closing = beat.kind === 'closing';
  const kicker = beat.kicker ?? 'THESIS';
  kickerLine(ctx, kicker, M, 300, t, tone);

  const p = reveal(t, 0.15, 0.9, easeOutCubic);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(0, (1 - p) * 30);
  const maxW = closing ? CONTENT_W : CONTENT_W - 120;
  const size = fitFont(ctx, beat.title, maxW, closing ? 92 : 104, 54);
  const lines = wrapText(ctx, beat.title, maxW, `700 ${size}px ${FONT_DISPLAY}`);
  lines.forEach((line, i) => {
    headline(ctx, line, M, 420 + i * size * 1.12, maxW, {
      size,
      min: 44,
      t: t + i * 0.4,
      accent: rgba(tone, 0.95),
    });
  });
  ctx.restore();

  // A rule that draws itself, with a travelling spark.
  const rp = reveal(t, 0.7, 0.9, easeOutCubic);
  const ruleW = (closing ? CONTENT_W : 900) * rp;
  const ry = 420 + lines.length * size * 1.12 + 26;
  ctx.save();
  const g = ctx.createLinearGradient(M, 0, M + ruleW, 0);
  g.addColorStop(0, rgba(tone, 0.9));
  g.addColorStop(1, rgba(tone, 0.05));
  ctx.fillStyle = g;
  ctx.fillRect(M, ry, ruleW, 2);
  const sparkX = M + ((t * 0.22) % 1) * Math.max(ruleW, 1);
  ctx.beginPath();
  ctx.arc(sparkX, ry + 1, 4, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.text;
  ctx.fill();
  ctx.restore();

  if (beat.lead) {
    const lp = reveal(t, 1.0, 0.8);
    ctx.save();
    ctx.globalAlpha = lp;
    const font = `400 28px ${FONT_DISPLAY}`;
    const leadLines = wrapText(ctx, beat.lead, closing ? CONTENT_W - 200 : 1180, font);
    ctx.font = font;
    ctx.fillStyle = COLORS.dim;
    leadLines.forEach((line, i) => ctx.fillText(line, M, ry + 56 + i * 38));
    ctx.restore();
  }

  if (beat.bullets?.length) {
    const bulletsY = ry + (beat.lead ? 150 : 70);
    bulletList(ctx, beat.bullets, M, bulletsY, CONTENT_W - 200, t, {
      size: 23,
      gap: 42,
      tone: 'slate',
      begin: 1.3,
    });
  }

  // Continuous instrument motion in the empty half of the frame.
  const cx = W - 380;
  const cy = 520;
  ctx.save();
  ctx.globalAlpha = 0.75;
  for (let ring = 0; ring < 3; ring++) {
    const r = 90 + ring * 54;
    const rot = t * (0.25 + ring * 0.12) * (ring % 2 ? -1 : 1);
    ctx.beginPath();
    ctx.arc(cx, cy, r, rot, rot + Math.PI * (0.5 + ring * 0.18));
    ctx.strokeStyle = rgba(tone, 0.16 - ring * 0.03);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  const satellites = 5;
  for (let i = 0; i < satellites; i++) {
    const a = t * 0.4 + (i / satellites) * Math.PI * 2;
    const r = 118 + Math.sin(t * 0.7 + i) * 26;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = rgba(tone, 0.7);
    ctx.fill();
  }
  ctx.restore();
}

function drawStats(ctx: SKRSContext2D, beat: Beat, t: number, tone: string): void {
  const stats = beat.stats!;
  const gap = 24;
  const cardW = (CONTENT_W - gap * (stats.length - 1)) / stats.length;
  const cardY = 410;
  const cardH = 360;
  stats.forEach((stat, i) => {
    const sp = reveal(t, 0.35 + i * 0.18, 0.75, easeOutCubic);
    const x = M + i * (cardW + gap);
    const statTone = toneColor(stat.tone ?? 'mint');
    ctx.save();
    ctx.globalAlpha = sp;
    ctx.translate(0, (1 - sp) * 30);
    panel(ctx, x, cardY, cardW, cardH, {
      fill: 'rgba(10, 18, 30, 0.78)',
      stroke: rgba(statTone, 0.28),
      r: 18,
      glow: rgba(statTone, 0.08),
    });
    // Header strip and index.
    tracked(ctx, `0${i + 1}`, x + 26, cardY + 40, 13, rgba(statTone, 0.8), 2.4);
    ctx.fillStyle = rgba(statTone, 0.2);
    ctx.fillRect(x + 26, cardY + 54, cardW - 52, 1);
    const value = stat.value;
    const vs = fitFont(ctx, value, cardW - 52, value.length > 6 ? 62 : 84, 34, '700');
    ctx.font = `700 ${vs}px ${FONT_DISPLAY}`;
    ctx.fillStyle = statTone;
    ctx.fillText(value, x + 26, cardY + 148);
    ctx.font = `500 22px ${FONT_DISPLAY}`;
    ctx.fillStyle = COLORS.text;
    const labelLines = wrapText(ctx, stat.label, cardW - 52, `500 22px ${FONT_DISPLAY}`);
    labelLines.forEach((line, li) => ctx.fillText(line, x + 26, cardY + 190 + li * 28));
    if (stat.note) {
      ctx.font = `400 17px ${FONT_MONO}`;
      ctx.fillStyle = COLORS.faint;
      const noteLines = wrapText(ctx, stat.note, cardW - 52, `400 17px ${FONT_MONO}`);
      noteLines.slice(0, 2).forEach((line, li) => ctx.fillText(line, x + 26, cardY + 252 + li * 24));
    }
    // Animated sparkline: a small deterministic waveform unique to this card.
    ctx.save();
    ctx.beginPath();
    const baseY = cardY + cardH - 46;
    for (let k = 0; k <= 40; k++) {
      const xx = x + 26 + ((cardW - 52) * k) / 40;
      const yy = baseY - 10 - Math.sin(t * 1.6 + k * 0.45 + i) * 9 - Math.sin(k * 0.2 + i) * 6;
      if (k === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.strokeStyle = rgba(statTone, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  });
}

function drawCompare(ctx: SKRSContext2D, beat: Beat, t: number, tone: string): void {
  const items = beat.compare!;
  const gap = 24;
  const colW = (CONTENT_W - gap * (items.length - 1)) / items.length;
  const top = 386;
  const h = 460;
  items.forEach((item, i) => {
    const p = reveal(t, 0.3 + i * 0.18, 0.7, easeOutCubic);
    const cTone = toneColor(item.tone ?? 'mint');
    const x = M + i * (colW + gap);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(0, (1 - p) * 26);
    panel(ctx, x, top, colW, h, { fill: 'rgba(9, 16, 27, 0.8)', stroke: rgba(cTone, 0.3), r: 18 });
    ctx.fillStyle = rgba(cTone, 0.85);
    ctx.fillRect(x, top, colW, 3);
    tracked(ctx, `OPTION ${i + 1}`, x + 28, top + 44, 12, rgba(cTone, 0.9), 3, '400');
    ctx.font = `700 32px ${FONT_DISPLAY}`;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(item.title, x + 28, top + 92);
    let y = top + 146;
    item.lines.forEach((line, li) => {
      const lp = reveal(t, 0.5 + i * 0.18 + li * 0.12, 0.5);
      ctx.save();
      ctx.globalAlpha = lp;
      marker(ctx, x + 36, y - 8, t + li, rgba(cTone, 0.8), 0.55);
      ctx.font = `400 21px ${FONT_DISPLAY}`;
      ctx.fillStyle = COLORS.dim;
      const lines = wrapText(ctx, line, colW - 82, `400 21px ${FONT_DISPLAY}`);
      lines.slice(0, 2).forEach((l, k) => ctx.fillText(l, x + 56, y + k * 27));
      ctx.restore();
      y += (lines.length > 1 ? 56 : 40) + 12;
    });
    ctx.restore();
  });
}

function drawCode(
  ctx: SKRSContext2D,
  code: NonNullable<Beat['code']>,
  t: number,
  rect: Rect,
  tone: string,
): void {
  const p = reveal(t, 0.25, 0.7);
  ctx.save();
  ctx.globalAlpha = p;
  panel(ctx, rect.x, rect.y, rect.w, rect.h, { fill: 'rgba(6, 11, 19, 0.92)', stroke: rgba(tone, 0.24), r: 16 });
  // Title bar.
  ctx.fillStyle = 'rgba(148,178,208,0.06)';
  ctx.fillRect(rect.x, rect.y, rect.w, 46);
  tracked(ctx, `./${code.lang}`, rect.x + 24, rect.y + 29, 13, COLORS.faint, 2.2, '400');
  [COLORS.rose, COLORS.amber, COLORS.mint].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 26 - i * 15, rect.y + 23, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = rgba(c, 0.6);
    ctx.fill();
  });
  ctx.restore();

  ctx.save();
  const startY = rect.y + 88;
  const lh = code.lines.length > 10 ? 31 : 36;
  const font = `400 ${code.lines.length > 10 ? 20 : 22}px ${FONT_MONO}`;
  code.lines.forEach((line, i) => {
    const lp = reveal(t, 0.5 + i * 0.085, 0.45, easeOutCubic);
    if (lp <= 0) return;
    const y = startY + i * lh;
    ctx.save();
    ctx.font = `400 15px ${FONT_MONO}`;
    ctx.fillStyle = rgba(COLORS.faint as string, 0.55);
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1).padStart(2, '0'), rect.x + 44, y);
    ctx.restore();
    const color = line.trim().startsWith('//')
      ? COLORS.faint
      : /^(class|interface|function|const|private|public|get|put|enter|pay|exit)/.test(line.trim())
        ? COLORS.text
        : line.includes('→')
          ? toneColor('amber')
          : COLORS.dim;
    clipText(ctx, line, rect.x + 62, y, lp, font, color);
  });
  // Blinking caret on the last revealed line.
  const visible = Math.min(code.lines.length, Math.floor((t - 0.5) / 0.085) + 1);
  const lastY = startY + Math.max(0, visible - 1) * lh;
  ctx.font = font;
  const lastLine = code.lines[Math.max(0, visible - 1)] ?? '';
  const caretX = rect.x + 62 + ctx.measureText(lastLine).width + 6;
  if (Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = rgba(tone, 0.9);
    ctx.fillRect(caretX, lastY - 18, 2, 24);
  }
  if (code.caption) {
    const cp = reveal(t, 1.4, 0.7);
    ctx.save();
    ctx.globalAlpha = cp;
    ctx.font = `400 18px ${FONT_MONO}`;
    ctx.fillStyle = COLORS.faint;
    ctx.fillText(code.caption, rect.x + 24, rect.y + rect.h - 22);
    ctx.restore();
  }
  ctx.restore();
}

function drawSteps(ctx: SKRSContext2D, beat: Beat, t: number, tone: string): void {
  const steps = beat.steps!;
  const n = steps.length;
  const gap = 18;
  const top = 438;
  const h = 352;
  const cardW = (CONTENT_W - gap * (n - 1)) / n;
  steps.forEach((step, i) => {
    const p = reveal(t, 0.3 + i * 0.14, 0.6, easeOutBack);
    const active = Math.floor(t * 0.75) % n === i;
    const x = M + i * (cardW + gap);
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(0, (1 - p) * 18);
    panel(ctx, x, top, cardW, h, {
      fill: active ? 'rgba(19, 36, 54, 0.92)' : 'rgba(10, 18, 30, 0.7)',
      stroke: active ? rgba(tone, 0.7) : COLORS.line,
      r: 16,
      glow: active ? rgba(tone, 0.16) : undefined,
      glowSize: 30,
    });
    ctx.font = `700 52px ${FONT_MONO}`;
    ctx.fillStyle = rgba(tone, active ? 0.95 : 0.4);
    ctx.fillText(String(i + 1).padStart(2, '0'), x + 22, top + 74);
    ctx.font = `600 26px ${FONT_DISPLAY}`;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(step.label, x + 22, top + 124);
    ctx.font = `400 19px ${FONT_DISPLAY}`;
    ctx.fillStyle = COLORS.dim;
    const lines = wrapText(ctx, step.detail, cardW - 44, `400 19px ${FONT_DISPLAY}`);
    lines.slice(0, 5).forEach((line, li) => ctx.fillText(line, x + 22, top + 166 + li * 27));
    // Animated progress line.
    const q = active ? clamp01((t * 0.75) % 1) : 0;
    roundRect(ctx, x + 22, top + h - 26, cardW - 44, 3, 2);
    ctx.fillStyle = 'rgba(148,178,208,0.12)';
    ctx.fill();
    roundRect(ctx, x + 22, top + h - 26, (cardW - 44) * q, 3, 2);
    ctx.fillStyle = rgba(tone, 0.9);
    ctx.fill();
    ctx.restore();
  });
}

function drawMatrix(ctx: SKRSContext2D, beat: Beat, t: number, tone: string): void {
  const matrix = beat.matrix!;
  const cols = matrix.columns;
  const top = 400;
  const rowH = Math.min(58, (BODY_BOTTOM - top - 30) / matrix.rows.length);
  const widths = cols.length === 3 ? [0.3, 0.36, 0.34] : cols.map(() => 1 / cols.length);
  const xs: number[] = [];
  let acc = M;
  widths.forEach((w) => {
    xs.push(acc);
    acc += CONTENT_W * w;
  });

  ctx.save();
  ctx.globalAlpha = reveal(t, 0.2, 0.6);
  // Header.
  cols.forEach((col, i) => {
    tracked(ctx, col.toUpperCase(), xs[i] + 12, top - 14, 12, rgba(tone, 0.9), 2.6, '500');
  });
  ctx.fillStyle = rgba(tone, 0.35);
  ctx.fillRect(M, top, CONTENT_W, 1);
  ctx.restore();

  matrix.rows.forEach((row, ri) => {
    const p = reveal(t, 0.35 + ri * 0.13, 0.5, easeOutCubic);
    const y = top + 12 + ri * rowH;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate((1 - p) * 16, 0);
    if (ri % 2 === 0) {
      ctx.fillStyle = 'rgba(148,178,208,0.035)';
      ctx.fillRect(M, y, CONTENT_W, rowH - 4);
    }
    // Moving highlight scans the table rows.
    const scan = ((t * 0.16) % 1) * (matrix.rows.length + 1);
    if (Math.abs(scan - ri) < 1) {
      ctx.fillStyle = rgba(tone, 0.06 * (1 - Math.abs(scan - ri)));
      ctx.fillRect(M, y, CONTENT_W, rowH - 4);
    }
    row.forEach((cell, ci) => {
      const text = String(cell);
      ctx.font = ci === 0 ? `500 21px ${FONT_DISPLAY}` : `400 20px ${FONT_DISPLAY}`;
      ctx.fillStyle = ci === 0 ? COLORS.text : ci === 1 ? rgba(tone, 0.95) : COLORS.dim;
      const maxW = CONTENT_W * widths[ci] - 24;
      let out = text;
      while (ctx.measureText(out).width > maxW && out.length > 6) out = out.slice(0, -2);
      if (out !== text) out = `${out}…`;
      ctx.fillText(out, xs[ci] + 12, y + rowH * 0.62);
    });
    ctx.restore();
    hairline(ctx, M, y + rowH - 4, W - M, y + rowH - 4, 'rgba(148,178,208,0.10)');
  });

  if (matrix.caption) {
    ctx.save();
    ctx.globalAlpha = reveal(t, 1.1, 0.7) * 0.9;
    tracked(ctx, matrix.caption.toUpperCase(), M, BODY_BOTTOM + 4, 12, COLORS.faint, 2.6, '400');
    ctx.restore();
  }
  void chip;
  void easeOutCubic;
}
