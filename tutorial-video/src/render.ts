#!/usr/bin/env -S npx tsx
/**
 * System Design Primer — "Designing Systems That Stay Up" tutorial film renderer.
 *
 * TypeScript + @napi-rs/canvas (Skia) + FFmpeg (libx264). No browser, no network.
 * Follows the OpenDesign HyperFrames house-style rules: deterministic timeline
 * (no Math.random / Date.now in a composition), faded scene transitions, persistent
 * background layer, captions derived from the script, title-safe margins.
 *
 * Usage:
 *   tsx src/render.ts --all                    render every section (resumable)
 *   tsx src/render.ts --only sec-01,sec-02     render specific sections
 *   tsx src/render.ts --concat                 concat rendered parts into dist/tutorial.mp4
 *   tsx src/render.ts --list                   list sections and durations
 *   tsx src/render.ts --budget 1500 --all      stop cleanly after ~1500s wall clock
 */
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawBackground, drawChrome } from './chrome';
import { FPS, H, W, clamp, ease, prog, rgba } from './lib';
import { SECTIONS } from './sections';
import { type SceneModel } from './types';
import { pace, sceneDuration } from './schedule';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const PARTS = path.join(DIST, 'parts');

/* ---------- args ---------- */
const argv = process.argv.slice(2);
function arg(name: string, def?: string): string | undefined {
  const i = argv.indexOf('--' + name);
  if (i >= 0) {
    const next = argv[i + 1];
    return next && !next.startsWith('--') ? next : 'true';
  }
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : def;
}
const flag = (name: string) => argv.includes('--' + name);

/* ---------- fonts ---------- */
function loadFonts() {
  const dir = path.join(ROOT, 'assets', 'fonts');
  const files: [string, string][] = [
    ['SpaceGrotesk_400Regular.ttf', 'Space Grotesk'],
    ['SpaceGrotesk_500Medium.ttf', 'Space Grotesk'],
    ['SpaceGrotesk_700Bold.ttf', 'Space Grotesk'],
    ['JetBrainsMono_400Regular.ttf', 'JetBrains Mono'],
    ['JetBrainsMono_500Medium.ttf', 'JetBrains Mono'],
    ['JetBrainsMono_700Bold.ttf', 'JetBrains Mono'],
  ];
  for (const [file, family] of files) {
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) throw new Error('missing font: ' + p);
    GlobalFonts.registerFromPath(p, family);
  }
}

/* ---------- ffmpeg ---------- */
function findFfmpeg(): string {
  if (process.env.FFMPEG && fs.existsSync(process.env.FFMPEG)) return process.env.FFMPEG;
  const candidates = [
    path.join(ROOT, 'node_modules', '@ffmpeg-installer', 'linux-x64', 'ffmpeg'),
    '/usr/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('ffmpeg not found — set FFMPEG=/path/to/ffmpeg');
}

/* ---------- timeline ---------- */
const FADE_OUT = 0.34;
const FADE_IN = 0.42;

type SectionPlan = {
  section: (typeof SECTIONS)[number];
  start: number;
  duration: number;
};

function buildPlan(): { sections: SectionPlan[]; total: number; sceneTotal: number } {
  const sections: SectionPlan[] = [];
  let cursor = 0;
  let sceneTotal = 0;
  for (const sec of SECTIONS) {
    for (const s of sec.scenes) sceneTotal += sceneDuration(s);
    const start = cursor;
    const dur = sec.scenes.reduce((a, s) => a + sceneDuration(s), 0);
    sections.push({ section: sec, start, duration: dur });
    cursor += dur;
  }
  return { sections, total: cursor, sceneTotal };
}

/* ---------- frame renderer ---------- */
class FrameRenderer {
  readonly main = createCanvas(W, H);
  readonly mctx = this.main.getContext('2d');
  readonly off = createCanvas(W, H);
  readonly octx = this.off.getContext('2d');
  readonly raw: Uint8Array;

  constructor() {
    this.raw = new Uint8Array(W * H * 4);
  }

  renderSectionFrame(sec: PlanEntry, localT: number, runtime: number): void {
    const { mctx, octx } = this;
    drawBackground(mctx, sec.start + localT, sec.start * 0.01);

    // find active scene
    let acc = 0;
    let idx = 0;
    let st = 0;
    for (let i = 0; i < sec.section.scenes.length; i++) {
      const d = sceneDuration(sec.section.scenes[i]);
      if (localT < acc + d || i === sec.section.scenes.length - 1) {
        idx = i;
        st = localT - acc;
        break;
      }
      acc += d;
    }
    const scene = sec.section.scenes[idx];
    const dur = sceneDuration(scene);

    // scene transition alpha (fade to background)
    let alpha = 1;
    if (scene.transition !== 'cut') {
      const fadeIn = idx === 0 && sec.isFirst ? FADE_IN : FADE_IN * 0.85;
      alpha = Math.min(
        clamp(ease.inOutCubic(prog(st, 0, fadeIn))),
        clamp(ease.inOutCubic(prog(dur - st, 0, FADE_OUT)))
      );
    }
    // first scene of a section also fades in; last fades out
    if (idx === 0 && !sec.isFirstAll) {
      alpha = Math.min(alpha, clamp(ease.inOutCubic(prog(st, 0, FADE_IN))));
    }
    if (idx === sec.section.scenes.length - 1) {
      alpha = Math.min(alpha, clamp(ease.inOutCubic(prog(dur - st, 0, FADE_OUT))));
    }

    // draw scene into offscreen
    octx.save();
    octx.clearRect(0, 0, W, H);
    octx.globalAlpha = 1;
    octx.textBaseline = 'alphabetic';
    octx.setLineDash([]);
    try {
      scene.draw(octx, st, dur);
    } catch (e) {
      octx.fillStyle = '#F00';
      octx.font = '28px monospace';
      octx.fillText('scene error: ' + (e as Error).message, 100, 500);
      console.error('scene error', sec.section.id, scene.id, e);
    }
    octx.restore();

    mctx.save();
    mctx.globalAlpha = alpha;
    mctx.drawImage(this.off, 0, 0);
    mctx.restore();

    // slight scale? no — keep text crisp.

    // chrome on top
    const clock = sec.start + localT;
    drawChrome(mctx, {
      section: sec.section.section,
      index: sec.globalIndex,
      total: sec.globalTotal,
      title: scene.title,
      clock,
      runtime,
      captions: pace(scene.captions, dur).caps,
      t: st,
      sectionT: localT,
    });

    // copy to raw
    this.raw.set(this.mctx.getImageData(0, 0, W, H).data);
  }
}

type PlanEntry = SectionPlan & {
  isFirst: boolean;
  isFirstAll: boolean;
  globalIndex: number;
  globalTotal: number;
};

async function renderSection(
  ffmpeg: string,
  sec: PlanEntry,
  runtime: number,
  opts: { crf: number; preset: string; outFile: string; canvas: FrameRenderer }
): Promise<void> {
  const totalFrames = Math.round(sec.duration * FPS);
  const tmp = opts.outFile + '.tmp.mp4';
  const args = [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${W}x${H}`,
    '-r', String(FPS),
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', opts.preset,
    '-crf', String(opts.crf),
    '-pix_fmt', 'yuv420p',
    '-profile:v', 'high',
    '-movflags', '+faststart',
    '-threads', '2',
    '-metadata', `title=${sec.section.title}`,
    tmp,
  ];
  const ff = spawn(ffmpeg, args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise<number>((res) => ff.on('close', (code) => res(code ?? 1)));

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const localT = f / FPS;
    opts.canvas.renderSectionFrame(sec, localT, runtime);
    if (!ff.stdin.write(opts.canvas.raw)) await once(ff.stdin, 'drain');
    if (f > 0 && f % (FPS * 60) === 0) {
      const fps = f / ((Date.now() - t0) / 1000);
      console.log(`    ${sec.section.id}: ${(f / FPS).toFixed(0)}/${sec.duration.toFixed(0)}s  (${fps.toFixed(1)} fps)`);
    }
  }
  ff.stdin.end();
  const code = await closed;
  if (code !== 0) throw new Error(`ffmpeg failed for ${sec.section.id} (code ${code})`);
  fs.renameSync(tmp, opts.outFile);
}

/* ---------- manifest / chapters ---------- */
type Manifest = {
  runtime: number;
  fps: number;
  width: number;
  height: number;
  updated: string;
  sections: {
    id: string;
    title: string;
    section: string;
    start: number;
    duration: number;
    rendered: boolean;
    bytes: number;
    stamp: string;
  }[];
};

/** fingerprint of a section's timed layout — changes whenever pacing or scene durations change */
function stampOf(p: PlanEntry): string {
  const scenes = p.section.scenes
    .map((s) => `${s.id}:${sceneDuration(s).toFixed(2)}:${(s.captions ?? []).length}`)
    .join(',');
  let h = 2166136261;
  const src = `${p.start.toFixed(2)}|${p.duration.toFixed(2)}|${scenes}`;
  for (let i = 0; i < src.length; i++) {
    h ^= src.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function writeManifest(plan: PlanEntry[], runtime: number) {
  fs.mkdirSync(DIST, { recursive: true });
  const m: Manifest = {
    runtime,
    fps: FPS,
    width: W,
    height: H,
    updated: new Date().toISOString(),
    sections: plan.map((p) => {
      const file = path.join(PARTS, p.section.id + '.mp4');
      const exists = fs.existsSync(file);
      return {
        id: p.section.id,
        title: p.section.title,
        section: p.section.section,
        start: Math.round(p.start * 100) / 100,
        duration: Math.round(p.duration * 100) / 100,
        rendered: exists,
        bytes: exists ? fs.statSync(file).size : 0,
        stamp: stampOf(p),
      };
    }),
  };
  fs.writeFileSync(path.join(DIST, 'manifest.json'), JSON.stringify(m, null, 2));
  return m;
}

function tc(sec: number): string {
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function writeChapters(plan: PlanEntry[]) {
  const lines: string[] = [
    '# Designing Systems That Stay Up — chapter guide',
    '',
    'Synchronized with `tutorial-video/dist/tutorial.mp4`. Timestamps are mm:ss.',
    '',
    `Runtime: ${tc(plan[plan.length - 1].start + plan[plan.length - 1].duration)} · ${plan.reduce((a, p) => a + p.section.scenes.length, 0)} scenes · ${plan.length} sections.`,
    '',
  ];
  let lastSection = '';
  for (const p of plan) {
    if (p.section.section !== lastSection) {
      lastSection = p.section.section;
      lines.push('', `## ${lastSection}`, '');
    }
    lines.push(`- ${tc(p.start)} — ${p.section.title}`);
  }
  lines.push('');
  fs.writeFileSync(path.join(ROOT, 'CHAPTERS.md'), lines.join('\n'));
}

/* ---------- concat ---------- */
async function concat(ffmpeg: string, plan: PlanEntry[]) {
  const listFile = path.join(DIST, 'concat.txt');
  const missing: string[] = [];
  const lines: string[] = [];
  for (const p of plan) {
    const file = path.join(PARTS, p.section.id + '.mp4');
    if (!fs.existsSync(file)) {
      missing.push(p.section.id);
      continue;
    }
    lines.push(`file '${file.replace(/'/g, "'\\''")}'`);
  }
  if (missing.length) {
    console.log(`concat: skipping unrendered sections: ${missing.join(', ')}`);
  }
  if (!lines.length) {
    console.log('concat: nothing rendered yet');
    return;
  }
  fs.writeFileSync(listFile, lines.join('\n') + '\n');
  const out = path.join(DIST, 'tutorial.mp4');
  // stream-copy the parts together in order, then sanity-check the result
  const ff = spawn(
    ffmpeg,
    ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', out],
    { stdio: 'inherit' }
  );
  const code = await new Promise<number>((res) => ff.on('close', (c) => res(c ?? 1)));
  if (code !== 0) throw new Error('concat failed');
  const size = fs.statSync(out).size;
  console.log(`concat: wrote ${out} (${(size / 1048576).toFixed(1)} MB, ${lines.length} parts)`);
}

/* ---------- main ---------- */
async function main() {
  loadFonts();
  const plan0 = buildPlan();
  // one rounding rule everywhere: the clock label, chapters, transcript and validator all use this
  const runtime = Math.round(plan0.total);

  const expanded = SECTIONS.flatMap((s) => s.scenes);
  let g = 0;
  const plan: PlanEntry[] = plan0.sections.map((p, si) => {
    const e: PlanEntry = {
      ...p,
      isFirst: true,
      isFirstAll: si === 0,
      globalIndex: g + 1,
      globalTotal: expanded.length,
    };
    g += p.section.scenes.length;
    return e;
  });

  if (flag('list')) {
    for (const p of plan) {
      console.log(`${p.section.id}  ${tc(p.start).padStart(8)}  ${p.duration.toFixed(1).padStart(6)}s  ${String(p.section.scenes.length).padStart(2)} scenes  ${p.section.title}`);
    }
    console.log(`TOTAL ${tc(runtime)} (${runtime}s), ${expanded.length} scenes`);
    return;
  }

  if (flag('concat')) {
    await concat(findFfmpeg(), plan);
    writeManifest(plan, runtime);
    writeChapters(plan);
    return;
  }

  const only = arg('only');
  const onlySet = only && only !== 'true' ? new Set(only.split(',').map((s) => s.trim())) : null;
  if (!onlySet && !flag('all')) {
    console.log('nothing to do — pass --all, --only sec-01,sec-02, --list, or --concat');
    return;
  }

  const ffmpeg = findFfmpeg();
  fs.mkdirSync(PARTS, { recursive: true });
  const crf = Number(arg('crf', '24'));
  const preset = arg('preset', 'veryfast')!;
  const budget = Number(arg('budget', '0'));
  const force = flag('force');
  const started = Date.now();

  let prevManifest: Manifest | null = null;
  try {
    prevManifest = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8')) as Manifest;
  } catch {
    /* first run */
  }

  const canvas = new FrameRenderer();
  writeManifest(plan, runtime);

  for (const p of plan) {
    if (onlySet && !onlySet.has(p.section.id)) continue;
    const outFile = path.join(PARTS, p.section.id + '.mp4');
    if (fs.existsSync(outFile) && !force) {
      // re-render if the file is missing/too small or the timed layout changed since it was made
      const sz = fs.statSync(outFile).size;
      const prev = prevManifest?.sections.find((x) => x.id === p.section.id);
      const fresh = !!prev && prev.stamp === stampOf(p);
      if (sz > 20000 && fresh) {
        console.log(`= ${p.section.id} already rendered (${(sz / 1048576).toFixed(2)} MB), skipping`);
        continue;
      }
      if (sz > 20000) console.log(`↻ ${p.section.id} layout changed since last render — re-rendering`);
    }
    if (budget > 0 && (Date.now() - started) / 1000 > budget) {
      console.log(`= budget ${budget}s exhausted after completed sections; stopping cleanly`);
      break;
    }
    console.log(`▶ ${p.section.id} — ${p.section.title} (${p.duration.toFixed(0)}s, ${p.section.scenes.length} scenes)`);
    const t0 = Date.now();
    await renderSection(ffmpeg, p, runtime, { crf, preset, outFile, canvas });
    const dt = (Date.now() - t0) / 1000;
    const sz = fs.statSync(outFile).size;
    console.log(`✔ ${p.section.id} done in ${dt.toFixed(0)}s (${(sz / 1048576).toFixed(2)} MB, ${(p.duration / dt).toFixed(1)}x realtime)`);
    writeManifest(plan, runtime);
  }
  writeManifest(plan, runtime);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
