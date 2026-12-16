import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ALL_CHAPTERS, chapterNarrationText, totalSceneCount } from './data/index.ts';
import { buildSrt, compileChapterHtml } from './renderer.ts';
import { CaptionCue, ChapterDef, ChapterTiming, SceneTiming } from './types.ts';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_ROOT = path.resolve(__dirname, '..');
const MOTION_ROOT = path.join(VIDEO_ROOT, 'motion-source');
const AUDIO_ROOT = path.join(VIDEO_ROOT, 'assets', 'audio');
const OUTPUT_ROOT = path.join(VIDEO_ROOT, 'output');
const CHAPTER_OUT = path.join(OUTPUT_ROOT, 'chapters');
const SNAP_OUT = path.join(VIDEO_ROOT, '.tmp', 'snapshots');

const FPS = 24;
const CHARS_PER_SEC_EST = 13.8; // ~830 chars/min fallback before TTS audio is generated
const INTRO_PAD = 0.55;
const OUTRO_PAD = 0.85;

// Exact OpenDesign HyperFrames scaffold config (nexu-io/open-design apps/daemon/src/media/hyperframes-scaffold.ts)
const HYPERFRAMES_CONFIG = `${JSON.stringify(
  {
    $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json',
    registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry',
    paths: {
      blocks: 'compositions',
      components: 'compositions/components',
      assets: 'assets',
    },
    media: { autoProxy: false },
  },
  null,
  2,
)}\n`;

interface FontSpec {
  pkg: string;
  file: string;
  family: string;
  weight: number;
  style: 'normal' | 'italic';
}

const FONTS: FontSpec[] = [
  { pkg: '@fontsource/newsreader', file: 'newsreader-latin-500-italic.woff2', family: 'Newsreader', weight: 500, style: 'italic' },
  { pkg: '@fontsource/newsreader', file: 'newsreader-latin-600-normal.woff2', family: 'Newsreader', weight: 600, style: 'normal' },
  { pkg: '@fontsource/newsreader', file: 'newsreader-latin-700-normal.woff2', family: 'Newsreader', weight: 700, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-sans', file: 'ibm-plex-sans-latin-300-normal.woff2', family: 'IBM Plex Sans', weight: 300, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-sans', file: 'ibm-plex-sans-latin-400-normal.woff2', family: 'IBM Plex Sans', weight: 400, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-sans', file: 'ibm-plex-sans-latin-500-normal.woff2', family: 'IBM Plex Sans', weight: 500, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-sans', file: 'ibm-plex-sans-latin-600-normal.woff2', family: 'IBM Plex Sans', weight: 600, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-mono', file: 'ibm-plex-mono-latin-400-normal.woff2', family: 'IBM Plex Mono', weight: 400, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-mono', file: 'ibm-plex-mono-latin-500-normal.woff2', family: 'IBM Plex Mono', weight: 500, style: 'normal' },
  { pkg: '@fontsource/ibm-plex-mono', file: 'ibm-plex-mono-latin-600-normal.woff2', family: 'IBM Plex Mono', weight: 600, style: 'normal' },
];

function getMediaBins(): { ffmpeg: string; ffprobe: string; binDir: string } {
  const ffmpegPkg = require('@ffmpeg-installer/ffmpeg');
  const ffprobePkg = require('@ffprobe-installer/ffprobe');
  // HyperFrames refuses to execute ffmpeg/ffprobe directly from inside the project tree;
  // symlink into /tmp/od-hf-bin so it runs cleanly on any sandbox without global apt.
  const binDir = '/tmp/od-hf-bin';
  fs.mkdirSync(binDir, { recursive: true });
  const ffLink = path.join(binDir, 'ffmpeg');
  const fpLink = path.join(binDir, 'ffprobe');
  try { fs.unlinkSync(ffLink); } catch {}
  try { fs.unlinkSync(fpLink); } catch {}
  fs.symlinkSync(ffmpegPkg.path, ffLink);
  fs.symlinkSync(ffprobePkg.path, fpLink);
  return { ffmpeg: ffLink, ffprobe: fpLink, binDir };
}

async function ensureChromium(): Promise<{ executablePath: string; ldLibraryPath: string }> {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return { executablePath: process.env.CHROME_PATH, ldLibraryPath: process.env.LD_LIBRARY_PATH ?? '' };
  }
  const chromium = (await import('@sparticuz/chromium')).default;
  const execPath = await chromium.executablePath();
  const alDir = '/tmp/od-hf-al2023';
  const libDir = path.join(alDir, 'lib');
  if (!fs.existsSync(libDir)) {
    const pkgDir = path.dirname(require.resolve('@sparticuz/chromium/package.json'));
    const brPath = path.join(pkgDir, 'bin', 'al2023.tar.br');
    if (fs.existsSync(brPath)) {
      fs.mkdirSync(alDir, { recursive: true });
      const tarPath = '/tmp/od-hf-al2023.tar';
      fs.writeFileSync(tarPath, zlib.brotliDecompressSync(fs.readFileSync(brPath)));
      execFileSync('tar', ['-xf', tarPath, '-C', alDir]);
      fs.unlinkSync(tarPath);
    }
  }
  const existing = process.env.LD_LIBRARY_PATH ? `:${process.env.LD_LIBRARY_PATH}` : '';
  return { executablePath: execPath, ldLibraryPath: `${libDir}${existing}` };
}

function probeDuration(ffprobe: string, filePath: string): number {
  const out = execFileSync(ffprobe, [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]).toString().trim();
  const val = parseFloat(out);
  if (!Number.isFinite(val) || val <= 0) throw new Error(`Invalid duration for ${filePath}: ${out}`);
  return val;
}

function detectSilences(ffmpeg: string, audioPath: string): number[] {
  const res = spawnSync(ffmpeg, [
    '-i', audioPath,
    '-af', 'silencedetect=noise=-34dB:d=0.22',
    '-f', 'null', '-',
  ], { encoding: 'utf8' });
  const text = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
  const midpoints: number[] = [];
  let lastStart: number | null = null;
  for (const line of text.split('\n')) {
    const ms = line.match(/silence_start:\s*([0-9.]+)/);
    if (ms) lastStart = parseFloat(ms[1]!);
    const me = line.match(/silence_end:\s*([0-9.]+)/);
    if (me && lastStart !== null) {
      const end = parseFloat(me[1]!);
      midpoints.push((lastStart + end) / 2);
      lastStart = null;
    }
  }
  return midpoints;
}

function splitCaptionChunks(text: string, maxChars = 112): string[] {
  const sentences = text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  for (const s of sentences) {
    if (s.length <= maxChars) {
      chunks.push(s);
      continue;
    }
    const words = s.split(/\s+/);
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) {
        chunks.push(cur.trim());
        cur = w;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur) chunks.push(cur.trim());
  }
  return chunks;
}

function snapToSilence(target: number, silences: number[], minBound: number, maxBound: number): number {
  let best = target;
  let bestDist = 1.15; // snap within ±1.15s to a real spoken pause
  for (const s of silences) {
    if (s <= minBound + 2.2 || s >= maxBound - 2.2) continue;
    const d = Math.abs(s - target);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

function computeChapterTiming(ch: ChapterDef, ffmpeg: string, ffprobe: string): { timing: ChapterTiming; audioPath?: string } {
  const audioPath = path.join(AUDIO_ROOT, `${ch.slug}.mp3`);
  const hasAudio = fs.existsSync(audioPath) && fs.statSync(audioPath).size > 1000;
  const weights = ch.scenes.map((s) => {
    const base = s.narration.trim().length;
    const punct = (s.narration.match(/[.!?]/g) ?? []).length * 6 + (s.narration.match(/[,;:—]/g) ?? []).length * 3;
    return Math.max(40, base + punct);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const audioDuration = hasAudio ? probeDuration(ffprobe, audioPath) : Math.max(25, chapterNarrationText(ch).length / CHARS_PER_SEC_EST);
  const silences = hasAudio ? detectSilences(ffmpeg, audioPath) : [];

  // Compute raw boundary timestamps inside [0, audioDuration]
  const rawBounds: number[] = [0];
  let acc = 0;
  for (let i = 0; i < ch.scenes.length - 1; i++) {
    acc += weights[i]!;
    rawBounds.push((acc / totalWeight) * audioDuration);
  }
  rawBounds.push(audioDuration);

  // Snap internal boundaries to nearest spoken silence
  const snapped: number[] = [0];
  for (let i = 1; i < rawBounds.length - 1; i++) {
    const prev = snapped[i - 1]!;
    const next = rawBounds[i + 1]!;
    snapped.push(snapToSilence(rawBounds[i]!, silences, prev, next));
  }
  snapped.push(audioDuration);

  const totalDuration = INTRO_PAD + audioDuration + OUTRO_PAD;
  const scenes: SceneTiming[] = ch.scenes.map((scene, i) => {
    const speechStart = INTRO_PAD + snapped[i]!;
    const speechEnd = INTRO_PAD + snapped[i + 1]!;
    const start = i === 0 ? 0 : speechStart;
    const end = i === ch.scenes.length - 1 ? totalDuration : speechEnd;
    const duration = Math.max(1.5, end - start);

    const chunks = splitCaptionChunks(scene.narration);
    const cWeights = chunks.map((c) => Math.max(12, c.length));
    const cSum = cWeights.reduce((a, b) => a + b, 0) || 1;
    const speechLen = Math.max(0.5, speechEnd - speechStart);
    const captions: CaptionCue[] = [];
    let ct = speechStart;
    chunks.forEach((txt, ci) => {
      const cd = (cWeights[ci]! / cSum) * speechLen;
      captions.push({ sceneId: scene.id, index: ci, start: ct, end: ct + cd - 0.05, text: txt });
      ct += cd;
    });
    return { sceneId: scene.id, start, duration, captions };
  });

  return {
    audioPath: hasAudio ? audioPath : undefined,
    timing: {
      chapterSlug: ch.slug,
      audioDuration,
      audioOffset: INTRO_PAD,
      totalDuration,
      scenes,
    },
  };
}

function buildFontFacesAndCopy(targetFontsDir: string): string {
  fs.mkdirSync(targetFontsDir, { recursive: true });
  const rules: string[] = [];
  for (const f of FONTS) {
    const pkgDir = path.dirname(require.resolve(`${f.pkg}/package.json`));
    const src = path.join(pkgDir, 'files', f.file);
    const dst = path.join(targetFontsDir, f.file);
    if (!fs.existsSync(dst)) fs.copyFileSync(src, dst);
    rules.push(
      `@font-face { font-family: '${f.family}'; font-style: ${f.style}; font-weight: ${f.weight}; font-display: block; src: url('./fonts/${f.file}') format('woff2'); }`,
    );
  }
  return rules.join('\n');
}

function checkScripts(): boolean {
  let ok = true;
  let totalChars = 0;
  console.log(`\nChecking narration scripts across ${ALL_CHAPTERS.length} chapters (${totalSceneCount()} scenes):`);
  for (const ch of ALL_CHAPTERS) {
    const text = chapterNarrationText(ch);
    const len = text.length;
    totalChars += len;
    const status = len <= 1500 ? 'OK' : 'TOO LONG (>1500)';
    if (len > 1500) ok = false;
    const estSec = Math.round(len / CHARS_PER_SEC_EST);
    const words = text.split(/\s+/).length;
    console.log(`  ${ch.slug.padEnd(24)} ${String(ch.scenes.length).padStart(2)} scenes | ${String(words).padStart(3)} words | ${String(len).padStart(4)} chars | ~${String(estSec).padStart(3)}s | ${status}`);
  }
  console.log(`  TOTAL: ${totalChars} chars (~${(totalChars / CHARS_PER_SEC_EST / 60).toFixed(1)} min estimated)\n`);
  return ok;
}

function compileAll(): ChapterTiming[] {
  const { ffmpeg, ffprobe } = getMediaBins();
  fs.mkdirSync(MOTION_ROOT, { recursive: true });
  fs.mkdirSync(CHAPTER_OUT, { recursive: true });
  const gsapSrc = require.resolve('gsap/dist/gsap.min.js');
  const totalAll = totalSceneCount();
  const timings: ChapterTiming[] = [];
  let scenesBefore = 0;

  for (const ch of ALL_CHAPTERS) {
    const { timing, audioPath } = computeChapterTiming(ch, ffmpeg, ffprobe);
    timings.push(timing);
    const compDir = path.join(MOTION_ROOT, ch.slug);
    fs.mkdirSync(compDir, { recursive: true });

    const fontFacesCss = buildFontFacesAndCopy(path.join(compDir, 'fonts'));
    fs.copyFileSync(gsapSrc, path.join(compDir, 'gsap.min.js'));

    let audioFilename: string | undefined;
    if (audioPath) {
      audioFilename = 'narration.mp3';
      fs.copyFileSync(audioPath, path.join(compDir, audioFilename));
    }

    const html = compileChapterHtml({
      chapter: ch,
      timing,
      totalChapters: ALL_CHAPTERS.length,
      totalScenesBefore: scenesBefore,
      totalScenesAll: totalAll,
      fontFacesCss,
      audioFilename,
      fps: FPS,
    });

    fs.writeFileSync(path.join(compDir, 'hyperframes.json'), HYPERFRAMES_CONFIG, 'utf8');
    fs.writeFileSync(
      path.join(compDir, 'meta.json'),
      `${JSON.stringify({ id: ch.slug, name: ch.title, description: ch.description, scenes: ch.scenes.length, durationSeconds: Number(timing.totalDuration.toFixed(3)), engine: 'open-design-hyperframes', createdAt: '2026-12-16T00:00:00.000Z' }, null, 2)}\n`,
      'utf8',
    );
    fs.writeFileSync(path.join(compDir, 'index.html'), html, 'utf8');

    // Per-chapter SRT subtitles
    fs.writeFileSync(path.join(CHAPTER_OUT, `${ch.slug}.srt`), buildSrt([{ offset: 0, timing }]), 'utf8');

    scenesBefore += ch.scenes.length;
    console.log(`  compiled motion-source/${ch.slug}/ (${ch.scenes.length} scenes, ${timing.totalDuration.toFixed(1)}s, audio=${Boolean(audioPath)})`);
  }

  // Master SRT + manifest
  let offset = 0;
  const masterEntries = timings.map((t) => {
    const e = { offset, timing: t };
    offset += t.totalDuration;
    return e;
  });
  fs.writeFileSync(path.join(OUTPUT_ROOT, 'system-design-primer-complete.srt'), buildSrt(masterEntries), 'utf8');
  fs.writeFileSync(path.join(OUTPUT_ROOT, 'timings.json'), JSON.stringify(timings, null, 2), 'utf8');
  console.log(`\nTotal compiled duration: ${offset.toFixed(1)}s (${(offset / 60).toFixed(2)} min)`);
  return timings;
}

function runLint(filterSlugs?: string[]) {
  const hfBin = path.join(VIDEO_ROOT, 'node_modules', '.bin', 'hyperframes');
  let errors = 0;
  for (const ch of ALL_CHAPTERS) {
    if (filterSlugs && !filterSlugs.includes(ch.slug) && !filterSlugs.includes(String(ch.index).padStart(2, '0'))) continue;
    const compDir = path.join(MOTION_ROOT, ch.slug);
    const res = spawnSync(hfBin, ['lint', compDir], {
      cwd: VIDEO_ROOT,
      encoding: 'utf8',
      env: { ...process.env, HYPERFRAMES_TELEMETRY: '0' },
    });
    const out = `${res.stdout ?? ''}${res.stderr ?? ''}`.trim();
    const first = out.split('\n').slice(0, 6).join(' | ');
    console.log(`  lint ${ch.slug}: exit=${res.status} :: ${first}`);
    if (res.status !== 0) errors += 1;
  }
  if (errors > 0) process.exitCode = 1;
}

async function renderChapters(filterSlugs?: string[]) {
  const { binDir, ffprobe } = getMediaBins();
  const { executablePath, ldLibraryPath } = await ensureChromium();
  const hfBin = path.join(VIDEO_ROOT, 'node_modules', '.bin', 'hyperframes');
  fs.mkdirSync(CHAPTER_OUT, { recursive: true });

  const env = {
    ...process.env,
    HYPERFRAMES_TELEMETRY: '0',
    PATH: `${binDir}:${process.env.PATH ?? ''}`,
    LD_LIBRARY_PATH: ldLibraryPath,
    PUPPETEER_EXECUTABLE_PATH: executablePath,
    CHROME_PATH: executablePath,
  };

  for (const ch of ALL_CHAPTERS) {
    if (filterSlugs && !filterSlugs.includes(ch.slug) && !filterSlugs.includes(String(ch.index).padStart(2, '0'))) continue;
    const compDir = path.join(MOTION_ROOT, ch.slug);
    const outMp4 = path.join(CHAPTER_OUT, `${ch.slug}.mp4`);
    console.log(`\n▶ Rendering ${ch.slug} → ${path.relative(VIDEO_ROOT, outMp4)}`);
    const t0 = Date.now();
    const res = spawnSync(
      hfBin,
      [
        'render',
        compDir,
        '-o', outMp4,
        '-f', String(FPS),
        '-q', 'standard',
        '--no-browser-gpu',
        '--low-memory-mode',
        '--frames-cache-dir', 'off',
      ],
      { cwd: VIDEO_ROOT, env, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' },
    );
    const combined = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
    if (res.status !== 0 || !fs.existsSync(outMp4)) {
      console.error(combined.slice(-3000));
      throw new Error(`Render failed for ${ch.slug} (exit ${res.status})`);
    }
    const stat = fs.statSync(outMp4);
    const dur = probeDuration(ffprobe, outMp4);
    const dedup = combined.match(/\[static-dedup\][^\n]*/)?.[0] ?? '';
    console.log(`  ✓ ${ch.slug}.mp4 — ${(stat.size / 1024 / 1024).toFixed(2)} MB · ${dur.toFixed(2)}s · elapsed ${((Date.now() - t0) / 1000).toFixed(1)}s ${dedup}`);
  }
}

function assembleMaster() {
  const { ffmpeg, ffprobe } = getMediaBins();
  fs.mkdirSync(path.join(VIDEO_ROOT, '.tmp'), { recursive: true });
  const listPath = path.join(VIDEO_ROOT, '.tmp', 'concat.txt');
  const metaPath = path.join(VIDEO_ROOT, '.tmp', 'ffmetadata.txt');
  const masterMp4 = path.join(OUTPUT_ROOT, 'system-design-primer-complete.mp4');
  const masterSrt = path.join(OUTPUT_ROOT, 'system-design-primer-complete.srt');

  const lines: string[] = [];
  const meta: string[] = [
    ';FFMETADATA1',
    'title=The System Design Primer — Complete Tutorial',
    'artist=Based on Donne Martin (CC BY 4.0) · OpenDesign HyperFrames',
    'comment=10 Chapters · 73 Scenes · 1920x1080 24fps H.264/AAC',
  ];

  let cursorMs = 0;
  const chapterInfos: { slug: string; title: string; file: string; bytes: number; mb: number; durationSec: number; startSec: number; scenes: number }[] = [];

  for (const ch of ALL_CHAPTERS) {
    const p = path.join(CHAPTER_OUT, `${ch.slug}.mp4`);
    if (!fs.existsSync(p)) throw new Error(`Missing rendered chapter: ${p}`);
    const dur = probeDuration(ffprobe, p);
    const bytes = fs.statSync(p).size;
    const durMs = Math.round(dur * 1000);
    lines.push(`file '${p.replace(/'/g, "'\\''")}'`);
    meta.push('[CHAPTER]');
    meta.push('TIMEBASE=1/1000');
    meta.push(`START=${cursorMs}`);
    meta.push(`END=${cursorMs + durMs}`);
    meta.push(`title=Ch ${String(ch.index).padStart(2, '0')}: ${ch.title}`);
    chapterInfos.push({
      slug: ch.slug,
      title: ch.title,
      file: `video/output/chapters/${ch.slug}.mp4`,
      bytes,
      mb: Number((bytes / 1024 / 1024).toFixed(3)),
      durationSec: Number(dur.toFixed(3)),
      startSec: Number((cursorMs / 1000).toFixed(3)),
      scenes: ch.scenes.length,
    });
    cursorMs += durMs;
  }

  fs.writeFileSync(listPath, lines.join('\n') + '\n', 'utf8');
  fs.writeFileSync(metaPath, meta.join('\n') + '\n', 'utf8');

  const args = [
    '-y',
    '-f', 'concat', '-safe', '0', '-i', listPath,
    '-i', metaPath,
  ];
  if (fs.existsSync(masterSrt)) {
    args.push('-i', masterSrt);
    args.push('-map', '0:v:0', '-map', '0:a?', '-map', '2:s:0', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng');
  } else {
    args.push('-map', '0:v:0', '-map', '0:a?');
  }
  args.push(
    '-map_metadata', '1',
    '-map_chapters', '1',
    '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-ar', '48000',
    '-movflags', '+faststart',
    masterMp4,
  );
  execFileSync(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });

  const mBytes = fs.statSync(masterMp4).size;
  const mDur = probeDuration(ffprobe, masterMp4);
  const allVideos = [
    { file: 'video/output/system-design-primer-complete.mp4', bytes: mBytes, mb: Number((mBytes / 1024 / 1024).toFixed(3)), durationSec: Number(mDur.toFixed(3)) },
    ...chapterInfos.map((c) => ({ file: c.file, bytes: c.bytes, mb: c.mb, durationSec: c.durationSec })),
  ].sort((a, b) => b.bytes - a.bytes);

  const manifest = {
    title: 'The System Design Primer — Complete Tutorial',
    engine: 'TypeScript + OpenDesign HyperFrames (nexu-io/open-design)',
    resolution: '1920x1080',
    fps: FPS,
    totalScenes: totalSceneCount(),
    totalDurationSec: Number(mDur.toFixed(3)),
    master: { file: 'video/output/system-design-primer-complete.mp4', bytes: mBytes, mb: Number((mBytes / 1024 / 1024).toFixed(3)) },
    chapters: chapterInfos,
    videosSortedBySizeDesc: allVideos,
  };
  fs.writeFileSync(path.join(OUTPUT_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`\n✓ Master assembled: ${masterMp4}`);
  console.log(`  Size: ${(mBytes / 1024 / 1024).toFixed(2)} MB · Duration: ${mDur.toFixed(2)}s (${(mDur / 60).toFixed(2)} min)`);
  console.log('\nAll MP4 files sorted largest → smallest:');
  for (const v of allVideos) {
    console.log(`  ${v.mb.toFixed(2).padStart(6)} MB  (${v.durationSec.toFixed(1).padStart(6)}s)  ${v.file}`);
  }
}

function captureSnapshots(filterSlugs?: string[]) {
  const { ffmpeg } = getMediaBins();
  fs.mkdirSync(SNAP_OUT, { recursive: true });
  const timings: ChapterTiming[] = JSON.parse(fs.readFileSync(path.join(OUTPUT_ROOT, 'timings.json'), 'utf8'));
  for (const ch of ALL_CHAPTERS) {
    if (filterSlugs && !filterSlugs.includes(ch.slug) && !filterSlugs.includes(String(ch.index).padStart(2, '0'))) continue;
    const mp4 = path.join(CHAPTER_OUT, `${ch.slug}.mp4`);
    const t = timings.find((x) => x.chapterSlug === ch.slug);
    if (!fs.existsSync(mp4) || !t) continue;
    // Capture mid-point of every scene (and create a 3x3 contact sheet per chapter)
    const picks = t.scenes.map((s) => (s.start + s.duration * 0.55).toFixed(2));
    const singleDir = path.join(SNAP_OUT, ch.slug);
    fs.mkdirSync(singleDir, { recursive: true });
    picks.forEach((sec, i) => {
      const out = path.join(singleDir, `s${String(i + 1).padStart(2, '0')}.png`);
      spawnSync(ffmpeg, ['-y', '-ss', sec, '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:-1', out], { stdio: 'ignore' });
    });
    const sheet = path.join(SNAP_OUT, `${ch.slug}-sheet.png`);
    spawnSync(ffmpeg, ['-y', '-i', path.join(singleDir, 's%02d.png'), '-vf', 'tile=3x3:padding=8:margin=8:color=#05080d', '-frames:v', '1', sheet], { stdio: 'ignore' });
    console.log(`  snapshot sheet: ${sheet}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const onlyArg = args.find((a) => a.startsWith('--only='));
  const filter = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean) : undefined;

  if (args.includes('--check-scripts') || args.length === 0) {
    const ok = checkScripts();
    if (!ok && args.length === 1) process.exit(1);
  }
  if (args.includes('--compile')) {
    compileAll();
  }
  if (args.includes('--lint')) {
    runLint(filter);
  }
  if (args.includes('--render')) {
    await renderChapters(filter);
  }
  if (args.includes('--assemble')) {
    assembleMaster();
  }
  if (args.includes('--snapshots')) {
    captureSnapshots(filter);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
