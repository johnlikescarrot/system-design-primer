import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

/**
 * Original, deterministic ambient score for the motion edition.
 * A slow D-minor-9 → B-flat-major-7 → F-major-9 → C-add-9 progression has a
 * restrained bell pulse. The 60-second source is generated locally and loops
 * without a sample discontinuity; no stock track or external media is used.
 */
export const SCORE_SECONDS = 60;
export const SCORE_SAMPLE_RATE = 48_000;
const TAU = Math.PI * 2;

// Integer-Hz note approximations produce an exact number of cycles per loop.
const CHORDS = [
  [73, 110, 131, 165, 196, 220], // D minor 9
  [58, 87, 117, 147, 175, 220], // Bb major 7
  [87, 110, 131, 165, 196, 220], // F major 9
  [65, 98, 131, 147, 165, 196], // C add 9
] as const;
const PLUCKS = [330, 392, 440, 523, 440, 392, 349, 440, 523, 587, 523, 440] as const;
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
function chordWeights(time: number): number[] {
  const t = ((time % SCORE_SECONDS) + SCORE_SECONDS) % SCORE_SECONDS;
  const slot = Math.floor(t / 15);
  const within = t - slot * 15;
  const weights = [0, 0, 0, 0];
  if (within > 13.75) {
    const p = smooth((within - 13.75) / 1.25);
    weights[slot] = 1 - p;
    weights[(slot + 1) % 4] = p;
  } else {
    weights[slot] = 1;
  }
  return weights;
}

/** One deterministic stereo PCM frame at a timeline position in seconds. */
export function scoreSample(time: number): [number, number] {
  const t = ((time % SCORE_SECONDS) + SCORE_SECONDS) % SCORE_SECONDS;
  const weights = chordWeights(t);
  let pad = 0;
  for (let ci = 0; ci < CHORDS.length; ci++) {
    const w = weights[ci];
    if (!w) continue;
    for (let ni = 0; ni < CHORDS[ci].length; ni++) {
      const hz = CHORDS[ci][ni];
      const phase = TAU * hz * t;
      const partials = Math.sin(phase) + 0.19 * Math.sin(phase * 2) + 0.055 * Math.sin(phase * 3);
      pad += w * partials * (ni % 2 === 0 ? 0.88 : 1);
    }
  }
  pad *= 0.042;
  const breath = 0.88 + 0.12 * Math.sin(TAU * t / 12);
  const beat = t % 2;
  const note = PLUCKS[Math.floor(t / 2) % PLUCKS.length];
  const decay = beat < 0.52 ? Math.exp(-beat * 8.5) : 0;
  const bell = decay * (Math.sin(TAU * note * beat) + 0.28 * Math.sin(TAU * note * 2.76 * beat));
  const pulse = 0.0016 * Math.exp(-beat * 7.5) * Math.sin(TAU * 110 * beat);
  const ambience = pad * breath + bell * 0.012 + pulse;
  const stereo = 0.92 + 0.08 * Math.sin(TAU * t / 8);
  return [Math.max(-0.45, Math.min(0.45, ambience * stereo)), Math.max(-0.45, Math.min(0.45, ambience * (2 - stereo)))];
}

/** Write the seamless 48 kHz, 16-bit stereo loop used by the FFmpeg remaster. */
export async function writeOriginalScore(path: string): Promise<void> {
  const frames = SCORE_SECONDS * SCORE_SAMPLE_RATE;
  const data = Buffer.allocUnsafe(frames * 4);
  for (let i = 0; i < frames; i++) {
    const [left, right] = scoreSample(i / SCORE_SAMPLE_RATE);
    data.writeInt16LE(Math.round(left * 32767), i * 4);
    data.writeInt16LE(Math.round(right * 32767), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22); header.writeUInt32LE(SCORE_SAMPLE_RATE, 24);
  header.writeUInt32LE(SCORE_SAMPLE_RATE * 4, 28); header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(data.length, 40);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, Buffer.concat([header, data]));
}
