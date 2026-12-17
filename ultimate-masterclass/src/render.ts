import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, statSync, readdirSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import ffprobePath from '@ffprobe-installer/ffprobe';
import { Canvas } from '@napi-rs/canvas';
import { W, H, FPS, registerFonts, T } from './theme.js';
import { drawScene, fadeBuffers, chapterLabel, chrome } from './scenes.js';
import { overlayChrome } from './motion.js';
import { CHAPTERS, buildTimeline, sceneMarks, chapterMarks } from './curriculum.js';
import { renderSoundtrack } from './audio.js';
import type { Chapter, SceneSpec } from './types.js';

const OUT_DIR = resolve(__dirname, '..', 'out');
const REPO_ROOT = resolve(__dirname, '..', '..');
const FADE = 0.5;
const FADE_FRAMES = Math.round(FADE * FPS);
const BOUNDARY_FRAMES = Math.round(0.35 * FPS); // fade to/from black at chapter edges

/* ------------------------------- encoding --------------------------------- */

function spawnFfmpeg(outFile: string, crf: number, threads: number, tune: string): {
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
    '-preset', 'slow',
    '-crf', String(crf),
    ...(tune && tune !== 'none' ? ['-tune', tune] : []),
    '-pix_fmt', 'yuv420p',
    ...(threads > 0 ? ['-threads', String(threads)] : []),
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

/* ------------------------------- rendering -------------------------------- */

async function renderChapter(
  chapter: Chapter,
  crf: number,
  threads: number,
  tune: string,
): Promise<string> {
  const outFile = join(OUT_DIR, chapter.filename);
  const scenes = chapter.scenes.map((spec) => ({
    spec,
    start: 0,
    frames: Math.max(1, Math.round(spec.dur * FPS)),
  }));
  let cursor = 0;
  for (const s of scenes) {
    s.start = cursor;
    cursor += s.frames;
  }
  const totalFrames = cursor;
  console.log(
    `[ch ${chapter.id}] ${chapter.name} — ${chapter.scenes.length} scenes, ` +
      `${(totalFrames / FPS).toFixed(1)}s, ${totalFrames} frames → ${chapter.filename}`,
  );
  const { stdin, close } = spawnFfmpeg(outFile, crf, threads, tune);
  const main = new Canvas(W, H);
  const mainCtx = main.getContext('2d');
  const label = chapterLabel(chapter);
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

    // Chapter-boundary fades (from/to black) for cinematic punctuation.
    let black = 0;
    if (f < BOUNDARY_FRAMES) black = 1 - f / BOUNDARY_FRAMES;
    else if (f >= totalFrames - BOUNDARY_FRAMES) black = (f - (totalFrames - BOUNDARY_FRAMES)) / BOUNDARY_FRAMES;
    if (black > 0) {
      mainCtx.fillStyle = `rgba(4, 6, 12, ${black.toFixed(3)})`;
      mainCtx.fillRect(0, 0, W, H);
    }

    const progress = f / totalFrames;
    overlayChrome(mainCtx, localT, progress);
    chrome(mainCtx, {
      partLabel: label,
      index: idx,
      total: scenes.length,
      progress,
    });

    await writeFrame(stdin, main.data());

    if (f % 300 === 0) {
      const elapsed = (Date.now() - t0) / 1000;
      const fps = (f + 1) / elapsed;
      const eta = (totalFrames - f - 1) / Math.max(fps, 1);
      console.log(
        `[ch ${chapter.id}] frame ${f + 1}/${totalFrames} (${(((f + 1) / totalFrames) * 100) | 0}%) ` +
          `${fps.toFixed(1)} fps, ETA ${eta.toFixed(0)}s`,
      );
    }
  }
  await close();
  const mb = statSync(outFile).size / (1024 * 1024);
  console.log(`[ch ${chapter.id}] done: ${outFile} (${mb.toFixed(2)} MB)`);
  return outFile;
}

/* --------------------------------- concat --------------------------------- */

function concatChapters(): string {
  const files = CHAPTERS.map((c) => join(OUT_DIR, c.filename));
  for (const f of files) {
    if (!existsSync(f)) throw new Error(`Missing ${f} — render chapters first.`);
  }
  const listFile = join(OUT_DIR, 'concat-list.txt');
  writeFileSync(listFile, files.map((f) => `file '${f}'`).join('\n'));
  const outFile = join(OUT_DIR, 'masterclass-video.mp4');
  execFileSync(ffmpegPath.path, [
    '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', outFile,
  ], { stdio: 'inherit' });
  const mb = statSync(outFile).size / (1024 * 1024);
  console.log(`concatenated video: ${outFile} (${mb.toFixed(2)} MB)`);
  return outFile;
}

/* ---------------------------------- audio ---------------------------------- */

async function buildAudio(): Promise<string> {
  const tl = buildTimeline();
  const totalSec = tl.totalFrames / FPS;
  const outFile = join(OUT_DIR, 'soundtrack.m4a');
  console.log(`[audio] generating ${(totalSec / 60).toFixed(1)} min continuous soundtrack…`);
  await renderSoundtrack(outFile, totalSec, {
    scenes: sceneMarks(tl),
    chapters: chapterMarks(tl),
  });
  return outFile;
}

/* ----------------------------------- mux ----------------------------------- */

function mux(): string {
  const video = join(OUT_DIR, 'masterclass-video.mp4');
  const audio = join(OUT_DIR, 'soundtrack.m4a');
  if (!existsSync(video)) throw new Error('Missing masterclass-video.mp4 — run --concat first.');
  if (!existsSync(audio)) throw new Error('Missing soundtrack.m4a — run --audio first.');
  const outFile = join(OUT_DIR, 'system-design-masterclass.mp4');
  execFileSync(ffmpegPath.path, [
    '-y',
    '-i', video,
    '-i', audio,
    '-c:v', 'copy',
    '-c:a', 'copy',
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-shortest',
    '-movflags', '+faststart',
    outFile,
  ], { stdio: 'inherit' });
  const mb = statSync(outFile).size / (1024 * 1024);
  console.log(`muxed final film: ${outFile} (${mb.toFixed(2)} MB)`);
  return outFile;
}

function publish(): void {
  const src = join(OUT_DIR, 'system-design-masterclass.mp4');
  if (!existsSync(src)) throw new Error('Nothing to publish — run --mux first.');
  const dst = join(REPO_ROOT, 'system-design-masterclass.mp4');
  copyFileSync(src, dst);
  const mb = statSync(dst).size / (1024 * 1024);
  console.log(`published → ${dst} (${mb.toFixed(2)} MB)`);
}

/* ---------------------------------- probe ---------------------------------- */

function probe(): void {
  const rows: { file: string; mb: number; dur: string; streams: string }[] = [];
  const dir = existsSync(OUT_DIR) ? OUT_DIR : REPO_ROOT;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mp4'))) {
    const p = join(dir, f);
    const out = execFileSync(ffprobePath.path, [
      '-v', 'error', '-show_entries', 'format=duration,size', '-show_entries', 'stream=codec_type,codec_name,width,height',
      '-of', 'json', p,
    ]).toString();
    const j = JSON.parse(out);
    const dur = Number(j.format.duration);
    const streams = (j.streams ?? []).map((s: { codec_type: string; codec_name: string; width?: number; height?: number }) =>
      s.codec_type === 'video' ? `${s.codec_name} ${s.width}x${s.height}` : s.codec_name).join(' + ');
    rows.push({
      file: f,
      mb: statSync(p).size / (1024 * 1024),
      dur: `${Math.floor(dur / 60)}m${(dur % 60).toFixed(0)}s`,
      streams,
    });
  }
  rows.sort((a, b) => b.mb - a.mb);
  console.table(rows);
}

/* --------------------------------- verify ---------------------------------- */

function runFfmpegRaw(args: string[], onChunk: (b: Buffer) => void): Promise<void> {
  return new Promise((res, rej) => {
    const proc = spawn(ffmpegPath.path, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    proc.stdout.on('data', onChunk);
    proc.stderr.on('data', (d) => {
      err += d.toString();
    });
    proc.on('close', (code) => (code === 0 ? res() : rej(new Error(err.slice(-2000)))));
    proc.on('error', rej);
  });
}

async function verify(): Promise<void> {
  const film = join(OUT_DIR, 'system-design-masterclass.mp4');
  if (!existsSync(film)) throw new Error('Missing final film — run --mux first.');
  const ffprobe = JSON.parse(execFileSync(ffprobePath.path, [
    '-v', 'error', '-show_entries', 'format=duration,bit_rate', '-show_entries', 'stream=codec_type,codec_name,duration',
    '-of', 'json', film,
  ]).toString());
  const dur = Number(ffprobe.format.duration);
  const vStream = ffprobe.streams.find((s: { codec_type: string }) => s.codec_type === 'video');
  const aStream = ffprobe.streams.find((s: { codec_type: string }) => s.codec_type === 'audio');
  console.log(`\n== FINAL FILM ==`);
  console.log(`duration: ${dur.toFixed(2)}s (${(dur / 60).toFixed(1)} min)`);
  console.log(`size: ${(statSync(film).size / 1024 / 1024).toFixed(1)} MB, bitrate: ${Math.round(Number(ffprobe.format.bit_rate) / 1000)} kbps`);
  console.log(`video: ${vStream?.codec_name} ${vStream?.width}x${vStream?.height} @ ${vStream?.r_frame_rate}`);
  console.log(`audio: ${aStream?.codec_name} ${aStream?.sample_rate}Hz ${aStream?.channels}ch, ${aStream?.duration}s`);

  // 1) ANIMATION DENSITY: 1 frame per second, mean abs diff between consecutive seconds.
  const VW = 192, VH = 108;
  const frameSize = VW * VH;
  const chunks: Buffer[] = [];
  await runFfmpegRaw(
    ['-y', '-i', film, '-vf', `fps=1,scale=${VW}:${VH},format=gray`, '-f', 'rawvideo', 'pipe:1'],
    (b) => chunks.push(b),
  );
  const gray = Buffer.concat(chunks);
  const nFrames = Math.floor(gray.length / frameSize);
  let minDiff = Infinity;
  let minAt = -1;
  let dead = 0;
  const diffs: number[] = [];
  for (let i = 1; i < nFrames; i++) {
    let sum = 0;
    const a = (i - 1) * frameSize;
    const b = i * frameSize;
    for (let p = 0; p < frameSize; p++) sum += Math.abs(gray[a + p] - gray[b + p]);
    const d = sum / frameSize;
    diffs.push(d);
    if (d < minDiff) {
      minDiff = d;
      minAt = i;
    }
    if (d < 0.4) dead++;
  }
  const avg = diffs.reduce((s, x) => s + x, 0) / Math.max(1, diffs.length);
  console.log(`\n== ANIMATION DENSITY (per-second frame diff, gray 0-255) ==`);
  console.log(`samples: ${nFrames} seconds · avg diff ${avg.toFixed(3)} · min diff ${minDiff.toFixed(3)} @ t=${minAt}s`);
  console.log(`seconds with diff < 0.4 (dead): ${dead} / ${Math.max(0, nFrames - 1)}`);

  // 2) AUDIO COVERAGE: per-second RMS of the muxed soundtrack.
  const aChunks: Buffer[] = [];
  await runFfmpegRaw(['-y', '-i', film, '-f', 's16le', '-ac', '1', '-ar', '8000', 'pipe:1'], (b) => aChunks.push(b));
  const pcm = Buffer.concat(aChunks);
  const perSec = 8000;
  const nSec = Math.floor(pcm.length / perSec / 2);
  let minRms = Infinity;
  let minRmsAt = -1;
  let quiet = 0;
  for (let s = 0; s < nSec; s++) {
    let acc = 0;
    for (let i = 0; i < perSec; i++) {
      const v = pcm.readInt16LE((s * perSec + i) * 2) / 32768;
      acc += v * v;
    }
    const rms = Math.sqrt(acc / perSec);
    if (rms < minRms) {
      minRms = rms;
      minRmsAt = s;
    }
    if (rms < 0.005) quiet++;
  }
  console.log(`\n== SOUNDTRACK COVERAGE (per-second RMS) ==`);
  console.log(`seconds analyzed: ${nSec} · min RMS ${minRms.toFixed(5)} (${(20 * Math.log10(Math.max(minRms, 1e-6))).toFixed(1)} dBFS) @ t=${minRmsAt}s`);
  console.log(`near-silent seconds (RMS < 0.005): ${quiet} / ${nSec}`);

  const pass = dead === 0 && quiet <= 2 && Math.abs(dur - nSec) <= 2;
  console.log(`\n${pass ? '✅ VERIFICATION PASSED' : '❌ VERIFICATION FAILED'} — animations in every second + unbroken soundtrack`);
  if (!pass) process.exitCode = 1;
}

/* ------------------------------ debug still -------------------------------- */

async function still(): Promise<void> {
  const chapterId = Number(getArg('--chapter') ?? 1);
  const sceneIdx = Number(getArg('--scene') ?? 0);
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter) throw new Error(`unknown chapter ${chapterId}`);
  const spec = chapter.scenes[sceneIdx];
  if (!spec) throw new Error(`unknown scene ${sceneIdx}`);
  const c = new Canvas(W, H);
  const ctx = c.getContext('2d');
  const t = Number(getArg('--t') ?? spec.dur * 0.7);
  drawScene(ctx, spec, t);
  overlayChrome(ctx, t, sceneIdx / Math.max(1, chapter.scenes.length));
  chrome(ctx, {
    partLabel: chapterLabel(chapter),
    index: sceneIdx,
    total: chapter.scenes.length,
    progress: sceneIdx / chapter.scenes.length,
  });
  const out = join(OUT_DIR, `debug-ch${chapterId}-scene${sceneIdx}.png`);
  writeFileSync(out, await c.encode('png'));
  console.log(`wrote ${out}`);
}

/* ----------------------------------- cli ----------------------------------- */

const args = process.argv.slice(2);
function getArg(flag: string): string | undefined {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}

async function main(): Promise<void> {
  registerFonts();
  mkdirSync(OUT_DIR, { recursive: true });
  const crf = Number(getArg('--crf') ?? 14);
  const threads = Number(getArg('--threads') ?? 0);
  const tune = getArg('--tune') ?? 'animation';

  if (args.includes('--probe')) return void probe();
  if (args.includes('--verify')) return void verify();
  if (args.includes('--still')) return void still();
  if (args.includes('--concat')) return void concatChapters();
  if (args.includes('--audio')) return void buildAudio();
  if (args.includes('--mux')) return void mux();
  if (args.includes('--publish')) return void publish();

  const chain = getArg('--chain');
  if (chain) {
    const ids = chain.split(',').map(Number);
    for (const id of ids) {
      const ch = CHAPTERS.find((c) => c.id === id);
      if (!ch) throw new Error(`unknown chapter ${id}`);
      await renderChapter(ch, crf, threads, tune);
    }
    return;
  }
  const chArg = getArg('--chapter');
  if (chArg) {
    const ch = CHAPTERS.find((c) => c.id === Number(chArg));
    if (!ch) throw new Error(`unknown chapter ${chArg}`);
    await renderChapter(ch, crf, threads, tune);
    return;
  }
  if (args.includes('--all')) {
    for (const ch of CHAPTERS) await renderChapter(ch, crf, threads, tune);
    console.log('all chapters rendered. next: --concat, --audio, --mux, --publish');
    return;
  }
  if (args.includes('--stats')) {
    const tl = buildTimeline();
    console.log(`chapters: ${CHAPTERS.length} · scenes: ${tl.scenes.length} · frames: ${tl.totalFrames} · duration: ${(tl.totalFrames / FPS / 60).toFixed(1)} min`);
    for (const c of tl.chapterStarts) {
      console.log(`  ch ${String(c.chapter.id).padStart(2, '0')} ${c.chapter.name} — ${c.chapter.scenes.length} scenes, ${(c.frames / FPS).toFixed(0)}s`);
    }
    return;
  }
  console.log('usage: tsx src/render.ts [--chain 1,2] [--chapter N | --all] [--concat] [--audio] [--mux] [--publish] [--verify] [--probe] [--stats] [--still --chapter N --scene S --t T] [--crf N] [--threads N] [--tune animation|none]');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
