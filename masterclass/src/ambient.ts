import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { COLORS, H, W, hash, rgba, toneColor } from './theme.js';

/**
 * Continuous ambient layer. This is what makes every single second of the film
 * move: the aurora drifts, the grid translates, the particle field orbits,
 * the scan band sweeps, and the orbit arcs rotate — independent of the beat.
 */

let grid: Canvas | null = null;
let blobs: Canvas[] = [];
let vignette: Canvas | null = null;

function makeGrid(): Canvas {
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const step = 64;
  for (let x = 0; x <= W; x += step) {
    const strong = x % (step * 4) === 0;
    ctx.strokeStyle = strong ? 'rgba(120, 165, 220, 0.075)' : 'rgba(120, 165, 220, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += step) {
    const strong = y % (step * 4) === 0;
    ctx.strokeStyle = strong ? 'rgba(120, 165, 220, 0.075)' : 'rgba(120, 165, 220, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  return c;
}

function makeBlob(color: string): Canvas {
  const size = 720;
  const c = new Canvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, rgba(color, 0.5));
  g.addColorStop(0.35, rgba(color, 0.16));
  g.addColorStop(0.7, rgba(color, 0.03));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function makeVignette(): Canvas {
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.92);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.72, 'rgba(2,5,10,0.28)');
  g.addColorStop(1, 'rgba(2,5,10,0.82)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return c;
}

export function initAmbient(): void {
  if (!grid) grid = makeGrid();
  if (!blobs.length) blobs = [makeBlob(COLORS.mint), makeBlob(COLORS.blue), makeBlob(COLORS.violet)];
  if (!vignette) vignette = makeVignette();
}

export function drawBackground(ctx: SKRSContext2D, t: number, tone?: string): void {
  initAmbient();
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, 0, W, H);

  // Aurora: three drifting radial fields on independent Lissajous paths.
  const drift = [
    { cx: 0.24 + Math.sin(t * 0.07) * 0.1, cy: 0.22 + Math.cos(t * 0.05) * 0.08, scale: 1.5, a: 0.55 },
    { cx: 0.82 + Math.cos(t * 0.045) * 0.07, cy: 0.34 + Math.sin(t * 0.062) * 0.1, scale: 1.35, a: 0.5 },
    { cx: 0.56 + Math.sin(t * 0.033 + 2) * 0.16, cy: 0.92 + Math.cos(t * 0.041) * 0.05, scale: 1.7, a: 0.42 },
  ];
  drift.forEach((d, i) => {
    const blob = blobs[i % blobs.length];
    const size = 720 * d.scale;
    ctx.save();
    ctx.globalAlpha = d.a;
    ctx.translate(d.cx * W - size / 2, d.cy * H - size / 2);
    ctx.drawImage(blob, 0, 0, size, size);
    ctx.restore();
  });

  // Translating blueprint grid.
  const offX = -((t * 15) % 64);
  const offY = -((t * 10) % 64);
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.translate(offX, offY);
  ctx.drawImage(grid!, 0, 0);
  ctx.restore();

  // Horizon: a slow-breathing line of light where the "console" meets the void.
  const hz = H * 0.62;
  const breathe = 0.16 + 0.06 * Math.sin(t * 0.5);
  const g = ctx.createLinearGradient(0, hz - 180, 0, hz + 180);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, rgba(toneColor(tone), breathe));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, hz - 180, W, 360);

  drawParticles(ctx, t, tone);
  drawScan(ctx, t, tone);
  drawSweep(ctx, t, tone);
  drawRibbons(ctx, t, tone);
  ctx.drawImage(vignette!, 0, 0);
}

const COUNT = 220;

export function drawParticles(ctx: SKRSContext2D, t: number, tone?: string): void {
  const accent = toneColor(tone);
  ctx.save();
  for (let i = 0; i < COUNT; i++) {
    const seed = i * 1.618;
    const depth = 0.25 + hash(seed) * 0.75;
    const baseX = hash(seed + 1) * W;
    const baseY = hash(seed + 2) * H;
    const speed = 14 + depth * 34;
    const x = (baseX + t * speed * (0.5 + hash(seed + 3)) * 0.5) % (W + 120);
    const y = (baseY + Math.sin(t * 0.45 * depth + seed) * 54 + t * 9 * depth) % (H + 120);
    const r = 1.1 + depth * 3.2;
    const twinkle = 0.3 + 0.6 * Math.abs(Math.sin(t * (0.8 + depth) + seed));
    ctx.beginPath();
    ctx.arc(x - 60, y - 60, r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 9 === 0 ? rgba(accent, twinkle * 0.9) : `rgba(198, 220, 244, ${twinkle * 0.42})`;
    ctx.fill();
    if (i % 17 === 0) {
      // A handful of larger, slower orbs carry obvious motion across the frame.
      const ox = (hash(seed + 7) * W + t * (8 + hash(seed + 8) * 10)) % (W + 200);
      const oy = H * 0.12 + hash(seed + 9) * H * 0.76 + Math.sin(t * 0.32 + i) * 30;
      ctx.beginPath();
      ctx.arc(ox - 100, oy, 3 + hash(seed + 10) * 4.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(accent, 0.35);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox - 100, oy, 14, 0, Math.PI * 2);
      ctx.fillStyle = rgba(accent, 0.05);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A soft horizontal band that sweeps down the frame every few seconds. */
function drawScan(ctx: SKRSContext2D, t: number, tone?: string): void {
  const period = 7.5;
  const p = (t % period) / period;
  const y = -120 + p * (H + 240);
  const g = ctx.createLinearGradient(0, y - 90, 0, y + 90);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, rgba(toneColor(tone), 0.10));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 90, W, 180);
  ctx.restore();
}

/** A wide diagonal light pass: large-area motion that reads at any scale. */
function drawSweep(ctx: SKRSContext2D, t: number, tone?: string): void {
  const period = 9;
  const p = (t % period) / period;
  const x = -0.4 * W + p * 1.8 * W;
  const g = ctx.createLinearGradient(x - 420, 0, x + 420, H);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.45, rgba(toneColor(tone), 0.075));
  g.addColorStop(0.55, 'rgba(230,245,255,0.035)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Two hairline data ribbons with travelling dashes, top and bottom. */
function drawRibbons(ctx: SKRSContext2D, t: number, tone?: string): void {
  const accent = toneColor(tone);
  ctx.save();
  ctx.lineWidth = 1.6;
  [126, H - 126].forEach((y, row) => {
    const dir = row === 0 ? 1 : -1;
    ctx.setLineDash([2, 26]);
    ctx.lineDashOffset = dir * t * 90;
    ctx.strokeStyle = rgba(accent, 0.24);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  });
  // A packet that runs along the top ribbon and wraps continuously.
  const px = ((t * 260) % (W + 400)) - 200;
  ctx.beginPath();
  ctx.arc(px, 126, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = rgba(accent, 0.8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px, 126, 12, 0, Math.PI * 2);
  ctx.fillStyle = rgba(accent, 0.08);
  ctx.fill();
  ctx.restore();
}

/** Rotating instrument arcs behind the content area. */
export function drawOrbit(ctx: SKRSContext2D, t: number, tone?: string, alpha = 1): void {
  const accent = toneColor(tone);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.globalAlpha = alpha;
  const rings = [
    { r: 520, speed: 0.06, span: 0.8, width: 1.6, a: 0.22 },
    { r: 660, speed: -0.04, span: 1.4, width: 1.4, a: 0.16 },
    { r: 380, speed: 0.09, span: 0.45, width: 2, a: 0.26 },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, t * ring.speed, t * ring.speed + ring.span);
    ctx.strokeStyle = rgba(accent, ring.a);
    ctx.lineWidth = ring.width;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, t * ring.speed + Math.PI, t * ring.speed + Math.PI + ring.span * 0.6);
    ctx.stroke();
  }
  // Tick marks rotate slowly, a mechanical heartbeat.
  const ticks = 72;
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2 + t * 0.02;
    const inner = 700;
    const outer = inner + (i % 6 === 0 ? 16 : 7);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
    ctx.strokeStyle = rgba(accent, i % 6 === 0 ? 0.16 : 0.07);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A compact audio meter. It is decorative, but it is also a reminder that the
 * score is running continuously underneath the whole film.
 */
export function drawAudioMeter(
  ctx: SKRSContext2D,
  t: number,
  x: number,
  y: number,
  bars: number,
  tone?: string,
): void {
  const accent = toneColor(tone);
  ctx.save();
  for (let i = 0; i < bars; i++) {
    const phase = t * 2.4 + i * 0.55;
    const v = 0.20 + 0.8 * Math.abs(Math.sin(phase) * Math.cos(phase * 0.37 + i));
    const h = 4 + v * 26;
    ctx.fillStyle = rgba(accent, 0.25 + v * 0.55);
    ctx.fillRect(x + i * 7, y - h, 3.4, h);
  }
  ctx.restore();
}
