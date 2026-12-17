/**
 * Ultimate Masterclass soundtrack — a deterministic, continuously evolving
 * ambient/electronic score synthesized in pure TypeScript (no samples, no
 * external assets). It plays from the first frame to the last frame.
 *
 * Arrangement per act: detuned pad (chord per 4 bars) + sub bass + pentatonic
 * pluck arp with dotted-8th echo + soft kick/hat/snare whose density follows
 * the act's `energy` + risers into act boundaries + film-level fade in/out.
 *
 * `levelAt()` exposes the same musical clock to the visuals so the picture
 * pulses WITH the music (kick pump, beat phase, act energy).
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import { SR } from './theme.js';
import { ACTS, actStartTimes } from './curriculum.js';
import { buildTimeline } from './timeline.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const BPM = 92;
export const SPB = 60 / BPM; // seconds per beat
export const BAR = 4 * SPB;
export const CHORD_DUR = 4 * BAR; // one chord per 4 bars (~10.4s)
const A1 = 55; // bass reference

const st = (semi: number): number => A1 * Math.pow(2, semi / 12);

// Wavetables
const WT = 2048;
const SIN = new Float32Array(WT); const SAW = new Float32Array(WT); const TRI = new Float32Array(WT);
for (let i = 0; i < WT; i++) {
  const p = (i / WT) * Math.PI * 2;
  SIN[i] = Math.sin(p);
  SAW[i] = 2 * (i / WT) - 1;
  TRI[i] = 4 * Math.abs((i / WT) - 0.5) - 1;
}
function osc(table: Float32Array, phase: number): number {
  const x = (phase - Math.floor(phase)) * WT;
  const i0 = Math.floor(x) % WT; const i1 = (i0 + 1) % WT; const f = x - Math.floor(x);
  return table[i0] * (1 - f) + table[i1] * f;
}

// Deterministic noise (loopable texture + percussion source).
const NOISE_LEN = SR * 2;
const NOISE = new Float32Array(NOISE_LEN);
{
  let a = 0xC0FFEE;
  for (let i = 0; i < NOISE_LEN; i++) {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    NOISE[i] = (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  }
}

/** Chord quality per degree of the act progression (i – VI – III – VII). */
const QUALITY = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7]];

interface ActPlan {
  actIdx: number; energy: number; roots: number[]; startGlobal: number; dur: number; isFirst: boolean; isLast: boolean;
}

export function actPlans(): ActPlan[] {
  const starts = actStartTimes();
  return ACTS.map((a, i) => ({
    actIdx: i, energy: a.energy, roots: a.roots,
    startGlobal: starts[i], dur: buildTimeline(a).total,
    isFirst: i === 0, isLast: i === ACTS.length - 1,
  }));
}

export function filmDuration(): number {
  const plans = actPlans();
  const last = plans[plans.length - 1];
  return last.startGlobal + last.dur;
}

/** Musical state for visuals: kick pump 0..1, beat phase 0..1, act energy, riser 0..1. */
export function levelAt(tGlobal: number): { pump: number; beat: number; energy: number; riser: number } {
  const plans = actPlans();
  let p = plans[0];
  for (const q of plans) if (tGlobal >= q.startGlobal) p = q;
  const t = tGlobal - p.startGlobal;
  const beatFloat = t / SPB;
  const beatInBar = Math.floor(beatFloat) % 4;
  const frac = beatFloat - Math.floor(beatFloat);
  const fourFloor = p.energy >= 0.7;
  const kickNow = beatInBar === 0 || (fourFloor && beatInBar <= 3) || (!fourFloor && beatInBar === 2);
  void kickNow;
  // Time since most recent kick.
  const beatsPerKick = fourFloor ? 1 : 2;
  const beatIdx = Math.floor(beatFloat);
  const lastKickBeat = Math.floor(beatIdx / beatsPerKick) * beatsPerKick;
  const sinceKick = Math.max(0, (beatFloat - lastKickBeat) * SPB + frac * 0); // seconds
  const pump = Math.exp(-sinceKick * 7) * (0.45 + 0.55 * p.energy);
  const riser = p.isLast ? 0 : Math.max(0, (t - (p.dur - 4)) / 4);
  return { pump, beat: beatFloat % 1, energy: p.energy, riser };
}

interface Voice { f: number; ph: number; g: number; table: Float32Array }

class ActSynth {
  pad: Voice[] = [];
  lp = 0; lp2 = 0; // one-pole lowpass memories (pad bus, L/R-ish mono pair)
  delay: Float32Array;
  dPos = 0;
  noisePos = 0;
  hpMem = 0; // hat highpass approx memory
  plan: ActPlan;
  filmDur: number;

  constructor(plan: ActPlan) {
    this.plan = plan;
    const dLen = Math.floor(SR * SPB * 0.75);
    this.delay = new Float32Array(dLen);
    this.noisePos = (plan.actIdx * 1234567) % NOISE_LEN;
    const ps = actPlans();
    const last = ps[ps.length - 1];
    this.filmDur = last.startGlobal + last.dur;
  }

  /** Rebuild pad voices when the chord changes. */
  setChord(degree: number): void {
    const root = this.plan.roots[degree % this.plan.roots.length];
    const q = QUALITY[degree % QUALITY.length];
    this.pad = [];
    for (const iv of q) {
      const f = st(root + 12 + iv); // pad register around A2–A3
      for (const cents of [-5, 4]) {
        this.pad.push({ f: f * Math.pow(2, cents / 1200), ph: Math.random(), g: 0.028, table: SAW });
      }
    }
  }

  renderChunk(t0: number, n: number, out: Float32Array, outOff: number): void {
    const p = this.plan;
    const dLen = this.delay.length;
    for (let i = 0; i < n; i++) {
      const t = t0 + i / SR;
      const beatFloat = t / SPB;
      const beatIdx = Math.floor(beatFloat);
      const beatInBar = ((beatIdx % 4) + 4) % 4;
      const barIdx = Math.floor(beatIdx / 4);
      const chordIdx = Math.floor(t / CHORD_DUR);
      const chordPos = (t - chordIdx * CHORD_DUR) / CHORD_DUR; // 0..1

      // Chord crossfade breathing (dip-and-swell at boundaries).
      const edge = Math.min(chordPos, 1 - chordPos) * CHORD_DUR; // seconds from edge
      const breathe = 0.55 + 0.45 * Math.min(1, edge / 1.6);

      // Sidechain pump from kick grid.
      const fourFloor = p.energy >= 0.7;
      const beatsPerKick = fourFloor ? 1 : 2;
      const lastKickBeat = Math.floor(beatIdx / beatsPerKick) * beatsPerKick;
      const sinceKick = Math.max(0, beatFloat - lastKickBeat) * SPB;
      const pump = 1 - 0.38 * Math.exp(-sinceKick * 6.5) * (0.4 + 0.6 * p.energy);

      if (this.pad.length === 0) this.setChord(chordIdx);
      // Detect chord change cheaply: rebuild when degree differs from current voicing marker.
      const curDeg = chordIdx;
      if ((this as any)._deg !== curDeg) { (this as any)._deg = curDeg; this.setChord(curDeg); }

      // --- Pad bus ---
      let pad = 0;
      for (const v of this.pad) { v.ph += v.f / SR; pad += osc(v.table, v.ph) * v.g; }
      // Slow filter LFO 0.05Hz + energy.
      const cutoff = 500 + 1400 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.05 * t + p.actIdx)) * (0.5 + 0.5 * p.energy);
      const a = Math.exp((-2 * Math.PI * cutoff) / SR);
      this.lp = this.lp * a + pad * (1 - a);
      const padOut = this.lp * breathe * pump * 2.4;

      // --- Bass: root on beat 1, fifth on beat 3, octave hops when driving ---
      const root = p.roots[Math.floor(chordIdx) % p.roots.length];
      const inBar = beatFloat - barIdx * 4; // 0..4
      let bassTarget = 0; let bassF = st(root - 12);
      if (inBar < 1.6) { bassTarget = Math.exp(-(inBar * SPB) * 2.2); bassF = st(root - 12); }
      else if (inBar >= 2 && inBar < 3.0) { bassTarget = Math.exp(-((inBar - 2) * SPB) * 3.2) * 0.8; bassF = st(root - 12 + 7); }
      else if (p.energy >= 0.8 && inBar >= 3 && inBar < 3.5) { bassTarget = Math.exp(-((inBar - 3) * SPB) * 4) * 0.6; bassF = st(root - 12 + 12); }
      (this as any)._bph = (((this as any)._bph ?? 0) + bassF / SR) % 1;
      const bass = (osc(SIN, (this as any)._bph) * 0.5 + osc(TRI, (this as any)._bph * 2) * 0.12) * bassTarget * pump * (0.5 + 0.5 * p.energy);

      // --- Arp pluck: 8ths from chord tones ---
      const eighth = Math.floor(beatFloat * 2);
      const eighthFrac = beatFloat * 2 - eighth;
      const q = QUALITY[Math.floor(chordIdx) % QUALITY.length];
      const arpSeq = [0, 1, 2, 1, 0, 2, 1, 2];
      const arpIv = q[arpSeq[((eighth % 8) + 8) % 8] % q.length] + 24;
      const arpF = st(root + arpIv);
      (this as any)._aph = (((this as any)._aph ?? 0) + arpF / SR) % 1;
      const arpEnv = Math.exp(-eighthFrac * (SPB / 2) * 14);
      const arpDry = osc(TRI, (this as any)._aph) * arpEnv * 0.11 * (0.35 + 0.65 * p.energy);
      // dotted-8th echo w/ feedback
      const dOut = this.delay[this.dPos];
      this.delay[this.dPos] = arpDry + dOut * 0.42;
      this.dPos = (this.dPos + 1) % dLen;
      const arp = arpDry * 0.8 + dOut * 0.5;

      // --- Drums ---
      let drums = 0;
      const tauKick = sinceKick;
      if (tauKick < 0.5) {
        const kf = 42 + (110 - 42) * Math.exp(-tauKick * 30);
        (this as any)._kph = (((this as any)._kph ?? 0) + kf / SR) % 1;
        drums += osc(SIN, (this as any)._kph) * Math.exp(-tauKick * 16) * (0.55 + 0.35 * p.energy);
      }
      // snare on 2 & 4 when driving
      if (p.energy >= 0.75) {
        const tb = (beatIdx % 2 === 1) ? (beatFloat - beatIdx) * SPB : 99; // snare on beats 2 & 4
        if (tb < 0.3) {
          const nz = NOISE[(this.noisePos + i * 7) % NOISE_LEN];
          drums += (nz * 0.5 + osc(TRI, beatFloat * 7.3) * 0.2) * Math.exp(-tb * 26) * 0.32;
        }
      }
      // hats on offbeat 8ths + shaker 16ths
      const off = (beatFloat * 2) % 2; // 0..2; offbeat when in [1,2)
      if (off >= 1) {
        const th = (off - 1) * (SPB / 2);
        if (th < 0.12) {
          const nz = NOISE[(this.noisePos + i * 13 + 999) % NOISE_LEN];
          this.hpMem = this.hpMem * 0.94 + nz * 0.06;
          drums += (nz - this.hpMem) * Math.exp(-th * 70) * 0.10 * (0.4 + 0.6 * p.energy);
        }
      }
      const s16 = (beatFloat * 4) % 1;
      if (s16 * SPB / 4 < 0.03 && p.energy >= 0.6) {
        drums += NOISE[(this.noisePos + i * 3 + 5555) % NOISE_LEN] * 0.02 * p.energy;
      }

      // --- Texture bed ---
      const tex = NOISE[(this.noisePos + i) % NOISE_LEN] * 0.012 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.07 * t));

      // --- Risers / booms at act edges ---
      let edgeFx = 0;
      if (!p.isLast && t > p.dur - 4) {
        const r = (t - (p.dur - 4)) / 4; // 0..1
        const nz = NOISE[(this.noisePos + i * 5 + 31337) % NOISE_LEN];
        edgeFx += nz * r * r * 0.10 + Math.sin(2 * Math.PI * (200 + 600 * r) * t) * r * r * 0.03;
      }
      if (!p.isFirst && t < 2.5) {
        edgeFx += Math.sin(2 * Math.PI * 55 * t) * Math.exp(-t * 2.2) * 0.25;
      }

      // --- Mix + film fades + master ---
      let m = padOut * 0.9 + bass * 0.9 + arp * 0.8 + drums + tex + edgeFx;
      const tG = p.startGlobal + t;
      const FD = this.filmDur;
      if (p.isFirst && tG < 2.5) m *= tG / 2.5;
      if (p.isLast && tG > FD - 5) m *= Math.max(0, (FD - tG) / 5);
      m = Math.tanh(m * 1.15) * 0.62;

      // Stereo: pad wide, arp modulated, drums/bass center.
      const wob = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.11 * t + chordIdx);
      const l = m * (0.94 + 0.06 * wob) + arp * 0.05 * wob;
      const r = m * (0.94 + 0.06 * (1 - wob)) + arp * 0.05 * (1 - wob);
      out[outOff + i * 2] = l;
      out[outOff + i * 2 + 1] = r;
    }
    this.noisePos = (this.noisePos + n) % NOISE_LEN;
  }
}

/** Render one act's soundtrack (or a time range of it) to M4A (AAC 320k). */
export async function renderActAudio(actId: number, outFile: string): Promise<string> {
  const plans = actPlans();
  const plan = plans.find((x) => x.actIdx === actId - 1);
  if (!plan) throw new Error(`unknown act ${actId}`);
  return renderActAudioRange(actId, 0, plan.dur, outFile);
}

export async function renderActAudioRange(actId: number, t0: number, t1: number, outFile: string): Promise<string> {
  const plans = actPlans();
  const plan = plans.find((x) => x.actIdx === actId - 1);
  if (!plan) throw new Error(`unknown act ${actId}`);
  mkdirSync(dirname(outFile), { recursive: true });
  const totalSamples = Math.round((t1 - t0) * SR);
  console.log(`[audio act ${actId}] ${t0.toFixed(1)}s–${t1.toFixed(1)}s (${(t1 - t0).toFixed(1)}s) -> ${outFile}`);
  const proc = spawn(ffmpegPath.path, [
    '-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', 'pipe:0',
    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', outFile,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d.toString(); });
  const err = new Promise<never>((_, rej) => {
    proc.on('error', rej);
    proc.on('close', (code) => { if (code !== 0) rej(new Error(`ffmpeg audio exited ${code}\n${stderr}`)); });
  });
  const synth = new ActSynth(plan);
  const CH = SR * 4; // 4s chunks
  const buf = new Float32Array(CH * 2);
  let done = 0;
  const rangeDur = t1 - t0;
  const wall0 = Date.now();
  const finished = new Promise<void>((res, rej) => {
    proc.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg audio exited ${code}\n${stderr}`))));
  });
  try {
    while (done < totalSamples) {
      const n = Math.min(CH, totalSamples - done);
      synth.renderChunk(t0 + done / SR, n, buf, 0);
      const bytes = Buffer.from(buf.buffer, 0, n * 2 * 4);
      const ok = proc.stdin.write(bytes);
      if (!ok) await new Promise<void>((r) => proc.stdin.once('drain', () => r()));
      done += n;
      if (Math.floor(done / SR) % 30 === 0 && done < totalSamples) {
        const el = (Date.now() - wall0) / 1000;
        console.log(`[audio act ${actId}] ${(done / SR).toFixed(0)}s/${rangeDur.toFixed(0)}s (${((done / totalSamples) * 100).toFixed(0)}%) ${(done / SR / Math.max(el, 0.1)).toFixed(1)}x realtime`);
      }
    }
    proc.stdin.end();
    await Promise.race([finished, err]);
  } catch (e) {
    proc.kill();
    throw e;
  }
  console.log(`[audio act ${actId}] done: ${outFile}`);
  return outFile;
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('/soundtrack.ts') ?? false;
if (isMain) {
  const args = process.argv.slice(2);
  const get = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const outDir = resolve(__dirname, '..', 'out');
  (async () => {
    if (args.includes('--all')) {
      for (const a of ACTS) await renderActAudio(a.id, resolve(outDir, `audio-act-${String(a.id).padStart(2, '0')}.m4a`));
    } else if (get('--range')) {
      const id = Number(get('--range'));
      const r0 = Number(get('--t0') ?? 0); const r1 = Number(get('--t1'));
      await renderActAudioRange(id, r0, r1, get('--out') ?? resolve(outDir, `audio-act-${id}-range.m4a`));
    } else if (get('--act')) {
      const id = Number(get('--act'));
      await renderActAudio(id, get('--out') ?? resolve(outDir, `audio-act-${String(id).padStart(2, '0')}.m4a`));
    } else if (args.includes('--film')) {
      console.log(`film duration: ${filmDuration().toFixed(1)}s (${(filmDuration() / 60).toFixed(1)} min)`);
      for (const p of actPlans()) console.log(`act ${p.actIdx + 1}: start=${p.startGlobal.toFixed(1)} dur=${p.dur.toFixed(1)} energy=${p.energy}`);
    } else {
      console.log('usage: tsx src/soundtrack.ts [--act N [--out f] | --all | --film]');
    }
  })().catch((e) => { console.error(e); process.exit(1); });
}
