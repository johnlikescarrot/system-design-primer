/**
 * Scene renderer — each scene kind is BUILT once (all text rasterized to
 * sprites) and DRAWN per frame with kinetic animation: staggered entrances,
 * traveling highlights, marching ants, flowing packets, count-ups, typewriter
 * code, rotating badges, and music-synced pulses. There is always motion.
 */
import { T, W, H, clamp01, appear, easeOut, easeInOut, easeOutBack, pulse, roundRect, type Ctx } from './theme.js';
import { textSprite, panelSprite, pillSprite, diamondSprite, drawSprite, type Sprite } from './sprites.js';
import type { MusicLevel } from './background.js';
import type { SceneSpec, DiagNode } from './types.js';

export const MX = 150;                 // side margin
export const CW = W - MX * 2;          // content width
export const BODY_TOP = 348;
export const BODY_BOTTOM = 896;

export interface BuiltScene { dur: number; draw: (ctx: Ctx, t: number, lv: MusicLevel) => void }

const F_KICKER = `bold 27px ${T.font}`;
const F_TITLE = `bold 66px ${T.font}`;
const F_BODY = `36px ${T.font}`;
const F_SUB = `29px ${T.font}`;
const F_CAP = `28px ${T.font}`;
const F_QUOTE = `bold 70px ${T.font}`;
const F_CODE = `30px ${T.mono}`;
const F_SMALL = `27px ${T.font}`;

function fitTitle(title: string): Sprite {
  let size = 66;
  let s = textSprite(title, { font: `bold ${size}px ${T.font}`, color: T.text, pad: 6 });
  while (s.w > CW + 40 && size > 40) {
    size -= 4;
    s = textSprite(title, { font: `bold ${size}px ${T.font}`, color: T.text, pad: 6 });
  }
  return s;
}

interface Header { draw: (ctx: Ctx, t: number, lv: MusicLevel, dur: number) => void; titleH: number }

function buildHeader(kicker: string, title: string, tone: string = T.accent): Header {
  const kick = pillSprite(kicker, F_KICKER, tone, 'rgba(8,14,28,0.72)', tone);
  const ts = fitTitle(title);
  return {
    titleH: ts.h,
    draw(ctx, t, lv, dur) {
      const a1 = appear(t / dur, 0, 0.05, 0.10);
      const dy1 = (1 - easeOut(a1)) * -26;
      drawSprite(ctx, kick, MX, 148 + dy1, a1);
      // rule line grows from the pill
      const rw = CW * easeOut(clamp01(t / dur / 0.12));
      ctx.globalAlpha = a1 * 0.5;
      ctx.fillStyle = tone;
      ctx.fillRect(MX + kick.w + 24, 148 + kick.h / 2 - 1, Math.max(0, rw - kick.w - 40), 2);
      ctx.globalAlpha = 1;
      const a2 = appear(t / dur, 1, 0.05, 0.10);
      const dy2 = (1 - easeOut(a2)) * -34;
      drawSprite(ctx, ts, MX - 6, 148 + kick.h + 14 + dy2, a2);
      // accent underline sweep (music-synced shimmer)
      const uw = Math.min(ts.w, CW) * easeOut(clamp01((t / dur - 0.04) / 0.10));
      if (uw > 4) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = tone;
        const uy = 148 + kick.h + 14 + ts.h + 6;
        ctx.fillRect(MX, uy, uw, 4);
        // traveling glow head
        const hx = MX + ((t * 260) % Math.max(uw, 1));
        if (t / dur > 0.06) {
          ctx.globalAlpha = 0.5 + lv.pump * 0.5;
          ctx.fillRect(hx - 30, uy - 3, 60, 10);
        }
        ctx.globalAlpha = 1;
      }
    },
  };
}

function drawCaption(ctx: Ctx, cap: Sprite, t: number, dur: number): void {
  const a = appear(t / dur, 5, 0.04, 0.12, 0.10);
  const dy = (1 - easeOut(a)) * 20;
  ctx.globalAlpha = a * 0.95;
  // caption bar backdrop
  ctx.fillStyle = 'rgba(6,10,22,0.66)';
  roundRect(ctx, MX - 18, BODY_BOTTOM + 8 + dy, CW + 36, cap.h + 26, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,184,255,0.16)';
  ctx.lineWidth = 1;
  roundRect(ctx, MX - 18, BODY_BOTTOM + 8 + dy, CW + 36, cap.h + 26, 12);
  ctx.stroke();
  ctx.drawImage(cap.c, MX, BODY_BOTTOM + 20 + dy);
  ctx.globalAlpha = 1;
}

function captionSprite(text: string): Sprite {
  return textSprite('▸ ' + text, { font: F_CAP, color: T.dim, maxWidth: CW - 60, lineHeight: 38, pad: 2 });
}

// ---------------------------------------------------------------- chapter
function buildChapter(part: string, title: string, contents: string[], dur: number): BuiltScene {
  const ghost = textSprite(part, { font: `bold 380px ${T.font}`, color: 'rgba(148,184,255,0.075)', pad: 0 });
  const kick = pillSprite(`ACT ${part}`, F_KICKER, T.accent, 'rgba(8,14,28,0.72)', T.accent);
  const ts = fitTitle(title);
  const cols = 2; const colW = CW / cols;
  const numPillW = 96;
  const rows = contents.map((c, i) => ({
    pill: pillSprite(`${String(i + 1).padStart(2, '0')}`, `bold 26px ${T.mono}`, T.accent, T.accentSoft, T.accentMid),
    text: textSprite(c, { font: `31px ${T.font}`, color: T.text, maxWidth: colW - numPillW - 60, lineHeight: 42, pad: 2 }),
  }));
  const chRowH = Math.max(70, ...rows.map((r) => r.text.h + 26));
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      // drifting ghost numeral
      ctx.globalAlpha = 1;
      ctx.drawImage(ghost.c, W - ghost.w - 60 + Math.sin(t * 0.55) * 30, 300 + Math.cos(t * 0.42) * 22);
      drawSprite(ctx, kick, MX, 170, appear(p, 0, 0.04, 0.08));
      const a2 = appear(p, 1, 0.04, 0.08);
      drawSprite(ctx, ts, MX - 6, 250, a2);
      const uw = Math.min(ts.w, 900) * easeOut(clamp01((p - 0.03) / 0.08));
      ctx.fillStyle = T.accent; ctx.fillRect(MX, 250 + ts.h + 10, uw, 5);
      // contents, two columns
      const topY = 250 + ts.h + 60;
      const rowH = Math.min(chRowH, (BODY_BOTTOM + 40 - topY) / Math.ceil(rows.length / cols));
      // traveling highlight band
      const totalH = Math.ceil(rows.length / cols) * rowH;
      const bandY = topY + (easeInOut(clamp01((p - 0.15) / 0.75)) * (totalH + 120) - 60);
      ctx.fillStyle = `rgba(94,234,212,${0.05 + lv.pump * 0.03})`;
      ctx.fillRect(MX - 20, bandY, CW + 40, 84);
      rows.forEach((r, i) => {
        const col = i % cols; const row = Math.floor(i / cols);
        const a = appear(p, i, 0.035, 0.10, 0.08);
        const dy = (1 - easeOut(a)) * 30;
        const x = MX + col * colW; const y = topY + row * rowH + dy;
        ctx.globalAlpha = a;
        ctx.drawImage(r.pill.c, x, y);
        ctx.drawImage(r.text.c, x + r.pill.w + 22, y - 6);
        ctx.globalAlpha = 1;
      });
    },
  };
}

// ---------------------------------------------------------------- quote
function buildQuote(text: string, attrib: string, dur: number): BuiltScene {
  const mark = textSprite('“', { font: `bold 200px ${T.font}`, color: T.accentSoft.replace('0.14', '0.35'), pad: 0 });
  const ts = textSprite(text, { font: F_QUOTE, color: T.text, maxWidth: CW - 160, lineHeight: 100, align: 'center', pad: 8 });
  const as = pillSprite(attrib.toUpperCase().slice(0, 90), `26px ${T.font}`, T.dim, 'rgba(8,14,28,0.6)', 'rgba(148,184,255,0.25)');
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      const zoom = 1 + p * 0.09;
      const a = clamp01(t / 0.9) * clamp01((dur - t) / 0.9);
      // drifting glow sweep behind the text
      const gx = W * (0.5 + 0.38 * Math.sin(t * 0.9));
      const gg = ctx.createRadialGradient(gx, 400, 0, gx, 400, 520);
      gg.addColorStop(0, `rgba(94,234,212,${0.10 + lv.pump * 0.06})`);
      gg.addColorStop(1, 'rgba(94,234,212,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.min(1, a * 1.2);
      ctx.drawImage(mark.c, MX + 60, 190);
      ctx.globalAlpha = 1;
      const w = ts.w * zoom; const h = ts.h * zoom;
      ctx.globalAlpha = a;
      ctx.drawImage(ts.c, W / 2 - w / 2, 400 - h / 2 + Math.sin(t * 0.8) * 6, w, h);
      ctx.globalAlpha = 1;
      // growing rule
      const rw = 420 * easeOut(clamp01((p - 0.05) / 0.15));
      ctx.fillStyle = T.accent;
      ctx.fillRect(W / 2 - rw / 2, 400 + h / 2 + 40, rw, 4);
      const aa = appear(p, 2, 0.05, 0.12, 0.10);
      drawSprite(ctx, as, W / 2 - as.w / 2, 400 + h / 2 + 70, aa);
      void lv;
    },
  };
}

// ---------------------------------------------------------------- bullets
function buildBullets(kicker: string, title: string, bullets: { text: string; sub?: string }[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title);
  const cap = caption ? captionSprite(caption) : null;
  const n = bullets.length;
  const avail = BODY_BOTTOM - BODY_TOP - 6;
  // Auto-fit: shrink fonts until all rows fit the available height.
  let rows: { main: Sprite; sub: Sprite | null; panel: Sprite; h: number }[] = [];
  let rowYs: number[] = [];
  for (const mainSize of [33, 31, 29, 27]) {
    const subSize = mainSize - 6;
    const cand = bullets.map((b) => {
      const main = textSprite(b.text, { font: `${mainSize}px ${T.font}`, color: T.text, maxWidth: CW - 180, lineHeight: mainSize + 11, pad: 2 });
      const sub = b.sub ? textSprite(b.sub, { font: `${subSize}px ${T.font}`, color: T.dim, maxWidth: CW - 180, lineHeight: subSize + 9, pad: 2 }) : null;
      const h = main.h + (sub ? sub.h + 6 : 0) + 30;
      return { main, sub, h };
    });
    const total = cand.reduce((x, r) => x + r.h, 0) + (n - 1) * 10;
    if (total <= avail || mainSize === 27) {
      rows = cand.map((r) => ({ ...r, panel: panelSprite({ w: CW, h: r.h, accent: T.accent }) }));
      let y = BODY_TOP + Math.max(0, (avail - total) / 2);
      rowYs = cand.map((r) => { const yy = y; y += r.h + 10; return yy; });
      break;
    }
  }
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const firstY = rowYs[0]; const lastY = rowYs[rowYs.length - 1] + rows[rows.length - 1].h;
      const totalH = lastY - firstY;
      // traveling highlight: one full sweep across the scene
      const sweep = easeInOut(clamp01((p - 0.12) / 0.76));
      const bandY = firstY + sweep * (totalH + 60) - 30;
      ctx.fillStyle = `rgba(94,234,212,${0.055 + lv.pump * 0.035})`;
      ctx.fillRect(MX - 24, bandY, CW + 48, 120);
      rows.forEach((r, i) => {
        const a = appear(p, i, 0.07, 0.13, 0.06);
        const dx = (1 - easeOut(a)) * -60;
        const y = rowYs[i];
        ctx.globalAlpha = a;
        ctx.drawImage(r.panel.c, MX + dx, y);
        // active-row glow: nearest row to the sweep band
        const active = clamp01(1 - Math.abs(y + r.h / 2 - (bandY + 60)) / (r.h * 1.1));
        if (active > 0.02) {
          ctx.fillStyle = `rgba(94,234,212,${0.10 * active})`;
          roundRect(ctx, MX + dx + 2, y + 2, CW - 4, r.h - 4, 16);
          ctx.fill();
        }
        const ty = y + (r.h - (r.main.h + (r.sub ? r.sub.h + 6 : 0))) / 2;
        ctx.drawImage(r.main.c, MX + 44 + dx, ty);
        if (r.sub) ctx.drawImage(r.sub.c, MX + 44 + dx, ty + r.main.h + 6);
        // index tag
        ctx.fillStyle = `rgba(94,234,212,${0.35 + active * 0.65})`;
        ctx.font = `bold 26px ${T.mono}`;
        ctx.textBaseline = 'top';
        ctx.fillText(String(i + 1).padStart(2, '0'), MX + CW - 76 + dx, y + 16);
        ctx.globalAlpha = 1;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- flow
function buildFlow(kicker: string, title: string, steps: (string | { label: string; sub?: string })[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.gold);
  const cap = caption ? captionSprite(caption) : null;
  const labels = steps.map((s) => (typeof s === 'string' ? { label: s } : s));
  const n = labels.length;
  const gap = 46;
  const nodeW = (CW - gap * (n - 1)) / n;
  const nodeH = 216;
  const nodes = labels.map((s) => {
    const panel = panelSprite({ w: nodeW, h: nodeH, accent: T.gold });
    const tx = textSprite(s.label, { font: `bold 28px ${T.font}`, color: T.text, maxWidth: nodeW - 56, lineHeight: 38, align: 'center', pad: 2 });
    const sub = s.sub ? textSprite(s.sub, { font: F_SMALL, color: T.dim, maxWidth: nodeW - 56, lineHeight: 36, align: 'center', pad: 2 }) : null;
    return { panel, tx, sub };
  });
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const y = BODY_TOP + 78;
      // connector spine with marching dashes
      const lineA = easeOut(clamp01((p - 0.05) / 0.2));
      ctx.save();
      ctx.globalAlpha = lineA;
      ctx.strokeStyle = T.gold;
      ctx.lineWidth = 5;
      ctx.setLineDash([26, 20]);
      ctx.lineDashOffset = -t * 90;
      ctx.beginPath();
      ctx.moveTo(MX, y + nodeH / 2);
      ctx.lineTo(MX + CW * lineA, y + nodeH / 2);
      ctx.stroke();
      ctx.restore();
      // traveling packets along the spine
      for (let k = 0; k < n * 2; k++) {
        const q = (t * 0.16 + k / (n * 2)) % 1;
        const px = MX + q * CW * lineA;
        const pr = 7 + lv.pump * 5;
        ctx.fillStyle = 'rgba(251,191,36,0.25)';
        ctx.beginPath(); ctx.arc(px, y + nodeH / 2, pr * 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath(); ctx.arc(px, y + nodeH / 2, pr, 0, Math.PI * 2); ctx.fill();
      }
      nodes.forEach((nd, i) => {
        const e = appear(p, i, 0.08, 0.14, 0.08);
        const sc = 0.6 + 0.4 * easeOutBack(e);
        const x = MX + i * (nodeW + gap);
        const w = nodeW * sc; const h = nodeH * sc;
        const dx = x + (nodeW - w) / 2; const dy = y + (nodeH - h) / 2;
        ctx.globalAlpha = e;
        ctx.drawImage(nd.panel.c, dx, dy, w, h);
        // step number
        ctx.fillStyle = T.gold;
        ctx.font = `bold 30px ${T.mono}`;
        ctx.textBaseline = 'top';
        ctx.fillText(`0${i + 1}`, dx + 24, dy + 14);
        const th = nd.tx.h + (nd.sub ? nd.sub.h : 0);
        const ty = dy + (h - th) / 2 + 8;
        const tw = nd.tx.w * sc;
        ctx.drawImage(nd.tx.c, dx + (w - tw) / 2, ty, tw, nd.tx.h * sc);
        if (nd.sub) {
          const sw = nd.sub.w * sc;
          ctx.drawImage(nd.sub.c, dx + (w - sw) / 2, ty + nd.tx.h * sc, sw, nd.sub.h * sc);
        }
        ctx.globalAlpha = 1;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- compare
function buildCompare(kicker: string, title: string, left: { head: string; items: string[] }, right: { head: string; items: string[] }, caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.violet);
  const cap = caption ? captionSprite(caption) : null;
  const pw = (CW - 120) / 2;
  const ph = BODY_BOTTOM - BODY_TOP - 6;
  const mkCol = (col: { head: string; items: string[] }, tone: string) => ({
    panel: panelSprite({ w: pw, h: ph, accent: tone, accentW: 8 }),
    head: textSprite(col.head, { font: `bold 36px ${T.font}`, color: tone, maxWidth: pw - 90, lineHeight: 48, pad: 2 }),
    items: col.items.map((it) => textSprite('▸  ' + it, { font: `31px ${T.font}`, color: T.text, maxWidth: pw - 110, lineHeight: 44, pad: 2 })),
  });
  const L = mkCol(left, T.accent);
  const R = mkCol(right, T.gold);
  const vs = diamondSprite(120, 'rgba(167,139,250,0.16)', T.violet);
  const vsT = textSprite('VS', { font: `bold 40px ${T.font}`, color: '#DDD6FE', pad: 2 });
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const drawCol = (c: typeof L, x: number, idx0: number) => {
        const a = appear(p, idx0, 0.06, 0.12, 0.06);
        const dy = (1 - easeOut(a)) * 40;
        ctx.globalAlpha = a;
        ctx.drawImage(c.panel.c, x, BODY_TOP + dy);
        ctx.drawImage(c.head.c, x + 40, BODY_TOP + 26 + dy);
        let iy = BODY_TOP + 26 + c.head.h + 18 + dy;
        c.items.forEach((it, j) => {
          const ia = appear(p, idx0 + 1 + j, 0.06, 0.12, 0.10);
          ctx.globalAlpha = a * ia;
          ctx.drawImage(it.c, x + 44, iy);
          iy += it.h + 14;
        });
        ctx.globalAlpha = 1;
      };
      drawCol(L, MX, 0);
      drawCol(R, MX + pw + 120, 1);
      // rotating VS badge + pulsing divider
      const cx = MX + pw + 60;
      const cy = BODY_TOP + ph / 2;
      ctx.save();
      ctx.globalAlpha = appear(p, 2, 0.06, 0.12, 0.08);
      ctx.strokeStyle = `rgba(167,139,250,${0.25 + lv.pump * 0.25})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 14]);
      ctx.lineDashOffset = t * 40;
      ctx.beginPath(); ctx.moveTo(cx, BODY_TOP + 10); ctx.lineTo(cx, BODY_BOTTOM - 10); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy + Math.sin(t * 1.4) * 8);
      ctx.rotate(t * 0.5);
      ctx.globalAlpha = 0.95;
      ctx.drawImage(vs.c, -60, -60);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = appear(p, 2, 0.06, 0.12, 0.08);
      ctx.drawImage(vsT.c, cx - vsT.w / 2, cy + Math.sin(t * 1.4) * 8 - vsT.h / 2);
      ctx.restore();
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- table
function buildTable(kicker: string, title: string, headers: string[], rows: string[][], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title);
  const cap = caption ? captionSprite(caption) : null;
  const weights = headers.length === 3 ? [0.44, 0.24, 0.32] : headers.map(() => 1 / headers.length);
  const colX: number[] = [];
  { let acc = 0; for (const w of weights) { colX.push(acc); acc += w; } }
  const rowH = Math.min(104, (BODY_BOTTOM - BODY_TOP - 76) / rows.length);
  const hPanel = panelSprite({ w: CW, h: 70, fill: 'rgba(94,234,212,0.08)', border: T.accentMid });
  const hCells = headers.map((h) => textSprite(h.toUpperCase(), { font: `bold 28px ${T.font}`, color: T.accent, pad: 2 }));
  const body = rows.map((r) => r.map((cell, j) => textSprite(cell, {
    font: j === 0 ? `bold 31px ${T.font}` : `30px ${T.font}`,
    color: j === 0 ? T.text : (j === 1 && headers.length === 3 ? T.gold : T.dim),
    maxWidth: weights[j] * CW - 70, lineHeight: 40, pad: 2,
  })));
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const a0 = appear(p, 0, 0.05, 0.10, 0.04);
      ctx.globalAlpha = a0;
      ctx.drawImage(hPanel.c, MX, BODY_TOP);
      hCells.forEach((hc, j) => ctx.drawImage(hc.c, MX + colX[j] * CW + 30, BODY_TOP + (70 - hc.h) / 2));
      ctx.globalAlpha = 1;
      // looping row highlight (sweeps the table continuously)
      const loopP = (t / Math.max(dur * 0.9, 1)) % 1;
      const bandY = BODY_TOP + 76 + loopP * (rows.length * rowH + 40) - 20;
      ctx.fillStyle = `rgba(94,234,212,${0.05 + lv.pump * 0.03})`;
      ctx.fillRect(MX - 16, bandY, CW + 32, rowH);
      rows.forEach((_, i) => {
        const a = appear(p, i, 0.05, 0.10, 0.08);
        const dx = (1 - easeOut(a)) * -40;
        const y = BODY_TOP + 76 + i * rowH;
        ctx.globalAlpha = a;
        if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(148,184,255,0.045)';
          ctx.fillRect(MX + dx, y, CW, rowH - 6);
        }
        ctx.strokeStyle = 'rgba(148,184,255,0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(MX + dx, y + rowH - 6); ctx.lineTo(MX + dx + CW, y + rowH - 6); ctx.stroke();
        body[i].forEach((cell, j) => {
          ctx.drawImage(cell.c, MX + colX[j] * CW + 30 + dx, y + (rowH - 6 - cell.h) / 2);
        });
        ctx.globalAlpha = 1;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- stats (with count-up)
function parseCountUp(value: string): { num: number; suffix: string; decimals: number } | null {
  const m = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  return { num: Number(m[1]), suffix: m[2], decimals: (m[1].split('.')[1] ?? '').length };
}

function buildStats(kicker: string, title: string, stats: { value: string; label: string }[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.gold);
  const cap = caption ? captionSprite(caption) : null;
  const n = stats.length;
  const gap = 36;
  const cardW = (CW - gap * (n - 1)) / n;
  const cardH = 330;
  const cards = stats.map((s) => ({
    panel: panelSprite({ w: cardW, h: cardH, accent: T.gold }),
    label: textSprite(s.label, { font: `30px ${T.font}`, color: T.dim, maxWidth: cardW - 70, lineHeight: 42, align: 'center', pad: 2 }),
    up: parseCountUp(s.value),
    raw: s.value,
  }));
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const y = BODY_TOP + 60;
      cards.forEach((cd, i) => {
        const a = appear(p, i, 0.07, 0.13, 0.06);
        const dy = (1 - easeOut(a)) * 50;
        const x = MX + i * (cardW + gap);
        ctx.globalAlpha = a;
        ctx.drawImage(cd.panel.c, x, y + dy);
        // sequenced glow: each card lights up in turn, looping
        const seq = ((t / dur) * n * 1.5 + (n - i)) % n;
        const glow = clamp01(1 - Math.abs(seq - 0.5) * 1.6);
        if (glow > 0.02) {
          ctx.fillStyle = `rgba(251,191,36,${0.10 * glow})`;
          roundRect(ctx, x + 2, y + dy + 2, cardW - 4, cardH - 4, 16);
          ctx.fill();
        }
        // count-up value, redrawn per frame
        let text = cd.raw;
        if (cd.up) {
          const q = easeOut(clamp01((p - 0.08 - i * 0.05) / 0.35));
          text = (cd.up.num * q).toFixed(cd.up.decimals) + cd.up.suffix;
        }
        ctx.fillStyle = T.gold;
        ctx.font = `bold ${cd.raw.length > 6 ? 64 : 84}px ${T.font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(text, x + cardW / 2, y + dy + 52);
        ctx.textAlign = 'left';
        ctx.drawImage(cd.label.c, x + (cardW - cd.label.w) / 2, y + dy + 190);
        // animated top sweep
        const sx = x + ((t * 200 + i * 300) % (cardW + 200)) - 100;
        ctx.fillStyle = `rgba(251,191,36,${0.25 + lv.pump * 0.3})`;
        ctx.fillRect(sx, y + dy + 6, 90, 5);
        ctx.globalAlpha = 1;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- diagram (animated packets)
interface EdgeGeom { x1: number; y1: number; x2: number; y2: number; label?: Sprite }
function anchor(cx: number, cy: number, w: number, h: number, tx: number, ty: number): [number, number] {
  const dx = tx - cx; const dy = ty - cy;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return [cx, cy];
  const len = Math.hypot(dx, dy);
  const nx = dx / len; const ny = dy / len;
  const t = Math.min(Math.abs(nx) > 1e-6 ? w / 2 / Math.abs(nx) : 1e9, Math.abs(ny) > 1e-6 ? h / 2 / Math.abs(ny) : 1e9);
  return [cx + nx * t, cy + ny * t];
}

const TONE = { accent: T.accent, warn: T.gold, violet: T.violet, plain: 'rgba(148,184,255,0.35)' } as const;

function buildDiagram(kicker: string, title: string, nodes: DiagNode[], edges: { from: string; to: string; label?: string; dashed?: boolean }[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title);
  const cap = caption ? captionSprite(caption) : null;
  const SX = MX; const SY = BODY_TOP + 16; const SW = CW; const SH = BODY_BOTTOM - SY;
  const built = nodes.map((nd) => {
    const cx = SX + nd.x * SW; const cy = SY + nd.y * SH;
    const floating = nd.w <= 0;
    const w = floating ? 0 : nd.w; const h = floating ? 0 : nd.h;
    const tone = TONE[nd.tone ?? 'plain'];
    const label = textSprite(nd.label, { font: `bold 28px ${T.font}`, color: nd.tone === 'plain' ? T.text : tone, maxWidth: Math.max(w - 80, 260), lineHeight: 37, align: 'center', pad: 4 });
    const panel = floating ? null : panelSprite({ w, h, accent: nd.tone === 'plain' ? undefined : tone });
    return { nd, cx, cy, w, h, tone, label, panel, floating };
  });
  const byId = new Map(built.map((b) => [b.nd.id, b]));
  const geoms: (EdgeGeom & { dashed?: boolean })[] = edges.map((e) => {
    const A = byId.get(e.from)!; const B = byId.get(e.to)!;
    const [x1, y1] = anchor(A.cx, A.cy, Math.max(A.w, 80), Math.max(A.h, 60), B.cx, B.cy);
    const [x2, y2] = anchor(B.cx, B.cy, Math.max(B.w, 80), Math.max(B.h, 60), A.cx, A.cy);
    return { x1, y1, x2, y2, label: e.label ? pillSprite(e.label, `24px ${T.mono}`, T.dim, 'rgba(6,10,22,0.85)', 'rgba(148,184,255,0.25)') : undefined, dashed: e.dashed };
  });
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      // edges (draw-on + marching dashes + packets)
      geoms.forEach((g, i) => {
        const grow = easeOut(clamp01((p - 0.10 - i * 0.02) / 0.25));
        if (grow <= 0) return;
        const ex = g.x1 + (g.x2 - g.x1) * grow;
        const ey = g.y1 + (g.y2 - g.y1) * grow;
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = g.dashed ? 'rgba(148,184,255,0.55)' : T.accent;
        ctx.lineWidth = g.dashed ? 3 : 4;
        ctx.setLineDash(g.dashed ? [12, 12] : [30, 18]);
        ctx.lineDashOffset = -t * (g.dashed ? 40 : 80);
        ctx.beginPath(); ctx.moveTo(g.x1, g.y1); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.restore();
        // arrow head
        if (grow > 0.95) {
          const ang = Math.atan2(g.y2 - g.y1, g.x2 - g.x1);
          ctx.save();
          ctx.translate(g.x2, g.y2); ctx.rotate(ang);
          ctx.fillStyle = g.dashed ? 'rgba(148,184,255,0.8)' : T.accent;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, -8); ctx.lineTo(-16, 8); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        // flowing packets (2 per edge)
        for (let k = 0; k < 2; k++) {
          const q = (t * 0.45 + i * 0.23 + k * 0.5) % 1;
          if (q > grow) continue;
          const px = g.x1 + (g.x2 - g.x1) * q;
          const py = g.y1 + (g.y2 - g.y1) * q;
          const pr = 7.5 + lv.pump * 5;
          ctx.fillStyle = 'rgba(94,234,212,0.28)';
          ctx.beginPath(); ctx.arc(px, py, pr * 2.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#A7F3D0';
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        }
        if (g.label && grow > 0.9) {
          const mx = (g.x1 + g.x2) / 2; const my = (g.y1 + g.y2) / 2;
          ctx.drawImage(g.label.c, mx - g.label.w / 2, my - g.label.h - 12 + Math.sin(t * 2 + i) * 3);
        }
      });
      // nodes pop in with stagger; accent nodes breathe with the music
      built.forEach((b, i) => {
        const e = appear(p, i, 0.05, 0.12, 0.05);
        if (e <= 0) return;
        const sc = 0.5 + 0.5 * easeOutBack(e);
        ctx.globalAlpha = e;
        if (!b.floating && b.panel) {
          const w = b.w * sc; const h = b.h * sc;
          const x = b.cx - w / 2; const y = b.cy - h / 2;
          if (b.nd.tone && b.nd.tone !== 'plain') {
            ctx.fillStyle = b.tone === T.accent ? `rgba(94,234,212,${0.10 + lv.pump * 0.14})` : `rgba(251,191,36,${0.10 + lv.pump * 0.14})`;
            roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 22);
            ctx.fill();
          }
          ctx.drawImage(b.panel.c, x, y, w, h);
          const fit = Math.min(1, (b.w - 56) / b.label.w, (b.h - 26) / b.label.h);
          const lw = b.label.w * sc * fit; const lh = b.label.h * sc * fit;
          ctx.drawImage(b.label.c, b.cx - lw / 2, b.cy - lh / 2, lw, lh);
        } else {
          const s = 0.7 + 0.3 * e;
          ctx.drawImage(b.label.c, b.cx - (b.label.w * s) / 2, b.cy - (b.label.h * s) / 2, b.label.w * s, b.label.h * s);
        }
        ctx.globalAlpha = 1;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- code (typewriter)
function buildCode(kicker: string, title: string, code: string[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.accent);
  const cap = caption ? captionSprite(caption) : null;
  const padTop = 76;
  const lineH = Math.min(44, (BODY_BOTTOM - BODY_TOP - padTop - 26) / code.length);
  const panel = panelSprite({ w: CW, h: code.length * lineH + padTop + 26, fill: T.codeBg });
  const totalChars = code.reduce((s, l) => s + l.length, 0);
  // keyword tinting: pre-split each line into segments (keyword vs plain)
  const KW = new Set(['def', 'return', 'if', 'else', 'for', 'in', 'not', 'class', 'self', 'len', 'if', 'while', 'import', 'from', 'True', 'False', 'None']);
  const segs = code.map((line) => {
    const out: { text: string; color: string }[] = [];
    const parts = line.split(/(\s+|[():=+\-*/.,<>[\]{}])/g).filter((x) => x !== '');
    for (const part of parts) {
      if (KW.has(part)) out.push({ text: part, color: T.violet });
      else if (/^\d+$/.test(part)) out.push({ text: part, color: T.gold });
      else if (part.startsWith('#') || part.startsWith('//')) out.push({ text: part, color: T.faint });
      else if (/^[A-Z_]+$/.test(part) && part.length > 1) out.push({ text: part, color: T.accent });
      else out.push({ text: part, color: '#DCE6FA' });
    }
    return out;
  });
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const a = appear(p, 0, 0.05, 0.12, 0.03);
      const dy = (1 - easeOut(a)) * 40;
      const py = BODY_TOP + dy;
      ctx.globalAlpha = a;
      ctx.drawImage(panel.c, MX, py);
      // traffic lights + filename
      const dots: [string, number][] = [['#F87171', 0], ['#FBBF24', 1], ['#34D399', 2]];
      for (const [col, i] of dots) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(MX + 44 + i * 34, py + 40, 10, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = T.faint;
      ctx.font = `26px ${T.mono}`;
      ctx.textBaseline = 'top';
      ctx.fillText(kicker.toLowerCase().replace(/[^a-z]+/g, '_') + '.py', MX + 160, py + 26);
      ctx.strokeStyle = 'rgba(148,184,255,0.14)';
      ctx.beginPath(); ctx.moveTo(MX + 20, py + 66); ctx.lineTo(MX + CW - 20, py + 66); ctx.stroke();
      // typewriter: chars revealed over the middle 70% of the scene
      const shown = Math.floor(easeInOut(clamp01((p - 0.10) / 0.70)) * totalChars);
      let budget = shown;
      let caretX = MX + 100; let caretY = py + padTop; let caretSet = false;
      code.forEach((line, li) => {
        const y = py + padTop + li * lineH;
        // line number
        ctx.fillStyle = 'rgba(94,107,140,0.6)';
        ctx.font = `26px ${T.mono}`;
        ctx.textBaseline = 'top';
        ctx.fillText(String(li + 1).padStart(2, ' '), MX + 36, y + 4);
        ctx.font = F_CODE;
        let x = MX + 100;
        const take = Math.max(0, Math.min(budget, line.length));
        budget -= take;
        let rem = take;
        const commented = line.trimStart().startsWith('#');
        for (const sg of segs[li]) {
          if (rem <= 0) break;
          const tk = sg.text.slice(0, rem);
          ctx.fillStyle = commented ? T.faint : sg.color;
          ctx.fillText(tk, x, y);
          x += ctx.measureText(tk).width;
          rem -= tk.length;
        }
        if (!caretSet && budget <= 0) { caretX = x; caretY = y; caretSet = true; }
      });
      // blinking caret
      if (Math.floor(t * 2.4) % 2 === 0 && p < 0.92) {
        ctx.fillStyle = T.accent;
        ctx.fillRect(caretX + 4, caretY + 2, 16, 34);
      }
      // scanline sweep
      const sy = py + ((t * 120) % (panel.h - 40)) + 20;
      ctx.fillStyle = `rgba(94,234,212,${0.04 + lv.pump * 0.03})`;
      ctx.fillRect(MX + 8, sy, CW - 16, 26);
      ctx.globalAlpha = 1;
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- timeline
function buildTimelineScene(kicker: string, title: string, items: { when: string; what: string }[], dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.accent);
  const rows = items.map((it) => ({
    when: pillSprite(it.when, `bold 28px ${T.font}`, T.accent, T.accentSoft, T.accentMid),
    what: textSprite(it.what, { font: F_BODY, color: T.text, maxWidth: CW - 560, lineHeight: 48, pad: 2 }),
  }));
  const rowH = Math.min(150, (BODY_BOTTOM - BODY_TOP) / items.length);
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const railX = MX + 24;
      // rail grows with progress
      const railH = (items.length * rowH - 20) * easeOut(clamp01(p / 0.25));
      ctx.strokeStyle = 'rgba(94,234,212,0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(railX, BODY_TOP); ctx.lineTo(railX, BODY_TOP + railH); ctx.stroke();
      // traveling progress orb
      const oy = BODY_TOP + easeInOut(clamp01((p - 0.1) / 0.8)) * (items.length * rowH - 20);
      const or_ = 10 + lv.pump * 8;
      ctx.fillStyle = 'rgba(94,234,212,0.25)';
      ctx.beginPath(); ctx.arc(railX, oy, or_ * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#A7F3D0';
      ctx.beginPath(); ctx.arc(railX, oy, or_, 0, Math.PI * 2); ctx.fill();
      rows.forEach((r, i) => {
        const a = appear(p, i, 0.08, 0.14, 0.08);
        const dx = (1 - easeOut(a)) * -50;
        const y = BODY_TOP + i * rowH;
        ctx.globalAlpha = a;
        // node dot (lights when the orb passes)
        const lit = clamp01(1 - Math.abs(y + 30 - oy) / 90);
        ctx.fillStyle = lit > 0.5 ? T.accent : 'rgba(94,234,212,0.4)';
        ctx.beginPath(); ctx.arc(railX, y + 30, 8 + lit * 5, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(r.when.c, MX + 70 + dx, y);
        ctx.drawImage(r.what.c, MX + 70 + r.when.w + 30 + dx, y - 4);
        ctx.globalAlpha = 1;
      });
    },
  };
}

// ---------------------------------------------------------------- metric
function buildMetric(kicker: string, title: string, big: string, points: string[], caption: string | undefined, dur: number): BuiltScene {
  const head = buildHeader(kicker, title, T.gold);
  const cap = caption ? captionSprite(caption) : null;
  const bigS = textSprite(big, { font: `bold 200px ${T.font}`, color: T.gold, pad: 8 });
  const pts = points.map((pt) => textSprite('▸  ' + pt, { font: `32px ${T.font}`, color: T.text, maxWidth: CW - bigS.w - 220, lineHeight: 46, pad: 2 }));
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      head.draw(ctx, t, lv, dur);
      const a = appear(p, 0, 0.05, 0.12, 0.05);
      const bx = MX + 40; const by = BODY_TOP + 60;
      // expanding rings behind the number (looping)
      for (let k = 0; k < 3; k++) {
        const q = ((t * 0.35 + k / 3) % 1);
        ctx.strokeStyle = `rgba(251,191,36,${0.30 * (1 - q)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bx + bigS.w / 2, by + bigS.h / 2, 60 + q * 300, 0, Math.PI * 2);
        ctx.stroke();
      }
      const sc = 0.7 + 0.3 * easeOutBack(a);
      ctx.globalAlpha = a;
      const w = bigS.w * sc; const h = bigS.h * sc;
      ctx.drawImage(bigS.c, bx + (bigS.w - w) / 2, by + Math.sin(t * 1.2) * 6, w, h);
      ctx.globalAlpha = 1;
      let iy = BODY_TOP + 60;
      pts.forEach((pt, i) => {
        const ia = appear(p, i + 1, 0.07, 0.13, 0.10);
        const dx = (1 - easeOut(ia)) * -40;
        ctx.globalAlpha = ia;
        ctx.drawImage(pt.c, MX + bigS.w + 160 + dx, iy);
        ctx.globalAlpha = 1;
        iy += pt.h + 26;
      });
      if (cap) drawCaption(ctx, cap, t, dur);
    },
  };
}

// ---------------------------------------------------------------- close
function buildClose(title: string, lines: string[], dur: number): BuiltScene {
  const kick = pillSprite('THE ULTIMATE MASTERCLASS · COMPLETE', F_KICKER, T.accent, 'rgba(8,14,28,0.72)', T.accent);
  const ts = textSprite(title, { font: `bold 76px ${T.font}`, color: T.text, maxWidth: CW - 100, lineHeight: 104, align: 'center', pad: 8 });
  const ls = lines.map((l) => textSprite(l, { font: `31px ${T.font}`, color: T.dim, maxWidth: CW - 200, lineHeight: 46, align: 'center', pad: 2 }));
  return {
    dur,
    draw(ctx, t, lv) {
      const p = t / dur;
      // breathing rings
      for (let k = 0; k < 4; k++) {
        const q = ((t * 0.25 + k / 4) % 1);
        ctx.strokeStyle = `rgba(94,234,212,${0.22 * (1 - q)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 40, 120 + q * 520, 0, Math.PI * 2);
        ctx.stroke();
      }
      const zoom = 1 + p * 0.03;
      drawSprite(ctx, kick, W / 2 - kick.w / 2, 250, appear(p, 0, 0.05, 0.12));
      const a = appear(p, 1, 0.05, 0.12, 0.04);
      ctx.globalAlpha = a;
      const w = ts.w * zoom; const h = ts.h * zoom;
      ctx.drawImage(ts.c, W / 2 - w / 2, 360 - h / 2 + 60, w, h);
      ctx.globalAlpha = 1;
      let y = 360 + h / 2 + 110;
      ls.forEach((l, i) => {
        drawSprite(ctx, l, W / 2 - l.w / 2, y, appear(p, i + 2, 0.05, 0.12, 0.08));
        y += l.h + 22;
      });
      void lv;
    },
  };
}

// ---------------------------------------------------------------- dispatch
export function buildScene(spec: SceneSpec, _actIdx: number, durOverride?: number): BuiltScene {
  void _actIdx;
  const d = (x: SceneSpec): number => durOverride ?? (x as { dur: number }).dur;
  switch (spec.kind) {
    case 'chapter': return buildChapter(spec.part, spec.title, spec.contents, d(spec));
    case 'quote': return buildQuote(spec.text, spec.attrib, d(spec));
    case 'bullets': return buildBullets(spec.kicker, spec.title, spec.bullets, spec.caption, d(spec));
    case 'flow': return buildFlow(spec.kicker, spec.title, spec.steps, spec.caption, d(spec));
    case 'compare': return buildCompare(spec.kicker, spec.title, spec.left, spec.right, spec.caption, d(spec));
    case 'table': return buildTable(spec.kicker, spec.title, spec.headers, spec.rows, spec.caption, d(spec));
    case 'stats': return buildStats(spec.kicker, spec.title, spec.stats, spec.caption, d(spec));
    case 'diagram': return buildDiagram(spec.kicker, spec.title, spec.nodes, spec.edges, spec.caption, d(spec));
    case 'code': return buildCode(spec.kicker, spec.title, spec.code, spec.caption, d(spec));
    case 'timeline': return buildTimelineScene(spec.kicker, spec.title, spec.items, d(spec));
    case 'metric': return buildMetric(spec.kicker, spec.title, spec.big, spec.points, spec.caption, d(spec));
    case 'close': return buildClose(spec.title, spec.lines, d(spec));
  }
}
