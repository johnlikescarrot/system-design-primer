/**
 * Narration pass: synthesizes every sentence of every scene with the local
 * Kokoro engine, joins them into a per-part WAV track, and writes a timing
 * manifest that the renderer uses to synchronize visuals to the voiceover.
 *
 *   npx tsx src/tts/synthesize.ts [--part N] [--voice af_heart] [--speed 0.95]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroEngine, KOKORO_SAMPLE_RATE, type KokoroVoice } from './kokoro.js';
import { decodeWav, encodeWav, joinWithSilence } from './wav.js';
import { loadAllParts } from '../content/index.js';
import type { Part, PartAudioManifest, SceneTiming } from '../content/types.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CACHE = path.join(ROOT, '.cache/tts');
const OUTPUT = path.join(ROOT, 'output/audio');

export const LEAD_IN = 0.45;
export const SENTENCE_GAP = 0.3;
export const TAIL_HOLD = 1.0;
export const MIN_SCENE_DURATION = 6.5;

function arg(flag: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

function cacheKey(text: string, voice: string, speed: number): string {
  return createHash('sha1').update(`${voice}|${speed}|${text}`).digest('hex').slice(0, 20);
}

export async function synthesizePart(
  part: Part,
  engine: KokoroEngine,
  opts: { voice: KokoroVoice; speed: number; log?: (msg: string) => void },
): Promise<PartAudioManifest> {
  mkdirSync(CACHE, { recursive: true });
  mkdirSync(OUTPUT, { recursive: true });
  const log = opts.log ?? (() => {});
  const sceneAudios: Float32Array[] = [];
  const sceneTimings: SceneTiming[] = [];
  let globalCursor = 0;

  for (let si = 0; si < part.scenes.length; si++) {
    const scene = part.scenes[si]!;
    const chunks: Float32Array[] = [];
    const sentences: SceneTiming['sentences'] = [];
    let local = LEAD_IN;
    for (let i = 0; i < scene.narration.length; i++) {
      const text = scene.narration[i]!;
      const key = cacheKey(text, opts.voice, opts.speed);
      const wavPath = path.join(CACHE, `${key}.wav`);
      let pcm: Float32Array;
      if (existsSync(wavPath)) {
        pcm = decodeWav(readFileSync(wavPath)).samples;
      } else {
        const audio = await engine.synthesize(text, opts.voice, opts.speed);
        writeFileSync(wavPath, encodeWav(audio, KOKORO_SAMPLE_RATE));
        pcm = audio;
      }
      const dur = pcm.length / KOKORO_SAMPLE_RATE;
      sentences.push({ index: i, start: round(local), end: round(local + dur), text });
      local += dur + SENTENCE_GAP;
      chunks.push(pcm);
    }
    // Hold time: scripted hold + breathing room proportional to sentence count
    let sceneDur = local - SENTENCE_GAP + TAIL_HOLD + (scene.hold ?? 0);
    sceneDur = Math.max(sceneDur, MIN_SCENE_DURATION);
    // Scene audio = sentences joined with gap, padded to scene duration
    const joined = chunks.length > 0 ? joinWithSilence(chunks, KOKORO_SAMPLE_RATE, SENTENCE_GAP) : new Float32Array(0);
    const targetLen = Math.round(sceneDur * KOKORO_SAMPLE_RATE);
    const padded = new Float32Array(targetLen);
    padded.set(joined.subarray(0, Math.min(joined.length, targetLen)));
    sceneAudios.push(padded);
    sceneTimings.push({ id: scene.id, start: round(globalCursor), duration: round(sceneDur), sentences });
    globalCursor += sceneDur;
    log(`  [p${String(part.part).padStart(2, '0')}] scene ${si + 1}/${part.scenes.length} ${scene.id} (${sceneDur.toFixed(1)}s)`);
  }

  const total = sceneAudios.reduce((a, b) => a + b.length, 0);
  const merged = new Float32Array(total);
  let offset = 0;
  for (const a of sceneAudios) {
    merged.set(a, offset);
    offset += a.length;
  }
  const wavName = `part${String(part.part).padStart(2, '0')}.wav`;
  writeFileSync(path.join(OUTPUT, wavName), encodeWav(merged, KOKORO_SAMPLE_RATE));
  const manifest: PartAudioManifest = {
    part: part.part,
    slug: part.slug,
    title: part.title,
    duration: round(globalCursor),
    voice: opts.voice,
    speed: opts.speed,
    scenes: sceneTimings,
  };
  writeFileSync(path.join(OUTPUT, `part${String(part.part).padStart(2, '0')}.json`), JSON.stringify(manifest, null, 2));
  return manifest;
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

async function main(): Promise<void> {
  const only = arg('--part') ? Number(arg('--part')) : undefined;
  const voice = (arg('--voice', 'af_heart') ?? 'af_heart') as KokoroVoice;
  const speed = Number(arg('--speed', '0.95'));
  const parts = await loadAllParts();
  const engine = await KokoroEngine.create({ speed, voice, threads: 2 });
  for (const part of parts) {
    if (only && part.part !== only) continue;
    console.log(`Synthesizing part ${part.part}: ${part.title} (${part.scenes.length} scenes)`);
    const t0 = Date.now();
    const manifest = await synthesizePart(part, engine, { voice, speed, log: (m) => console.log(m) });
    const words = part.scenes.flatMap((s) => s.narration).join(' ').split(/\s+/).length;
    console.log(`  -> ${formatDur(manifest.duration)} audio, ${words} words in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await engine.dispose();
}

function formatDur(s: number): string {
  const m = Math.floor(s / 60);
  const sec = Math.round(s % 60);
  return `${m}m${String(sec).padStart(2, '0')}s`;
}

if (process.argv[1] && path.resolve(process.argv[1]).endsWith('synthesize.ts')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
