import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { T, W, H, rnd, clamp01, easeInOut } from './theme.js';

/**
 * CONTINUOUS MOTION LAYER
 *
 * Every frame of the film draws this layer, so *every second* contains
 * animation: drifting particle field, flowing data packets on lanes,
 * aurora glows on slow Lissajous paths, a sweeping scan band, a marquee
 * ticker of primer facts, and an animated progress bar.
 *
 * All motion is a pure function of absolute time `t` (seconds), so any
 * two frames drawn at different times differ — verifiable per second.
 */

/* ------------------------------- base canvas ------------------------------ */

let bg: Canvas | null = null;

/** Static base: gradient + grid + concentric corner arcs (drawn once). */
export function background(): Canvas {
  if (bg) return bg;
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W * 0.35, H);
  g.addColorStop(0, T.bgTop);
  g.addColorStop(1, T.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Faint engineering grid.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  // Concentric arcs, top-right — a quiet "radar" motif.
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.05)';
  ctx.lineWidth = 1.5;
  for (let r = 180; r <= 720; r += 130) {
    ctx.beginPath();
    ctx.arc(W - 120, 90, r, Math.PI * 0.35, Math.PI * 0.85);
    ctx.stroke();
  }
  bg = c;
  return c;
}

/* -------------------------------- particles ------------------------------- */

interface Particle {
  x0: number;
  y0: number;
  vx: number;
  r: number;
  phase: number;
  hue: 0 | 1 | 2; // accent | violet | amber
}

const PARTICLES: Particle[] = (() => {
  const out: Particle[] = [];
  for (let i = 0; i < 150; i++) {
    out.push({
      x0: rnd(i * 3 + 1) * (W + 120),
      y0: rnd(i * 3 + 2) * H,
      vx: 6 + rnd(i * 3 + 3) * 22, // px per second
      r: 1 + rnd(i * 7 + 5) * 2.2,
      phase: rnd(i * 11 + 9) * Math.PI * 2,
      hue: (i % 11 === 0 ? 1 : i % 17 === 0 ? 2 : 0) as 0 | 1 | 2,
    });
  }
  return out;
})();

const PARTICLE_COLORS = ['94, 234, 212', '167, 139, 250', '251, 191, 36'];

/* ------------------------------- data lanes ------------------------------- */

interface Lane {
  y: number;
  speed: number; // px/s
  gap: number; // px between packets
  phase: number;
}

const LANES: Lane[] = [
  { y: 168, speed: 130, gap: 340, phase: 0 },
  { y: 344, speed: -95, gap: 420, phase: 120 },
  { y: 560, speed: 165, gap: 380, phase: 260 },
  { y: 776, speed: -120, gap: 460, phase: 70 },
  { y: 944, speed: 105, gap: 500, phase: 310 },
];

/* ------------------------------- aurora glows ----------------------------- */

const GLOWS = [
  { cx: 0.78, cy: 0.18, r: 640, color: '94, 234, 212', amp: 90, spd: 0.11, ph: 0.0, a: 0.075 },
  { cx: 0.14, cy: 0.84, r: 560, color: '56, 120, 255', amp: 70, spd: 0.09, ph: 2.1, a: 0.06 },
  { cx: 0.5, cy: 0.5, r: 720, color: '167, 139, 250', amp: 160, spd: 0.07, ph: 4.2, a: 0.045 },
];

/* ------------------------------ motion layers ----------------------------- */

/** Aurora glows + drifting particles + flowing data packets. */
export function motionLayer(ctx: SKRSContext2D, t: number): void {
  // 1. Aurora glows on Lissajous paths (additive).
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const g of GLOWS) {
    const cx = g.cx * W + Math.sin(t * g.spd * Math.PI * 2 + g.ph) * g.amp;
    const cy = g.cy * H + Math.cos(t * g.spd * Math.PI * 1.6 + g.ph) * g.amp * 0.7;
    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, g.r);
    grad.addColorStop(0, `rgba(${g.color}, ${g.a})`);
    grad.addColorStop(1, `rgba(${g.color}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  // 2. Data lanes with flowing packets (the "traffic" of the system).
  for (const lane of LANES) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, lane.y + 0.5);
    ctx.lineTo(W, lane.y + 0.5);
    ctx.stroke();
    const dir = Math.sign(lane.speed);
    const span = W + 160;
    for (let x = lane.phase; x < span; x += lane.gap) {
      let px = (((x + t * lane.speed) % span) + span) % span - 80;
      if (dir < 0) px = W - px;
      // Packet head + fading tail.
      const tail = 34 * dir;
      const grad = ctx.createLinearGradient(px, lane.y, px - tail, lane.y);
      grad.addColorStop(0, 'rgba(94, 234, 212, 0.55)');
      grad.addColorStop(1, 'rgba(94, 234, 212, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, lane.y);
      ctx.lineTo(px - tail, lane.y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(148, 255, 235, 0.9)';
      ctx.beginPath();
      ctx.arc(px, lane.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Drifting, twinkling particle field.
  ctx.save();
  for (let i = 0; i < PARTICLES.length; i++) {
    const p = PARTICLES[i];
    const x = ((p.x0 + t * p.vx) % (W + 80)) - 40;
    const y = p.y0 + Math.sin(t * 0.6 + p.phase) * 14;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.7 + p.phase * 3));
    ctx.fillStyle = `rgba(${PARTICLE_COLORS[p.hue]}, ${(0.10 + 0.16 * tw).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Slow scan band sweeping across (filmic light leak).
  const bandX = (((t % 9) / 9) * (W + 500)) - 250;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const band = ctx.createLinearGradient(bandX - 160, 0, bandX + 160, H);
  band.addColorStop(0, 'rgba(94, 234, 212, 0)');
  band.addColorStop(0.5, 'rgba(94, 234, 212, 0.030)');
  band.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Soft corner vignette that ever so slightly breathes. */
export function vignette(ctx: SKRSContext2D, t: number): void {
  const a = 0.30 + 0.03 * Math.sin(t * 0.5);
  const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  grad.addColorStop(0, 'rgba(2, 4, 10, 0)');
  grad.addColorStop(1, `rgba(2, 4, 10, ${a.toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

/* --------------------------------- ticker --------------------------------- */

export const TICKER_FACTS = [
  '1M DAU ≈ 10–15 avg QPS · peak ×3–5',
  'p99 latency is your SLA — design for the tail',
  'Cache invalidation: one of the two hard problems',
  'CAP: under partition you choose consistency or availability',
  'Read-heavy → replicas + cache · write-heavy → shard + queue',
  'Async first: queue the slow path, keep the hot path thin',
  'Every dependency can fail — timeout, retry with budget, idempotent',
  '99.9% = 8h 46m downtime/year · 99.99% = 52m',
  'SQL joins vs NoSQL denormalization: you pick which cost you pay',
  'Shard by the access pattern, not by the table',
  'Idempotency keys make retries safe',
  'SLI measures · SLO promises · SLA has penalties',
  'Back pressure beats buffer bloat',
  'Denormalize when reads dominate and joins hurt',
  'A 10× load spike is a design input, not an incident',
  'Everything fails all the time — design for it',
  'The fastest request is the one you never make',
  'Horizontal scaling shifts the problem to coordination',
];

let tickerWidth = -1;
let tickerText = '';

export function ticker(ctx: SKRSContext2D, t: number): void {
  if (tickerWidth < 0) {
    tickerText = TICKER_FACTS.join('     ◆     ');
    ctx.save();
    ctx.font = `500 21px ${T.mono}`;
    tickerWidth = ctx.measureText(tickerText).width;
    ctx.restore();
  }
  const speed = 85; // px/s — never stops, never repeats within a second
  const span = tickerWidth + 160;
  const offset = (t * speed) % span;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.font = `500 21px ${T.mono}`;
  ctx.fillStyle = T.dim;
  ctx.textAlign = 'left';
  ctx.fillText(tickerText, W - offset, 34);
  ctx.fillText(tickerText, W - offset + span, 34);
  ctx.restore();

  // Top hairline that shimmers.
  ctx.save();
  const hl = ctx.createLinearGradient(0, 0, W, 0);
  const p = (t * 0.12) % 1;
  hl.addColorStop(Math.max(0, p - 0.2), 'rgba(94, 234, 212, 0.05)');
  hl.addColorStop(p, 'rgba(94, 234, 212, 0.55)');
  hl.addColorStop(Math.min(1, p + 0.2), 'rgba(94, 234, 212, 0.05)');
  ctx.fillStyle = hl;
  ctx.fillRect(0, 46, W, 2);
  ctx.restore();
}

/* ------------------------------ progress bar ------------------------------ */

export function progressBar(ctx: SKRSContext2D, progress: number, t: number): void {
  const y = H - 7;
  const filled = Math.max(4, W * clamp01(progress));
  // Track.
  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.fillRect(0, y, W, 7);
  // Fill with scrolling diagonal stripes (continuous motion).
  const grad = ctx.createLinearGradient(0, 0, filled, 0);
  grad.addColorStop(0, 'rgba(94, 234, 212, 0.75)');
  grad.addColorStop(1, 'rgba(94, 234, 212, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, filled, 7);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y, filled, 7);
  ctx.clip();
  ctx.strokeStyle = 'rgba(7, 11, 22, 0.35)';
  ctx.lineWidth = 5;
  const shift = (t * 46) % 24;
  for (let x = -24 + shift; x < filled + 24; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + 8, y - 1);
    ctx.stroke();
  }
  ctx.restore();
  // Glowing head.
  const headPulse = 0.6 + 0.4 * Math.sin(t * 4.2);
  const head = ctx.createRadialGradient(filled, y + 3, 0, filled, y + 3, 26 * headPulse + 8);
  head.addColorStop(0, 'rgba(148, 255, 235, 0.85)');
  head.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = head;
  ctx.fillRect(filled - 40, y - 24, 80, 54);
  ctx.restore();
}

/**
 * Chrome drawn OVER scene content: breathing vignette, marquee ticker,
 * animated progress bar. Call after the scene renderer each frame.
 */
export function overlayChrome(
  ctx: SKRSContext2D,
  t: number,
  progress: number,
): void {
  vignette(ctx, t);
  ticker(ctx, t);
  progressBar(ctx, progress, t);
}

export { easeInOut };
