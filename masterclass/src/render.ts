import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import { FPS, H, W, clamp01, easeInOutCubic, registerFonts, rgba, toneColor } from './theme.js';
import { buildTimeline, beatAt } from './curriculum.js';
import { drawBackground } from './ambient.js';
import { drawBeat, drawChrome } from './scenes.js';
import type { PlacedBeat, Timeline } from './types.js';

const FADE = 0.55;

export interface RenderOptions {
  outDir: string;
  fromFrame: number;
  toFrame: number;
  name: string;
  videoBitrateK: number;
  preset: string;
  onProgress?: (frame: number, total: number, fps: number, etaSeconds: number) => void;
}

function spawnEncoder(outFile: string, bitrateK: number, preset: string) {
  const args = [
    '-hide_banner',
    '-loglevel', 'error',
    '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${W}x${H}`,
    '-r', String(FPS),
    '-i', 'pipe:0',
    '-an',
    '-c:v', 'libx264',
    '-preset', preset,
    '-profile:v', 'high',
    '-level', '4.2',
    '-pix_fmt', 'yuv420p',
    '-b:v', `${bitrateK}k`,
    '-maxrate', `${Math.round(bitrateK * 2)}k`,
    '-bufsize', `${Math.round(bitrateK * 4)}k`,
    '-g', '60',
    '-keyint_min', '30',
    '-sc_threshold', '0',
    '-x264-params', 'aq-mode=3:ref=4:bframes=3',
    '-movflags', '+faststart',
    outFile,
  ];
  const proc = spawn(ffmpegPath.path, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d: Buffer) => {
    stderr = (stderr + d.toString()).slice(-8000);
  });
  const close = () =>
    new Promise<void>((res, rej) => {
      proc.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}\n${stderr}`))));
      proc.on('error', rej);
      proc.stdin.end();
    });
  return { stdin: proc.stdin!, close };
}

function writeFrame(stdin: NodeJS.WriteStream, buf: Buffer): Promise<void> {
  return new Promise((res, rej) => {
    const ok = stdin.write(buf, (err) => (err ? rej(err) : undefined));
    if (ok) res();
    else stdin.once('drain', () => res());
  });
}

/** Compose a single frame: background, beat (with transition), chrome. */
export function paintFrame(
  main: SKRSContext2D,
  scratch: SKRSContext2D,
  scratchCanvas: Canvas,
  timeline: Timeline,
  placed: PlacedBeat,
  globalT: number,
): void {
  const local = globalT - placed.start;
  const inTransition = placed.index > 0 && local < FADE;
  const tone = placed.act.tone;

  if (inTransition) {
    const prev = timeline.beats[placed.index - 1];
    const p = easeInOutCubic(clamp01(local / FADE));
    // Previous beat at its final pose.
    scratch.save();
    scratch.clearRect(0, 0, W, H);
    drawBackground(scratch, globalT, prev.act.tone);
    drawBeat(scratch, prev, Math.max(0.001, prev.beat.dur - 0.05), globalT, timeline);
    scratch.restore();
    main.save();
    drawBackground(main, globalT, tone);
    drawBeat(main, placed, local, globalT, timeline);
    main.globalAlpha = p;
    main.drawImage(scratchCanvas, 0, 0);
    main.globalAlpha = 1;
    // Diagonal light bar sweeping across the cut.
    const sweep = (p * 2 - 0.5) * W;
    const grad = main.createLinearGradient(sweep - 220, 0, sweep + 220, H);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, rgba(toneColor(tone), 0.10 * (1 - Math.abs(p - 0.5) * 2)));
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    main.fillStyle = grad;
    main.fillRect(0, 0, W, H);
    main.restore();
  } else {
    drawBackground(main, globalT, tone);
    drawBeat(main, placed, local, globalT, timeline);
  }

  drawChrome(main, placed, timeline, globalT);
}

export async function renderSegment(timeline: Timeline, options: RenderOptions): Promise<string> {
  registerFonts();
  await mkdir(options.outDir, { recursive: true });
  const outFile = resolve(options.outDir, `${options.name}.mp4`);
  const total = options.toFrame - options.fromFrame;
  if (total <= 0) throw new Error('empty segment range');
  const mainCanvas = new Canvas(W, H);
  const mainCtx = mainCanvas.getContext('2d');
  const scratchCanvas = new Canvas(W, H);
  const scratchCtx = scratchCanvas.getContext('2d');
  const encoder = spawnEncoder(outFile, options.videoBitrateK, options.preset);
  const t0 = Date.now();

  for (let f = 0; f < total; f++) {
    const frameIndex = options.fromFrame + f;
    const globalT = frameIndex / FPS;
    const placed = beatAt(timeline, globalT);
    paintFrame(mainCtx, scratchCtx, scratchCanvas, timeline, placed, globalT);
    await writeFrame(encoder.stdin as unknown as NodeJS.WriteStream, mainCanvas.data());
    if (f % 90 === 0) {
      const elapsed = (Date.now() - t0) / 1000;
      const rate = (f + 1) / Math.max(0.001, elapsed);
      const eta = (total - f - 1) / Math.max(0.001, rate);
      options.onProgress?.(f, total, rate, eta);
    }
  }
  await encoder.close();
  return outFile;
}

/** Render a set of stills for review (one PNG per requested second). */
export async function renderStills(timeline: Timeline, outDir: string, seconds: number[]): Promise<string[]> {
  registerFonts();
  await mkdir(outDir, { recursive: true });
  const canvas = new Canvas(W, H);
  const ctx = canvas.getContext('2d');
  const scratchCanvas = new Canvas(W, H);
  const scratch = scratchCanvas.getContext('2d');
  const files: string[] = [];
  for (const s of seconds) {
    const placed = beatAt(timeline, s);
    paintFrame(ctx, scratch, scratchCanvas, timeline, placed, s);
    const file = resolve(outDir, `still-${s.toFixed(1).padStart(7, '0')}.png`);
    await writeFile(file, await canvas.encode('png'));
    files.push(file);
  }
  return files;
}

export function segmentPlan(timeline: Timeline, seconds: number): { name: string; from: number; to: number }[] {
  const per = Math.max(1, Math.round(seconds * FPS));
  const plan: { name: string; from: number; to: number }[] = [];
  for (let from = 0, i = 0; from < timeline.totalFrames; from += per, i++) {
    plan.push({
      name: `segment-${String(i).padStart(3, '0')}`,
      from,
      to: Math.min(timeline.totalFrames, from + per),
    });
  }
  return plan;
}

export async function renderAll(
  timeline: Timeline,
  outDir: string,
  seconds: number,
  videoBitrateK: number,
  preset = 'faster',
  force = false,
): Promise<string[]> {
  const plan = segmentPlan(timeline, seconds);
  const files: string[] = [];
  for (const [i, seg] of plan.entries()) {
    const target = resolve(outDir, `${seg.name}.mp4`);
    if (!force && existsSync(target)) {
      console.log(`[render] ${seg.name} exists, skipping`);
      files.push(target);
      continue;
    }
    console.log(
      `[render] ${seg.name} frames ${seg.from}–${seg.to} (${((seg.to - seg.from) / FPS).toFixed(1)}s)`,
    );
    const file = await renderSegment(timeline, {
      outDir,
      fromFrame: seg.from,
      toFrame: seg.to,
      name: seg.name,
      videoBitrateK,
      preset,
      onProgress: (frame, total, rate, eta) => {
        if (frame % 450 === 0) {
          console.log(
            `[render] ${seg.name} ${((frame / total) * 100).toFixed(0)}% · ${rate.toFixed(1)} fps · ETA ${eta.toFixed(0)}s`,
          );
        }
      },
    });
    files.push(file);
    console.log(`[render] ${seg.name} done (${(i + 1)}/${plan.length})`);
  }
  return files;
}

export function buildTimelineForCli(): Timeline {
  return buildTimeline();
}
