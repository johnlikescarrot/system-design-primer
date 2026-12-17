import { closeSync, openSync, writeSync } from 'node:fs';

/**
 * Continuous original soundtrack, synthesized in TypeScript.
 * A four-chord loop (Am7 - Fmaj7 - C6 - Gadd9) with crossfaded pads, a pulsing sub bass,
 * a ping-pong delayed arpeggio and periodic bell accents. It runs from the first sample
 * to the last, with a fade-in at the start and a fade-out at the end.
 */
export const SR = 48000;
const CHORD_SEC = 8;
const LOOP_SEC = CHORD_SEC * 4;

interface Chord {
  root: number;
  notes: number[];
}

const CHORDS: Chord[] = [
  { root: 110.0, notes: [220.0, 261.63, 329.63, 392.0] }, // Am7
  { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63] }, // Fmaj7
  { root: 130.81, notes: [164.81, 196.0, 220.0, 261.63] }, // C6
  { root: 98.0, notes: [196.0, 246.94, 293.66, 440.0] }, // Gadd9
];

function smoothstep(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

/** Envelope of chord i at time τ: fades in and out over one second around its window. */
function chordEnv(tau: number, i: number): number {
  const start = i * CHORD_SEC;
  let d = ((tau - start + LOOP_SEC / 2) % LOOP_SEC + LOOP_SEC) % LOOP_SEC - LOOP_SEC / 2;
  if (d < -1 || d > CHORD_SEC) return 0;
  return smoothstep((d + 1) / 2) * (1 - smoothstep((d - (CHORD_SEC - 1)) / 2));
}

export function renderSoundtrack(path: string, totalSec: number): void {
  const fd = openSync(path, 'w');
  const frames = Math.ceil(totalSec * SR);
  const dataBytes = frames * 2 * 2;
  // Canonical 44-byte PCM WAV header, 16-bit stereo.
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataBytes, 40);
  writeSync(fd, header);

  const D = Math.round(0.375 * SR);
  const bufL = new Float32Array(D);
  const bufR = new Float32Array(D);
  let di = 0;
  const CHUNK = SR; // one second of audio per write
  const out = new Int16Array(CHUNK * 2);

  for (let base = 0; base < frames; base += CHUNK) {
    const n = Math.min(CHUNK, frames - base);
    for (let s = 0; s < n; s++) {
      const idx = base + s;
      const tau = idx / SR;
      let L = 0;
      let R = 0;

      // Pads: each chord contributes with its own envelope; detuned pairs give width.
      const cIdx = Math.floor(tau / CHORD_SEC) % 4;
      for (let ci = 0; ci < 4; ci++) {
        const env = chordEnv(tau, ci);
        if (env <= 0.0005) continue;
        const ch = CHORDS[ci];
        const lfo = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.07 * tau + ci);
        let pad = 0;
        for (let k = 0; k < ch.notes.length; k++) {
          const f = ch.notes[k];
          const vib = 1 + 0.002 * Math.sin(2 * Math.PI * 4.5 * tau + k);
          pad += Math.sin(2 * Math.PI * f * vib * tau) + 0.5 * Math.sin(2 * Math.PI * f * 1.004 * tau);
        }
        const amp = 0.028 * env * lfo;
        L += pad * amp * 0.95;
        R += pad * amp * 1.05;
      }

      // Arpeggio: 16th-note plucks cycling through the current chord.
      const step = 0.25;
      const n16 = Math.floor(tau / step);
      const tl = tau - n16 * step;
      const arpChord = CHORDS[Math.floor((n16 * step) / CHORD_SEC) % 4];
      const pat = [0, 2, 1, 3, 2, 1, 0, 3];
      const f = arpChord.notes[pat[n16 % pat.length]] * (n16 % 16 < 8 ? 1 : 2);
      const pluck = Math.exp(-tl * 9) * (Math.sin(2 * Math.PI * f * tl) + 0.3 * Math.sin(4 * Math.PI * f * tl));
      const pan = n16 % 2 === 0 ? 0.62 : 0.38;
      L += pluck * 0.055 * pan * 2;
      R += pluck * 0.055 * (1 - pan) * 2;

      // Sub bass on each quarter note, following the chord root.
      const q = tau % 0.5;
      const bass = Math.exp(-q * 4) * Math.sin(2 * Math.PI * CHORDS[cIdx].root * tau);
      L += bass * 0.14;
      R += bass * 0.14;

      // Bell accent every four seconds, one octave above the chord's top note.
      const bq = tau % 4;
      if (bq < 3) {
        const bf = CHORDS[cIdx].notes[3] * 2;
        const bell = Math.exp(-bq * 2.2) * (Math.sin(2 * Math.PI * bf * bq) + 0.4 * Math.sin(2 * Math.PI * bf * 2.01 * bq));
        L += bell * 0.035;
        R += bell * 0.035 * 0.85;
      }

      // Ping-pong delay for space.
      const dl = bufL[di];
      const dr = bufR[di];
      const oL = L + dl * 0.32;
      const oR = R + dr * 0.32;
      bufL[di] = L + dr * 0.38;
      bufR[di] = R + dl * 0.38;
      di = (di + 1) % D;

      // Master envelope: 3 s fade-in, 6 s fade-out so the track starts and ends musically.
      const fin = smoothstep(tau / 3);
      const fout = smoothstep((totalSec - tau) / 6);
      const g = fin * fout * 0.9;
      out[s * 2] = Math.round(Math.tanh(oL * g * 1.2) * 0.85 * 32767);
      out[s * 2 + 1] = Math.round(Math.tanh(oR * g * 1.2) * 0.85 * 32767);
    }
    writeSync(fd, Buffer.from(out.buffer, 0, n * 4));
  }
  closeSync(fd);
}
