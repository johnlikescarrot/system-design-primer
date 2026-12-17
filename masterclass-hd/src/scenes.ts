import { CHAPTERS, type Beat, type Chapter } from './content.js';
import { drawDiagram } from './diagrams.js';
import { COL, type Ctx, W, H, background, clamp, glowDot, panel, paragraph, rgba, rr, smooth, text, setFont, wrapLines } from './draw.js';

export const FPS = 30;
const TITLE_SEC = 7;
const BEAT_SEC = 40;
const OUTRO_SEC = 12;

export type Segment =
  | { kind: 'title'; start: number; end: number; ch: number }
  | { kind: 'beat'; start: number; end: number; ch: number; beat: number; globalBeat: number }
  | { kind: 'outro'; start: number; end: number };

export interface Timeline {
  segments: Segment[];
  total: number;
  beatCount: number;
}

export function buildTimeline(chapters: Chapter[] = CHAPTERS): Timeline {
  const segments: Segment[] = [];
  let t = 0;
  let gb = 0;
  chapters.forEach((c, ci) => {
    segments.push({ kind: 'title', start: t, end: t + TITLE_SEC, ch: ci });
    t += TITLE_SEC;
    c.beats.forEach((_b, bi) => {
      segments.push({ kind: 'beat', start: t, end: t + BEAT_SEC, ch: ci, beat: bi, globalBeat: gb++ });
      t += BEAT_SEC;
    });
  });
  segments.push({ kind: 'outro', start: t, end: t + OUTRO_SEC });
  t += OUTRO_SEC;
  return { segments, total: t, beatCount: gb };
}

export function drawFrame(ctx: Ctx, t: number, tl: Timeline, chapters: Chapter[] = CHAPTERS): void {
  background(ctx, t);
  const seg = tl.segments.find((s) => t >= s.start && t < s.end) ?? tl.segments[tl.segments.length - 1];
  const lt = t - seg.start;
  const dur = seg.end - seg.start;
  if (seg.kind === 'title') drawTitle(ctx, chapters[seg.ch], seg.ch, lt, dur, t);
  else if (seg.kind === 'beat') drawBeat(ctx, chapters[seg.ch], seg.ch, chapters[seg.ch].beats[seg.beat], seg.beat, lt, dur, t, seg.globalBeat, tl.beatCount);
  else drawOutro(ctx, chapters, lt, t);
  drawTimecode(ctx, t, tl.total);
}

function drawTimecode(ctx: Ctx, t: number, total: number): void {
  const fmt = (s: number) => {
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = Math.floor(s % 60);
    return [hh, mm, ss].map((v) => String(v).padStart(2, '0')).join(':');
  };
  text(ctx, `${fmt(t)} / ${fmt(total)}`, W - 110, 64, 24, COL.muted, { align: 'right' });
  // Global progress rail: moves every frame.
  ctx.fillStyle = rgba(COL.panel, 0.9);
  ctx.fillRect(0, H - 8, W, 8);
  const g = ctx.createLinearGradient(0, 0, W * (t / total), 0);
  g.addColorStop(0, rgba(COL.cyan, 0.9));
  g.addColorStop(1, rgba(COL.violet, 0.9));
  ctx.fillStyle = g;
  ctx.fillRect(0, H - 8, W * (t / total), 8);
}

function drawTitle(ctx: Ctx, c: Chapter, ci: number, lt: number, dur: number, t: number): void {
  const a = smooth(lt / 1.2) * (1 - smooth((lt - dur + 1.2) / 1.2));
  const drift = Math.sin(t * 0.4) * 14;
  // Large chapter numeral.
  text(ctx, String(ci + 1).padStart(2, '0'), 110, 180 + drift, 260, COL.cyan, { bold: true, alpha: 0.18 * a });
  text(ctx, c.kicker.toUpperCase(), 120, 380, 30, COL.green, { alpha: a, bold: true });
  paragraph(ctx, c.title, 120, 430, 1000, 96, 110, COL.ink, { bold: true, alpha: a });
  // Orbiting rings with beat labels: continuous rotation.
  const cx = 1480;
  const cy = 540;
  for (let r = 0; r < 2; r++) {
    const rad = 220 + r * 120;
    ctx.save();
    ctx.strokeStyle = rgba(r ? COL.violet : COL.cyan, 0.25 * a);
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 14]);
    ctx.lineDashOffset = -t * (r ? -25 : 40);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  c.beats.forEach((b, i) => {
    const ang = t * (0.25 + i * 0.03) + (i * Math.PI * 2) / c.beats.length;
    const x = cx + Math.cos(ang) * 340;
    const y = cy + Math.sin(ang) * 340 * 0.6;
    glowDot(ctx, x, y, 8, [COL.cyan, COL.violet, COL.green][i % 3], a);
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  glowDot(ctx, cx, cy, 16 + 4 * pulse, COL.green, a);
  // Progress bar for the card.
  const p = clamp(lt / dur);
  rr(ctx, 120, 880, 900, 6, 3);
  ctx.fillStyle = rgba(COL.panel, 0.9);
  ctx.fill();
  rr(ctx, 120, 880, 900 * p, 6, 3);
  ctx.fillStyle = rgba(COL.cyan, 0.9);
  ctx.fill();
  text(ctx, `Chapter ${ci + 1} of ${CHAPTERS.length} · ${c.beats.length} lessons`, 120, 910, 26, COL.muted, { alpha: a });
}

function drawBeat(
  ctx: Ctx,
  c: Chapter,
  ci: number,
  b: Beat,
  bi: number,
  lt: number,
  dur: number,
  t: number,
  gb: number,
  beatCount: number,
): void {
  const accent = [COL.cyan, COL.violet, COL.green, COL.amber][ci % 4];
  // Top bar.
  text(ctx, `CHAPTER ${String(ci + 1).padStart(2, '0')} · ${c.title}`, 110, 60, 26, accent, { bold: true });
  // Lesson rail (beat indicators) with a moving light.
  const dots = c.beats.length;
  for (let i = 0; i < dots; i++) {
    const on = i <= bi;
    glowDot(ctx, 110 + i * 30, 112, 6, on ? accent : COL.muted, on ? 1 : 0.35);
  }
  // Heading slides in; font shrinks only if the title would overflow.
  setFont(ctx, 60, true);
  const measured = ctx.measureText(b.title).width;
  const px = Math.min(60, (60 * 1700) / Math.max(measured, 1));
  const slide = (1 - smooth(lt / 0.9)) * -60;
  text(ctx, b.title, 110 + slide, 150, px, COL.ink, { bold: true, alpha: smooth(lt / 0.9) });
  // Shimmer underline: continuous motion.
  const ux = 110 + ((t * 260) % 1900) - 200;
  const ug = ctx.createLinearGradient(ux - 200, 0, ux + 200, 0);
  ug.addColorStop(0, rgba(accent, 0));
  ug.addColorStop(0.5, rgba(accent, 1));
  ug.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = ug;
  ctx.fillRect(110, 232, 1700, 4);

  // Bullets type on sequentially; layout accounts for full text so nothing jumps.
  setFont(ctx, 36);
  let y = 300;
  b.bullets.forEach((bl, i) => {
    const start = 1.4 + i * 9.5;
    const k = clamp((lt - start) / 2.2);
    const shown = bl.slice(0, Math.floor(bl.length * k));
    const lines = wrapLines(ctx, bl, 700);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3 + i);
    if (k > 0) glowDot(ctx, 128, y + 24, 7 + pulse, accent, 1);
    if (shown.length) {
      const endY = paragraph(ctx, shown, 160, y, 700, 36, 50, COL.ink, { alpha: 0.95 });
      if (k < 1 && lt % 1 < 0.5) {
        // Blinking typing cursor after the last visible glyph.
        const shownLines = wrapLines(ctx, shown, 700);
        setFont(ctx, 36);
        const lastW = ctx.measureText(shownLines[shownLines.length - 1]).width;
        ctx.fillStyle = rgba(accent, 1);
        ctx.fillRect(160 + lastW + 6, endY - 50, 4, 38);
      }
    }
    y += lines.length * 50 + 34;
  });

  // Diagram panel.
  const dx = 960;
  const dy = 270;
  const dw = 860;
  const dh = 560;
  panel(ctx, dx, dy, dw, dh, accent, t);
  drawDiagram(ctx, b.diagram.kind, dx + 24, dy + 24, dw - 48, dh - 48, b.diagram.labels, lt + gb * 3.1);

  // Takeaway bar with a sweeping highlight.
  const ty = 880;
  rr(ctx, 110, ty, 1710, 110, 22);
  ctx.fillStyle = rgba(accent, 0.14);
  ctx.fill();
  ctx.strokeStyle = rgba(accent, 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  rr(ctx, 110, ty, 1710, 110, 22);
  ctx.clip();
  const sx = 110 + ((t * 220) % 2000) - 300;
  const sg = ctx.createLinearGradient(sx, 0, sx + 260, 0);
  sg.addColorStop(0, rgba(accent, 0));
  sg.addColorStop(0.5, rgba(accent, 0.22));
  sg.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(110, ty, 1710, 110);
  ctx.restore();
  const tkA = smooth((lt - 2) / 1.5);
  text(ctx, 'TAKEAWAY', 140, ty + 20, 22, accent, { bold: true, alpha: tkA });
  paragraph(ctx, b.takeaway, 140, ty + 50, 1650, 30, 38, COL.ink, { alpha: tkA });

  // Lesson progress bar.
  const p = clamp(lt / dur);
  ctx.fillStyle = rgba(COL.panel, 0.9);
  ctx.fillRect(110, 1010, 1710, 6);
  ctx.fillStyle = rgba(accent, 0.9);
  ctx.fillRect(110, 1010, 1710 * p, 6);
  text(ctx, `Lesson ${gb + 1} of ${beatCount}`, 110, 1024, 22, COL.muted);
  text(ctx, b.title, 1820, 1024, 22, COL.muted, { align: 'right' });
}

function drawOutro(ctx: Ctx, chapters: Chapter[], lt: number, t: number): void {
  const a = smooth(lt / 1.2);
  text(ctx, 'Design any large-scale system', 110, 90, 64, COL.ink, { bold: true, alpha: a });
  text(ctx, 'Clarify → estimate → design → deep dive → operate', 110, 170, 30, COL.cyan, { alpha: a });
  const cols = 4;
  const cw = 420;
  const ch = 150;
  chapters.forEach((c, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 110 + col * (cw + 20);
    const y = 260 + row * (ch + 14);
    const hi = clamp(1 - Math.abs(((t * 0.7) % chapters.length) - i) * 0.7);
    panel(ctx, x, y, cw, ch, [COL.cyan, COL.violet, COL.green, COL.amber][i % 4], t, a);
    text(ctx, String(i + 1).padStart(2, '0'), x + 24, y + 22, 40, COL.cyan, { bold: true, alpha: (0.4 + 0.6 * hi) * a });
    paragraph(ctx, c.title, x + 96, y + 26, cw - 120, 26, 34, COL.ink, { bold: true, alpha: (0.6 + 0.4 * hi) * a });
  });
}
