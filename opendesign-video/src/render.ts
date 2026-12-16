import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, statSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import ffprobePath from '@ffprobe-installer/ffprobe';
import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { W, H, FPS, registerFonts } from './theme.js';
import { drawScene, fadeBuffers, partLabel, chrome } from './scenes.js';
import { PARTS } from './curriculum.js';
import type { Part, SceneSpec } from './types.js';

const OUT_DIR = resolve(__dirname, '..', 'out');
const FADE = 0.5; // crossfade seconds
const FADE_FRAMES = Math.round(FADE * FPS);

interface Timeline {
  scenes: { spec: SceneSpec; start: number; frames: number }[];
  totalFrames: number;
}

function buildTimeline(part: Part): Timeline {
  const scenes = part.scenes.map((spec) => ({
    spec,
    start: 0,
    frames: Math.max(1, Math.round(spec.dur * FPS)),
  }));
  let cursor = 0;
  for (const s of scenes) {
    s.start = cursor;
    cursor += s.frames;
  }
  return { scenes, totalFrames: cursor };
}

function rawPixels(canvas: Canvas): Buffer {
  return canvas.data();
}

function spawnFfmpeg(outFile: string, crf: number): {
  stdin: NodeJS.WriteStream;
  close: () => Promise<void>;
} {
  const args = [
    '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${W}x${H}`,
    '-r', String(FPS),
    '-i', 'pipe:0',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', String(crf),
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outFile,
  ];
  const proc = spawn(ffmpegPath.path, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => {
    stderr += d.toString();
    if (stderr.length > 8000) stderr = stderr.slice(-4000);
  });
  const close = () =>
    new Promise<void>((res, rej) => {
      proc.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}\n${stderr}`))));
      proc.on('error', rej);
      proc.stdin.end();
    });
  return { stdin: proc.stdin as unknown as NodeJS.WriteStream, close };
}

function writeFrame(stdin: NodeJS.WriteStream, buf: Buffer): Promise<void> {
  return new Promise((res, rej) => {
    const ok = stdin.write(buf, (err) => (err ? rej(err) : undefined));
    if (ok) res();
    else stdin.once('drain', () => res());
  });
}

async function renderPart(part: Part, crf: number): Promise<string> {
  const { scenes, totalFrames } = buildTimeline(part);
  const outFile = join(OUT_DIR, part.filename);
  console.log(
    `[part ${part.id}] ${part.name} — ${part.scenes.length} scenes, ` +
      `${(totalFrames / FPS).toFixed(1)}s, ${totalFrames} frames -> ${outFile}`,
  );
  const { stdin, close } = spawnFfmpeg(outFile, crf);
  const main = new Canvas(W, H);
  const mainCtx = main.getContext('2d');
  const label = partLabel(part);
  const t0 = Date.now();

  for (let f = 0; f < totalFrames; f++) {
    // Locate current scene.
    let idx = scenes.length - 1;
    for (let i = 0; i < scenes.length; i++) {
      if (f >= scenes[i].start && f < scenes[i].start + scenes[i].frames) {
        idx = i;
        break;
      }
    }
    const cur = scenes[idx];
    const localT = (f - cur.start) / FPS;
    const inTransition = idx > 0 && f - cur.start < FADE_FRAMES;

    if (inTransition) {
      const prev = scenes[idx - 1];
      const alpha = (f - cur.start) / FADE_FRAMES;
      const ctxA = fadeBuffers.a.getContext('2d');
      const ctxB = fadeBuffers.b.getContext('2d');
      drawScene(ctxA, prev.spec, prev.frames / FPS);
      drawScene(ctxB, cur.spec, localT);
      mainCtx.globalAlpha = 1;
      mainCtx.drawImage(fadeBuffers.a, 0, 0);
      mainCtx.globalAlpha = alpha;
      mainCtx.drawImage(fadeBuffers.b, 0, 0);
      mainCtx.globalAlpha = 1;
    } else {
      drawScene(mainCtx, cur.spec, localT);
    }

    const progress =
      (cur.start + (f - cur.start)) / totalFrames;
    chrome(mainCtx, {
      partLabel: label,
      index: idx,
      total: scenes.length,
      progress,
    });

    await writeFrame(stdin, rawPixels(main));

    if (f % 300 === 0) {
      const elapsed = (Date.now() - t0) / 1000;
      const fps = (f + 1) / elapsed;
      const eta = (totalFrames - f - 1) / Math.max(fps, 1);
      console.log(
        `[part ${part.id}] frame ${f + 1}/${totalFrames} (${((f + 1) / totalFrames) * 100 | 0}%) ` +
          `${fps.toFixed(1)} fps, ETA ${eta.toFixed(0)}s`,
      );
    }
  }
  await close();
  const mb = statSync(outFile).size / (1024 * 1024);
  console.log(`[part ${part.id}] done: ${outFile} (${mb.toFixed(2)} MB)`);
  return outFile;
}

function concatParts(): string {
  const files = PARTS.map((p) => join(OUT_DIR, p.filename));
  for (const f of files) {
    if (!existsSync(f)) throw new Error(`Missing ${f} — render parts first.`);
  }
  const listFile = join(OUT_DIR, 'concat-list.txt');
  writeFileSync(listFile, files.map((f) => `file '${f}'`).join('\n'));
  const outFile = join(OUT_DIR, 'system-design-primer-complete-course.mp4');
  execFileSync(ffmpegPath.path, [
    '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', outFile,
  ], { stdio: 'inherit' });
  const mb = statSync(outFile).size / (1024 * 1024);
  console.log(`complete course: ${outFile} (${mb.toFixed(2)} MB)`);
  return outFile;
}

function probe(): void {
  const rows: { file: string; mb: number; dur: string }[] = [];
  for (const f of readdirSync(OUT_DIR).filter((x) => x.endsWith('.mp4'))) {
    const p = join(OUT_DIR, f);
    const out = execFileSync(ffprobePath.path, [
      '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', p,
    ]).toString();
    const j = JSON.parse(out).format;
    rows.push({
      file: f,
      mb: statSync(p).size / (1024 * 1024),
      dur: `${Math.floor(Number(j.duration) / 60)}m${(Number(j.duration) % 60).toFixed(0)}s`,
    });
  }
  rows.sort((a, b) => b.mb - a.mb);
  console.table(rows);
}

async function main(): Promise<void> {
  registerFonts();
  mkdirSync(OUT_DIR, { recursive: true });
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const crf = Number(get('--crf') ?? 28);

  if (args.includes('--probe')) return void probe();
  if (args.includes('--concat')) return void concatParts();
  if (args.includes('--scene')) {
    // Debug: render one scene as PNG still.
    const partId = Number(get('--part') ?? 1);
    const sceneIdx = Number(get('--scene') ?? 0);
    const part = PARTS.find((p) => p.id === partId)!;
    const spec = part.scenes[sceneIdx];
    const c = new Canvas(W, H);
    drawScene(c.getContext('2d'), spec, Number(get('--t') ?? spec.dur * 0.7));
    chrome(c.getContext('2d'), {
      partLabel: partLabel(part),
      index: sceneIdx,
      total: part.scenes.length,
      progress: sceneIdx / part.scenes.length,
    });
    const out = join(OUT_DIR, `debug-part${partId}-scene${sceneIdx}.png`);
    writeFileSync(out, await c.encode('png'));
    console.log(`wrote ${out}`);
    return;
  }
  if (args.includes('--all')) {
    for (const part of PARTS) await renderPart(part, crf);
    console.log('all parts rendered. run --concat to build the complete course.');
    return;
  }
  const partArg = get('--part');
  if (partArg) {
    const part = PARTS.find((p) => p.id === Number(partArg));
    if (!part) throw new Error(`unknown part ${partArg}`);
    await renderPart(part, crf);
    return;
  }
  console.log('usage: tsx src/render.ts [--part N | --all] [--concat] [--probe] [--crf N] [--scene N --part N]');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
