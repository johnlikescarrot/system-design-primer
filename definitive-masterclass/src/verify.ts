/**
 * Independent verification of the shipped master.
 *
 * Re-probes the MP4, decodes the audio, re-reads the per-second motion report and
 * asserts the two properties the film claims: motion in every second of picture,
 * and audible score in every second of sound.
 */
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { placeScenes } from './curriculum.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'out');
const FFMPEG = ffmpegInstaller.path;
const FFPROBE = ffprobeInstaller.path;

const file = process.argv[2] ? resolve(process.argv[2]) : resolve(OUT, 'system-design-masterclass.mp4');

interface ProbeResult {
  streams: any[];
  chapters?: { id: number; start_time: string; end_time: string; tags?: { title?: string } }[];
  format: { duration: string; size: string; bit_rate: string; format_name: string };
}

function probe(f: string): ProbeResult {
  const out = execFileSync(FFPROBE, [
    '-v', 'error',
    '-show_entries', 'format=duration,size,bit_rate,format_name',
    '-show_entries', 'stream=index,codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate,bit_rate,disposition',
    '-show_chapters',
    '-of', 'json', f,
  ]).toString();
  return JSON.parse(out) as ProbeResult;
}

async function audioRms(f: string): Promise<number[]> {
  const child = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-']);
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
          rms.push(Math.sqrt(acc / 8000));
          acc = 0;
          count = 0;
        }
      }
    });
    child.on('error', bad);
    child.on('close', () => ok());
  });
  return rms;
}

async function main() {
  if (!existsSync(file)) throw new Error(`no such file: ${file}`);
  const info = probe(file);
  const streams = info.streams;
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  const subs = streams.find((s) => s.codec_type === 'subtitle');
  const duration = Number(info.format.duration);
  const size = Number(info.format.size);

  // The renderer writes its per-second motion report beside the film.
  const motionFile = [`${file}.motion.json`, resolve(OUT, 'motion.json')].find((f) => existsSync(f));
  const motion = motionFile ? JSON.parse(readFileSync(motionFile, 'utf8')) : null;
  const placed = placeScenes();
  const expected = placed[placed.length - 1].end;

  const silent: number[] = [];
  // How many one-second windows the decoder actually produced. A score that
  // stops early yields a short rms array; without this the silent list would
  // only cover the seconds that exist and a truncated track would pass.
  let audioSecondsMeasured = 0;
  if (audio) {
    const rms = await audioRms(file);
    audioSecondsMeasured = rms.length;
    rms.slice(0, Math.floor(duration)).forEach((v, i) => {
      if (v < 0.002) silent.push(i);
    });
  }

  const checks = [
    { check: 'h264 video stream', pass: video?.codec_name === 'h264' },
    { check: '1920x1080', pass: video?.width === 1920 && video?.height === 1080 },
    {
      check: '30 fps',
      pass: (() => {
        const [n, d] = String(video?.r_frame_rate ?? '0/1').split('/').map(Number);
        return Math.abs(n / (d || 1) - 30) < 0.01;
      })(),
    },
    { check: 'aac stereo audio', pass: audio?.codec_name === 'aac' && audio?.channels === 2 },
    { check: '48 kHz audio', pass: Number(audio?.sample_rate) === 48000 },
    { check: 'embedded English subtitle track', pass: Boolean(subs) },
    { check: '15 chapter markers', pass: (info.chapters ?? []).length === 15 },
    { check: 'duration within 1 s of the authored timeline', pass: Math.abs(duration - expected) <= 1 },
    {
      check: 'score audible in every second',
      pass: silent.length === 0 && audioSecondsMeasured >= Math.floor(duration) - 1,
    },
    { check: 'motion reported for every second', pass: Boolean(motion) && motion.totalSeconds >= Math.floor(duration) },
    { check: 'no second without motion', pass: Boolean(motion) && motion.animatedSeconds === motion.totalSeconds },
  ];

  const report = {
    passed: checks.every((c) => c.pass),
    file,
    bytes: size,
    megabytes: Number((size / 1e6).toFixed(2)),
    duration,
    bitRate: Number(info.format.bit_rate),
    sha256: createHash('sha256').update(readFileSync(file)).digest('hex'),
    video: video ? { codec: video.codec_name, width: video.width, height: video.height, fps: video.r_frame_rate, profile: video.profile, level: video.level } : null,
    audio: audio ? { codec: audio.codec_name, channels: audio.channels, sampleRate: Number(audio.sample_rate), bitRate: Number(audio.bit_rate) } : null,
    subtitles: Boolean(subs),
    chapters: (info.chapters ?? []).length,
    chapterTitles: (info.chapters ?? []).map((c) => c.tags?.title ?? ''),
    motion: motion
      ? { seconds: motion.totalSeconds, animatedSeconds: motion.animatedSeconds, minEnergy: motion.minEnergy, minCoverage: motion.minCoverage, threshold: motion.threshold, metric: motion.metric }
      : null,
    silentSeconds: silent,
    checks,
  };
  writeFileSync(resolve(OUT, 'verification.json'), JSON.stringify(report, null, 2) + '\n');

  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.check}`);
  console.log(`\n${report.passed ? 'VERIFIED' : 'FAILED'} · ${report.duration.toFixed(1)} s · ${report.megabytes} MB · ${(report.bitRate / 1e6).toFixed(2)} Mbit/s`);
  if (!report.passed) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
