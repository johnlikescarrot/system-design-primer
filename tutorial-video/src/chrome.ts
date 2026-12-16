// Base chrome shared by every scene: background, soft particles, header, footer, progress, captions.
import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import { H, P, W, line, mono, panel, pill, prog, rgba, roundRect, sans, text, tw, ease, clamp } from './lib';

export type Caption = { t: number; text: string };

export function drawBackground(ctx: Ctx, t: number, seedShift = 0) {
  // base gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0A1426');
  g.addColorStop(0.55, P.bg);
  g.addColorStop(1, P.bgDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // two large soft glows drifting slowly
  const gx1 = 1420 + Math.sin(t * 0.11 + seedShift) * 90;
  const gy1 = 200 + Math.cos(t * 0.09 + seedShift * 0.7) * 60;
  const rg1 = ctx.createRadialGradient(gx1, gy1, 20, gx1, gy1, 640);
  rg1.addColorStop(0, rgba(P.cyan, 0.13));
  rg1.addColorStop(1, rgba(P.cyan, 0));
  ctx.fillStyle = rg1;
  ctx.fillRect(0, 0, W, H);

  const gx2 = 240 + Math.cos(t * 0.07 + seedShift * 1.3) * 70;
  const gy2 = 880 + Math.sin(t * 0.1 + seedShift) * 50;
  const rg2 = ctx.createRadialGradient(gx2, gy2, 20, gx2, gy2, 560);
  rg2.addColorStop(0, rgba(P.amber, 0.09));
  rg2.addColorStop(1, rgba(P.amber, 0));
  ctx.fillStyle = rg2;
  ctx.fillRect(0, 0, W, H);

  // faint grid
  ctx.save();
  ctx.strokeStyle = rgba('#FFFFFF', 0.028);
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // drifting particles (deterministic)
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const bx = ((i * 547) % W) + Math.sin(t * 0.3 + i) * 30;
    const speed = 6 + (i % 5) * 4;
    const by = (((i * 331) % H) - t * speed) % H;
    const yy = by < 0 ? by + H : by;
    const a = 0.05 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.7));
    ctx.beginPath();
    ctx.arc(bx, yy, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = rgba(i % 4 === 0 ? P.amber : P.cyan, a);
    ctx.fill();
  }
  ctx.restore();

  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

export type ChromeInfo = {
  section: string;
  index: number; // 1-based scene index
  total: number;
  title: string;
  clock: number;
  runtime: number;
  captions: Caption[];
  t: number;
  sectionT: number; // seconds since this section started (for the section label)
};

export function drawChrome(ctx: Ctx, info: ChromeInfo) {
  const { section, index, total, clock, runtime, captions, t } = info;

  // ---- top bar
  const barY = 52;
  // logo mark: three stacked nodes
  ctx.save();
  const lx = 72;
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(lx + 10, barY - 6, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx + 30, barY - 16, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx + 30, barY + 6, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lx + 15, barY - 9);
  ctx.lineTo(lx + 26, barY - 15);
  ctx.moveTo(lx + 15, barY - 3);
  ctx.lineTo(lx + 26, barY + 5);
  ctx.stroke();
  ctx.restore();

  text(ctx, 'SYSTEM DESIGN PRIMER', lx + 46, barY, {
    font: mono(18, 700),
    color: P.fgDim,
    ls: 2.2,
  });
  text(ctx, '/', lx + 312, barY, { font: mono(18, 500), color: P.fgMute });
  text(ctx, section.toUpperCase(), lx + 336, barY, {
    font: mono(18, 700),
    color: P.amber,
    ls: 2.2,
    maxW: 980,
  });

  // clock: "00:14 / 3:07" right-aligned on one line
  const cmm = Math.floor(clock / 60)
    .toString()
    .padStart(2, '0');
  const css = Math.floor(clock % 60)
    .toString()
    .padStart(2, '0');
  text(ctx, `${cmm}:${css}  /  ${fmtClock(runtime)}`, W - 72, barY, {
    font: mono(18, 700),
    color: P.fgDim,
    align: 'right',
  });

  line(ctx, 72, barY + 20, W - 72, barY + 20, rgba(P.hair2, 0.55), 1.2);

  // ---- caption pill (centered, above footer)
  const cap = activeCaption(captions, t);
  if (cap) {
    const capA = captionAlpha(captions, t);
    if (capA > 0.01) {
      ctx.save();
      ctx.globalAlpha *= capA;
      ctx.font = sans(23, 500);
      const maxW = 1480;
      const words = cap.split(/\s+/);
      const lines: string[] = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width <= maxW) cur = test;
        else {
          if (cur) lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
      const lh = 30;
      const ph = lines.length * lh + 16;
      const py = 1034 - ph;
      roundRect(ctx, W / 2 - 800, py, 1600, ph, 14);
      ctx.fillStyle = 'rgba(4,8,16,0.78)';
      ctx.fill();
      ctx.strokeStyle = rgba(P.hair2, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = P.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((ln, i) => ctx.fillText(ln, W / 2, py + 16 + lh * i + lh / 2 - 2));
      ctx.restore();
    }
  }

  // ---- footer: progress bar + scene counter + attribution
  const fy = H - 42;
  const progW = W - 420;
  // section ticks
  const p = clamp(clock / Math.max(1, runtime));
  roundRect(ctx, 72, fy, progW, 4, 2);
  ctx.fillStyle = rgba(P.hair2, 0.55);
  ctx.fill();
  roundRect(ctx, 72, fy, Math.max(4, progW * p), 4, 2);
  ctx.fillStyle = P.amber;
  ctx.fill();

  text(ctx, `${String(index).padStart(3, '0')} / ${String(total).padStart(3, '0')}`, 72, fy + 28, {
    font: mono(15, 700),
    color: P.fgMute,
    ls: 1.6,
  });
  text(ctx, 'ADAPTED FROM DONNE MARTIN · SYSTEM DESIGN PRIMER · CC BY 4.0', W - 72, fy + 28, {
    font: mono(15, 500),
    color: P.fgMute,
    align: 'right',
    ls: 1.4,
  });
}

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function activeCaption(caps: Caption[], t: number): string {
  let out = '';
  for (const c of caps) {
    if (t >= c.t) out = c.text;
    else break;
  }
  return out;
}

export function captionAlpha(caps: Caption[], t: number): number {
  // find the active caption's start
  let start = -1;
  for (const c of caps) {
    if (t >= c.t) start = c.t;
    else break;
  }
  if (start < 0) return 0;
  return clamp((t - start) / 0.25);
}

/* ---------- scene title block (used by content scenes) ---------- */
export function sceneHeader(
  ctx: Ctx,
  t: number,
  o: {
    kicker?: string;
    title: string;
    deck?: string;
    accent?: string;
    x?: number;
    y?: number;
    size?: number;
    maxW?: number;
    t0?: number;
  }
): number {
  const {
    kicker,
    title,
    deck,
    accent = P.amber,
    x = 100,
    y = 136,
    size = 64,
    maxW = 1640,
    t0 = 0.05,
  } = o;
  let cy = y;
  if (kicker) {
    const a = tw(t, t0, 0.45, 0, 1);
    const sl = tw(t, t0, 0.5, -18, 0, ease.outCubic);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      roundRect(ctx, x + sl, cy - 20, 34, 5, 2.5);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
      text(ctx, kicker.toUpperCase(), x + 48 + sl, cy - 8, {
        font: mono(21, 700),
        color: accent,
        ls: 3,
        alpha: a,
      });
    }
    cy += 44;
  }
  // title (auto-shrink if needed)
  let fs = size;
  ctx.save();
  ctx.font = sans(fs, 700);
  while (ctx.measureText(title).width > maxW && fs > 38) {
    fs -= 2;
    ctx.font = sans(fs, 700);
  }
  ctx.restore();
  const ta = tw(t, t0 + 0.08, 0.5, 0, 1);
  const tsl = tw(t, t0 + 0.08, 0.55, 26, 0, ease.outCubic);
  text(ctx, title, x + tsl, cy + fs * 0.92, {
    font: sans(fs, 700),
    color: P.fg,
    alpha: ta,
    maxW,
  });
  cy += fs * 0.92 + 14;
  if (deck) {
    const da = tw(t, t0 + 0.28, 0.55, 0, 1);
    const dsl = tw(t, t0 + 0.28, 0.55, 18, 0, ease.outCubic);
    const n = text(ctx, deck, x + dsl, cy + 28, {
      font: sans(29, 400),
      color: P.fgDim,
      alpha: da,
      maxW: Math.min(maxW, 1500),
      lh: 1.34,
    });
    cy += 28 + (n ?? 1) * 29 * 1.34 + 6;
  }
  return cy + 14;
}
