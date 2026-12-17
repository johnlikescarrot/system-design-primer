/**
 * Continuous motion layer — the Definitive Edition's core guarantee.
 *
 * Every animated element in the film is a *pure function of time*:
 * `f(sceneIndex, t)` with a seeded PRNG. The same frame is produced on
 * every run, at any seek position, in the offline canvas renderer and in
 * any OpenDesign/HyperFrames host that seeks the same timeline. This is
 * what makes "animation in EVERY second" verifiable rather than hoped for:
 * entrances finish within ~3 s of each scene, but the elements below move
 * in every frame for the whole scene:
 *
 * - a drifting, twinkling particle field behind the content (whole-frame
 *   motion even on the quietest text scene),
 * - three soft glow orbs on slow sinusoidal paths,
 * - packets of light travelling repeatedly along diagram/flow edges,
 * - a highlight band that keeps circulating through table rows, code
 *   lines, timeline nodes, bullets and diagram nodes,
 * - a blinking code caret, a rotating chapter ring, a shimmering title
 *   underline and a progress bar that advances every frame.
 */
import type { SKRSContext2D } from '@napi-rs/canvas';
import { Canvas } from '@napi-rs/canvas';
import { T, W, H, clamp01 } from './theme.js';

/** Deterministic PRNG (mulberry32). Same seed => same sequence, always. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Global motion-strength multiplier (default 1). The complete-film verifier
 * samples at a different phase than per-part verification; a part whose
 * sampled seconds dip under the static threshold in the concatenated file
 * can be re-rendered with --motion-boost 1.4 (recorded in its manifest)
 * rather than weakening the acceptance bar. */
let motionBoost = 1;
export function setMotionBoost(x: number): void { motionBoost = Math.max(0.5, Math.min(2, x)); }
export function getMotionBoost(): number { return motionBoost; }

/** Smooth 0..1 oscillation. */
export function pulse(t: number, freq: number, phase = 0): number {
  return 0.5 + 0.5 * Math.sin(2 * Math.PI * freq * t + phase);
}

/** Sawtooth 0..1 that loops every `period` seconds (for travelling highlights). */
export function sweep(t: number, period: number, phase = 0): number {
  return ((t / period + phase) % 1 + 1) % 1;
}

export interface Particle {
  x0: number; y0: number;
  vx: number; vy: number;
  r: number;
  phase: number;
  freq: number;
  warm: boolean;
}

/** Particle field for a scene: seeded by scene index, so it is stable per scene. */
export function particlesForScene(sceneIndex: number, count = 90): Particle[] {
  const rnd = mulberry32(0x5eed + sceneIndex * 7919);
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x0: rnd() * W,
      y0: rnd() * H,
      vx: 22 + rnd() * 38,          // px/s — clearly visible at 1 fps sampling
      vy: (rnd() - 0.35) * 20,      // px/s, mostly drifting right/down
      r: 1.2 + rnd() * 2.2,
      phase: rnd() * Math.PI * 2,
      freq: 0.3 + rnd() * 0.9,      // twinkle rate Hz
      warm: rnd() < 0.18,
    });
  }
  return out;
}

const particleCache = new Map<number, Particle[]>();
export function cachedParticles(sceneIndex: number): Particle[] {
  let p = particleCache.get(sceneIndex);
  if (!p) { p = particlesForScene(sceneIndex); particleCache.set(sceneIndex, p); }
  return p;
}

/** Draw the drifting particle field (call after background, before panels). */
export function drawParticles(ctx: SKRSContext2D, sceneIndex: number, t: number): void {
  const parts = cachedParticles(sceneIndex);
  ctx.save();
  for (const p of parts) {
    const x = (((p.x0 + p.vx * t) % W) + W) % W;
    const y = (((p.y0 + p.vy * t) % H) + H) % H;
    const a = Math.min(1, (0.22 + 0.5 * pulse(t, p.freq, p.phase)) * motionBoost);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.warm ? '#FCD9A8' : T.accent;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------- glow orbs ------------------------------- */

let orbSprite: Canvas | null = null;
function getOrb(): Canvas {
  if (orbSprite) return orbSprite;
  const S = 540;
  const c = new Canvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(94,234,212,0.27)');
  g.addColorStop(0.55, 'rgba(94,234,212,0.10)');
  g.addColorStop(1, 'rgba(94,234,212,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  orbSprite = c;
  return c;
}

/** Three soft glow orbs on slow Lissajous paths (pure functions of global time). */
export function drawOrbs(ctx: SKRSContext2D, globalT: number, sceneIndex: number): void {
  const orb = getOrb();
  const S = 540;
  const seeds = [0, 2.1, 4.2];
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ph = seeds[i] + sceneIndex * 0.7;
    const x = W * (0.18 + 0.64 * (0.5 + 0.5 * Math.sin(globalT * 0.13 + ph)));
    const y = H * (0.2 + 0.6 * (0.5 + 0.5 * Math.cos(globalT * 0.09 + ph * 1.7)));
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(globalT * 0.4 + ph);
    ctx.drawImage(orb, x - S / 2, y - S / 2);
  }
  ctx.restore();
}

/* -------------------- sweeping light band + vignette -------------------- */
/**
 * A soft diagonal band of light perpetually sweeps the background, and a
 * vignette gently breathes. Together with the orbs and particles these
 * give a large-area ambient motion that is present in EVERY frame of
 * every scene — including the quietest text scene — at both full
 * resolution and thumbnail scale. Amplitudes are deliberately subtle
 * (a few percent luminance) so reading is never disturbed.
 */
let bandSprite: Canvas | null = null;
function getBand(): Canvas {
  if (bandSprite) return bandSprite;
  const c = new Canvas(760, 1700);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 760, 0);
  g.addColorStop(0, 'rgba(160,255,240,0)');
  g.addColorStop(0.5, 'rgba(160,255,240,0.07)');
  g.addColorStop(1, 'rgba(160,255,240,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 760, 1700);
  bandSprite = c;
  return c;
}

export function drawLightBand(ctx: SKRSContext2D, globalT: number): void {
  const band = getBand();
  const u = sweep(globalT, 7);
  const bx = -1250 + u * (W + 2500);
  ctx.save();
  ctx.globalAlpha = Math.min(1, motionBoost);
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.3);
  ctx.drawImage(band, bx - W / 2 - 380, -850);
  ctx.restore();
}

let vignetteSprite: Canvas | null = null;
function getVignette(): Canvas {
  if (vignetteSprite) return vignetteSprite;
  // Full-resolution sprite: drawn 1:1 every frame (no per-frame scaling cost).
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(W / 2, H / 2, 360, W / 2, H / 2, 1220);
  g.addColorStop(0, 'rgba(2,6,16,0)');
  g.addColorStop(0.72, 'rgba(2,6,16,0.08)');
  g.addColorStop(1, 'rgba(2,6,16,0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  vignetteSprite = c;
  return c;
}

export function drawVignette(ctx: SKRSContext2D, globalT: number): void {
  ctx.save();
  ctx.globalAlpha = Math.min(1, (0.30 + 0.18 * pulse(globalT, 0.21)) * motionBoost);
  ctx.drawImage(getVignette(), 0, 0, W, H);
  ctx.restore();
}

/* ------------------------------ edge packets ------------------------------ */

export interface Pt { x: number; y: number }

/** Point at distance `d` along a polyline path. */
export function pointAlongPath(path: Pt[], d: number): Pt {
  let remaining = d;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (remaining <= len || i === path.length - 2) {
      const f = len === 0 ? 0 : Math.min(1, Math.max(0, remaining / len));
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }
    remaining -= len;
  }
  return path[path.length - 1];
}

export function pathLength(path: Pt[]): number {
  let s = 0;
  for (let i = 0; i < path.length - 1; i++) s += Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
  return s;
}

/**
 * A packet of light travelling along `path`, looping with the given period.
 * `offset` staggers multiple packets on the same edge.
 */
export function packetOnPath(path: Pt[], t: number, period: number, offset = 0): Pt {
  const u = sweep(t, period, offset);
  return pointAlongPath(path, u * pathLength(path));
}

export function drawPacket(ctx: SKRSContext2D, p: Pt, r = 7, alpha = 0.95): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = T.accent;
  ctx.shadowColor = T.accent;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ------------------------- circulating highlight ------------------------- */

/** Index of the currently-highlighted item when a highlight cycles through `n` items. */
export function highlightIndex(t: number, perItemSeconds: number, n: number): number {
  if (n <= 0) return -1;
  return Math.floor(t / perItemSeconds) % n;
}

/** Eased 0..1 entrance for a "sweeping underline" segment position. */
export function underlineSweep(t: number, width: number, period = 4): { x: number; w: number } {
  const u = sweep(t, period);
  const segW = width * 0.38;
  // Triangle wave: segment travels left->right then back, never leaving the line.
  const tri = u < 0.5 ? u * 2 : 2 - u * 2;
  return { x: tri * (width - segW), w: segW };
}

export { clamp01 };
