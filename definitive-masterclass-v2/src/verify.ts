/**
 * Verification for Definitive Edition MP4s. For each file:
 *  - ffprobe: resolution, codec, fps, audio channels/sample rate, duration, chapters/subtitles presence
 *  - motion: decode at 1 fps (160x90 gray) and measure per-second mean
 *    absolute difference between consecutive seconds. A second is
 *    "static" when MAD < 0.5. The Definitive Edition bar is ZERO static
 *    seconds — animation in every second, by measurement.
 *  - audio: decode to mono 8 kHz PCM and measure RMS in every 10 s
 *    window. The soundtrack must be present start to finish, so no
 *    interior window may be silent (RMS < -50 dBFS).
 *
 * Usage: tsx src/verify.ts [file...] [--write]   (default: trailer + parts in out/)
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffprobePath from '@ffprobe-installer/ffprobe';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';

const OUT_DIR = resolve(import.meta.dirname, '..', 'out');
const FFMPEG = ffmpegPath.path;

function probe(file: string): any {
  const out = execFileSync(ffprobePath.path, [
    '-v', 'error', '-show_entries',
    'format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames,channels,sample_rate',
    '-of', 'json', file,
  ]).toString();
  return JSON.parse(out);
}

async function motionCheck(file: string): Promise<any> {
  const W = 160, H = 90, SZ = W * H;
  const proc = spawn(FFMPEG, ['-v', 'error', '-i', file, '-vf', 'fps=1,scale=160:90,format=gray', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const diffs: number[] = [];
  let prev: Buffer | null = null;
  let pending: Buffer = Buffer.alloc(0);
  await new Promise<void>((res, rej) => {
    proc.stdout.on('data', (chunk: Buffer) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      while (pending.length >= SZ) {
        const frame = pending.subarray(0, SZ);
        pending = pending.subarray(SZ);
        if (prev) {
          let sum = 0;
          for (let i = 0; i < SZ; i++) sum += Math.abs(frame[i] - prev[i]);
          diffs.push(sum / SZ);
        }
        prev = Buffer.from(frame);
      }
    });
    proc.on('close', () => res());
    proc.on('error', rej);
    proc.stderr.on('data', () => {});
  });
  const sorted = [...diffs].sort((a, b) => a - b);
  const staticIdx = diffs.map((d, i) => (d < 0.5 ? i + 1 : -1)).filter((i) => i > 0);
  return {
    secondsSampled: diffs.length,
    staticSeconds: staticIdx.length,
    staticSecondNumbersFirst20: staticIdx.slice(0, 20),
    nearStaticSeconds: diffs.filter((d) => d < 2).length,
    minMAD: diffs.length ? +Math.min(...diffs).toFixed(3) : null,
    medianMAD: diffs.length ? +sorted[Math.floor(sorted.length / 2)].toFixed(3) : null,
    meanMAD: diffs.length ? +(diffs.reduce((s, d) => s + d, 0) / diffs.length).toFixed(3) : null,
  };
}

async function audioCheck(file: string): Promise<any> {
  const proc = spawn(FFMPEG, ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const windowSamples = 80000; // 10 s at 8 kHz
  const windowsDb: number[] = [];
  let acc = 0, count = 0;
  const consume = (buf: Buffer) => {
    for (let i = 0; i + 1 < buf.length; i += 2) {
      const v = buf.readInt16LE(i) / 32768;
      acc += v * v; count++;
      if (count >= windowSamples) {
        windowsDb.push(20 * Math.log10(Math.sqrt(acc / count) + 1e-9));
        acc = 0; count = 0;
      }
    }
  };
  await new Promise<void>((res, rej) => {
    let pending: Buffer = Buffer.alloc(0);
    proc.stdout.on('data', (chunk: Buffer) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      const evenLen = pending.length - (pending.length % 2);
      consume(pending.subarray(0, evenLen));
      pending = pending.subarray(evenLen);
    });
    proc.on('close', () => res());
    proc.on('error', rej);
    proc.stderr.on('data', () => {});
  });
  const silent = windowsDb.map((db, i) => (db < -50 ? i : -1)).filter((i) => i >= 0);
  return {
    windowsOf10s: windowsDb.length,
    silentWindows: silent.length,
    silentWindowIndexes: silent,
    minWindowDb: windowsDb.length ? +Math.min(...windowsDb).toFixed(1) : null,
    medianWindowDb: windowsDb.length ? +[...windowsDb].sort((a, b) => a - b)[Math.floor(windowsDb.length / 2)].toFixed(1) : null,
  };
}

async function verifyFile(file: string): Promise<any> {
  const p = probe(file);
  const v = p.streams.find((s: any) => s.codec_type === 'video') ?? {};
  const a = p.streams.find((s: any) => s.codec_type === 'audio');
  const subs = p.streams.filter((s: any) => s.codec_type === 'subtitle').length;
  const [motion, audio] = [await motionCheck(file), await audioCheck(file)];
  const fpsNum = v.avg_frame_rate ? (() => { const [n, d] = v.avg_frame_rate.split('/').map(Number); return d ? n / d : n; })() : 0;
  const checks = {
    is1080p: v.width === 1920 && v.height === 1080,
    is30fps: Math.abs(fpsNum - 30) < 0.6,
    hasStereoAAC: !!a && a.codec_name === 'aac' && a.channels === 2,
    hasSubtitles: subs >= 1,
    zeroStaticSeconds: motion.staticSeconds === 0,
    noSilentAudioWindows: audio.silentWindows === 0,
  };
  return {
    file, bytes: Number(p.format.size), durationSeconds: +Number(p.format.duration).toFixed(2),
    video: { codec: v.codec_name, width: v.width, height: v.height, fps: +fpsNum.toFixed(2), frames: v.nb_frames },
    audio: a ? { codec: a.codec_name, channels: a.channels, sampleRate: a.sample_rate } : null,
    subtitleStreams: subs,
    motion, audioCheck: audio, checks,
    passed: Object.values(checks).every(Boolean),
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let files = args.filter((a) => !a.startsWith('--'));
  if (!files.length) {
    files = readdirSync(OUT_DIR).filter((f) => f.endsWith('.mp4')).sort().map((f) => join(OUT_DIR, f));
  }
  files = files.map((f) => resolve(f)).filter((f) => existsSync(f));
  if (!files.length) { console.error('no mp4 files to verify'); process.exit(1); }
  const results = [];
  for (const f of files) {
    console.log(`verifying ${f} …`);
    const r = await verifyFile(f);
    results.push(r);
    console.log(`  ${(r.bytes / 1048576).toFixed(2)} MB · ${r.durationSeconds}s · ${r.video.width}x${r.video.height}@${r.video.fps} · static seconds: ${r.motion.staticSeconds}/${r.motion.secondsSampled} · silent 10s windows: ${r.audioCheck.silentWindows}/${r.audioCheck.windowsOf10s} · ${r.passed ? 'PASS' : 'FAIL'}`);
  }
  if (args.includes('--write')) {
    writeFileSync(join(OUT_DIR, 'verification.json'), JSON.stringify({ generatedAt: new Date().toISOString(), files: results, allPassed: results.every((r) => r.passed) }, null, 2) + '\n');
    console.log(`wrote ${join(OUT_DIR, 'verification.json')}`);
  }
  if (!results.every((r) => r.passed)) process.exitCode = 1;
}

main().catch((err) => { console.error(err); process.exit(1); });
