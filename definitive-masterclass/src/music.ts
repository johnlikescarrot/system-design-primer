/**
 * Procedural score for the masterclass.
 *
 * The soundtrack is synthesised offline, bar by bar, and streamed straight into
 * an AAC encoder: pads, sub bass, plucked arpeggios, brushed percussion, bells,
 * and a riser at every chapter boundary. Each chapter gets its own key, tempo
 * and progression, so the score develops across the whole 65-minute film while
 * never dropping to silence.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SR = 44100;
const TAU = Math.PI * 2;

// 4096-entry sine table with linear interpolation: cheap and clean.
const TABLE_SIZE = 4096;
const SIN = new Float32Array(TABLE_SIZE + 1);
for (let i = 0; i <= TABLE_SIZE; i++) SIN[i] = Math.sin((i / TABLE_SIZE) * TAU);

function sine(phase: number): number {
  const p = (phase - Math.floor(phase)) * TABLE_SIZE;
  const i = p | 0;
  const f = p - i;
  return SIN[i] + (SIN[i + 1] - SIN[i]) * f;
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

type Quality = 'm7' | 'maj7' | '7' | 'm9' | 'sus4';
const CHORD: Record<Quality, number[]> = {
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  '7': [0, 4, 7, 10],
  m9: [0, 3, 7, 10, 14],
  sus4: [0, 5, 7, 10],
};

const PROGRESSION: { off: number; q: Quality }[] = [
  { off: 0, q: 'm9' },
  { off: -4, q: 'maj7' },
  { off: 3, q: 'maj7' },
  { off: -2, q: '7' },
];
const PROGRESSION_B: { off: number; q: Quality }[] = [
  { off: 0, q: 'm7' },
  { off: 5, q: 'maj7' },
  { off: -2, q: 'maj7' },
  { off: 3, q: 'sus4' },
];
const PROGRESSION_C: { off: number; q: Quality }[] = [
  { off: 0, q: 'm9' },
  { off: -3, q: 'maj7' },
  { off: 4, q: '7' },
  { off: -5, q: 'maj7' },
];

interface ChapterMood {
  key: number;
  bpm: number;
  prog: { off: number; q: Quality }[];
  brightness: number;
}

const MOODS: ChapterMood[] = [
  { key: 57, bpm: 76, prog: PROGRESSION, brightness: 0.5 },
  { key: 62, bpm: 80, prog: PROGRESSION_C, brightness: 0.6 },
  { key: 60, bpm: 84, prog: PROGRESSION_B, brightness: 0.62 },
  { key: 55, bpm: 78, prog: PROGRESSION, brightness: 0.55 },
  { key: 64, bpm: 86, prog: PROGRESSION_C, brightness: 0.7 },
  { key: 59, bpm: 82, prog: PROGRESSION_B, brightness: 0.64 },
  { key: 57, bpm: 88, prog: PROGRESSION, brightness: 0.72 },
  { key: 52, bpm: 74, prog: PROGRESSION_C, brightness: 0.48 },
  { key: 63, bpm: 80, prog: PROGRESSION_B, brightness: 0.58 },
  { key: 60, bpm: 84, prog: PROGRESSION, brightness: 0.66 },
  { key: 54, bpm: 78, prog: PROGRESSION_C, brightness: 0.5 },
  { key: 65, bpm: 90, prog: PROGRESSION_B, brightness: 0.78 },
  { key: 58, bpm: 86, prog: PROGRESSION, brightness: 0.74 },
  { key: 61, bpm: 82, prog: PROGRESSION_C, brightness: 0.6 },
  { key: 57, bpm: 88, prog: PROGRESSION_B, brightness: 0.8 },
];

interface ChapterMark {
  start: number; // seconds
  end: number;
  index: number;
}

class Delay {
  private bufL: Float32Array;
  private bufR: Float32Array;
  private idx = 0;
  private len: number;
  constructor(len: number) {
    this.len = len;
    this.bufL = new Float32Array(len);
    this.bufR = new Float32Array(len);
  }
  process(l: number, r: number, fb: number, mix: number): [number, number] {
    const dl = this.bufL[this.idx];
    const dr = this.bufR[this.idx];
    this.bufL[this.idx] = l + dr * fb;
    this.bufR[this.idx] = r + dl * fb;
    this.idx = (this.idx + 1) % this.len;
    return [l + dl * mix, r + dr * mix];
  }
}

export interface ScoreOptions {
  duration: number;
  chapters: ChapterMark[];
  outFile: string;
  ffmpegPath: string;
  sampleRate?: number;
  /** Optional callback for progress logging. */
  onProgress?: (seconds: number, total: number) => void;
}

/** Renders the score and writes an AAC file. Returns its duration in seconds. */
export async function renderScore(o: ScoreOptions): Promise<number> {
  const sr = o.sampleRate ?? SR;
  const total = o.duration + 1.5;
  const ff = spawn(
    o.ffmpegPath,
    [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-f', 'f32le', '-ar', String(sr), '-ac', '2', '-i', '-',
      '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2',
      '-movflags', '+faststart', o.outFile,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );
  let err = '';
  ff.stderr.on('data', (b) => {
    err = (err + b.toString()).slice(-4000);
  });
  let exitCode: number | null = null;
  const closed = new Promise<void>((resolve, reject) =>
    ff.on('close', (code) => {
      exitCode = code;
      code === 0 ? resolve() : reject(new Error(`aac encode failed (${code})\n${err}`));
    }),
  );
  ff.stdin.on('error', () => {
    /* surface the encoder's stderr instead of an EPIPE trace */
  });

  const write = async (buf: Buffer) => {
    if (exitCode !== null) throw new Error(`aac encoder exited (${exitCode})\n${err}`);
    if (!ff.stdin.write(buf)) await new Promise<void>((r) => ff.stdin.once('drain', () => r()));
  };

  // Chapter lookup by second.
  const chapterAt = (t: number): number => {
    for (let i = o.chapters.length - 1; i >= 0; i--) if (t >= o.chapters[i].start) return i;
    return 0;
  };

  const rnd = mulberry(20260117);
  const delay = new Delay(Math.round(sr * 0.42));
  const noiseSeed = mulberry(77113);

  // Render in fixed 128-sample blocks so we can stream and keep memory flat.
  const BLOCK = 128;
  const totalSamples = Math.ceil(total * sr);
  let sample = 0;
  const blockL = new Float32Array(BLOCK);
  const blockR = new Float32Array(BLOCK);
  const sendL = new Float32Array(BLOCK);
  const sendR = new Float32Array(BLOCK);

  // Oscillator phases (pad voices, drone).
  const padPhase = new Array(16).fill(0);
  let padGain = 0;
  let padTarget = 0;

  // Track musical clock.
  let barIndex = -1;
  let barStart = -1;
  let barDur = 3;
  let beatDur = 0.75;
  let chordTones: number[] = [0, 3, 7, 10];
  let chordRootMidi = 45;
  let intensity = 0.5;

  // Active note events: {freq, phase, env, decay, amp, pan, wave}
  interface Voice {
    freq: number;
    phase: number;
    t: number;
    dur: number;
    amp: number;
    decay: number;
    pan: number;
    kind: 'pluck' | 'bell' | 'bass' | 'noise';
    lp: number;
  }
  let voices: Voice[] = [];

  const nChapters = o.chapters.length;

  function startBar(t: number, index: number, chapter: number) {
    const mood = MOODS[chapter % MOODS.length];
    const prog = mood.prog;
    const chord = prog[index % prog.length];
    chordRootMidi = mood.key + chord.off;
    chordTones = CHORD[chord.q];

    // Chapter-local progress drives arrangement density.
    const ch = o.chapters[chapter];
    const q = Math.min(1, Math.max(0, (t - ch.start) / Math.max(1, ch.end - ch.start)));
    const arc =
      q < 0.18 ? 0.22 + (q / 0.18) * 0.33
      : q < 0.72 ? 0.62 + 0.22 * Math.sin(((q - 0.18) / 0.54) * Math.PI * 0.5)
      : q < 0.9 ? 0.82 - (q - 0.72) * 1.6
      : 0.55 + (q - 0.9) * 2.2;
    intensity = Math.min(0.92, Math.max(0.18, arc));

    // Chord pad voices: two detuned partials per chord tone.
    padTarget = 0.055 + intensity * 0.035;
  }

  function noteOn(freq: number, dur: number, amp: number, kind: Voice['kind'], pan: number, decay = 2.4) {
    voices.push({ freq, phase: 0, t: 0, dur, amp, decay, pan, kind, lp: 0 });
  }

  async function flushBlock(n: number) {
    // Delay send for plucks and bells.
    for (let i = 0; i < n; i++) {
      const [l, r] = delay.process(sendL[i] * 0.9 + blockL[i] * 0.06, sendR[i] * 0.9 + blockR[i] * 0.06, 0.36, 0.42);
      let outL = l * 0.86 + blockL[i] * 0.14;
      let outR = r * 0.86 + blockR[i] * 0.14;
      // soft clip + gentle master curve
      outL = Math.tanh(outL * 1.25) * 0.86;
      outR = Math.tanh(outR * 1.25) * 0.86;
      blockL[i] = outL;
      blockR[i] = outR;
    }
    // Interleave to f32le stereo.
    const inter = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      inter[i * 2] = blockL[i];
      inter[i * 2 + 1] = blockR[i];
    }
    await write(Buffer.from(inter.buffer, inter.byteOffset, inter.byteLength));
    blockL.fill(0);
    blockR.fill(0);
    sendL.fill(0);
    sendR.fill(0);
  }

  let lastReport = 0;

  while (sample < totalSamples) {
    const t = sample / sr;
    const chapter = chapterAt(t);
    const mood = MOODS[chapter % MOODS.length];
    const bar = Math.floor(t / (mood.bpm / 60) / 4);
    if (bar !== barIndex) {
      barIndex = bar;
      barDur = (60 / mood.bpm) * 4;
      beatDur = 60 / mood.bpm;
      barStart = bar * barDur;
      startBar(t, bar, chapter);

      const barInChapter = Math.floor((t - o.chapters[chapter].start) / barDur);
      const inChapterBar = barInChapter;
      // Downbeat boom.
      noteOn(midi(chordRootMidi - 12), 1.8, 0.16 + intensity * 0.06, 'bass', 0, 1.6);
      // Arrangement events.
      const beats = 4;
      for (let b = 0; b < beats; b++) {
        if (barStart + b * beatDur < o.chapters[chapter].start) continue;
        if (intensity > 0.55) {
          noteOn(58, 0.3, 0.13 + intensity * 0.08, 'bass', 0);
          // soft kick
          noteOn(46, 0.26, 0.2 + intensity * 0.1, 'noise', 0);
        }
        if (intensity > 0.62 && b % 2 === 1) noteOn(0, 0.12, 0.07, 'noise', 0.15);
        // Arpeggio 16ths.
        if (intensity > 0.34) {
          for (let s = 0; s < 4; s++) {
            const at = barStart + b * beatDur + (s * beatDur) / 4;
            if (at < o.chapters[chapter].start) continue;
            const tone = chordTones[(b * 4 + s) % chordTones.length];
            const oct = s === 2 ? 12 : 0;
            const jitter = (rnd() - 0.5) * 0.01;
            const idx = voices.length;
            noteOn(midi(chordRootMidi + 12 + tone + oct), 0.9 + rnd() * 0.5, 0.05 + intensity * 0.035, 'pluck', ((idx % 5) - 2) * 0.18 + jitter);
          }
        }
      }
      // Bell melody at phrase ends.
      if (intensity > 0.4 && inChapterBar % 4 === 3) {
        const scale = [0, 3, 5, 7, 10, 12, 15];
        const pick = scale[Math.floor(rnd() * scale.length)];
        noteOn(midi(chordRootMidi + 24 + pick), 2.6, 0.075 + intensity * 0.03, 'bell', rnd() * 0.5 - 0.25, 1.1);
      }
      // Riser into the next chapter.
      const chEnd = o.chapters[chapter].end;
      if (chEnd - t < 3.4 && chEnd - t > 0) {
        noteOn(0, Math.max(0.3, chEnd - t), 0.09, 'noise', 0, 0.7);
      }
    }

    // Pad: chord tones + sub octave, always audible.
    padGain += (padTarget - padGain) * 0.0006;
    let pad = 0;
    const voicesPerTone = 2;
    const detune = [1, 1.0035];
    for (let v = 0; v < chordTones.length; v++) {
      const f = midi(chordRootMidi + 12 + chordTones[v]);
      for (let k = 0; k < voicesPerTone; k++) {
        const ph = padPhase[v * voicesPerTone + k];
        pad += sine(ph) * (k === 0 ? 1 : 0.7);
        padPhase[v * voicesPerTone + k] += (f * detune[k]) / sr;
      }
    }
    // slow shimmer above the pad
    const shimmer = sine(padPhase[0] * 2 + 0.25) * 0.15;
    const leftPad = (pad * 0.5 + shimmer) * padGain;
    const rightPad = (pad * 0.5 - shimmer) * padGain;

    // Drone (sub) keeps the low end continuous.
    const droneF = midi(chordRootMidi - 24);
    const drone = sine(padPhase[7]) * 0.035 * (0.6 + intensity * 0.4);
    padPhase[7] += droneF / sr;

    // Voices.
    const bi0 = sample % BLOCK;
    for (let vi = voices.length - 1; vi >= 0; vi--) {
      const v = voices[vi];
      if (v.t >= v.dur) {
        voices.splice(vi, 1);
        continue;
      }
      let s = 0;
      if (v.kind === 'noise') {
        const n = noiseSeed() * 2 - 1;
        v.lp += (n - v.lp) * (v.dur > 0.5 ? 0.02 : 0.25); // riser vs percussion
        s = v.dur > 0.5 ? v.lp * 1.2 : (v.freq === 46 ? sine(v.phase) * Math.exp(-v.t * 22) : n * Math.exp(-v.t * 60));
        if (v.freq === 46) {
          // kick: pitch drop
          const f = 118 * Math.exp(-v.t * 26) + 44;
          v.phase += f / sr;
          s = sine(v.phase) * Math.exp(-v.t * 7) * 1.4;
        }
      } else if (v.kind === 'bass') {
        const f = midi(chordRootMidi - 12);
        v.phase += f / sr;
        const env = Math.min(1, v.t / 0.02) * Math.exp(-v.t * 2.2);
        s = (sine(v.phase) + 0.18 * sine(v.phase * 2)) * env;
      } else {
        v.phase += v.freq / sr;
        const env = Math.min(1, v.t / 0.012) * Math.exp(-v.t * v.decay);
        if (v.kind === 'pluck') {
          s = (sine(v.phase) * 0.7 + sine(v.phase * 2) * 0.22 + sine(v.phase * 3) * 0.08) * env;
        } else {
          // bell: FM-ish two partials
          s = (sine(v.phase) + 0.35 * sine(v.phase * 2.51 + 0.2) + 0.18 * sine(v.phase * 4.03)) * env;
        }
      }
      const panL = Math.sqrt(0.5 * (1 - v.pan));
      const panR = Math.sqrt(0.5 * (1 + v.pan));
      const l = s * v.amp * panL;
      const r = s * v.amp * panR;
      blockL[bi0] += l;
      blockR[bi0] += r;
      if (v.kind === 'pluck' || v.kind === 'bell') {
        sendL[bi0] += l;
        sendR[bi0] += r;
      }
      v.t += 1 / sr;
    }

    const bi = bi0;
    // Pad is added after voices so voices stay transient-forward.
    blockL[bi] += leftPad + drone;
    blockR[bi] += rightPad + drone;

    sample++;
    if (bi === BLOCK - 1 || sample === totalSamples) {
      await flushBlock(bi + 1);
      if (t - lastReport > 20) {
        lastReport = t;
        o.onProgress?.(t, total);
      }
    }
  }

  ff.stdin.end();
  await closed;
  return total;
}

export { midi };
