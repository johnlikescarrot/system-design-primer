/**
 * Ambient background engine — layered, always-moving visuals rendered beneath
 * every scene: aurora blobs, drifting particles, scrolling grid, music-synced
 * equalizer rails, film grain, and vignette. All motion is a pure function of
 * time (deterministic per frame, no inter-frame state).
 */
import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { T, W, H, rng, pulse, type Ctx } from './theme.js';

export interface MusicLevel { pump: number; beat: number; energy: number; riser: number }

let baseGrad: Canvas | null = null;
let vignette: Canvas | null = null;
let blobTeal: Canvas | null = null;
let blobViolet: Canvas | null = null;
let blobGold: Canvas | null = null;
let dotSprite: Canvas | null = null;
const grainTiles: Canvas[] = [];

function cv(w: number, h: number): { c: Canvas; x: SKRSContext2D } {
  const c = new Canvas(w, h);
  return { c, x: c.getContext('2d') };
}

function radialSprite(size: number, stops: [number, string][]): Canvas {
  const { c, x } = cv(size, size);
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}

export function initBackground(): void {
  if (baseGrad) return;
  {
    const { c, x } = cv(W, H);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.bgTop); g.addColorStop(0.45, T.bgMid); g.addColorStop(1, T.bgBottom);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    baseGrad = c;
  }
  {
    const { c, x } = cv(W, H);
    const g = x.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(2,4,10,0.55)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    vignette = c;
  }
  blobTeal = radialSprite(512, [[0, 'rgba(94,234,212,0.55)'], [0.4, 'rgba(94,234,212,0.18)'], [1, 'rgba(94,234,212,0)']]);
  blobViolet = radialSprite(512, [[0, 'rgba(167,139,250,0.50)'], [0.4, 'rgba(167,139,250,0.16)'], [1, 'rgba(167,139,250,0)']]);
  blobGold = radialSprite(512, [[0, 'rgba(251,191,36,0.42)'], [0.4, 'rgba(251,191,36,0.13)'], [1, 'rgba(251,191,36,0)']]);
  dotSprite = radialSprite(64, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(190,242,255,0.7)'], [1, 'rgba(190,242,255,0)']]);
  // Animated film grain: 8 tiles of monochrome noise.
  const R = rng(1337);
  for (let k = 0; k < 8; k++) {
    const gw = 480; const gh = 270;
    const { c, x } = cv(gw, gh);
    const img = x.createImageData(gw, gh);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(R() * 255);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = Number(process.env.UM_GRAIN ?? 10);
    }
    x.putImageData(img, 0, 0);
    grainTiles.push(c);
  }
}

// Particle field: fixed seeds, drift + wrap, twinkle.
interface P { x: number; y: number; vx: number; vy: number; s: number; ph: number; sp: number }
const PARTICLES: P[] = [];
{
  const R = rng(4242);
  for (let i = 0; i < 120; i++) {
    PARTICLES.push({
      x: R() * W, y: R() * H,
      vx: (R() - 0.35) * 26, vy: (R() - 0.55) * 18,
      s: 2 + R() * 7, ph: R(), sp: 0.25 + R() * 0.8,
    });
  }
}

const ACT_WASH = ['rgba(94,234,212,0.050)', 'rgba(94,234,212,0.045)', 'rgba(125,211,252,0.050)', 'rgba(167,139,250,0.052)', 'rgba(167,139,250,0.048)', 'rgba(251,191,36,0.042)', 'rgba(251,113,133,0.040)', 'rgba(94,234,212,0.055)'];

/**
 * Draw the full animated background. `t` = seconds within the act (continuous),
 * `frame` = global frame index (for grain stepping), `lv` = music level.
 */
export function drawBackground(ctx: Ctx, t: number, frame: number, lv: MusicLevel, actIdx: number): void {
  initBackground();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.drawImage(baseGrad!, 0, 0);

  // Act color wash.
  ctx.fillStyle = ACT_WASH[actIdx % ACT_WASH.length];
  ctx.fillRect(0, 0, W, H);

  // Aurora blobs — slow Lissajous orbits, breathing with the kick pump.
  ctx.globalCompositeOperation = 'lighter';
  const pump = 1 + lv.pump * 0.35;
  const blobs: [Canvas, number, number, number, number, number][] = [
    [blobTeal!, 0.5 + 0.34 * Math.sin(t * 0.11), 0.5 + 0.30 * Math.cos(t * 0.083), 1500 * pump, 1100 * pump, 0.50],
    [blobViolet!, 0.5 + 0.36 * Math.cos(t * 0.071 + 2), 0.5 + 0.32 * Math.sin(t * 0.093 + 1), 1650, 1200, 0.42],
    [blobGold!, 0.5 + 0.30 * Math.sin(t * 0.053 + 4), 0.5 + 0.28 * Math.cos(t * 0.061 + 3), 1100 * (2 - pump * 0.5), 900, 0.34 + lv.energy * 0.12],
  ];
  for (const [img, fx, fy, w, h, a] of blobs) {
    ctx.globalAlpha = a;
    ctx.drawImage(img, fx * W - w / 2, fy * H - h / 2, w, h);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  // Scrolling perspective grid (faint).
  ctx.strokeStyle = 'rgba(148,184,255,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const gxOff = (t * 12) % 96;
  for (let x = -96 + gxOff; x < W + 96; x += 96) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  const gyOff = (t * 8) % 96;
  for (let y = -96 + gyOff; y < H + 96; y += 96) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();

  // Horizon glow line sweeping vertically very slowly.
  const hy = H * (0.5 + 0.42 * Math.sin(t * 0.05));
  const hg = ctx.createLinearGradient(0, hy - 60, 0, hy + 60);
  hg.addColorStop(0, 'rgba(94,234,212,0)');
  hg.addColorStop(0.5, `rgba(94,234,212,${0.05 + lv.pump * 0.05})`);
  hg.addColorStop(1, 'rgba(94,234,212,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, hy - 60, W, 120);

  // Particles.
  for (const p of PARTICLES) {
    let x = (p.x + p.vx * t) % (W + 80); if (x < -40) x += W + 80;
    let y = (p.y + p.vy * t) % (H + 80); if (y < -40) y += H + 80;
    const tw = 0.25 + 0.75 * pulse(p.ph + t * 0.12 * p.sp);
    ctx.globalAlpha = tw * 0.5;
    const s = p.s * (1 + lv.pump * 0.3);
    ctx.drawImage(dotSprite!, x - s / 2, y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;

  // Equalizer rails (left + right edges), driven by music clock + per-bar phase.
  const BARS = 40; const bw = 6; const gap = 5;
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < BARS; i++) {
      const ph = i / BARS;
      const env = Math.sin(ph * Math.PI); // taper top/bottom
      const h = (6 + 64 * env * (0.25 + 0.75 * pulse(ph * 3 + t * (0.6 + lv.energy * 0.9)) * (0.35 + 0.65 * (0.4 + lv.pump)))) * (0.7 + lv.energy * 0.6);
      const y = H * 0.5 - (BARS * (bw + gap)) / 2 + i * (bw + gap);
      // NOTE: vertical rails → bars grow horizontally; draw as small vertical stack with width=h
      const x = side === 0 ? 34 : W - 34 - h;
      const g = 0.35 + 0.65 * (h / 70);
      ctx.fillStyle = side === 0 ? `rgba(94,234,212,${0.10 + g * 0.20})` : `rgba(167,139,250,${0.10 + g * 0.20})`;
      ctx.fillRect(x, y, h, bw);
    }
  }

  // Vignette.
  ctx.drawImage(vignette!, 0, 0);

  // Cinematic shine sweep: a soft diagonal light band crossing the frame
  // every 9 seconds — guarantees full-frame motion in every scene tail.
  {
    const period = 9;
    const q = (t % period) / period;
    const sx = q * (W + 700) - 350 + H * 0.18;
    ctx.save();
    ctx.translate(sx, H / 2);
    ctx.rotate(-0.32);
    const g = ctx.createLinearGradient(-150, 0, 150, 0);
    const a = 0.055 + lv.pump * 0.02;
    g.addColorStop(0, 'rgba(200,240,255,0)');
    g.addColorStop(0.5, `rgba(200,240,255,${a})`);
    g.addColorStop(1, 'rgba(200,240,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-150, -H, 300, H * 2);
    ctx.restore();
  }

  // Animated film grain (tile + offset step every frame).
  const tile = grainTiles[frame % grainTiles.length];
  const ox = ((frame * 173) % 160) - 80;
  const oy = ((frame * 281) % 90) - 45;
  ctx.globalAlpha = 0.55;
  ctx.drawImage(tile, ox, oy, W + 160, H + 90);
  ctx.globalAlpha = 1;
}
