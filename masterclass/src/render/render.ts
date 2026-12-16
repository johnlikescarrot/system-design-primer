/**
 * Video renderer: streams raw RGBA frames into FFmpeg (H.264) and muxes the
 * per-part narration WAV (AAC) into an MP4. Frames are generated on demand —
 * no intermediate PNGs — so each part renders as a single streaming pass.
 *
 *   npx tsx src/render/render.ts [--part N] [--crf 36] [--preset veryfast]
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { FONT, FPS, H, W, registerFonts } from './theme.js';
import { getFrameCanvas } from './draw.js';
import { renderSceneAt, type SceneRenderInput } from './scene.js';
import { loadAllParts, loadPart } from '../content/index.js';
import type { Part, PartAudioManifest, SentenceTiming } from '../content/types.js';
import { encodeWav } from '../tts/wav.js';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const AUDIO_DIR = path.join(ROOT, 'output/audio');

function ffmpegPath(): string {
  try {
    const install = require('@ffmpeg-installer/ffmpeg') as { path: string };
    if (existsSync(install.path)) return install.path;
  } catch {
    /* fall through */
  }
  const local = path.join(ROOT, 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
  if (existsSync(local)) return local;
  return 'ffmpeg';
}

export interface RenderOptions {
  crf?: number;
  preset?: string;
  threads?: number;
  fps?: number;
  /** Only render a sub-range (seconds) — used for QA clips. */
  from?: number;
  to?: number;
  /** Output filename override (e.g. preview clips). */
  outFile?: string;
  log?: (line: string) => void;
}

export interface RenderResult {
  file: string;
  duration: number;
  sizeMB: number;
  frames: number;
  scenes: number;
}

/** Manifest used when narration has not been synthesized yet (silent timing). */
export function buildSilentManifest(part: Part): PartAudioManifest {
  let cursor = 0;
  const scenes = part.scenes.map((scene) => {
    let local = 0.45;
    const sentences: SentenceTiming[] = scene.narration.map((text, index) => {
      const words = text.split(/\s+/).length;
      const dur = Math.max(2.2, words / 2.6 + 0.5);
      const s = { index, start: round(local), end: round(local + dur), text };
      local += dur + 0.3;
      return s;
    });
    const duration = Math.max(6.5, local - 0.3 + 1.0 + (scene.hold ?? 0));
    const entry = { id: scene.id, start: round(cursor), duration: round(duration), sentences };
    cursor += duration;
    return entry;
  });
  return { part: part.part, slug: part.slug, title: part.title, duration: round(cursor), voice: 'none', speed: 1, scenes };
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export async function renderPart(part: Part, opts: RenderOptions = {}): Promise<RenderResult> {
  registerFonts();
  const log = opts.log ?? (() => {});
  const fps = opts.fps ?? FPS;
  const crf = opts.crf ?? 36;
  const preset = opts.preset ?? 'veryfast';
  const threads = opts.threads ?? 2;
  const manifestPath = path.join(AUDIO_DIR, `part${String(part.part).padStart(2, '0')}.json`);
  const wavPath = path.join(AUDIO_DIR, `part${String(part.part).padStart(2, '0')}.wav`);
  const inputParts = 14;
  const hasAudio = existsSync(manifestPath) && existsSync(wavPath);
  const manifest: PartAudioManifest = hasAudio
    ? (JSON.parse(readFileSync(manifestPath, 'utf8')) as PartAudioManifest)
    : buildSilentManifest(part);
  if (manifest.scenes.length !== part.scenes.length) {
    throw new Error(`Manifest/scene mismatch for part ${part.part}. Re-run the TTS pass.`);
  }

  const outDir = path.join(ROOT, 'output');
  mkdirSync(outDir, { recursive: true });
  const outFile = opts.outFile
    ? path.resolve(opts.outFile)
    : path.join(outDir, `${part.file}.mp4`);
  mkdirSync(path.dirname(outFile), { recursive: true });

  const from = opts.from ?? 0;
  const to = opts.to ?? manifest.duration;
  const startFrame = Math.floor(from * fps);
  const endFrame = Math.ceil(to * fps);
  const totalFrames = Math.max(0, endFrame - startFrame);
  const { canvas, ctx } = getFrameCanvas();

  // Determine which scenes intersect [from, to)
  const sceneInputs: { input: SceneRenderInput; start: number; end: number }[] = [];
  part.scenes.forEach((scene, idx) => {
    const timing = manifest.scenes[idx]!;
    const sStart = timing.start;
    const sEnd = timing.start + timing.duration;
    if (sEnd <= from || sStart >= to) return;
    sceneInputs.push({
      input: {
        scene,
        sceneIndex: idx,
        sceneCount: part.scenes.length,
        partNo: part.part,
        partTotal: inputParts,
        start: sStart,
        duration: timing.duration,
        sentences: timing.sentences,
      },
      start: sStart,
      end: sEnd,
    });
  });

  const args: string[] = ['-y', '-hide_banner', '-loglevel', 'error'];
  args.push('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', 'pipe:0');
  if (hasAudio) {
    args.push('-ss', from.toFixed(3), '-t', (to - from).toFixed(3), '-i', wavPath);
  }
  args.push('-map', '0:v:0');
  if (hasAudio) args.push('-map', '1:a:0');
  args.push(
    '-c:v', 'libx264',
    '-preset', preset,
    '-crf', String(crf),
    '-pix_fmt', 'yuv420p',
    '-profile:v', 'high',
    '-level', '4.1',
    '-g', String(fps * 4),
    '-bf', '2',
    '-threads', String(threads),
  );
  if (hasAudio) {
    args.push('-c:a', 'aac', '-b:a', '48k', '-ar', '24000', '-ac', '1');
  }
  args.push('-t', (to - from).toFixed(3), '-movflags', '+faststart', outFile);

  const ff = spawn(ffmpegPath(), args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise<void>((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });

  const t0 = Date.now();
  let lastLog = 0;
  // Time-sliced pipeline: drawing a frame costs a few ms, and `canvas.data()`
  // (an 8.3 MB RGBA readback) forces Skia to rasterize the frame. We keep a
  // small number of 8.3 MB frame buffers in flight to ffmpeg so the encoder
  // stays fed while the next frames are drawn.
  let streamErr: Error | null = null;
  ff.stdin.on('error', (err) => {
    streamErr = err;
  });

  const PIPE_DEPTH = 3;
  const FRAME_BYTES = W * H * 4;
  let inFlight = 0;
  let nextFrame = startFrame;
  const slotWaiters: (() => void)[] = [];
  const wakeAll = (): void => {
    for (const w of slotWaiters.splice(0)) w();
  };
  const waitForSlot = (): Promise<void> =>
    inFlight < PIPE_DEPTH
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          slotWaiters.push(resolve);
        });

  const logProgress = (f: number): void => {
    const doneFrames = f - startFrame + 1;
    const now = Date.now();
    if (now - lastLog > 20000 || f === endFrame - 1) {
      lastLog = now;
      const elapsed = Math.max((now - t0) / 1000, 0.001);
      const rate = doneFrames / elapsed;
      log(`  frame ${doneFrames}/${totalFrames} (${((doneFrames / totalFrames) * 100).toFixed(0)}%) · ${rate.toFixed(1)} fps · eta ${(((totalFrames - doneFrames) / Math.max(rate, 0.1)) / 60).toFixed(1)} min`);
    }
  };

  while (nextFrame < endFrame) {
    if (streamErr) throw streamErr;
    await waitForSlot();
    if (streamErr) throw streamErr;
    const f = nextFrame++;
    const globalT = f / fps;
    // find active scene
    let active = sceneInputs[sceneInputs.length - 1]!;
    for (const si of sceneInputs) {
      if (globalT >= si.start && globalT < si.end) { active = si; break; }
      if (globalT < si.start) { active = si; break; }
    }
    const localT = Math.max(0, Math.min(active.input.duration, globalT - active.start));
    renderSceneAt(ctx, active.input, localT, globalT, manifest.duration);
    // Copy the pixels into a fresh buffer that ffmpeg can drain asynchronously.
    const raw = canvas.data();
    const frameBuf = Buffer.allocUnsafe(FRAME_BYTES);
    raw.copy(frameBuf);
    inFlight++;
    ff.stdin.write(frameBuf, () => {
      inFlight--;
      wakeAll();
    });
    logProgress(f);
  }
  // Wait for every in-flight write to complete.
  while (inFlight > 0) {
    await new Promise<void>((resolve) => slotWaiters.push(resolve));
  }
  ff.stdin.end();
  await done;
  const sizeMB = statSync(outFile).size / (1024 * 1024);
  return {
    file: outFile,
    duration: to - from,
    sizeMB,
    frames: totalFrames,
    scenes: sceneInputs.length,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const parts = get('--part') ? [await loadPart(Number(get('--part')))] : await loadAllParts();
  if (parts.length === 0) {
    console.error('No parts found in src/content/');
    process.exit(1);
  }
  const totalStart = Date.now();
  for (const part of parts) {
    console.log(`\nRendering part ${part.part}: ${part.title}`);
    const t0 = Date.now();
    const res = await renderPart(part, {
      crf: get('--crf') ? Number(get('--crf')) : undefined,
      preset: get('--preset'),
      from: get('--from') ? Number(get('--from')) : undefined,
      to: get('--to') ? Number(get('--to')) : undefined,
      outFile: get('--out'),
      log: (line) => console.log(line),
    });
    console.log(`  -> ${path.basename(res.file)} · ${res.duration.toFixed(1)}s · ${res.sizeMB.toFixed(1)} MB · ${res.frames} frames in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
  console.log(`\nTotal render time: ${((Date.now() - totalStart) / 60000).toFixed(1)} min`);
}

if (process.argv[1] && path.resolve(process.argv[1]).endsWith('render.ts')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
