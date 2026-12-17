/**
 * Scene narration with eSpeak NG (offline, via the `espeak-ng` npm WASM
 * runtime — the same approach as `../reasoning-masterclass/speech.ts`).
 * Synthetic English is labelled as such in every output's metadata.
 *
 * WAVs are cached under `out/narration/` keyed by a fingerprint of
 * (scene `say` text + voice parameters + part/scene ids), so re-renders
 * never re-synthesize unchanged scenes.
 */
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
// @ts-ignore espeak-ng ships no declarations
import ESpeakNG from 'espeak-ng';
import type { Part, SceneSpec } from './types.js';
import { PARTS } from './curriculum.js';

const require = createRequire(import.meta.url);
export const NARRATION_DIR = resolve(import.meta.dirname, '..', 'out', 'narration');
export const LEAD_IN = 0.4;    // silence before the voice starts in each scene
export const REVIEW_PAD = 1.2; // breath/review time after the voice ends

const VOICE_ARGS = ['-v', 'en-us', '-s', '165', '-p', '42', '-a', '150'];

/** Words eSpeak mispronounces are spelled out for it (cf. video-course audio.ts). */
const REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bNoSQL\b/g, 'no sequel'], [/\bSQL\b/g, 'sequel'], [/\bAPI\b/g, 'A P I'],
  [/\bDNS\b/g, 'D N S'], [/\bCDN\b/g, 'C D N'], [/\bTTL\b/g, 'T T L'],
  [/\bCPU\b/g, 'C P U'], [/\bRPO\b/g, 'R P O'], [/\bRTO\b/g, 'R T O'],
  [/\bSLO\b/g, 'S L O'], [/\bSLOs\b/g, 'S L Os'], [/\bBFS\b/g, 'B F S'],
  [/\bLRU\b/g, 'L R U'], [/\bHTTP\b/g, 'H T T P'], [/\bTCP\b/g, 'T C P'],
  [/\bUDP\b/g, 'U D P'], [/\bRPC\b/g, 'R P C'], [/\bURI\b/g, 'U R I'],
  [/\bID\b/g, 'I D'], [/\bIDs\b/g, 'I Ds'], [/\bAWS\b/g, 'A W S'],
  [/\bEC2\b/g, 'E C two'], [/\bMD5\b/g, 'M D five'], [/\bBase62\b/g, 'base sixty two'],
  [/\bACID\b/g, 'acid'], [/\bCAP\b/g, 'cap'], [/\bBASE\b/g, 'base'],
  [/\bJSON\b/g, 'J son'], [/\bTLS\b/g, 'T L S'], [/\bQUIC\b/g, 'quick'],
  [/\bDDoS\b/g, 'D dos'], [/\bLRA\b/g, 'L R A'], [/\bI\/O\b/g, 'I O'],
  [/%/g, ' percent'], [/&/g, ' and '], [/→/g, ' to '], [/×/g, ' times '],
  [/≈/g, 'approximately'], [/·/g, ' '], [/—/g, ', '],
];

export function speechText(text: string): string {
  return REPLACEMENTS.reduce((v, [re, rep]) => v.replace(re, rep), text).replace(/\s+/g, ' ').trim();
}

/** Parse a PCM WAV buffer: returns duration, sample rate, channels, bits. */
export function wavInfo(buf: Buffer): { duration: number; sampleRate: number; channels: number; bits: number; dataOffset: number; dataBytes: number } {
  if (buf.toString('ascii', 0, 4) !== 'RIFF') throw new Error('not a RIFF/WAV buffer');
  let channels = 1, sampleRate = 0, bits = 16, byteRate = 0;
  let dataOffset = -1, dataBytes = 0;
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') {
      channels = buf.readUInt16LE(off + 10);
      sampleRate = buf.readUInt32LE(off + 12);
      byteRate = buf.readUInt32LE(off + 16);
      bits = buf.readUInt16LE(off + 22);
    } else if (id === 'data') {
      dataOffset = off + 8;
      dataBytes = size;
      break;
    }
    off += 8 + size + (size % 2);
  }
  if (dataOffset < 0 || !byteRate) throw new Error('WAV missing fmt/data chunk');
  return { duration: dataBytes / byteRate, sampleRate, channels, bits, dataOffset, dataBytes };
}

export function wavDurationSeconds(buf: Buffer): number {
  return wavInfo(buf).duration;
}

/** Effective on-screen time for a scene: never rush the narration, never rush reading. */
export function effectiveDuration(scene: SceneSpec, narrationSeconds: number): number {
  return Math.max(scene.dur, narrationSeconds + LEAD_IN + REVIEW_PAD);
}

export function sceneFingerprint(partId: number, sceneIndex: number, scene: SceneSpec): string {
  return createHash('sha256')
    .update(JSON.stringify({ partId, sceneIndex, say: scene.say, voice: VOICE_ARGS }))
    .digest('hex')
    .slice(0, 16);
}

let wasmCache: Buffer | null = null;
function wasmBinary(): Buffer {
  if (!wasmCache) wasmCache = readFileSync(require.resolve('espeak-ng').replace(/\.js$/, '.wasm'));
  return wasmCache;
}

export async function synthesizeScene(partId: number, sceneIndex: number, scene: SceneSpec): Promise<string> {
  mkdirSync(NARRATION_DIR, { recursive: true });
  const fp = sceneFingerprint(partId, sceneIndex, scene);
  const out = resolve(NARRATION_DIR, `p${partId}-s${String(sceneIndex).padStart(3, '0')}-${fp}.wav`);
  if (existsSync(out)) return out;
  const text = speechText(scene.say);
  // eSpeak NG factory runs its CLI main with `arguments` and resolves to
  // the virtual FS holding speech.wav (same pattern as reasoning-masterclass).
  const engine = await ESpeakNG({
    wasmBinary: wasmBinary(),
    arguments: ['-w', 'speech.wav', ...VOICE_ARGS, text],
    print: () => {},
    printErr: () => {},
  });
  writeFileSync(out, engine.FS.readFile('speech.wav'));
  return out;
}

export interface SceneTiming {
  index: number;
  title: string;
  kind: string;
  say: string;
  wav: string;
  narrationSeconds: number;
  duration: number; // effective duration (seconds, not yet frame-quantized)
  start: number;    // seconds from part start
}

/** Synthesize (or reuse) narration for every scene of a part; return timings. */
export async function narratePart(part: Part): Promise<SceneTiming[]> {
  const timings: SceneTiming[] = [];
  let start = 0;
  for (let i = 0; i < part.scenes.length; i++) {
    const scene = part.scenes[i];
    const wav = await synthesizeScene(part.id, i, scene);
    const narrationSeconds = wavDurationSeconds(readFileSync(wav));
    const duration = effectiveDuration(scene, narrationSeconds);
    const title = (scene as any).title ?? (scene as any).text ?? `Scene ${i + 1}`;
    timings.push({ index: i, title, kind: scene.kind, say: scene.say, wav, narrationSeconds, duration, start });
    start += duration;
    process.stdout.write(`[narrate p${part.id}] ${i + 1}/${part.scenes.length} (${narrationSeconds.toFixed(1)}s voice, ${duration.toFixed(1)}s scene)\r`);
  }
  process.stdout.write('\n');
  return timings;
}

/**
 * Build one continuous narration WAV for a part: for each scene,
 * LEAD_IN silence + voice + review silence up to the effective duration.
 * All scene WAVs must share the eSpeak format (mono 16-bit).
 */
export function buildNarrationTrack(timings: SceneTiming[], outPath: string): void {
  const chunks: Buffer[] = [];
  let fmt: ReturnType<typeof wavInfo> | null = null;
  const silence = (seconds: number, info: ReturnType<typeof wavInfo>) => {
    const bytes = Math.round(seconds * info.sampleRate) * info.channels * (info.bits / 8);
    chunks.push(Buffer.alloc(bytes));
  };
  for (const t of timings) {
    const buf = readFileSync(t.wav);
    const info = wavInfo(buf);
    if (!fmt) fmt = info;
    if (info.sampleRate !== fmt.sampleRate || info.channels !== fmt.channels || info.bits !== fmt.bits) {
      throw new Error(`narration WAV format mismatch in ${t.wav}: ${info.sampleRate}Hz/${info.channels}ch vs ${fmt.sampleRate}Hz/${fmt.channels}ch`);
    }
    silence(LEAD_IN, info);
    chunks.push(buf.subarray(info.dataOffset, info.dataOffset + info.dataBytes));
    const tail = t.duration - LEAD_IN - t.narrationSeconds;
    if (tail > 0) silence(tail, info);
  }
  const info = fmt!;
  const data = Buffer.concat(chunks);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(info.channels, 22); header.writeUInt32LE(info.sampleRate, 24);
  header.writeUInt32LE(info.sampleRate * info.channels * (info.bits / 8), 28);
  header.writeUInt16LE(info.channels * (info.bits / 8), 32); header.writeUInt16LE(info.bits, 34);
  header.write('data', 36); header.writeUInt32LE(data.length, 40);
  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  writeFileSync(outPath, Buffer.concat([header, data]));
}

if (process.argv[1] && process.argv[1].endsWith('narrate.ts')) {
  const partArg = Number(process.argv[2] ?? 0) || undefined;
  const parts = partArg ? PARTS.filter((p) => p.id === partArg) : PARTS;
  if (!parts.length) { console.error(`unknown part ${partArg}`); process.exit(1); }
  for (const part of parts) {
    const timings = await narratePart(part);
    const total = timings.reduce((s, t) => s + t.duration, 0);
    console.log(`part ${part.id} (${part.name}): ${timings.length} scenes, ${total.toFixed(1)}s`);
  }
}
