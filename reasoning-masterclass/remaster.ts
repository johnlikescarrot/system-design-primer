import { mkdirSync, writeFileSync, readFileSync, renameSync, statSync, createReadStream } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

/**
 * Motion-and-music mastering pass for the OpenDesign-authored masterclass.
 * Keeps the original 76-scene teaching edit, then gives it a continuous,
 * low-distraction animated edge-motif and an original procedural ambient score.
 * The source master is never overwritten until the final file decodes cleanly.
 */
const ROOT = dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const INPUT = resolve('deliverables/system-design-masterclass.mp4');
const OUTPUT = resolve('deliverables/system-design-masterclass.mp4');
const WORK = resolve('output/remaster-work');
const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 24;
const MUSIC_RATE = 48_000;
const TEMPO = 72;
const BAR = (60 / TEMPO) * 4;
const PHRASE_BARS = 16;
const PHRASES = 14;
const MUSIC_SECONDS = BAR * PHRASE_BARS * PHRASES;
const OVERLAY_SECONDS = 12;
const OVERLAY_FRAMES = FPS * OVERLAY_SECONDS;
const RENDER_VERSION = 2;
const require = createRequire(import.meta.url);
const PYTHON = process.env.PYTHON || resolve('../.venv/bin/python');
const FFMPEG = process.env.FFMPEG || execFileSync(PYTHON, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf8' }).trim();

function run(command: string, args: string[], label: string): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', chunk => {
      const text = chunk.toString();
      stderr = (stderr + text).slice(-12_000);
      if (/frame=\s*\d+/.test(text)) process.stdout.write(`\r${label}: ${text.trim().slice(-150)}`);
    });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolvePromise() : reject(new Error(`${label} failed (${code})\n${stderr}`)));
  });
}

function phaseSvg(frame: number): string {
  const t = frame / OVERLAY_FRAMES;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
  const packet = (offset: number, reverse = false) => {
    const angle = (t + offset) * Math.PI * 2;
    const q = reverse ? .5 + .5 * Math.cos(angle) : .5 - .5 * Math.cos(angle);
    const x = 18 + q * (WIDTH - 36);
    const y = 18 + q * (HEIGHT - 36);
    const r = 2.2 + 1.25 * (0.5 + 0.5 * Math.sin((t + offset) * Math.PI * 8));
    return `<g opacity=".56"><circle cx="${x.toFixed(2)}" cy="18" r="${(r * 3).toFixed(2)}" fill="#81b4fc" opacity=".10"/><circle cx="${x.toFixed(2)}" cy="18" r="${r.toFixed(2)}" fill="#8bd5ff" opacity=".72"/><circle cx="${x.toFixed(2)}" cy="18" r="1.1" fill="#ffffff" opacity=".85"/><circle cx="${x.toFixed(2)}" cy="702" r="${(r * 2.2).toFixed(2)}" fill="#5eead4" opacity=".08"/><circle cx="${x.toFixed(2)}" cy="702" r="${(r * .78).toFixed(2)}" fill="#5eead4" opacity=".58"/><circle cx="18" cy="${y.toFixed(2)}" r="${(r * .75).toFixed(2)}" fill="#ffbd73" opacity=".58"/><circle cx="1262" cy="${y.toFixed(2)}" r="${(r * .75).toFixed(2)}" fill="#81b4fc" opacity=".62"/></g>`;
  };
  const corners = [
    '<path d="M18 48V18h30M1232 18h30v30M18 672v30h30M1232 702h30v-30"/>',
    '<path d="M18 88V18h70M1192 18h70v70M18 632v70h70M1192 702h70v-70"/>',
  ].join('');
  const scan = (18 + (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) * (WIDTH - 36)).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <g fill="none" stroke="#75bdf4" stroke-width="1" stroke-opacity=".13">${corners}</g>
    <path d="M18 18H1262M18 702H1262M18 18V702M1262 18V702" fill="none" stroke="#5eead4" stroke-opacity=".10" stroke-width="1"/>
    <path d="M${scan} 14v8" stroke="#bcecff" stroke-width="2" stroke-linecap="round" opacity="${(0.35 + 0.35 * pulse).toFixed(3)}"/>
    ${packet(0)}${packet(.31, true)}${packet(.67)}
    <circle cx="18" cy="18" r="${(2 + pulse * 1.5).toFixed(2)}" fill="#81b4fc" opacity=".${Math.round(18 + pulse * 12)}"/>
    <circle cx="1262" cy="702" r="${(2 + pulse * 1.5).toFixed(2)}" fill="#ffbd73" opacity=".${Math.round(16 + pulse * 14)}"/>
  </svg>`;
}

function renderMotionOverlay(): string {
  const dir = join(WORK, 'overlay');
  mkdirSync(dir, { recursive: true });
  for (let frame = 0; frame < OVERLAY_FRAMES; frame++) {
    const png = new Resvg(phaseSvg(frame), { font: { loadSystemFonts: false } }).render().asPng();
    writeFileSync(join(dir, `frame-${String(frame).padStart(3, '0')}.png`), png);
  }
  return join(dir, 'frame-%03d.png');
}

const CHORDS: number[][] = [
  [45, 52, 57, 60, 64], // Am9
  [41, 48, 53, 57, 60], // Fmaj9
  [36, 43, 48, 52, 55], // Cmaj9
  [43, 50, 55, 59, 62], // G6/9
  [40, 47, 52, 55, 59], // Em7
  [38, 45, 50, 53, 57], // Dm9
];
const PROGRESSION = [0, 3, 1, 4, 5, 2, 0, 3, 1, 5, 2, 4, 0, 3, 5, 2];

function midiHz(n: number): number { return 440 * 2 ** ((n - 69) / 12); }

function writeAmbientMusic(): string {
  const path = join(WORK, 'ambient-loop.wav');
  const frames = Math.round(MUSIC_SECONDS * MUSIC_RATE);
  const dataBytes = frames * 2 * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + dataBytes, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22); header.writeUInt32LE(MUSIC_RATE, 24);
  header.writeUInt32LE(MUSIC_RATE * 4, 28); header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(dataBytes, 40);
  writeFileSync(path, header);
  const chunkFrames = MUSIC_RATE;
  const buffer = Buffer.alloc(chunkFrames * 4);
  const twopi = Math.PI * 2;
  const beat = 60 / TEMPO;
  const melody = [76, 79, 81, 79, 76, 72, 74, 76, 79, 83, 81, 79, 76, 74, 72, 74];
  let written = 0;
  while (written < frames) {
    const count = Math.min(chunkFrames, frames - written);
    for (let i = 0; i < count; i++) {
      const n = written + i;
      const time = n / MUSIC_RATE;
      const bar = Math.floor(time / BAR) % PHRASE_BARS;
      const beatIndex = Math.floor(time / beat);
      const chord = CHORDS[PROGRESSION[bar] ?? 0];
      const beatPhase = (time % beat) / beat;
      const slowBreath = .82 + .18 * Math.sin(twopi * time / 19.7);
      let pad = 0;
      for (let j = 1; j < chord.length; j++) {
        const hz = midiHz(chord[j]);
        const phase = twopi * hz * time;
        pad += Math.sin(phase) * .008 + Math.sin(phase * 2.003) * .0011;
      }
      const bassHz = midiHz(chord[0]);
      const bass = Math.sin(twopi * bassHz * time) * .018 + Math.sin(twopi * bassHz * 2 * time) * .004;
      const note = melody[(Math.floor(bar / 2) + Math.floor(bar / 4) * 3) % melody.length]!;
      const inBell = beatIndex % 8 === 0;
      const bellEnvelope = inBell ? Math.exp(-Math.max(0, beatPhase) * 6.5) : 0;
      const bell = Math.sin(twopi * midiHz(note) * time) * bellEnvelope * .013;
      const onset = Math.min(1, time / .10, (MUSIC_SECONDS - time) / .10);
      const center = (pad * slowBreath + bass + bell) * onset;
      const width = Math.sin(twopi * time / 7.1) * .003;
      const left = Math.max(-.8, Math.min(.8, center + width));
      const right = Math.max(-.8, Math.min(.8, center - width));
      buffer.writeInt16LE(Math.round(left * 32767), i * 4);
      buffer.writeInt16LE(Math.round(right * 32767), i * 4 + 2);
    }
    const bytes = buffer.subarray(0, count * 4);
    // Append without retaining the full 143 MB score in memory.
    const fs = require('node:fs') as typeof import('node:fs');
    fs.appendFileSync(path, bytes);
    written += count;
  }
  return path;
}

function getDurationSeconds(): number {
  const record = JSON.parse(readFileSync('deliverables/validation.json', 'utf8')) as { durationSeconds: number };
  if (!Number.isFinite(record.durationSeconds) || record.durationSeconds < 1) throw new Error('Missing trusted source duration in deliverables/validation.json');
  return record.durationSeconds;
}

function writeChapterMetadata(total: number): string {
  const lines = readFileSync('deliverables/chapters.txt', 'utf8').trim().split(/\r?\n/);
  const limit = Math.round(total * 1000);
  const chapters = lines.map(line => {
    const match = line.match(/^(\d{2}):(\d{2}):(\d{2})\s+(.+)$/);
    if (!match) throw new Error(`Invalid chapter line: ${line}`);
    return { start: (+match[1] * 3600 + +match[2] * 60 + +match[3]) * 1000, title: match[4] };
  }).filter(chapter => chapter.start < limit);
  let metadata = ';FFMETADATA1\ntitle=System Design: From First Principles to Production\n';
  chapters.forEach((chapter, index) => {
    const end = Math.min(chapters[index + 1]?.start ?? limit, limit);
    if (chapter.start >= end) throw new Error(`Invalid chapter bounds for ${chapter.title}`);
    const title = chapter.title;
    metadata += `\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=${chapter.start}\nEND=${end}\ntitle=${title}\n`;
  });
  const path = join(WORK, 'chapters.ffmeta');
  writeFileSync(path, metadata);
  return path;
}

async function repairChaptersOnly() {
  mkdirSync(WORK, { recursive: true });
  const duration = getDurationSeconds();
  const chapterMetadata = writeChapterMetadata(duration);
  const temp = join(WORK, 'chapters-fixed.mp4');
  await run(FFMPEG, [
    '-hide_banner', '-loglevel', 'warning', '-y', '-i', OUTPUT,
    '-f', 'ffmetadata', '-i', chapterMetadata,
    '-map', '0', '-map_metadata', '-1', '-map_chapters', '1',
    '-metadata', 'title=System Design: From First Principles to Production — Motion & Music Edition',
    '-metadata', 'artist=System Design Primer adaptation',
    '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English (approximate timing)',
    '-c', 'copy', '-movflags', '+faststart', temp,
  ], 'Chapter remux');
  await run(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-xerror', '-i', temp, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], 'Decode validation');
  renameSync(temp, OUTPUT);
  const bytes = statSync(OUTPUT).size;
  const sha256 = await new Promise<string>((resolveHash, rejectHash) => {
    const hash = createHash('sha256');
    const stream = createReadStream(OUTPUT);
    stream.on('data', chunk => hash.update(chunk));
    stream.on('error', rejectHash);
    stream.on('end', () => resolveHash(hash.digest('hex')));
  });
  const validationPath = resolve('deliverables/validation.json');
  const previous = JSON.parse(readFileSync(validationPath, 'utf8')) as Record<string, unknown>;
  writeFileSync(validationPath, JSON.stringify({ ...previous, chapterCount: 23, decimalMB: bytes / 1_000_000, MiB: bytes / 1_048_576, sha256 }, null, 2) + '\n');
  writeFileSync('deliverables/SHA256SUMS', `${sha256}  system-design-masterclass.mp4\n`);
  console.log(`Chapters repaired; ${bytes} bytes; SHA-256 ${sha256}`);
}

async function main() {
  if (process.argv.includes('--repair-chapters')) return repairChaptersOnly();
  const preview = process.argv.includes('--preview');
  const duration = preview ? 45 : getDurationSeconds();
  if (statSync(INPUT).size < 1_000_000) throw new Error(`Unexpectedly small source MP4: ${INPUT}`);
  mkdirSync(WORK, { recursive: true });
  const chapterMetadata = writeChapterMetadata(duration);
  console.log(`Remaster v${RENDER_VERSION}: ${duration.toFixed(1)}s, ${FPS}fps, 1280×720`);
  console.log('Rendering 12-second seamless motion overlay...');
  const overlayPattern = renderMotionOverlay();
  console.log('Synthesizing original ambient score (no third-party audio)...');
  const music = writeAmbientMusic();
  const tempOutput = preview ? join(WORK, 'preview.mp4') : join(WORK, 'system-design-masterclass.remastered.mp4');
  const filter = [
    `[0:v]fps=${FPS},format=yuv420p[base]`,
    `[1:v]format=rgba[motion]`,
    `[base][motion]overlay=shortest=1:format=auto[v]`,
    `[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[narration]`,
    `[2:a]aresample=48000,volume=0.28,aformat=sample_fmts=fltp:channel_layouts=stereo[music]`,
    `[narration][music]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.94:level=disabled[a]`,
  ].join(';');
  const args = [
    '-hide_banner', '-loglevel', 'warning', '-y', '-i', INPUT,
    '-stream_loop', '-1', '-framerate', String(FPS), '-start_number', '0', '-i', overlayPattern,
    '-stream_loop', '-1', '-i', music,
    '-f', 'ffmetadata', '-i', chapterMetadata,
    '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-map', '0:s?',
    '-map_metadata', '-1', '-map_chapters', '3', '-t', String(duration),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-maxrate', '110k', '-bufsize', '220k',
    '-pix_fmt', 'yuv420p', '-g', String(FPS * 5), '-keyint_min', String(FPS), '-sc_threshold', '0',
    '-c:a', 'aac', '-b:a', '64k', '-ac', '2', '-ar', '48000', '-c:s', 'copy',
    '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English (approximate timing)',
    '-metadata', 'title=System Design: From First Principles to Production — Motion & Music Edition',
    '-metadata', 'comment=TypeScript remaster; procedural original ambient score; animated network edge motif; OpenDesign/HyperFrames source; educational adaptation of the System Design Primer.',
    '-movflags', '+faststart', '-video_track_timescale', '24000', tempOutput,
  ];
  console.log('Encoding animated H.264 + AAC master...');
  await run(FFMPEG, args, 'Encode');
  console.log('\nChecking full decode before publication...');
  await run(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-xerror', '-i', tempOutput, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], 'Decode validation');
  const bytes = statSync(tempOutput).size;
  if (preview) {
    console.log(`Preview passed: ${tempOutput} (${(bytes / 1_000_000).toFixed(2)} MB)`);
    return;
  }
  renameSync(tempOutput, OUTPUT);
  const sha256 = await new Promise<string>((resolveHash, rejectHash) => {
    const hash = createHash('sha256');
    const stream = createReadStream(OUTPUT);
    stream.on('data', chunk => hash.update(chunk));
    stream.on('error', rejectHash);
    stream.on('end', () => resolveHash(hash.digest('hex')));
  });
  const validationPath = resolve('deliverables/validation.json');
  const previous = JSON.parse(readFileSync(validationPath, 'utf8')) as Record<string, unknown>;
  writeFileSync(validationPath, JSON.stringify({
    ...previous,
    fullDecode: 'passed after motion-and-music remaster',
    resolution: `${WIDTH}x${HEIGHT}`,
    fps: FPS,
    durationSeconds: duration,
    decimalMB: bytes / 1_000_000,
    MiB: bytes / 1_048_576,
    soundtrack: 'Original procedural ambient composition; continuously mixed under narration for full duration',
    motion: 'Seamless 12-second animated network-edge motif; 24 fps output',
    sha256,
  }, null, 2) + '\n');
  writeFileSync('deliverables/SHA256SUMS', `${sha256}  system-design-masterclass.mp4\n`);
  console.log(`Published ${OUTPUT}: ${(bytes / 1_000_000).toFixed(2)} MB (${(bytes / 1_048_576).toFixed(2)} MiB)`);
  console.log(`SHA-256: ${sha256}`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
