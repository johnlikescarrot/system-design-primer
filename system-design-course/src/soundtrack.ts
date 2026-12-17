import { mkdir, open } from 'node:fs/promises';
import { dirname } from 'node:path';

/** Original, deterministic, loop-safe stereo ambient bed. No third-party samples. */
export const SOUNDTRACK_SAMPLE_RATE = 48_000;
export const SOUNDTRACK_LOOP_SECONDS = 32;
const TAU = Math.PI * 2;

const quantizedNote = (midi: number) => {
  const hz = 440 * 2 ** ((midi - 69) / 12);
  // All partials complete an integer number of cycles in the 32-second loop.
  return Math.round(hz * SOUNDTRACK_LOOP_SECONDS) / SOUNDTRACK_LOOP_SECONDS;
};
const PROGRESSION = [
  [48, 55, 60, 64, 67], // C add9
  [43, 50, 55, 59, 62], // G add9
  [45, 52, 57, 60, 64], // A minor 7
  [41, 48, 53, 57, 60], // F major 7
].map(chord => chord.map(quantizedNote));

function chordAt(time: number, chordIndex: number): number {
  const notes = PROGRESSION[chordIndex];
  const t = time % SOUNDTRACK_LOOP_SECONDS;
  // Soft, overtone-rich pad; keep plenty of headroom for spoken narration.
  return notes.reduce((sum, frequency, index) => {
    const phase = TAU * frequency * t;
    const gain = [0.25, 0.105, 0.105, 0.07, 0.05][index];
    return sum + gain * (Math.sin(phase) + 0.18 * Math.sin(2 * phase + 0.2));
  }, 0);
}

/** Normalized loop sample at time t. The loop boundary is phase-continuous. */
export function ambientSample(timeSeconds: number, channel: 0 | 1 = 0): number {
  const t = ((timeSeconds % SOUNDTRACK_LOOP_SECONDS) + SOUNDTRACK_LOOP_SECONDS) % SOUNDTRACK_LOOP_SECONDS;
  const slot = Math.floor(t / 8);
  const within = t - slot * 8;
  const blendDuration = 1.25;
  const blend = Math.min(1, within / blendDuration);
  const smooth = blend * blend * (3 - 2 * blend);
  const previous = (slot + PROGRESSION.length - 1) % PROGRESSION.length;
  const pad = chordAt(t, previous) * (1 - smooth) + chordAt(t, slot) * smooth;
  const shimmer = 0.018 * Math.sin(TAU * (0.125 * t + channel * 0.04));
  const slowBreath = 0.87 + 0.13 * Math.sin(TAU * t / 16);
  return Math.max(-0.45, Math.min(0.45, (pad + shimmer) * slowBreath));
}

/** Write a compact 16-bit PCM loop; FFmpeg repeats it to cover the complete film. */
export async function writeAmbientSoundtrack(path: string): Promise<void> {
  const frames = SOUNDTRACK_SAMPLE_RATE * SOUNDTRACK_LOOP_SECONDS;
  await mkdir(dirname(path), { recursive: true });
  const file = await open(path, 'w');
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + frames * 4, 4);
  header.write('WAVEfmt ', 8); header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SOUNDTRACK_SAMPLE_RATE, 24);
  header.writeUInt32LE(SOUNDTRACK_SAMPLE_RATE * 4, 28);
  header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(frames * 4, 40);
  const chunkFrames = 12_000;
  try {
    await file.writeFile(header);
    for (let base = 0; base < frames; base += chunkFrames) {
      const count = Math.min(chunkFrames, frames - base);
      const pcm = Buffer.allocUnsafe(count * 4);
      for (let i = 0; i < count; i++) {
        const t = (base + i) / SOUNDTRACK_SAMPLE_RATE;
        for (let channel = 0; channel < 2; channel++) {
          const value = Math.round(ambientSample(t, channel as 0 | 1) * 32767);
          pcm.writeInt16LE(value, i * 4 + channel * 2);
        }
      }
      await file.writeFile(pcm);
    }
  } finally { await file.close(); }
}
