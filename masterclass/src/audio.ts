import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Timeline } from './types.js';

/**
 * Continuous original score, synthesised from first principles.
 *
 * No samples, no external services: an additive/subtractive synth writes a
 * 48 kHz stereo master that runs from frame zero to the final fade. The harmony
 * follows the act list, so the music changes key with the material and never
 * drops out.
 */

const SR = 48000;
const TWO_PI = Math.PI * 2;

type VoiceKind = 'pad' | 'bass' | 'arp' | 'kick' | 'snare' | 'hat' | 'riser' | 'bell';

interface Voice {
  kind: VoiceKind;
  start: number;
  dur: number;
  freq: number;
  gain: number;
  pan: number;
  send: number;
  seed: number;
}

const midiToFreq = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

const TABLE = 4096;
const SINE = new Float32Array(TABLE);
const SAW = new Float32Array(TABLE);
const TRI = new Float32Array(TABLE);
for (let i = 0; i < TABLE; i++) {
  const p = i / TABLE;
  SINE[i] = Math.sin(TWO_PI * p);
  TRI[i] = 1 - 4 * Math.abs(p - 0.5);
  let saw = 0;
  for (let h = 1; h <= 18; h++) saw += Math.sin(TWO_PI * p * h) / h;
  SAW[i] = saw * 0.55;
}

function tableLookup(table: Float32Array, phase: number): number {
  const x = phase * TABLE;
  const i0 = x | 0;
  const frac = x - i0;
  const a = table[i0 & (TABLE - 1)];
  const b = table[(i0 + 1) & (TABLE - 1)];
  return a + (b - a) * frac;
}

interface Section {
  start: number;
  end: number;
  rootMidi: number;
  minor: boolean;
  intensity: number;
  actIndex: number;
}

const KEY_MAP: Record<string, { midi: number; minor: boolean }> = {
  'D minor': { midi: 50, minor: true },
  'A minor': { midi: 45, minor: true },
  'E minor': { midi: 40, minor: true },
  'C minor': { midi: 48, minor: true },
  'B minor': { midi: 47, minor: true },
  'B♭ major': { midi: 46, minor: false },
  'F major': { midi: 41, minor: false },
  'G major': { midi: 43, minor: false },
  'A major': { midi: 45, minor: false },
};

/** Diatonic chord roots as semitone offsets from the tonic. */
const MINOR_CYCLES = [
  [0, 8, 3, 10],
  [0, 5, 8, 10],
  [0, 10, 8, 3],
];
const MAJOR_CYCLES = [
  [0, 9, 5, 7],
  [0, 5, 9, 7],
  [0, 7, 9, 5],
];

const BPM = 84;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

function chordTones(root: number, minor: boolean, index: number): number[] {
  // index: 0 tonic triad, 1 subdominant-ish, 2 mediant, 3 dominant-ish.
  const third = minor ? 3 : 4;
  const table = [
    [0, third, 7, 12],
    [0, 5, 9, 12],
    [0, 3, 7, 10],
    [0, 5, 7, 12],
  ][index % 4];
  return table.map((t) => root + t);
}

function buildSections(timeline: Timeline): Section[] {
  return timeline.acts.map(({ act, start, end, index }) => {
    const key = KEY_MAP[act.key] ?? { midi: 48, minor: true };
    const intensity = index === 0 ? 0.16 : index <= 2 ? 0.5 : index <= 6 ? 0.7 : index <= 9 ? 0.82 : 0.68;
    return { start, end, rootMidi: key.midi, minor: key.minor, intensity, actIndex: index };
  });
}

function buildVoices(timeline: Timeline): Voice[] {
  const voices: Voice[] = [];
  const sections = buildSections(timeline);
  let seed = 1;

  for (const section of sections) {
    const cycle = section.minor
      ? MINOR_CYCLES[section.actIndex % MINOR_CYCLES.length]
      : MAJOR_CYCLES[section.actIndex % MAJOR_CYCLES.length];
    const sectionLen = section.end - section.start;
    // Two bars per chord, but always land on a chord change at the act start.
    const bars = Math.max(2, Math.round(sectionLen / (BAR * 2)));
    const barLen = sectionLen / bars;

    for (let b = 0; b < bars; b++) {
      const chordIndex = b % cycle.length;
      const chordRoot = section.rootMidi + 12 + cycle[chordIndex];
      const tones = chordTones(chordRoot, section.minor, chordIndex);
      const chordStart = section.start + b * barLen;
      const chordDur = barLen;

      // --- Pad: slow, wide, continuous. Two detuned saws plus a sine sub.
      tones.slice(0, 3).forEach((note, i) => {
        voices.push({
          kind: 'pad',
          start: chordStart - 0.05,
          dur: chordDur + 0.9,
          freq: midiToFreq(note),
          gain: 0.052 + section.intensity * 0.028,
          pan: (i - 1) * 0.42,
          send: 0.42,
          seed: seed++,
        });
      });

      // --- Bass: eighth-note pulse pattern root / root / fifth / octave.
      const bassRoot = section.rootMidi + cycle[chordIndex];
      const pattern = [0, 0, 7, 0, 12, 7, 0, 5];
      const eighths = Math.round(chordDur / (BEAT / 2));
      for (let e = 0; e < eighths; e++) {
        if (section.intensity < 0.25 && e % 4 !== 0) continue;
        const step = pattern[e % pattern.length];
        voices.push({
          kind: 'bass',
          start: chordStart + e * (BEAT / 2),
          dur: BEAT * 0.46,
          freq: midiToFreq(bassRoot + step),
          gain: 0.075 + section.intensity * 0.035,
          pan: 0,
          send: 0.1,
          seed: seed++,
        });
      }

      // --- Arpeggio: sixteenth notes through the chord, brighter as the film builds.
      const sixteenths = Math.round(chordDur / (BEAT / 4));
      for (let s = 0; s < sixteenths; s++) {
        if (section.intensity < 0.3 && s % 4 !== 0) continue;
        if (section.intensity < 0.6 && s % 2 !== 0) continue;
        const tone = tones[(s + b) % tones.length] + 12;
        voices.push({
          kind: 'arp',
          start: chordStart + s * (BEAT / 4),
          dur: BEAT * 0.62,
          freq: midiToFreq(tone),
          gain: 0.035 + section.intensity * 0.042,
          pan: Math.sin(s * 0.7) * 0.5,
          send: 0.55,
          seed: seed++,
        });
      }

      // --- Bell accent on the first bar of each act and every fourth bar.
      if ((section.actIndex > 0 && b === 0) || b % 4 === 2) {
        voices.push({
          kind: 'bell',
          start: chordStart,
          dur: 2.8,
          freq: midiToFreq(chordRoot + 24),
          gain: 0.05,
          pan: 0.22,
          send: 0.7,
          seed: seed++,
        });
      }

      // --- Rhythm section.
      const beats = Math.round(chordDur / BEAT);
      for (let k = 0; k < beats; k++) {
        const at = chordStart + k * BEAT;
        if (section.intensity > 0.35) {
          voices.push({ kind: 'kick', start: at, dur: 0.42, freq: 52, gain: 0.26 * section.intensity, pan: 0, send: 0.04, seed: seed++ });
        }
        if (section.intensity > 0.45 && k % 4 === 2) {
          voices.push({ kind: 'snare', start: at, dur: 0.26, freq: 190, gain: 0.10 * section.intensity, pan: 0.08, send: 0.22, seed: seed++ });
        }
        if (section.intensity > 0.3) {
          for (let h = 0; h < 2; h++) {
            voices.push({
              kind: 'hat',
              start: at + h * (BEAT / 2),
              dur: 0.07,
              freq: 8000,
              gain: (h === 0 ? 0.030 : 0.019) * section.intensity,
              pan: h === 0 ? -0.25 : 0.25,
              send: 0.08,
              seed: seed++,
            });
          }
        }
      }
    }

    // --- Riser across every act boundary: a breath before the next chapter.
    if (section.actIndex > 0) {
      voices.push({
        kind: 'riser',
        start: section.start - 1.6,
        dur: 1.7,
        freq: 300,
        gain: 0.055,
        pan: 0,
        send: 0.5,
        seed: seed++,
      });
    }
  }

  voices.sort((a, b) => a.start - b.start);
  return voices;
}

/** Random number in -1..1, deterministic per voice. */
function noise(state: { s: number }): number {
  state.s = (state.s * 1664525 + 1013904223) >>> 0;
  return (state.s / 0xffffffff) * 2 - 1;
}

function renderVoice(
  voice: Voice,
  chunkStart: number,
  frames: number,
  left: Float32Array,
  right: Float32Array,
  delayL: Float32Array,
  delayR: Float32Array,
  delayWrite: { index: number },
): void {
  const startSample = Math.max(0, Math.round((voice.start - chunkStart) * SR));
  const endSample = Math.min(frames, Math.round((voice.start + voice.dur - chunkStart) * SR));
  if (endSample <= startSample) return;

  const panL = Math.cos(((voice.pan + 1) / 2) * (Math.PI / 2));
  const panR = Math.sin(((voice.pan + 1) / 2) * (Math.PI / 2));
  const phaseInc = voice.freq / SR;
  const state = { s: (voice.seed * 2654435761) >>> 0 || 1 };
  let phase = 0;
  let phase2 = 0.25;
  let lp = 0;
  let noiseLp = 0;
  const delayLen = delayL.length;

  for (let i = startSample; i < endSample; i++) {
    const tLocal = (i - startSample) / SR;
    const remaining = (endSample - i) / SR;
    let sample = 0;

    switch (voice.kind) {
      case 'pad': {
        phase += phaseInc;
        phase2 += phaseInc * 1.004;
        const sawA = tableLookup(SAW, phase);
        const sawB = tableLookup(SAW, phase2);
        const sub = tableLookup(SINE, phase * 0.5);
        // One-pole low pass: warm, and cheap enough for a real-time budget.
        lp += 0.075 * (sawA + sawB + sub * 0.6 - lp);
        const attack = Math.min(1, tLocal / 1.6);
        const release = Math.min(1, remaining / 1.1);
        sample = lp * attack * release * 0.55;
        break;
      }
      case 'bass': {
        phase += phaseInc;
        const body = tableLookup(SINE, phase) + 0.28 * tableLookup(SAW, phase * 1.0);
        const env = Math.exp(-tLocal * 6.5) * Math.min(1, tLocal / 0.006);
        sample = body * env;
        break;
      }
      case 'arp': {
        phase += phaseInc;
        const pluck =
          tableLookup(SINE, phase) +
          0.42 * tableLookup(SINE, phase * 2) +
          0.18 * tableLookup(TRI, phase * 3);
        const env = Math.exp(-tLocal * 5.2) * Math.min(1, tLocal / 0.004);
        sample = pluck * env;
        break;
      }
      case 'bell': {
        phase += phaseInc;
        const env = Math.exp(-tLocal * 1.1) * Math.min(1, tLocal / 0.01);
        sample =
          (tableLookup(SINE, phase) + 0.5 * tableLookup(SINE, phase * 2.01) + 0.22 * tableLookup(SINE, phase * 3.02)) *
          env;
        break;
      }
      case 'kick': {
        const f = 44 + 96 * Math.exp(-tLocal * 26);
        phase += f / SR;
        const env = Math.exp(-tLocal * 8.5);
        const click = Math.exp(-tLocal * 90) * noise(state) * 0.35;
        sample = (tableLookup(SINE, phase) * 0.95 + click) * env;
        break;
      }
      case 'snare': {
        const env = Math.exp(-tLocal * 13);
        const n = noise(state);
        noiseLp += 0.22 * (n - noiseLp);
        const band = n - noiseLp; // remove the low rumble, keep the crack
        const body = Math.sin(TWO_PI * 190 * tLocal) * 0.22 * Math.exp(-tLocal * 22);
        sample = (band * 0.9 + body) * env;
        break;
      }
      case 'hat': {
        const env = Math.exp(-tLocal * 70);
        const n = noise(state);
        noiseLp += 0.5 * (n - noiseLp);
        sample = (n - noiseLp) * env * 0.55;
        break;
      }
      case 'riser': {
        const f = 180 * Math.pow(6, tLocal / 1.7);
        phase += f / SR;
        const env = Math.sin(Math.PI * Math.min(1, tLocal / 1.7));
        sample = (noise(state) * 0.35 + tableLookup(SAW, phase) * 0.3) * env;
        break;
      }
    }

    const g = sample * voice.gain;
    left[i] += g * panL;
    right[i] += g * panR;

    if (voice.send > 0) {
      const d = voice.send * g;
      const di = (delayWrite.index + i) % delayLen;
      delayL[di] += d * panL;
      delayR[di] += d * panR;
    }
  }
}

export async function synthesizeSoundtrack(timeline: Timeline, outPath: string): Promise<{ seconds: number; bytes: number }> {
  await mkdir(dirname(outPath), { recursive: true });
  const voices = buildVoices(timeline);
  const totalFrames = Math.round(timeline.duration * SR);
  const CHUNK = SR * 8;
  const delayLen = Math.round(SR * 0.44);
  const delayL = new Float32Array(delayLen);
  const delayR = new Float32Array(delayLen);
  const delayWrite = { index: 0 };

  const stream = createWriteStream(outPath);
  const header = Buffer.alloc(44);
  const bytesPerFrame = 4; // 16-bit stereo
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + totalFrames * bytesPerFrame, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * bytesPerFrame, 28);
  header.writeUInt16LE(bytesPerFrame, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(totalFrames * bytesPerFrame, 40);
  stream.write(header);

  let cursor = 0;
  const active: Voice[] = [];
  // Master one-pole high-pass at ~38 Hz keeps the low end tight on small speakers.
  const hpA = Math.exp((-2 * Math.PI * 38) / SR);
  let hpXl = 0;
  let hpYl = 0;
  let hpXr = 0;
  let hpYr = 0;
  let fadeState = 0;
  let writeChain = Promise.resolve();

  for (let offset = 0; offset < totalFrames; offset += CHUNK) {
    const frames = Math.min(CHUNK, totalFrames - offset);
    const chunkStart = offset / SR;
    const chunkEnd = (offset + frames) / SR;
    while (cursor < voices.length && voices[cursor].start < chunkEnd) active.push(voices[cursor++]);
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].start + active[i].dur + 0.05 < chunkStart) active.splice(i, 1);
    }

    const left = new Float32Array(frames);
    const right = new Float32Array(frames);
    for (const voice of active) {
      renderVoice(voice, chunkStart, frames, left, right, delayL, delayR, delayWrite);
    }

    // Ping-pong delay read pass, then advance the write head.
    const out = Buffer.alloc(frames * bytesPerFrame);
    const readOffset = Math.round(SR * 0.31);
    for (let i = 0; i < frames; i++) {
      const ri = (offset + i - readOffset + delayLen * 8) % delayLen;
      const dL = delayL[ri] * 1.6;
      const dR = delayR[ri] * 1.6;
      let l = left[i] + dL * 0.35;
      let r = right[i] + dR * 0.35;
      // Write delay feedback through the shared line.
      const wi = (delayWrite.index + i) % delayLen;
      delayL[wi] = delayL[wi] * 0.72 + l * 0.22;
      delayR[wi] = delayR[wi] * 0.72 + r * 0.22;

      // Master: high-pass, gentle soft-clip, then global fade in/out.
      const lHp = hpA * (hpYl + l - hpXl);
      hpXl = l;
      hpYl = lHp;
      const rHp = hpA * (hpYr + r - hpXr);
      hpXr = r;
      hpYr = rHp;
      l = Math.tanh(lHp * 1.5) * 0.9;
      r = Math.tanh(rHp * 1.5) * 0.9;
      const tGlobal = (offset + i) / SR;
      const fadeIn = Math.min(1, tGlobal / 2.2);
      const fadeOut = Math.min(1, (timeline.duration - tGlobal) / 5.5);
      const gain = fadeIn * Math.max(0, fadeOut);
      fadeState = fadeState * 0.9 + gain * 0.1;
      const final = gain;
      out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(l * final * 30000))), i * 4);
      out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(r * final * 30000))), i * 4 + 2);
    }
    delayWrite.index = (delayWrite.index + frames) % delayLen;
    const chunk = out;
    writeChain = writeChain.then(
      () =>
        new Promise<void>((resolve, reject) => {
          stream.write(chunk, (err) => (err ? reject(err) : resolve()));
        }),
    );
    await writeChain;
  }

  await new Promise<void>((resolve, reject) => stream.end((err?: Error | null) => (err ? reject(err) : resolve())));
  return { seconds: timeline.duration, bytes: 44 + totalFrames * bytesPerFrame };
}
