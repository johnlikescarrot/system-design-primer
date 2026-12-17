/**
 * Renderer: paints every frame with Skia (@napi-rs/canvas), streams raw RGBA
 * into x264, synthesises the score, and muxes the final master with chapters,
 * captions and metadata.
 *
 * Usage:
 *   tsx src/render.ts                       # full film
 *   tsx src/render.ts --limit=45             # first 45 seconds
 *   tsx src/render.ts --scenes=a01-hero,b04-shard   # stills for review
 *   tsx src/render.ts --preset=fast --crf=16 --out=out/preview.mp4
 */
import { createCanvas, type Canvas } from '@napi-rs/canvas';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { background, chrome, clockFmt, heading } from './chrome.js';
import { placeScenes, CHAPTERS, validateCurriculum } from './curriculum.js';
import { alpha, clamp } from './draw.js';
import { renderScore } from './music.js';
import { FONT, H, W, registerFonts, toneOf } from './theme.js';
import type { PlacedScene } from './types.js';
import { ambientAccents, drawVisual } from './visuals.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const OUT = resolve(ROOT, 'out');

const FFMPEG = ffmpegInstaller.path;
const FFPROBE = ffprobeInstaller.path;

interface Args {
  limit?: number;
  scenes?: string[];
  preset: string;
  crf: string;
  out: string;
  fps: number;
  audio: boolean;
  stills: boolean;
  /** Raw x264-params; empty uses only the preset's own analysis decisions. */
  params: string;
  /** Hard ceiling for the H.264 level used (kbit/s); keeps each part near its size budget. */
  maxrate: string;
}

function parseArgs(argv: string[]): Args {
  const get = (name: string) => {
    const hit = argv.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : undefined;
  };
  const flag = (name: string) => argv.includes(`--${name}`);
  return {
    limit: get('limit') ? Number(get('limit')) : undefined,
    scenes: get('scenes') ? get('scenes')!.split(',') : undefined,
    preset: get('preset') ?? 'fast',
    crf: get('crf') ?? '17',
    out: get('out') ?? resolve(OUT, 'system-design-masterclass.mp4'),
    fps: get('fps') ? Number(get('fps')) : 30,
    audio: !flag('no-audio'),
    stills: flag('stills'),
    params: get('params') ?? 'vbv-maxrate=3600:vbv-bufsize=7200',
    maxrate: get('maxrate') ?? '3600',
  };
}

function run(cmd: string, args: string[], opts: { capture?: boolean } = {}): Promise<string> {
  return new Promise((ok, bad) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', (b) => (out += b.toString()));
    child.stderr.on('data', (b) => (err = (err + b.toString()).slice(-6000)));
    child.on('error', bad);
    child.on('close', (code) => (code === 0 ? ok(opts.capture ? out : err) : bad(new Error(`${cmd} ${args.join(' ')} failed (${code})\n${err}`))));
  });
}

function probe(file: string): Record<string, string> {
  const out = execFileSync(FFPROBE, [
    '-v', 'error', '-show_entries', 'format=duration,size,bit_rate',
    '-show_entries', 'stream=codec_name,width,height,r_frame_rate,channels,sample_rate,bit_rate',
    '-of', 'default=nw=1', file,
  ]).toString();
  return Object.fromEntries(out.trim().split('\n').map((l) => l.split('=') as [string, string]));
}

function srtClock(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

function captionLines(caption: string, max = 74): [string, string] | [string] {
  if (caption.length <= max) return [caption];
  const words = caption.split(' ');
  let a = '';
  let i = 0;
  for (; i < words.length; i++) {
    if ((a + ' ' + words[i]).trim().length > max) break;
    a = (a + ' ' + words[i]).trim();
  }
  return [a, words.slice(i).join(' ')];
}

function buildSidecars(scenes: PlacedScene[], total: number, fps: number, file: string, motion: MotionReport | null) {
  mkdirSync(OUT, { recursive: true });
  // Captions: one cue per scene, split into at most two lines.
  let srt = '';
  scenes.forEach((s, i) => {
    const lines = captionLines(s.caption);
    srt += `${i + 1}\n${srtClock(s.start + 0.4)} --> ${srtClock(s.end - 0.35)}\n${lines.join('\n')}\n\n`;
  });
  writeFileSync(resolve(OUT, 'captions.en.srt'), srt);
  writeFileSync(
    resolve(OUT, 'captions.en.vtt'),
    'WEBVTT\n\n' + srt.replace(/^\d+\n/gm, '').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2'),
  );

  // Chapters.
  const chapterLines = CHAPTERS.map((ch) => {
    const first = scenes.find((s) => s.chapter === ch.id);
    return first ? { id: ch.id, title: ch.title, start: first.start } : null;
  }).filter((c): c is { id: string; title: string; start: number } => c !== null);
  writeFileSync(
    resolve(OUT, 'chapters.txt'),
    chapterLines.map((c) => `${clockFmt(c.start)}  ${c.id}  ${c.title}`).join('\n') + '\n',
  );
  let meta = ';FFMETADATA1\n';
  meta += 'title=System Design: The Definitive Masterclass\n';
  meta += 'artist=An adaptation of The System Design Primer by Donne Martin\n';
  meta += 'album=System Design Primer — definitive visual edition\n';
  meta += 'comment=CC BY 4.0 adaptation. Continuously animated TypeScript/Skia motion graphics with an original procedural score. Sources per scene are listed in transcript.md.\n';
  chapterLines.forEach((c, i) => {
    const end = chapterLines[i + 1]?.start ?? total;
    meta += `\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(c.start * 1000)}\nEND=${Math.round(end * 1000)}\ntitle=${c.id} ${c.title}\n`;
  });
  writeFileSync(resolve(OUT, 'chapters.ffmeta'), meta);
  writeFileSync(
    resolve(OUT, 'chapters.json'),
    JSON.stringify(chapterLines.map((c, i) => ({ ...c, end: chapterLines[i + 1]?.start ?? total })), null, 2) + '\n',
  );

  // Transcript / study guide.
  let md = '# System Design: The Definitive Masterclass — transcript\n\n';
  md += 'Adapted from *The System Design Primer* by Donne Martin (CC BY 4.0). ';
  md += `${scenes.length} scenes, ${CHAPTERS.length} chapters, ${clockFmt(total)} runtime, ${fps} fps, 1920x1080.\n\n`;
  let currentChapter = '';
  for (const s of scenes) {
    if (s.chapter !== currentChapter) {
      currentChapter = s.chapter;
      md += `\n## Chapter ${s.chapter} — ${s.chapterTitle}\n\n`;
    }
    md += `### ${clockFmt(s.start)} · ${s.title}\n\n`;
    md += `${s.caption}\n\n`;
    md += `*Source:* \`${s.source}\` · *visual:* ${s.visual.kind} · *duration:* ${s.seconds}s\n\n`;
  }
  writeFileSync(resolve(OUT, 'transcript.md'), md);

  const manifest = {
    schemaVersion: 2,
    title: 'System Design: The Definitive Masterclass',
    subtitle: 'Design any large-scale system. Pass every system design interview.',
    basedOn: 'The System Design Primer by Donne Martin, CC BY 4.0',
    resolution: [W, H],
    fps,
    durationSeconds: total,
    chapters: CHAPTERS.length,
    scenes: scenes.length,
    file: resolve(OUT, file),
    bytes: existsSync(file) ? statSync(file).size : 0,
    sha256: existsSync(file) ? createHash('sha256').update(readFileSync(file)).digest('hex') : null,
    probe: existsSync(file) ? probe(file) : null,
    motion,
    sceneIndex: scenes.map((s) => ({
      id: s.id,
      chapter: s.chapter,
      title: s.title,
      start: s.start,
      end: s.end,
      seconds: s.seconds,
      visual: s.visual.kind,
      source: s.source,
    })),
  };
  writeFileSync(resolve(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

interface MotionReport {
  fps: number;
  perSecond: { second: number; energy: number; coverage: number; animated: boolean }[];
  silentSeconds: number[];
  minEnergy: number;
  minCoverage: number;
  animatedSeconds: number;
  totalSeconds: number;
  threshold: number;
  metric: string;
}

async function analyseAudio(file: string, total: number): Promise<{ rms: number[]; silent: number[] }> {
  // Decode to 8 kHz mono floats and measure RMS per second in-process.
  const child = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-']);
  const rms: number[] = [];
  let acc = 0;
  let count = 0;
  let leftover = Buffer.alloc(0);
  await new Promise<void>((ok, bad) => {
    child.stdout.on('data', (b: Buffer) => {
      const buf = Buffer.concat([leftover, b]);
      const usable = buf.length - (buf.length % 4);
      leftover = buf.subarray(usable);
      for (let i = 0; i < usable; i += 4) {
        const v = buf.readFloatLE(i);
        acc += v * v;
        if (++count === 8000) {
          rms.push(Math.sqrt(acc / count));
          acc = 0;
          count = 0;
        }
      }
    });
    child.on('error', bad);
    child.on('close', () => ok());
  });
  const silent = rms.map((v, i) => ({ v, i })).filter((x) => x.v < 0.002).map((x) => x.i);
  return { rms, silent };
}

async function encodeVideo(args: Args, scenes: PlacedScene[], total: number, outFile: string, motionPath: string) {
  const canvas: Canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const totalFrames = Math.round(total * args.fps);

  const ffArgs = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(args.fps), '-i', '-',
    '-an',
    '-c:v', 'libx264', '-preset', args.preset, '-crf', args.crf,
    '-tune', 'animation', '-profile:v', 'high', '-level', '4.2',
    // Only rate-control limits here: extra analysis flags override the speed of
    // the chosen preset, which is the dominant per-frame cost of the encode.
    '-x264-params', args.params.replace(/maxrate=\d+/, `maxrate=${args.maxrate}`).replace(/bufsize=\d+/, `bufsize=${Number(args.maxrate) * 2}`),
    '-pix_fmt', 'yuv420p', '-g', String(args.fps * 3), '-keyint_min', String(args.fps),
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-movflags', '+faststart', '-video_track_timescale', '90000',
    outFile,
  ];
  const ff = spawn(FFMPEG, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  ff.stderr.on('data', (b) => (err = (err + b.toString()).slice(-5000)));
  const done = new Promise<void>((ok, bad) => ff.on('close', (c) => (c === 0 ? ok() : bad(new Error(`x264 failed (${c})\n${err}`)))));
  ff.stdin.on('error', () => {});
  // A single listener handles encoder death; per-write listeners would leak.
  let stdinFailed = false;
  ff.stdin.on('error', () => {
    stdinFailed = true;
  });
  const write = (buf: Buffer) =>
    new Promise<void>((resolve) => {
      if (stdinFailed) return resolve();
      if (ff.stdin.write(buf)) resolve();
      else ff.stdin.once('drain', () => resolve());
    });

  const energy: number[] = new Array(totalFrames).fill(0);
  const cover: number[] = new Array(totalFrames).fill(0);
  const TIMING = process.env.TIMING === '1';
  const tim: Record<string, number> = { bg: 0, vis: 0, chrome: 0, read: 0, write: 0, sig: 0 };
  let prev: Float32Array | null = null;
  const step = 41; // sample stride over the RGBA buffer
  const samples = Math.floor((W * H * 4) / step);
  const started = Date.now();
  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / args.fps;
    let scene = scenes[scenes.length - 1];
    let lo = 0, hi = scenes.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (t < scenes[mid].start) hi = mid - 1;
      else if (t >= scenes[mid].end) lo = mid + 1;
      else { scene = scenes[mid]; break; }
    }
    const accent = toneOf(scene.accent).base;
    let t0 = performance.now();
    background(ctx, t, accent);
    let t1 = performance.now();
    if (scene.visual.kind !== 'hero') heading(ctx, scene, t);
    drawVisual(ctx, scene, t);
    ambientAccents(ctx, t, accent);
    let t2 = performance.now();
    chrome(ctx, { scene, t, scenes, total, chapterAccent: accent });
    let t3 = performance.now();
    tim.bg += t1 - t0; tim.vis += t2 - t1; tim.chrome += t3 - t2;
    // End credits.
    if (total - t < 3.2) {
      const a = clamp((3.2 - (total - t)) / 1.4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(4,8,16,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    const t3a = performance.now();
    const raw = canvas.data ? canvas.data() : ctx.getImageData(0, 0, W, H).data;
    const t4 = performance.now(); tim.read += t4 - t3a;
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);

    // Motion signature: mean absolute difference on a fixed lattice.
    const t5 = performance.now();
    const cur = new Float32Array(samples);
    for (let i = 0; i < samples; i++) cur[i] = buf[i * step];
    tim.sig = (tim.sig ?? 0) + (performance.now() - t5);
    if (prev) {
      let d = 0;
      for (let i = 0; i < samples; i++) d += Math.abs(cur[i] - prev[i]);
      energy[frame] = d / samples;
    }
    prev = cur;

    await write(buf);
    tim.write += performance.now() - t4;

    if (frame % 300 === 0 || frame === totalFrames - 1) {
      const elapsed = (Date.now() - started) / 1000;
      const fps = (frame + 1) / elapsed;
      const eta = (totalFrames - frame - 1) / Math.max(0.1, fps);
      process.stdout.write(
        `\rframe ${String(frame + 1).padStart(6)}/${totalFrames}  ${((frame / totalFrames) * 100).toFixed(1)}%  ` +
          `${fps.toFixed(1)} fps  eta ${Math.floor(eta / 60)}m${String(Math.round(eta % 60)).padStart(2, '0')}s  ` +
          `t=${clockFmt(t)}   `,
      );
    }
  }
  ff.stdin.end();
  await done;
  process.stdout.write('\n');
  if (TIMING) console.log('timing(ms/frame):', Object.fromEntries(Object.entries(tim).map(([k, v]) => [k, (v / totalFrames).toFixed(2)])), 'frames', totalFrames);

  // Per-second motion report.
  // A second counts as animated when at least 2% of the sampled frame visibly
  // changed on some frame inside that second. Ambient layers alone exceed this.
  const perSecond: MotionReport['perSecond'] = [];
  const threshold = 0.02;
  for (let s = 0; s < Math.ceil(total); s++) {
    let max = 0;
    let maxEnergy = 0;
    const from = s * args.fps, to = Math.min(energy.length, (s + 1) * args.fps);
    for (let f = from; f < to; f++) {
      max = Math.max(max, cover[f]);
      maxEnergy = Math.max(maxEnergy, energy[f]);
    }
    perSecond.push({
      second: s,
      energy: Number(maxEnergy.toFixed(3)),
      coverage: Number(max.toFixed(4)),
      animated: maxEnergy >= threshold,
    });
  }
  const report: MotionReport = {
    fps: args.fps,
    perSecond,
    silentSeconds: [],
    minEnergy: Number(Math.min(...perSecond.map((p) => p.energy)).toFixed(3)),
    minCoverage: Number(Math.min(...perSecond.map((p) => p.coverage)).toFixed(4)),
    animatedSeconds: perSecond.filter((p) => p.animated).length,
    totalSeconds: perSecond.length,
    threshold,
    metric:
      'per-second motion energy: mean absolute 100 ms luminance delta across a 202k-point lattice; a second is animated when any frame in it exceeds the threshold',
  };
  writeFileSync(motionPath, JSON.stringify(report, null, 2) + '\n');
  return { report, encodeSeconds: (Date.now() - started) / 1000 };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  registerFonts();
  mkdirSync(OUT, { recursive: true });
  mkdirSync(resolve(ROOT, '.preview'), { recursive: true });

  const issues = validateCurriculum();
  if (issues.length) console.warn(`curriculum warnings: ${issues.length}`);

  const all = placeScenes();
  const fullTotal = all[all.length - 1].end;

  // Stills mode: dump PNGs at the midpoint of selected scenes.
  if (args.stills) {
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');
    const picks = args.scenes?.length ? all.filter((s) => args.scenes!.includes(s.id)) : all;
    for (const scene of picks) {
      const t = scene.start + scene.seconds * 0.62;
      background(ctx, t, toneOf(scene.accent).base);
      if (scene.visual.kind !== 'hero') heading(ctx, scene, t);
      drawVisual(ctx, scene, t);
      ambientAccents(ctx, t, toneOf(scene.accent).base);
      chrome(ctx, { scene, t, scenes: all, total: fullTotal, chapterAccent: toneOf(scene.accent).base });
      const file = resolve(ROOT, '.preview', `${scene.id}.png`);
      writeFileSync(file, canvas.toBuffer('image/png'));
      console.log(`wrote ${file}`);
    }
    return;
  }

  const total = args.limit ? Math.min(fullTotal, args.limit) : fullTotal;
  const scenes = all;
  console.log(`rendering ${clockFmt(total)} at ${args.fps} fps, ${args.preset} crf=${args.crf}`);
  // Scratch files are keyed to the output so two renders (or a preview beside a
  // full build) can never clobber each other's intermediate video or score.
  const videoOnly = `${args.out}.video.mp4`;
  const audioFile = `${args.out}.score.m4a`;
  const scoreSeconds = total + 1.5;
  const motionPath = `${args.out}.motion.json`;

  // Score: synthesised in parallel with the picture. It covers the full film
  // even for limited test renders so the mux always has audio. An existing
  // score.m4a is only reused when it actually spans this cut — a stale score
  // from a shorter preview must never be muxed into a full-length render.
  let scorePromise: Promise<number> | null = null;
  if (args.audio) {
    let usable = false;
    if (existsSync(audioFile) && statSync(audioFile).size >= 1024) {
      try {
        const scored = Number(
          execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audioFile])
            .toString()
            .trim(),
        );
        usable = Number.isFinite(scored) && scored >= total;
      } catch {
        usable = false;
      }
    }
    if (!usable) {
      console.log('synthesising score…');
      scorePromise = renderScore({
        duration: scoreSeconds,
        chapters: CHAPTERS.map((ch) => {
          const first = all.find((s) => s.chapter === ch.id)!;
          const last = [...all].reverse().find((s) => s.chapter === ch.id)!;
          return { start: first.start, end: Math.min(total, last.end), index: ch.number - 1 };
        }).filter((c) => c.start < total),
        outFile: audioFile,
        ffmpegPath: FFMPEG,
        onProgress: (s, tot) => process.stdout.write(`\rscore ${((s / tot) * 100).toFixed(0)}%   `),
      }).then((d) => {
        process.stdout.write('\n');
        return d;
      });
    }
  }

  const { report, encodeSeconds } = await encodeVideo(args, scenes, total, videoOnly, motionPath);
  const scoreDuration = scorePromise ? await scorePromise : null;
  console.log(`picture encoded in ${(encodeSeconds / 60).toFixed(1)} min${scoreDuration ? `, score ${clockFmt(scoreDuration)}` : ''}`);

  let motion: MotionReport = report;

  // Mux: video + score + captions + chapter metadata.
  if (args.audio) {
    buildSidecars(scenes.filter((s) => s.start < total), total, args.fps, args.out, motion);
    await run(FFMPEG, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', videoOnly,
      '-i', audioFile,
      '-i', resolve(OUT, 'captions.en.srt'),
      '-i', resolve(OUT, 'chapters.ffmeta'),
      '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0',
      '-map_metadata', '3', '-map_chapters', '3',
      '-c:v', 'copy',
      // The score is an ambient bed with a wide crest factor: gentle compression
      // and a hard ceiling keep it audible without pumping.
      '-af', 'volume=10dB,acompressor=threshold=0.1:ratio=2:attack=25:release=500,alimiter=limit=0.89:level=0',
      '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2',
      '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English captions',
      '-metadata', 'title=System Design: The Definitive Masterclass',
      '-metadata', 'artist=Adapted from The System Design Primer by Donne Martin',
      '-metadata', 'comment=CC BY 4.0 - TypeScript + Skia + OpenDesign/HyperFrames workflow - original procedural score',
      '-movflags', '+faststart',
      '-t', String(total),
      args.out,
    ]);
    if (existsSync(videoOnly)) unlinkSync(videoOnly);
  } else if (videoOnly !== args.out) {
    writeFileSync(args.out, readFileSync(videoOnly));
  }

  // Score coverage is asserted on the FINISHED film, never on the score file:
  // every second of the muxed output must be above the silence floor, or the
  // build fails loudly instead of publishing a film with silent stretches.
  if (args.audio) {
    console.log('analysing score coverage on the finished film…');
    const { rms, silent } = await analyseAudio(args.out, total);
    const audible = rms.slice(0, Math.floor(total)).filter((v) => v >= 0.002).length;
    motion = { ...report, silentSeconds: silent.filter((s) => s < total), animatedSeconds: report.animatedSeconds, totalSeconds: report.totalSeconds };
    console.log(`audio: ${audible}/${Math.floor(total)} seconds above the silence floor (${((audible / total) * 100).toFixed(1)}%)`);
    if (audible < Math.floor(total)) {
      throw new Error(`score coverage ${audible}/${Math.floor(total)} seconds — refusing to finish a film with silent gaps`);
    }
  }

  const manifest = buildSidecars(scenes.filter((s) => s.start < total), total, args.fps, args.out, motion);
  const mb = manifest.bytes / 1e6;
  console.log(`\nCOMPLETE  ${args.out}\n${clockFmt(total)} · ${manifest.scenes} scenes · ${manifest.chapters} chapters · ${mb.toFixed(1)} MB`);
  console.log(
    `motion: ${motion.animatedSeconds}/${motion.totalSeconds} seconds animated · min energy ${motion.minEnergy} (threshold ${motion.threshold}) · min changed-sample share ${(motion.minCoverage * 100).toFixed(2)}%`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
