import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildTimeline, summary } from './curriculum.js';
import { synthesizeSoundtrack } from './audio.js';
import { renderAll, renderStills } from './render.js';
import { encodeFilm } from './encode.js';
import { validateFilm } from './validate.js';
import { toSrt, toVtt } from './captions.js';
import { buildStoryboard } from './storyboard.js';
import { writeFile } from 'node:fs/promises';
import { FPS, H, W } from './theme.js';

const ROOT = resolve(process.cwd());
const WORK = resolve(ROOT, 'work');
const OUT = resolve(ROOT, 'out');
const SEGMENTS = resolve(WORK, 'segments');
const AUDIO = resolve(WORK, 'soundtrack.wav');
const FILM = resolve(OUT, 'system-design-masterclass.mp4');

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const flag = (name: string): boolean => process.argv.includes(`--${name}`);

async function plan(): Promise<void> {
  const timeline = buildTimeline();
  console.log(summary(timeline));
  console.log(`\ncanvas ${W}×${H} @ ${FPS} fps · ${timeline.totalFrames} frames`);
  await mkdir(OUT, { recursive: true });
}

/** Machine-generated companion documents, always in sync with the cut. */
async function docs(): Promise<void> {
  const timeline = buildTimeline();
  await mkdir(OUT, { recursive: true });
  const storyboard = buildStoryboard(timeline, { width: W, height: H, fps: FPS });
  await writeFile(resolve(OUT, 'storyboard.json'), `${JSON.stringify(storyboard, null, 2)}\n`);
  await writeFile(resolve(OUT, 'captions.srt'), toSrt(timeline));
  await writeFile(resolve(OUT, 'chapters.vtt'), toVtt(timeline));
  const lines: string[] = [
    '# System Design Masterclass — transcript and study companion',
    '',
    'Generated from the same timeline that renders the film. Timestamps match the MP4 exactly.',
    '',
    `Runtime ${Math.floor(timeline.duration / 60)}m ${Math.round(timeline.duration % 60)}s · ${timeline.beats.length} beats · ${timeline.acts.length} acts · 1920×1080 @ ${FPS} fps`,
    '',
  ];
  for (const { act, start } of timeline.acts) {
    const mm = String(Math.floor(start / 60)).padStart(2, '0');
    const ss = String(Math.floor(start % 60)).padStart(2, '0');
    lines.push(`## ACT ${act.number} · ${act.name}`, '', `_${mm}:${ss} · ${act.beats.length} beats · musical key ${act.key}_`, '');
    for (const beat of act.beats) {
      const placed = timeline.beats.find((b) => b.beat.id === beat.id)!;
      const t0 = `${String(Math.floor(placed.start / 60)).padStart(2, '0')}:${String(Math.floor(placed.start % 60)).padStart(2, '0')}`;
      lines.push(`### ${t0} — ${beat.title}`, '');
      if (beat.kicker) lines.push(`\`${beat.kicker}\``, '');
      if (beat.lead) lines.push(beat.lead, '');
      for (const bullet of beat.bullets ?? []) lines.push(`- ${bullet}`);
      for (const stat of beat.stats ?? []) lines.push(`- **${stat.value}** — ${stat.label}${stat.note ? ` (${stat.note})` : ''}`);
      for (const item of beat.compare ?? []) lines.push(`- **${item.title}**: ${item.lines.join('; ')}`);
      for (const step of beat.steps ?? []) lines.push(`- **${step.label}**: ${step.detail}`);
      if (beat.code) {
        lines.push('', '```' + beat.code.lang, ...beat.code.lines, '```');
      }
      if (beat.matrix) {
        lines.push('', `| ${beat.matrix.columns.join(' | ')} |`, `| ${beat.matrix.columns.map(() => '---').join(' | ')} |`);
        for (const row of beat.matrix.rows) lines.push(`| ${row.join(' | ')} |`);
      }
      if (beat.takeaway) lines.push('', `> **Takeaway** — ${beat.takeaway}`);
      lines.push('');
    }
  }
  lines.push(
    '---',
    '',
    'Based on *The System Design Primer* by Donne Martin (CC BY 4.0). This film is an original educational adaptation:',
    'every diagram, score, and caption is produced by the TypeScript pipeline in this directory.',
    '',
  );
  await writeFile(resolve(OUT, 'TRANSCRIPT.md'), lines.join('\n'));
  console.log('[docs] wrote storyboard.json, captions.srt, chapters.vtt, TRANSCRIPT.md');
}

/** 60-second proof clip: same engine, same score, small enough to ship in git. */
async function preview(): Promise<void> {
  const timeline = buildTimeline();
  const seconds = Number(arg('seconds', '60'));
  await mkdir(resolve(WORK, 'preview'), { recursive: true });
  await mkdir(OUT, { recursive: true });
  const raw = resolve(WORK, 'preview', 'preview-video.mp4');
  const { renderSegment } = await import('./render.js');
  await renderSegment(timeline, {
    outDir: resolve(WORK, 'preview'),
    fromFrame: 0,
    toFrame: Math.round(seconds * FPS),
    name: 'preview-video',
    videoBitrateK: Number(arg('video-kbps', '700')),
    preset: arg('preset', 'faster')!,
    onProgress: () => {},
  });
  const { spawn } = await import('node:child_process');
  const ffmpegPath = (await import('@ffmpeg-installer/ffmpeg')).default;
  const out = resolve(OUT, `preview-${Math.round(seconds)}s.mp4`);
  await new Promise<void>((res, rej) => {
    const child = spawn(ffmpegPath.path, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', raw,
      '-i', AUDIO,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy',
      '-af', 'loudnorm=I=-18:TP=-1.5',
      '-c:a', 'aac', '-b:a', '192k',
      '-t', String(seconds),
      '-movflags', '+faststart',
      out,
    ], { stdio: ['ignore', 'inherit', 'inherit'] });
    child.on('close', (code) => (code === 0 ? res() : rej(new Error(`preview mux ${code}`))));
  });
  console.log(`[preview] ${out}`);
}

async function audio(): Promise<void> {
  const timeline = buildTimeline();
  const result = await synthesizeSoundtrack(timeline, AUDIO);
  console.log(`[audio] ${AUDIO} · ${(result.bytes / 1e6).toFixed(1)} MB · ${result.seconds.toFixed(1)}s`);
}

async function stills(): Promise<void> {
  const timeline = buildTimeline();
  const spec = arg('at', '4,20,60,120,240,360,480,600,720,840');
  const seconds = spec!.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n));
  const files = await renderStills(timeline, resolve(WORK, 'stills'), seconds);
  console.log(files.join('\n'));
}

async function render(): Promise<void> {
  const timeline = buildTimeline();
  const seconds = Number(arg('segment-seconds', '120'));
  const bitrate = Number(arg('video-kbps', '600'));
  const preset = arg('preset', 'faster')!;
  const files = await renderAll(timeline, SEGMENTS, seconds, bitrate, preset, flag('force'));
  console.log(`[render] ${files.length} segments complete`);
}

async function encode(): Promise<void> {
  const timeline = buildTimeline();
  const segmentSeconds = Number(arg('segment-seconds', '120'));
  const per = Math.round(segmentSeconds * FPS);
  const segments: string[] = [];
  for (let from = 0, i = 0; from < timeline.totalFrames; from += per, i++) {
    segments.push(resolve(SEGMENTS, `segment-${String(i).padStart(3, '0')}.mp4`));
  }
  const result = await encodeFilm({
    workDir: WORK,
    outFile: FILM,
    segments,
    audioFile: AUDIO,
    timeline,
    audioBitrateK: Number(arg('audio-kbps', '192')),
    title: 'System Design Masterclass — Definitive Edition',
  });
  console.log(
    `[encode] ${result.file}\n[encode] ${(result.bytes / 1e6).toFixed(1)} MB · ${result.duration.toFixed(1)}s`,
  );
}

async function validate(): Promise<void> {
  const timeline = buildTimeline();
  const file = arg('file', FILM)!;
  const report = await validateFilm(file, timeline, resolve(OUT, 'validation.json'));
  const { samples, ...rest } = report;
  console.log(JSON.stringify(rest, null, 2));
  const weak = samples.filter((s) => s.changedPercent < 1.5 || s.meanDiff < 0.15);
  if (weak.length) {
    console.log(`\nWeak seconds (${weak.length}):`);
    for (const w of weak.slice(0, 40)) console.log(`  ${w.second}s diff=${w.meanDiff} changed=${w.changedPercent}%`);
  }
  if (!report.passed) process.exitCode = 1;
}

async function all(): Promise<void> {
  await docs();
  await audio();
  await render();
  await encode();
  await validate();
}

const command = process.argv[2] ?? 'plan';
const commands: Record<string, () => Promise<void>> = { plan, docs, audio, stills, preview, render, encode, validate, all };

commands[command]?.().catch((err) => {
  console.error(err);
  process.exit(1);
});
