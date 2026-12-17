/**
 * Definitive Edition renderer (TypeScript + @napi-rs/canvas + FFmpeg),
 * following the OpenDesign HyperFrames workflow in
 * `../opendesign-video/src/render.ts` and extending it with:
 *
 * - per-scene synthetic narration (eSpeak NG, cached — see narrate.ts),
 * - the continuous original soundtrack (soundtrack.ts), looped from the
 *   first frame, sidechain-ducked under the voice,
 * - constant 30 fps frames from the continuous motion layer (motion.ts),
 * - embedded chapters (one per scene) and selectable English captions,
 * - a JSON manifest per part with frame-exact scene timings, which the
 *   guide/verify steps consume. Renders are deterministic.
 *
 * Usage:
 *   tsx src/render.ts --trailer [--crf 18]     proof trailer (out/trailer.mp4)
 *   tsx src/render.ts --part 3                 one curriculum part
 *   tsx src/render.ts --all                    every part, largest-stable order
 *   tsx src/render.ts --concat                 complete film from part manifests
 *   tsx src/render.ts --scene 2 --part 1 --t 5 debug PNG still
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import { Canvas } from '@napi-rs/canvas';
import { W, H, FPS, registerFonts } from './theme.js';
import { drawScene, fadeBuffers, partLabel, chrome } from './scenes.js';
import { PARTS, trailer } from './curriculum.js';
import { setMotionBoost } from './motion.js';
import type { Part } from './types.js';
import { narratePart, buildNarrationTrack, type SceneTiming } from './narrate.js';
import { writeSoundtrackWav, LOOP_SECONDS } from './soundtrack.js';
import { buildSrt, buildFfmetadata, cuesFromTimings, type Chapter } from './captions.js';

const OUT_DIR = resolve(import.meta.dirname, '..', 'out');
const FADE = 0.5;
const FADE_FRAMES = Math.round(FADE * FPS);
const FFMPEG = ffmpegPath.path;
const RELEASE_TITLE = 'System Design: From First Principles to Production — Definitive Edition';
let MOTION_BOOST = 1;
const RELEASE_COMMENT =
  'Definitive Edition redesigned in TypeScript via the nexu-io/open-design HyperFrames workflow. ' +
  'Continuous 30fps motion in every second; original synthesized ambient soundtrack throughout; ' +
  'synthetic eSpeak NG English narration (labelled synthetic). Adapted from Donne Martin, ' +
  'System Design Primer contributors, CC BY 4.0.';

interface TimelineScene {
  timing: SceneTiming;
  startFrame: number;
  frames: number;
}

function quantize(timings: SceneTiming[]): { scenes: TimelineScene[]; totalFrames: number; totalDuration: number } {
  const scenes: TimelineScene[] = [];
  let cursor = 0;
  for (const timing of timings) {
    const frames = Math.max(1, Math.round(timing.duration * FPS));
    const q: SceneTiming = { ...timing, duration: frames / FPS, start: cursor / FPS };
    scenes.push({ timing: q, startFrame: cursor, frames });
    cursor += frames;
  }
  return { scenes, totalFrames: cursor, totalDuration: cursor / FPS };
}

function manifestPathFor(part: Part): string {
  return join(OUT_DIR, `manifest-part${String(part.id).padStart(2, '0')}.json`);
}

function previousDuration(partId: number): number {
  let sum = 0;
  for (const p of PARTS) {
    if (p.id >= partId) break;
    const mp = manifestPathFor(p);
    if (existsSync(mp)) sum += Number(JSON.parse(readFileSync(mp, 'utf8')).totalDuration ?? 0);
  }
  return sum;
}

function ensureSoundtrack(): string {
  const p = join(OUT_DIR, 'soundtrack.wav');
  if (!existsSync(p)) writeSoundtrackWav(p);
  return p;
}

function writeFrame(stdin: any, buf: Buffer): Promise<void> {
  return new Promise((res, rej) => {
    const ok = stdin.write(buf, (err: Error) => (err ? rej(err) : undefined));
    if (ok) res();
    else stdin.once('drain', () => res());
  });
}

interface RenderOpts { crf: number; fadeOut: boolean; musicOffset: number; outFile?: string; manifestName?: string }

async function renderPart(part: Part, opts: RenderOpts): Promise<any> {
  mkdirSync(OUT_DIR, { recursive: true });
  const label = part.id === 0 ? 'PROOF TRAILER' : partLabel(part);
  console.log(`[part ${part.id}] ${part.name} — narrating ${part.scenes.length} scenes…`);
  const rawTimings = await narratePart(part);
  const { scenes, totalFrames, totalDuration } = quantize(rawTimings);
  const timings = scenes.map((s) => s.timing);
  const words = timings.reduce((n, t) => n + t.say.split(/\s+/).filter(Boolean).length, 0);
  console.log(`[part ${part.id}] ${part.scenes.length} scenes, ${totalDuration.toFixed(1)}s, ${totalFrames} frames, ${words} narration words`);

  const narrationTrack = join(OUT_DIR, `narration-track-part${String(part.id).padStart(2, '0')}.wav`);
  buildNarrationTrack(timings, narrationTrack);
  const soundtrack = ensureSoundtrack();

  const chapters: Chapter[] = scenes.map((s, i) => ({
    start: s.startFrame / FPS,
    end: ((i + 1 < scenes.length ? scenes[i + 1].startFrame : totalFrames)) / FPS,
    title: `${label} — ${s.timing.title}`,
  }));
  const metaFile = join(OUT_DIR, `chapters-part${String(part.id).padStart(2, '0')}.ffmeta`);
  writeFileSync(metaFile, buildFfmetadata(chapters, {
    title: part.id === 0 ? `${RELEASE_TITLE} — Proof Trailer` : `${RELEASE_TITLE} — ${part.name}`,
    artist: 'System Design Primer (Donne Martin and contributors), CC BY 4.0; Definitive Edition production in TypeScript/OpenDesign',
    comment: RELEASE_COMMENT,
  }));
  const srtFile = join(OUT_DIR, `captions-part${String(part.id).padStart(2, '0')}.srt`);
  writeFileSync(srtFile, buildSrt(cuesFromTimings(timings)));

  const outFile = opts.outFile ?? join(OUT_DIR, part.filename);
  const fadeOutFilter = opts.fadeOut ? `,afade=t=out:st=${Math.max(0, totalDuration - 3).toFixed(2)}:d=3` : '';
  const filter = [
    `[2:a]atrim=start=${opts.musicOffset.toFixed(3)},asetpts=N/SR/TB,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=0.85,afade=t=in:st=0:d=2${fadeOutFilter}[music]`,
    `[1:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[voice]`,
    `[voice]asplit[v1][v2]`,
    `[music][v2]sidechaincompress=threshold=0.02:ratio=10:attack=200:release=800:makeup=1[ducked]`,
    `[v1][ducked]amix=inputs=2:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.95[aout]`,
  ].join(';');

  const args = [
    '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0',
    '-i', narrationTrack,
    '-stream_loop', '-1', '-i', soundtrack,
    '-i', metaFile,
    '-i', srtFile,
    '-filter_complex', filter,
    '-map', '0:v:0', '-map', '[aout]', '-map', '4:s:0',
    '-map_metadata', '3', '-map_chapters', '3',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(opts.crf), '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-ar', '48000',
    '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English (synthetic narration)',
    '-t', totalDuration.toFixed(3),
    '-movflags', '+faststart',
    outFile,
  ];
  const proc = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  proc.stdin.on('error', () => {}); // ffmpeg may exit early on a filter error; `done` surfaces its stderr
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr = (stderr + d.toString()).slice(-8000); });
  const done = new Promise<void>((res, rej) => {
    proc.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}\n${stderr}`))));
    proc.on('error', rej);
  });

  const main = new Canvas(W, H);
  const mainCtx = main.getContext('2d');
  const t0 = Date.now();
  try {
  for (let f = 0; f < totalFrames; f++) {
    let idx = scenes.length - 1;
    for (let i = 0; i < scenes.length; i++) {
      if (f >= scenes[i].startFrame && f < scenes[i].startFrame + scenes[i].frames) { idx = i; break; }
    }
    const cur = scenes[idx];
    const localT = (f - cur.startFrame) / FPS;
    const globalT = f / FPS;
    if (idx > 0 && f - cur.startFrame < FADE_FRAMES) {
      const prev = scenes[idx - 1];
      const alpha = (f - cur.startFrame) / FADE_FRAMES;
      const ctxA = fadeBuffers.a.getContext('2d');
      const ctxB = fadeBuffers.b.getContext('2d');
      drawScene(ctxA, prev.timing.kind ? part.scenes[idx - 1] : part.scenes[idx - 1], prev.frames / FPS, idx - 1, cur.startFrame / FPS);
      drawScene(ctxB, part.scenes[idx], localT, idx, globalT);
      mainCtx.globalAlpha = 1;
      mainCtx.drawImage(fadeBuffers.a, 0, 0);
      mainCtx.globalAlpha = alpha;
      mainCtx.drawImage(fadeBuffers.b, 0, 0);
      mainCtx.globalAlpha = 1;
    } else {
      drawScene(mainCtx, part.scenes[idx], localT, idx, globalT);
    }
    chrome(mainCtx, { partLabel: label, index: idx, total: scenes.length, progress: f / totalFrames, t: globalT });
    await writeFrame(proc.stdin, main.data());
    if (f % 900 === 0 && f > 0) {
      const elapsed = (Date.now() - t0) / 1000;
      const fps = f / elapsed;
      console.log(`[part ${part.id}] frame ${f}/${totalFrames} (${((f / totalFrames) * 100) | 0}%, ${fps.toFixed(1)} fps, ETA ${((totalFrames - f) / Math.max(fps, 1)).toFixed(0)}s)`);
    }
  }
  } catch (err) {
    proc.kill('SIGKILL');
    throw new Error(`${String(err)}\n--- ffmpeg stderr ---\n${stderr}`);
  }
  proc.stdin.end();
  await done;

  const manifest = {
    part: part.id, slug: part.slug, name: part.name, filename: part.filename,
    label, crf: opts.crf, motionBoost: MOTION_BOOST, fps: FPS, width: W, height: H,
    musicOffsetSeconds: opts.musicOffset, fadeOut: opts.fadeOut,
    totalFrames, totalDuration,
    narrationWords: words,
    file: outFile, bytes: statSync(outFile).size,
    scenes: timings.map((t) => ({
      index: t.index, kind: t.kind, title: t.title, start: t.start, duration: t.duration,
      narrationSeconds: t.narrationSeconds, say: t.say,
    })),
  };
  writeFileSync(join(OUT_DIR, opts.manifestName ?? `manifest-part${String(part.id).padStart(2, '0')}.json`), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`[part ${part.id}] done: ${outFile} (${(statSync(outFile).size / 1048576).toFixed(2)} MB, ${totalDuration.toFixed(1)}s)`);
  return manifest;
}

function concatParts(): string {
  const manifests = PARTS.map((p) => {
    const mp = manifestPathFor(p);
    if (!existsSync(mp)) throw new Error(`missing manifest for part ${p.id} — render it first`);
    return JSON.parse(readFileSync(mp, 'utf8'));
  });
  const listFile = join(OUT_DIR, 'concat-list.txt');
  writeFileSync(listFile, manifests.map((m) => `file '${resolve(OUT_DIR, m.filename)}'`).join('\n') + '\n');
  const tmp = join(OUT_DIR, 'complete-nosub.mp4');
  execFileSync(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', tmp], { stdio: 'inherit' });

  // Global chapters + captions with cumulative offsets.
  const chapters: Chapter[] = [];
  let cues: ReturnType<typeof cuesFromTimings> = [];
  let offset = 0;
  for (const m of manifests) {
    for (const sc of m.scenes) {
      chapters.push({ start: offset + sc.start, end: offset + sc.start + sc.duration, title: `${m.label} — ${sc.title}` });
    }
    cues = cues.concat(cuesFromTimings(m.scenes.map((sc: any) => ({ start: sc.start, duration: sc.duration, narrationSeconds: sc.narrationSeconds, say: sc.say })), offset));
    offset += m.totalDuration;
  }
  const metaFile = join(OUT_DIR, 'complete.ffmeta');
  writeFileSync(metaFile, buildFfmetadata(chapters, {
    title: RELEASE_TITLE,
    artist: 'System Design Primer (Donne Martin and contributors), CC BY 4.0; Definitive Edition production in TypeScript/OpenDesign',
    comment: RELEASE_COMMENT,
  }));
  const srtFile = join(OUT_DIR, 'captions-complete.srt');
  writeFileSync(srtFile, buildSrt(cues));

  const outFile = join(OUT_DIR, 'system-design-masterclass-definitive.mp4');
  execFileSync(FFMPEG, [
    '-y', '-i', tmp, '-i', metaFile, '-i', srtFile,
    '-map', '0:v:0', '-map', '0:a:0', '-map', '2:s:0',
    '-map_metadata', '1', '-map_chapters', '1',
    '-c', 'copy', '-c:s', 'mov_text',
    '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English (synthetic narration)',
    '-movflags', '+faststart', outFile,
  ], { stdio: 'inherit' });
  const mb = statSync(outFile).size / 1048576;
  console.log(`complete film: ${outFile} (${mb.toFixed(2)} MB, ${offset.toFixed(1)}s, ${chapters.length} chapters)`);
  return outFile;
}

async function main(): Promise<void> {
  registerFonts();
  mkdirSync(OUT_DIR, { recursive: true });
  const args = process.argv.slice(2);
  const get = (flag: string) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
  const crf = Number(get('--crf') ?? 18); // CRF 18: near-transparent for flat-design slides; motion raises bitrate vs static editions
  MOTION_BOOST = Number(get('--motion-boost') ?? 1);
  setMotionBoost(MOTION_BOOST);

  if (args.includes('--concat')) { concatParts(); return; }
  if (args.includes('--trailer')) {
    await renderPart(trailer, { crf, fadeOut: true, musicOffset: 0, outFile: join(OUT_DIR, 'trailer.mp4'), manifestName: 'manifest-trailer.json' });
    return;
  }
  if (args.includes('--scene')) {
    const partId = Number(get('--part') ?? 0);
    const part = partId === 0 ? trailer : PARTS.find((p) => p.id === partId)!;
    const sceneIdx = Number(get('--scene') ?? 0);
    const spec = part.scenes[sceneIdx];
    const c = new Canvas(W, H);
    drawScene(c.getContext('2d'), spec, Number(get('--t') ?? spec.dur * 0.7), sceneIdx, Number(get('--t') ?? spec.dur * 0.7));
    chrome(c.getContext('2d'), { partLabel: partLabel(part), index: sceneIdx, total: part.scenes.length, progress: sceneIdx / part.scenes.length, t: 3 });
    const out = join(OUT_DIR, `debug-part${partId}-scene${sceneIdx}.png`);
    writeFileSync(out, await c.encode('png'));
    console.log(`wrote ${out}`);
    return;
  }
  if (args.includes('--all')) {
    let offset = 0;
    for (let i = 0; i < PARTS.length; i++) {
      const m = await renderPart(PARTS[i], { crf, fadeOut: i === PARTS.length - 1, musicOffset: offset % LOOP_SECONDS });
      offset += m.totalDuration;
    }
    console.log('all parts rendered. run --concat to build the complete film.');
    return;
  }
  const partArg = get('--part');
  if (partArg) {
    const part = PARTS.find((p) => p.id === Number(partArg));
    if (!part) throw new Error(`unknown part ${partArg}`);
    const isLast = part.id === Math.max(...PARTS.map((p) => p.id));
    await renderPart(part, { crf, fadeOut: isLast, musicOffset: previousDuration(part.id) % LOOP_SECONDS });
    return;
  }
  console.log('usage: tsx src/render.ts [--trailer | --part N | --all | --concat | --scene N --part N] [--crf 16]');
}

main().catch((err) => { console.error(err); process.exit(1); });
