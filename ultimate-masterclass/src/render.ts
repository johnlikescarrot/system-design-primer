/**
 * Ultimate Masterclass renderer — TypeScript + open-design video-hyperframes
 * workflow: pre-built scene sprites -> Skia canvas frames -> rawvideo pipe ->
 * libx264 MP4. Per-act video, then mux with the synthesized score, then
 * concatenate all acts into the final film.
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import ffprobePath from '@ffprobe-installer/ffprobe';
import { Canvas } from '@napi-rs/canvas';
import { W, H, FPS, registerFonts } from './theme.js';
import { ACTS, actStartTimes } from './curriculum.js';
import { XFADE, buildTimeline, sceneDur, type TimelineCue } from './timeline.js';
import { buildScene, type BuiltScene } from './scenes.js';
import { drawBackground, type MusicLevel } from './background.js';
import { drawChrome } from './chrome.js';
import { levelAt, renderActAudio, renderActAudioRange } from './soundtrack.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'out');
const FILM_FILE = 'system-design-masterclass.mp4';

const CRF = Number(process.env.UM_CRF ?? 20); // calibrated: film ~1.2GB, reels <100MB
const PRESET = process.env.UM_PRESET ?? 'veryfast';

function spawnEncoder(outFile: string, crf: number, preset: string): { stdin: NodeJS.WriteStream; close: () => Promise<void> } {
  const args = [
    '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba',
    '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0',
    '-c:v', 'libx264', '-preset', preset, '-crf', String(crf),
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile,
  ];
  const proc = spawn(ffmpegPath.path, args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d.toString(); if (stderr.length > 6000) stderr = stderr.slice(-3000); });
  const close = () => new Promise<void>((res, rej) => {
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

interface ActRender {
  cues: TimelineCue[]; built: BuiltScene[]; total: number; frames: number;
  filmStart: number; filmDur: number; actDur: number;
}

function prepareAct(actId: number): ActRender {
  const act = ACTS.find((a) => a.id === actId);
  if (!act) throw new Error(`unknown act ${actId}`);
  const { cues, total, frames } = buildTimeline(act);
  const built = cues.map((c) => buildScene(c.spec, act.id - 1, c.dur));
  const starts = actStartTimes();
  const filmDur = starts[starts.length - 1] + buildTimeline(ACTS[ACTS.length - 1]).total;
  return { cues, built, total, frames, filmStart: starts[actId - 1], filmDur, actDur: total };
}

/** Locate scene(s) visible at act-time t (handles crossfade overlap). */
function locate(r: ActRender, t: number): { i: number; local: number; j: number; jLocal: number; xq: number } {
  let i = 0;
  for (let k = 0; k < r.cues.length; k++) {
    if (t >= r.cues[k].start && t < r.cues[k].end) { i = k; break; }
    if (t >= r.cues[k].end) i = Math.min(k + 1, r.cues.length - 1);
  }
  i = Math.max(0, Math.min(r.cues.length - 1, i));
  const local = Math.max(0, Math.min(r.cues[i].dur, t - r.cues[i].start));
  // Overlap: first XFADE seconds of scene i>0 blend with scene i-1's tail.
  if (i > 0 && t - r.cues[i].start < XFADE) {
    const xq = (t - r.cues[i].start) / XFADE; // 0..1
    const prev = r.cues[i - 1];
    const jLocal = prev.dur - XFADE + (t - r.cues[i].start);
    return { i, local, j: i - 1, jLocal, xq: xq * xq * (3 - 2 * xq) };
  }
  return { i, local, j: -1, jLocal: 0, xq: 1 };
}

/** Render one video frame (no audio) into `main`. */
function drawFrame(
  main: Canvas, bufA: Canvas, bufB: Canvas,
  r: ActRender, actId: number, actKicker: string, sceneTicks: number[],
  t: number, frame: number,
): void {
  const mctx = main.getContext('2d') as any;
  const tG = r.filmStart + t;
  const lv: MusicLevel = levelAt(tG);
  const { i, local, j, jLocal, xq } = locate(r, t);

  if (j >= 0) {
    // Crossfade: composite previous tail + current head, then wipe flash.
    const ax = bufA.getContext('2d') as any;
    const bx = bufB.getContext('2d') as any;
    drawBackground(ax, t, frame, lv, actId - 1);
    r.built[j].draw(ax, jLocal, lv);
    drawBackground(bx, t, frame, lv, actId - 1);
    r.built[i].draw(bx, local, lv);
    mctx.globalAlpha = 1;
    mctx.drawImage(bufA, 0, 0);
    mctx.globalAlpha = xq;
    mctx.drawImage(bufB, 0, 0);
    mctx.globalAlpha = 1;
    // wipe light sweep
    const wx = xq * (W + 400) - 200;
    const grad = mctx.createLinearGradient(wx - 90, 0, wx + 90, 0);
    grad.addColorStop(0, 'rgba(94,234,212,0)');
    grad.addColorStop(0.5, `rgba(190,255,244,${0.35 * Math.sin(xq * Math.PI)})`);
    grad.addColorStop(1, 'rgba(94,234,212,0)');
    mctx.fillStyle = grad;
    mctx.fillRect(wx - 90, 0, 180, H);
  } else {
    drawBackground(mctx, t, frame, lv, actId - 1);
    r.built[i].draw(mctx, local, lv);
  }

  drawChrome(mctx, {
    actKicker, sceneIdx: i, sceneTotal: r.cues.length,
    actProgress: t / r.total,
    filmProgress: (r.filmStart + t) / r.filmDur,
    actTime: t, actDur: r.total, sceneTicks,
  }, lv, t);

  // Film-level fades (video): 1s in/out.
  if (actId === 1 && t < 1) {
    mctx.fillStyle = `rgba(2,4,10,${1 - t})`;
    mctx.fillRect(0, 0, W, H);
  }
  if (actId === ACTS.length && t > r.total - 1) {
    mctx.fillStyle = `rgba(2,4,10,${1 - (r.total - t)})`;
    mctx.fillRect(0, 0, W, H);
  }
}

/** Split an act into git-safe reels (each <= MAXR seconds, cut at scene starts). */
export const MAXR = 150;
export interface Reel { idx: number; of: number; t0: number; t1: number; f0: number; f1: number }
export function reelPlan(actId: number, maxSec = MAXR): Reel[] {
  const { cues, total } = buildTimeline(ACTS.find((a) => a.id === actId)!);
  const cuts: number[] = [0];
  let cur = 0;
  for (let i = 0; i < cues.length; i++) {
    const end = i === cues.length - 1 ? total : cues[i + 1].start;
    if (end - cur > maxSec && cuts[cuts.length - 1] < cues[i].start) {
      cuts.push(cues[i].start);
      cur = cues[i].start;
    }
  }
  cuts.push(total);
  const reels: Reel[] = [];
  for (let r = 0; r < cuts.length - 1; r++) {
    reels.push({ idx: r + 1, of: cuts.length - 1, t0: cuts[r], t1: cuts[r + 1], f0: Math.round(cuts[r] * FPS), f1: Math.round(cuts[r + 1] * FPS) });
  }
  return reels;
}

export function reelVideoFile(actId: number, idx: number): string {
  return join(OUT, `video-a${String(actId).padStart(2, '0')}-r${idx}.mp4`);
}
export function reelAudioFile(actId: number, idx: number): string {
  return join(OUT, `audio-a${String(actId).padStart(2, '0')}-r${idx}.m4a`);
}
export function reelFinalFile(actId: number, idx: number, of: number): string {
  const slug = ACTS.find((a) => a.id === actId)!.slug;
  return join(OUT, 'reels', `act-${String(actId).padStart(2, '0')}-reel-${idx}-of-${of}-${slug}.mp4`);
}

/** Render one reel's video frames [f0, f1). */
export async function renderReelVideo(actId: number, idx: number, crf = CRF, preset = PRESET): Promise<string> {
  const act = ACTS.find((a) => a.id === actId)!;
  const plan = reelPlan(actId);
  const reel = plan.find((x) => x.idx === idx)!;
  if (!reel) throw new Error(`no reel ${idx} for act ${actId}`);
  const out = reelVideoFile(actId, idx);
  mkdirSync(OUT, { recursive: true });
  registerFonts();
  const r = prepareAct(actId);
  const sceneTicks = r.cues.map((c) => c.start / r.total);
  const n = reel.f1 - reel.f0;
  console.log(`[reel a${actId}r${idx}/${reel.of}] ${reel.t0.toFixed(1)}s–${reel.t1.toFixed(1)}s, ${n} frames -> ${out} (crf=${crf} ${preset})`);
  const { stdin, close } = spawnEncoder(out, crf, preset);
  const main = new Canvas(W, H);
  const bufA = new Canvas(W, H);
  const bufB = new Canvas(W, H);
  const wall0 = Date.now();
  for (let f = reel.f0; f < reel.f1; f++) {
    const t = f / FPS;
    drawFrame(main, bufA, bufB, r, actId, act.kicker, sceneTicks, Math.min(t, r.total - 1e-4), f);
    await writeFrame(stdin, main.data());
    const done = f - reel.f0 + 1;
    if (done % 300 === 0 || done === n) {
      const el = (Date.now() - wall0) / 1000;
      const fps = done / Math.max(el, 0.01);
      const eta = (n - done) / Math.max(fps, 0.01);
      console.log(`[reel a${actId}r${idx}] frame ${done}/${n} (${((done / n) * 100).toFixed(1)}%) ${fps.toFixed(1)} fps, ETA ${eta.toFixed(0)}s`);
    }
  }
  await close();
  console.log(`[reel a${actId}r${idx}] done: ${out} (${(statSync(out).size / 1048576).toFixed(2)} MB)`);
  return out;
}

/** Score + mux one reel (video must exist; audio synthesized for the range). */
export async function muxReel(actId: number, idx: number): Promise<string> {
  const plan = reelPlan(actId);
  const reel = plan.find((x) => x.idx === idx)!;
  const v = reelVideoFile(actId, idx);
  const a = reelAudioFile(actId, idx);
  const out = reelFinalFile(actId, idx, reel.of);
  if (!existsSync(v)) throw new Error(`missing ${v} — render reel video first`);
  mkdirSync(join(OUT, 'reels'), { recursive: true });
  // Audio sample count matches video frames EXACTLY (no A/V drift at splices).
  const exactDur = (reel.f1 - reel.f0) / FPS;
  await renderActAudioRange(actId, reel.t0, reel.t0 + exactDur, a);
  console.log(`[mux a${actId}r${idx}] -> ${out}`);
  execFileSync(ffmpegPath.path, [
    '-y', '-v', 'error', '-i', v, '-i', a,
    '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out,
  ], { stdio: 'inherit' });
  console.log(`[mux a${actId}r${idx}] done: ${out} (${(statSync(out).size / 1048576).toFixed(2)} MB)`);
  return out;
}

export async function renderActVideo(actId: number, outFile?: string, crf = CRF, preset = PRESET): Promise<string> {
  const act = ACTS.find((a) => a.id === actId)!;
  const out = outFile ?? join(OUT, `video-act-${String(actId).padStart(2, '0')}.mp4`);
  mkdirSync(OUT, { recursive: true });
  registerFonts();
  const r = prepareAct(actId);
  const sceneTicks = r.cues.map((c) => c.start / r.total);
  console.log(`[video act ${actId}] ${act.name} — ${r.cues.length} scenes, ${r.total.toFixed(1)}s, ${r.frames} frames -> ${out} (crf=${crf} ${preset})`);
  const { stdin, close } = spawnEncoder(out, crf, preset);
  const main = new Canvas(W, H);
  const bufA = new Canvas(W, H);
  const bufB = new Canvas(W, H);
  const t0 = Date.now();
  const frameStep = Math.max(1, Math.floor(r.frames / 40));
  for (let f = 0; f < r.frames; f++) {
    const t = (f / FPS);
    drawFrame(main, bufA, bufB, r, actId, act.kicker, sceneTicks, Math.min(t, r.total - 1e-4), f);
    await writeFrame(stdin, main.data());
    if (f % 300 === 0 || f === r.frames - 1) {
      const el = (Date.now() - t0) / 1000;
      const fps = (f + 1) / Math.max(el, 0.01);
      const eta = (r.frames - f - 1) / Math.max(fps, 0.01);
      console.log(`[video act ${actId}] frame ${f + 1}/${r.frames} (${(((f + 1) / r.frames) * 100).toFixed(1)}%) ${fps.toFixed(1)} fps, ETA ${eta.toFixed(0)}s`);
      void frameStep;
    }
  }
  await close();
  const mb = statSync(out).size / 1048576;
  console.log(`[video act ${actId}] done: ${out} (${mb.toFixed(2)} MB)`);
  return out;
}

export async function muxAct(actId: number): Promise<string> {
  const act = ACTS.find((a) => a.id === actId)!;
  const v = join(OUT, `video-act-${String(actId).padStart(2, '0')}.mp4`);
  const a = join(OUT, `audio-act-${String(actId).padStart(2, '0')}.m4a`);
  const out = join(OUT, act.filename);
  if (!existsSync(v)) throw new Error(`missing ${v} — render video first`);
  if (!existsSync(a)) {
    console.log(`[mux act ${actId}] audio missing — synthesizing score...`);
    await renderActAudio(actId, a);
  }
  console.log(`[mux act ${actId}] ${v} + ${a} -> ${out}`);
  execFileSync(ffmpegPath.path, [
    '-y', '-v', 'error', '-i', v, '-i', a,
    '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out,
  ], { stdio: 'inherit' });
  const mb = statSync(out).size / 1048576;
  console.log(`[mux act ${actId}] done: ${out} (${mb.toFixed(2)} MB)`);
  return out;
}

export function concatFilm(): string {
  const files: string[] = [];
  for (const a of ACTS) for (const rl of reelPlan(a.id)) files.push(reelFinalFile(a.id, rl.idx, rl.of));
  for (const f of files) if (!existsSync(f)) throw new Error(`missing ${f} — render all acts first`);
  const listFile = join(OUT, 'concat-list.txt');
  const { writeFileSync } = require('node:fs') as typeof import('node:fs');
  writeFileSync(listFile, files.map((f) => `file '${f}'`).join('\n'));
  const out = join(OUT, FILM_FILE);
  console.log(`[concat] ${files.length} acts -> ${out}`);
  execFileSync(ffmpegPath.path, [
    '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', out,
  ], { stdio: 'inherit' });
  const mb = statSync(out).size / 1048576;
  console.log(`[concat] done: ${out} (${mb.toFixed(2)} MB)`);
  return out;
}

export function probeOut(): void {
  const rows: { file: string; mb: number; dur: string; audio: string }[] = [];
  for (const f of readdirSync(OUT).filter((x) => x.endsWith('.mp4') || x.endsWith('.m4a'))) {
    const p = join(OUT, f);
    try {
      const raw = execFileSync(ffprobePath.path, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name', '-of', 'json', p]).toString();
      const j = JSON.parse(raw);
      const durN = Number(j.format.duration ?? 0);
      const aud = (j.streams as any[]).some((s) => s.codec_name === 'aac') ? 'aac' : ((j.streams as any[]).map((s) => s.codec_name).join('+') || '?');
      rows.push({ file: f, mb: statSync(p).size / 1048576, dur: `${Math.floor(durN / 60)}m${(durN % 60).toFixed(0)}s`, audio: aud });
    } catch { rows.push({ file: f, mb: statSync(p).size / 1048576, dur: '?', audio: '?' }); }
  }
  rows.sort((a, b) => b.mb - a.mb);
  console.table(rows);
}

/** Benchmark: render N seconds from the middle of an act; report fps + MB/s. */
export async function bench(actId: number, seconds: number, crf: number): Promise<void> {
  registerFonts();
  const act = ACTS.find((a) => a.id === actId)!;
  const r = prepareAct(actId);
  const sceneTicks = r.cues.map((c) => c.start / r.total);
  // Start inside scene 3 to include a transition + bullets + chrome.
  const tStart = r.cues[2].start + 1;
  const frames = Math.round(seconds * FPS);
  const main = new Canvas(W, H);
  const bufA = new Canvas(W, H);
  const bufB = new Canvas(W, H);
  const out = join(OUT, `bench-act${actId}-crf${crf}.mp4`);
  console.log(`[bench] act ${actId} "${act.name}" ${seconds}s from t=${tStart.toFixed(1)}s, crf=${crf} -> ${out}`);
  const { stdin, close } = spawnEncoder(out, crf, PRESET);
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    const t = tStart + f / FPS;
    drawFrame(main, bufA, bufB, r, actId, act.kicker, sceneTicks, t, f);
    await writeFrame(stdin, main.data());
  }
  await close();
  const el = (Date.now() - t0) / 1000;
  const bytes = statSync(out).size;
  const fps = frames / el;
  const mbps = (bytes * 8) / seconds / 1e6;
  console.log(`[bench] ${fps.toFixed(1)} fps render+encode · ${(bytes / 1048576).toFixed(2)} MB for ${seconds}s = ${mbps.toFixed(2)} Mbps video`);
  // Projections
  let filmSec = 0;
  for (const a of ACTS) filmSec += buildTimeline(a).total;
  const estMB = (mbps * filmSec) / 8;
  console.log(`[bench] film=${(filmSec / 60).toFixed(1)} min -> est. video ${(estMB / 1024).toFixed(2)} GB + audio ~${((320 * filmSec) / 8 / 1024).toFixed(0)} MB`);
  console.log(`[bench] est. render time for film: ${(filmSec * FPS / fps / 3600).toFixed(2)} h at ${fps.toFixed(1)} fps`);
}

/** Debug still: render one PNG. */
export async function still(actId: number, sceneIdx: number, tSec: number, outName?: string): Promise<string> {
  registerFonts();
  const act = ACTS.find((a) => a.id === actId)!;
  const r = prepareAct(actId);
  const sceneTicks = r.cues.map((c) => c.start / r.total);
  const cue = r.cues[sceneIdx];
  const t = cue.start + tSec;
  const main = new Canvas(W, H);
  const bufA = new Canvas(W, H);
  const bufB = new Canvas(W, H);
  drawFrame(main, bufA, bufB, r, actId, act.kicker, sceneTicks, t, Math.round(t * FPS));
  const out = join(OUT, outName ?? `still-act${actId}-sc${sceneIdx}-t${tSec}.png`);
  const { writeFileSync } = require('node:fs') as typeof import('node:fs');
  writeFileSync(out, await main.encode('png'));
  console.log(`wrote ${out}`);
  void sceneDur;
  return out;
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('/render.ts') ?? false;
if (isMain) {
  const args = process.argv.slice(2);
  const get = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  (async () => {
    if (args.includes('--probe')) return void probeOut();
    if (args.includes('--concat')) return void concatFilm();
    if (args.includes('--bench')) {
      const actId = Number(get('--act') ?? 1);
      const sec = Number(get('--sec') ?? 12);
      const crf = Number(get('--crf') ?? CRF);
      return void await bench(actId, sec, crf);
    }
    if (args.includes('--still')) {
      const actId = Number(get('--act') ?? 1);
      const sc = Number(get('--scene') ?? 2);
      const t = Number(get('--t') ?? 6);
      return void await still(actId, sc, t, get('--out'));
    }
    if (get('--reel')) {
      const [aid, ridx] = String(get('--reel')).split(':').map(Number);
      const crf = Number(get('--crf') ?? CRF);
      await renderReelVideo(aid, ridx, crf, get('--preset') ?? PRESET);
      await muxReel(aid, ridx);
      return;
    }
    if (args.includes('--reels')) {
      const actId = Number(get('--act') ?? 0);
      const crf = Number(get('--crf') ?? CRF);
      const preset = get('--preset') ?? PRESET;
      const acts = actId ? [actId] : ACTS.map((a) => a.id);
      for (const id of acts) {
        for (const rl of reelPlan(id)) {
          await renderReelVideo(id, rl.idx, crf, preset);
          await muxReel(id, rl.idx);
        }
      }
      return;
    }
    if (args.includes('--plan')) {
      for (const a of ACTS) {
        const tl = buildTimeline(a);
        console.log(`act ${a.id} ${a.slug}: ${tl.total.toFixed(1)}s, ${tl.frames} frames`);
        for (const rl of reelPlan(a.id)) console.log(`   reel ${rl.idx}/${rl.of}: ${rl.t0.toFixed(1)}s–${rl.t1.toFixed(1)}s (${rl.f1 - rl.f0} frames)`);
      }
      return;
    }
    if (args.includes('--mux')) {
      const actId = Number(get('--act') ?? 0);
      if (actId) return void await muxAct(actId);
      for (const a of ACTS) await muxAct(a.id);
      return;
    }
    const actId = Number(get('--act') ?? 0);
    if (actId) {
      const crf = Number(get('--crf') ?? CRF);
      const out = await renderActVideo(actId, get('--out'), crf, get('--preset') ?? PRESET);
      if (args.includes('--with-audio')) await muxAct(actId);
      void out;
      return;
    }
    console.log('usage: tsx src/render.ts --act N [--crf N] [--preset P] [--out f] [--with-audio] | --reels [--act N] [--crf N] | --mux [--act N] | --concat | --bench [--act N] [--sec S] [--crf N] | --still --act N --scene I --t S [--out f] | --probe | --plan');
  })().catch((e) => { console.error(e); process.exit(1); });
}
