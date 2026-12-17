/**
 * Original ambient soundtrack, synthesized in TypeScript.
 *
 * A slow chord-pad progression (Dmaj7 → Bm7 → Gmaj7 → A7sus) with a soft
 * pentatonic arpeggio pulse, sub-bass roots and sparse bell sparkles.
 * Written as a seamless loop (the tail is crossfaded into the head), then
 * looped by FFmpeg under the narration for the whole film — music plays
 * from the first second to the last, ducked beneath the voice by
 * sidechain compression in the renderer. No third-party music, no samples,
 * nothing to license: every sample is generated here, deterministically.
 *
 * Run directly (`npm run soundtrack`) to write `out/soundtrack.wav`
 * (stereo, 48 kHz, 16-bit PCM, 48 s loop).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mulberry32 } from './motion.js';

export const SAMPLE_RATE = 48000;
export const LOOP_SECONDS = 48;

/** Chord tones (Hz) per 12-second chord in the loop: Dmaj7, Bm7, Gmaj7, A7sus→A. */
const CHORDS: number[][] = [
  [146.81, 185.0, 220.0, 277.18],   // D3 F#3 A3 C#4
  [123.47, 146.81, 185.0, 220.0],   // B2 D3 F#3 A3
  [98.0, 123.47, 146.81, 185.0],    // G2 B2 D3 F#3
  [110.0, 146.81, 164.81, 196.0],   // A2 D3 E3 G3
];
const ROOTS = [73.42, 61.74, 49.0, 55.0]; // D2 B1 G1 A1 sub roots

function envAttackRelease(u: number, attack: number, release: number): number {
  if (u < attack) return u / attack;
  if (u > 1 - release) return Math.max(0, (1 - u) / release);
  return 1;
}

/**
 * Synthesize `seconds` of stereo soundtrack into interleaved-ready
 * Float32 channel buffers. Pure and deterministic (seeded PRNG).
 */
export function synthSoundtrack(seconds: number = LOOP_SECONDS): { left: Float32Array; right: Float32Array; sampleRate: number } {
  const sr = SAMPLE_RATE;
  const n = Math.round(seconds * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rnd = mulberry32(0x5eed5eed);
  const chordLen = seconds / CHORDS.length;

  // --- pad + sub, chord by chord (overlapping crossfades between chords) ---
  CHORDS.forEach((tones, ci) => {
    const start = ci * chordLen;
    const fade = Math.min(2.0, chordLen * 0.25);
    const s0 = Math.max(0, Math.floor((start - fade) * sr));
    const s1 = Math.min(n, Math.ceil((start + chordLen + fade) * sr));
    for (let i = s0; i < s1; i++) {
      const t = i / sr;
      const u = (t - start) / chordLen;          // -fade/chordLen .. 1+fade/chordLen
      const env = envAttackRelease(u < 0 ? 0 : u > 1 ? 1 : u, 0.12, 0.12) * (u < 0 || u > 1 ? Math.max(0, 1 - Math.abs(u < 0 ? u : u - 1) / (fade / chordLen)) : 1);
      if (env <= 0) continue;
      let v = 0;
      for (const f of tones) {
        v += Math.sin(2 * Math.PI * f * t) * 0.055;
        v += Math.sin(2 * Math.PI * f * 1.0015 * t) * 0.045;       // detune shimmer
        v += Math.sin(2 * Math.PI * f * 3 * t) * 0.012;            // soft harmonic
        v += Math.sin(2 * Math.PI * f * 0.5 * t) * 0.02;           // sub-octave warmth
      }
      const subPulse = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.5 * t);
      v += Math.sin(2 * Math.PI * ROOTS[ci] * t) * 0.09 * subPulse;
      const pan = (ci % 2 === 0 ? 0.85 : 1.0);
      left[i] += v * env * (2 - pan) * 0.5;
      right[i] += v * env * pan * 0.5 + v * env * 0.08 * Math.sin(2 * Math.PI * 0.07 * t + ci);
    }
  });

  // --- pentatonic arpeggio plucks (D major pentatonic over the progression) ---
  const penta = [293.66, 369.99, 440.0, 554.37, 587.33, 739.99, 880.0];
  const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 3, 4, 6, 5, 4, 2, 3, 1];
  const stepLen = 0.5; // 8 plucks per 4 s, gentle pulse
  for (let step = 0; step * stepLen < seconds; step++) {
    const t0 = step * stepLen + 0.25;
    const f = penta[pattern[step % pattern.length] % penta.length];
    const dur = 0.9;
    const s0 = Math.floor(t0 * sr), s1 = Math.min(n, Math.floor((t0 + dur) * sr));
    const panL = 0.5 + 0.5 * Math.sin(step * 1.7);
    for (let i = s0; i < s1; i++) {
      const u = (i / sr) - t0;
      const env = Math.exp(-u * 3.2) * Math.min(1, u * 40);
      const v = (Math.sin(2 * Math.PI * f * (i / sr)) * 0.7 + Math.sin(2 * Math.PI * f * 2 * (i / sr)) * 0.18) * env * 0.055;
      left[i] += v * (1 - panL * 0.5);
      right[i] += v * (0.5 + panL * 0.5);
    }
  }

  // --- sparse bell sparkles ---
  for (let b = 0; b < seconds / 3; b++) {
    const t0 = 2 + b * 3 + rnd() * 1.5;
    if (t0 > seconds - 1) break;
    const f = penta[Math.floor(rnd() * penta.length)] * 2;
    const s0 = Math.floor(t0 * sr), s1 = Math.min(n, Math.floor((t0 + 1.6) * sr));
    for (let i = s0; i < s1; i++) {
      const u = (i / sr) - t0;
      const env = Math.exp(-u * 2.0);
      left[i] += Math.sin(2 * Math.PI * f * (i / sr)) * env * 0.028;
      right[i] += Math.sin(2 * Math.PI * f * (i / sr) + 0.6) * env * 0.028;
    }
  }

  // --- gentle stereo width drift + soft clip + normalize ---
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const w = 0.04 * Math.sin(2 * Math.PI * 0.03 * (i / sr));
    const l = left[i] * (1 - w), r = right[i] * (1 + w);
    left[i] = Math.tanh(l * 1.4); right[i] = Math.tanh(r * 1.4);
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  const gain = peak > 0 ? 0.55 / peak : 1;
  for (let i = 0; i < n; i++) { left[i] *= gain; right[i] *= gain; }

  // --- seamless loop: equal-power crossfade of tail into head ---
  const xf = Math.min(sr, Math.floor(n * 0.04));
  for (let i = 0; i < xf; i++) {
    const a = Math.PI / 2 * (i / xf);
    const tail = n - xf + i;
    const lT = left[tail], rT = right[tail];
    left[tail] = lT * Math.cos(a) + left[i] * Math.sin(a);
    right[tail] = rT * Math.cos(a) + right[i] * Math.sin(a);
  }
  return { left, right, sampleRate: sr };
}

function wavBuffer(left: Float32Array, right: Float32Array, sr: number): Buffer {
  const n = left.length;
  const dataSize = n * 2 * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + dataSize, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, left[i])), r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  return buf;
}

export function writeSoundtrackWav(outPath: string, seconds: number = LOOP_SECONDS): void {
  const { left, right, sampleRate } = synthSoundtrack(seconds);
  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  writeFileSync(outPath, wavBuffer(left, right, sampleRate));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const out = resolve(import.meta.dirname, '..', 'out', 'soundtrack.wav');
  writeSoundtrackWav(out);
  console.log(`wrote ${out} (${LOOP_SECONDS}s seamless stereo loop @ ${SAMPLE_RATE} Hz)`);
}
