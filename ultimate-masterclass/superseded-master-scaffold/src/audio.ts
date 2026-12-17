import { spawn } from 'node:child_process';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';

/**
 * CONTINUOUS BACKGROUND SOUNDTRACK — synthesized from scratch in TypeScript.
 *
 * A generative ambient score: an evolving chord pad (Am9 → Fmaj9 → Cmaj9 →
 * Gmaj9 loop at 80 BPM), sub bass, sparse pluck arpeggios, soft kick/hat
 * pulse, chapter risers + impacts, and scene-start bells. Rendered block by
 * block and piped straight into ffmpeg as 48 kHz stereo s16le → AAC 320k,
 * so the music runs unbroken from the first frame to the last.
 */

const SR = 48000;
const BPM = 80;
const BEAT = 60 / BPM; // 0.75s
const BAR = BEAT * 4; // 3s
const CHORD_DUR = BAR * 2; // 6s
const XF = 1.0; // chord crossfade seconds
const BLOCK = 8192;

function midiHz(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

interface Chord {
  bass: number;
  pad: number[];
}

const PROG: Chord[] = [
  { bass: 45, pad: [57, 60, 64, 67, 71] }, // Am9
  { bass: 41, pad: [53, 57, 60, 64, 67] }, // Fmaj9
  { bass: 36, pad: [60, 64, 67, 71, 74] }, // Cmaj9
  { bass: 43, pad: [55, 59, 62, 66, 69] }, // Gmaj9
];

const ARP_PATTERN = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0];

export interface SoundtrackMarks {
  /** Absolute scene-start times (seconds). */
  scenes: number[];
  /** Absolute chapter-start times (seconds). */
  chapters: number[];
}

function chordAt(t: number): { idx: number; local: number } {
  const slot = Math.floor(t / CHORD_DUR);
  return { idx: ((slot % PROG.length) + PROG.length) % PROG.length, local: t - slot * CHORD_DUR };
}

function chapterAt(t: number, chapters: number[]): number {
  let lo = 0;
  for (let i = 0; i < chapters.length; i++) if (chapters[i] <= t) lo = i;
  return lo;
}

/** Deterministic noise. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export async function renderSoundtrack(
  outFile: string,
  totalSec: number,
  marks: SoundtrackMarks,
): Promise<void> {
  const proc = spawn(ffmpegPath.path, [
    '-y',
    '-f', 's16le', '-ar', String(SR), '-ac', '2',
    '-i', 'pipe:0',
    '-c:a', 'aac', '-b:a', '320k',
    '-movflags', '+faststart',
    outFile,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let stderr = '';
  proc.stderr.on('data', (d) => {
    stderr += d.toString();
    if (stderr.length > 4000) stderr = stderr.slice(-2000);
  });
  const done = new Promise<void>((res, rej) => {
    proc.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg audio exited ${code}\n${stderr}`))));
    proc.on('error', rej);
  });

  const totalSamples = Math.ceil(totalSec * SR);
  const pcm = Buffer.alloc(BLOCK * 2 * 2); // stereo s16
  const L = new Float64Array(BLOCK);
  const R = new Float64Array(BLOCK);

  // One-pole lowpass state for the pad (stereo).
  let lpL = 0;
  let lpR = 0;

  const t0 = Date.now();
  let sample = 0;
  let logAt = 0;

  while (sample < totalSamples) {
    const n = Math.min(BLOCK, totalSamples - sample);
    const blockStart = sample / SR;
    L.fill(0, 0, n);
    R.fill(0, 0, n);

    /* ---------- continuous layers: pad + sub (per sample) ---------- */
    const fc = 750 + 550 * (0.5 + 0.5 * Math.sin((2 * Math.PI * blockStart) / 16)) +
      120 * chapterAt(blockStart, marks.chapters);
    const aLP = 1 - Math.exp((-2 * Math.PI * Math.min(fc, 6000)) / SR);

    for (let i = 0; i < n; i++) {
      const t = blockStart + i / SR;
      const { idx, local } = chordAt(t);
      const prev = (idx + PROG.length - 1) % PROG.length;
      const inXF = local < XF;
      const gCur = inXF ? Math.sin((Math.PI / 2) * (local / XF)) : 1;
      const gPrev = inXF ? Math.cos((Math.PI / 2) * (local / XF)) : 0;

      let pl = 0;
      let pr = 0;
      const emit = (ch: Chord, g: number) => {
        if (g <= 0.001) return;
        for (let k = 0; k < ch.pad.length; k++) {
          const f = midiHz(ch.pad[k]);
          const det = 1 + (k % 2 === 0 ? 0.0012 : -0.0012);
          const ph = k * 1.7;
          const wl = Math.sin(2 * Math.PI * f * det * t + ph);
          const wr = Math.sin(2 * Math.PI * f * (2 - det) * t + ph + 0.35);
          const hl = wl * 0.62 + Math.sin(4 * Math.PI * f * det * t + ph + 0.5) * 0.24 +
            Math.sin(6 * Math.PI * f * det * t + ph + 1.1) * 0.09;
          const hr = wr * 0.62 + Math.sin(4 * Math.PI * f * (2 - det) * t + ph + 0.8) * 0.24 +
            Math.sin(6 * Math.PI * f * (2 - det) * t + ph + 1.4) * 0.09;
          pl += hl * g;
          pr += hr * g;
        }
      };
      emit(PROG[idx], gCur * 0.15);
      if (gPrev > 0) emit(PROG[prev], gPrev * 0.15);

      // Slow-moving lowpass on the pad stack.
      lpL += aLP * (pl - lpL);
      lpR += aLP * (pr - lpR);

      // Sub bass: root sine with a gentle breathing amplitude.
      const ch = PROG[idx];
      const bf = midiHz(ch.bass);
      const subG = 0.30 * (0.8 + 0.2 * Math.sin((2 * Math.PI * t) / (BAR / 2)));
      const sub = (Math.sin(2 * Math.PI * bf * t) * 0.8 + Math.sin(4 * Math.PI * bf * t) * 0.2) * subG;

      const breathe = 0.92 + 0.08 * Math.sin((2 * Math.PI * t) / (BAR * 2));
      L[i] = lpL * breathe + sub;
      R[i] = lpR * breathe + sub;
    }

    /* ---------- scheduled events ---------- */
    const blockEnd = blockStart + n / SR;
    const addAt = (tEvent: number, fn: (age: number, i: number) => [number, number] | null, dur: number) => {
      if (tEvent + dur < blockStart || tEvent >= blockEnd) return;
      const startI = Math.max(0, Math.round((tEvent - blockStart) * SR));
      const endI = Math.min(n, Math.round((tEvent + dur - blockStart) * SR));
      for (let i = startI; i < endI; i++) {
        const age = (i - Math.round((tEvent - blockStart) * SR)) / SR;
        const v = fn(age, i);
        if (v) {
          L[i] += v[0];
          R[i] += v[1];
        }
      }
    };

    // Kick on every other beat (lo-fi heartbeat).
    const kickStart = Math.floor(blockStart / (BEAT * 2)) * (BEAT * 2);
    for (let kt = kickStart; kt < blockEnd + 0.5; kt += BEAT * 2) {
      if (kt < 0.5) continue; // let the intro breathe
      addAt(kt, (age) => {
        if (age > 0.45) return null;
        const f = 44 + 90 * Math.exp(-age * 24);
        const env = Math.exp(-age * 9) * (1 - Math.exp(-age * 260));
        const v = Math.sin(2 * Math.PI * f * age) * env * 0.42;
        return [v, v];
      }, 0.5);
    }

    // Offbeat hats — level grows slightly with chapter progress.
    const hatLvl = 0.035 + Math.min(0.03, chapterAt(blockStart, marks.chapters) * 0.005);
    const hatStart = Math.floor((blockStart - BEAT / 2) / BEAT) * BEAT + BEAT / 2;
    for (let ht = hatStart; ht < blockEnd + 0.1; ht += BEAT) {
      if (ht < 6) continue;
      const seed = Math.round(ht * 1000);
      addAt(ht, (age) => {
        if (age > 0.07) return null;
        const env = Math.exp(-age * 70);
        const s = noise(seed + Math.round(age * 48000));
        const hp = s - noise(seed + Math.round(age * 48000) - 1); // crude highpass
        return [hp * env * hatLvl, hp * env * hatLvl * 0.85];
      }, 0.09);
    }

    // Arpeggio plucks on 8ths, chord-aware, panned alternately.
    const stepDur = BEAT / 2;
    const stepStart = Math.floor(blockStart / stepDur);
    for (let si = stepStart; si < (blockEnd / stepDur) + 1; si++) {
      const st = si * stepDur;
      if (st < 3 || st >= totalSec) continue;
      const pat = ARP_PATTERN[((si % 16) + 16) % 16];
      if (!pat) continue;
      const chIdx = chordAt(st).idx;
      const ch = PROG[chIdx];
      const note = ch.pad[(si * 3) % ch.pad.length] + (si % 8 === 0 ? 24 : 12);
      const f = midiHz(note);
      const pan = si % 2 === 0 ? 0.38 : -0.38;
      addAt(st, (age) => {
        if (age > 0.7) return null;
        const env = Math.exp(-age * 4.5) * (1 - Math.exp(-age * 400));
        const v = (Math.sin(2 * Math.PI * f * age) +
          0.35 * Math.sin(4 * Math.PI * f * age) * Math.exp(-age * 6)) * env * 0.11;
        return [v * (1 - pan * 0.5), v * (1 + pan * 0.5)];
      }, 0.75);
    }

    // Scene-start bells: a soft FM chime marks every scene change.
    for (const st of marks.scenes) {
      if (st < 1 || st >= totalSec) continue;
      if (st < blockStart || st >= blockEnd) continue;
      const ch = PROG[chordAt(st).idx];
      const f = midiHz(ch.bass + 36);
      addAt(st, (age) => {
        if (age > 1.6) return null;
        const env = Math.exp(-age * 3.0) * (1 - Math.exp(-age * 300));
        const idx2 = 2.4 * Math.exp(-age * 3.5);
        const v = Math.sin(2 * Math.PI * f * age + idx2 * Math.sin(2 * Math.PI * f * 2.76 * age)) *
          env * 0.05;
        return [v * 0.8, v];
      }, 1.6);
    }

    // Chapter risers (3s swell into each chapter) + low impact on the downbeat.
    for (const ct of marks.chapters) {
      const rStart = ct - 3;
      if (rStart + 3 >= blockStart && rStart < blockEnd && ct < totalSec) {
        addAt(Math.max(rStart, blockStart), (age) => {
          const abs = rStart + age;
          if (abs >= ct) return null;
          const p = (abs - rStart) / 3;
          const env = p * p * 0.15;
          const s = noise(Math.round(abs * 48000) * 0.35);
          return [s * env, s * env * 0.9];
        }, 3);
      }
      if (ct < totalSec) {
        addAt(ct, (age) => {
          if (age > 1.8) return null;
          const f = 32 + 46 * Math.exp(-age * 3.2);
          const env = Math.exp(-age * 2.6) * (1 - Math.exp(-age * 120));
          const v = Math.sin(2 * Math.PI * f * age) * env * 0.4;
          const s = noise(Math.round(age * 48000) + Math.round(ct * 97)) * Math.exp(-age * 26) * 0.10;
          return [v + s, v + s * 0.9];
        }, 1.9);
      }
    }

    /* ---------- master: soft clip + fades ---------- */
    for (let i = 0; i < n; i++) {
      const t = blockStart + i / SR;
      let fade = 1;
      if (t < 1.5) fade = t / 1.5; // smooth fade-in
      const remain = totalSec - t;
      if (remain < 4) fade *= Math.max(0, remain / 4); // fade-out at the very end
      const sl = Math.tanh(1.15 * L[i]) * 0.85 * fade;
      const sr2 = Math.tanh(1.15 * R[i]) * 0.85 * fade;
      const o = i * 4;
      pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sl * 32767))), o);
      pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sr2 * 32767))), o + 2);
    }

    const ok = proc.stdin.write(pcm.subarray(0, n * 4));
    if (!ok) await new Promise<void>((res) => proc.stdin.once('drain', () => res()));

    sample += n;
    if (blockStart >= logAt) {
      const pct = ((blockStart / totalSec) * 100) | 0;
      const el = (Date.now() - t0) / 1000;
      console.log(`[audio] ${pct}% — ${blockStart.toFixed(0)}/${totalSec.toFixed(0)}s (${el.toFixed(0)}s elapsed)`);
      logAt += 30;
    }
  }

  proc.stdin.end();
  await done;
  console.log(`[audio] soundtrack written: ${outFile}`);
}
