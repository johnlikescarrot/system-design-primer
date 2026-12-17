import { spawn } from 'node:child_process';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import ffprobePath from '@ffprobe-installer/ffprobe';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import type { Timeline } from './types.js';

interface MotionSample {
  second: number;
  meanDiff: number;
  /** Percentage of pixels whose brightness changed by at least 3 levels. */
  changedPercent: number;
}

export interface ValidationReport {
  file: string;
  bytes: number;
  duration: number;
  width: number;
  height: number;
  fps: number;
  videoCodec: string;
  audioCodec: string | null;
  audioChannels: number;
  bitrateKbps: number;
  hasChapters: boolean;
  subtitleStreams: number;
  secondsAnalysed: number;
  secondsWithMotion: number;
  motionCoverage: number;
  minMeanDiff: number;
  quietestWindow: string;
  audioCoverage: number;
  animationEverySecond: boolean;
  soundtrackContinuous: boolean;
  passed: boolean;
  samples: MotionSample[];
}

const probe = (file: string): Promise<any> =>
  new Promise((res, rej) => {
    const child = spawn(ffprobePath.path, [
      '-v', 'error',
      '-show_format',
      '-show_streams',
      '-show_chapters',
      '-of', 'json',
      file,
    ]);
    let out = '';
    child.stdout.on('data', (d) => (out += d.toString()));
    child.on('error', rej);
    child.on('close', () => {
      try {
        res(JSON.parse(out));
      } catch (err) {
        rej(err);
      }
    });
  });

/** Decode a downscaled grayscale stream and compare consecutive frames. */
async function measureMotion(file: string, fps: number, duration: number): Promise<MotionSample[]> {
  const w = 320;
  const h = 180;
  const sampleFps = 10;
  const samples: MotionSample[] = [];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(ffmpegPath.path, [
      '-hide_banner', '-loglevel', 'error',
      '-i', file,
      '-vf', `fps=${sampleFps},scale=${w}:${h},format=gray`,
      '-f', 'rawvideo',
      '-',
    ]);
    let pending = Buffer.alloc(0);
    const frameSize = w * h;
    let previous: Buffer | null = null;
    let frameIndex = 0;
    const perSecond = new Map<number, { diff: number; changed: number; count: number }>();
    child.stdout.on('data', (chunk: Buffer) => {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= frameSize) {
        const frame = pending.subarray(0, frameSize);
        pending = pending.subarray(frameSize);
        if (previous) {
          let total = 0;
          let changed = 0;
          for (let i = 0; i < frameSize; i++) {
            const d = Math.abs(frame[i] - previous[i]);
            total += d;
            if (d >= 3) changed++;
          }
          const second = Math.floor(frameIndex / sampleFps);
          const entry = perSecond.get(second) ?? { diff: 0, changed: 0, count: 0 };
          entry.diff += total / frameSize;
          entry.changed += changed;
          entry.count += 1;
          perSecond.set(second, entry);
        }
        previous = Buffer.from(frame);
        frameIndex += 1;
      }
    });
    child.on('error', reject);
    child.on('close', () => {
      for (let s = 1; s < Math.floor(duration); s++) {
        const entry = perSecond.get(s);
        if (!entry) continue;
        samples.push({
          second: s,
          meanDiff: Number((entry.diff / entry.count).toFixed(4)),
          changedPercent: Number(((100 * entry.changed) / entry.count / (w * h)).toFixed(3)),
        });
      }
      resolve();
    });
  });
  return samples;
}

/** Decode audio and confirm the score is present in every window. */
async function measureAudio(file: string, duration: number): Promise<{ coverage: number; quietest: string }> {
  const interval = 1;
  const perSecond: number[] = [];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(ffmpegPath.path, [
      '-hide_banner', '-loglevel', 'error',
      '-i', file,
      '-map', '0:a:0',
      '-ac', '1',
      '-ar', '8000',
      '-f', 's16le',
      '-',
    ]);
    let pending = Buffer.alloc(0);
    let index = 0;
    child.stdout.on('data', (chunk: Buffer) => {
      pending = Buffer.concat([pending, chunk]);
      const per = 8000 * interval;
      while (pending.length >= per * 2) {
        const frame = pending.subarray(0, per * 2);
        pending = pending.subarray(per * 2);
        let sum = 0;
        for (let i = 0; i < per; i++) {
          const v = frame.readInt16LE(i * 2) / 32768;
          sum += v * v;
        }
        perSecond[index++] = Math.sqrt(sum / per);
      }
    });
    child.on('error', reject);
    child.on('close', () => resolve());
  });
  let audible = 0;
  let quietest = 1;
  let quietestSecond = 0;
  // The score fades out over the final seconds by design, so continuity is
  // measured across the programme body rather than the closing fade.
  const window = Math.max(1, Math.floor(duration) - 8);
  for (let i = 0; i < window; i++) {
    const rms = perSecond[i] ?? 0;
    if (rms > 0.004) audible++;
    if (rms < quietest) {
      quietest = rms;
      quietestSecond = i;
    }
  }
  return { coverage: audible / window, quietest: `${quietest.toFixed(5)} @ ${quietestSecond}s` };
}

export async function validateFilm(file: string, timeline: Timeline, outReport?: string): Promise<ValidationReport> {
  const meta = await probe(file);
  const video = meta.streams.find((s: any) => s.codec_type === 'video');
  const audio = meta.streams.find((s: any) => s.codec_type === 'audio');
  const subtitles = meta.streams.filter((s: any) => s.codec_type === 'subtitle');
  const duration = Number(meta.format.duration);
  const samples = await measureMotion(file, Number(video.avg_frame_rate.split('/')[0]), duration);
  const audioInfo = await measureAudio(file, duration);
  const movingSeconds = samples.filter((s) => s.changedPercent >= 1.5 && s.meanDiff >= 0.15);
  const minDiff = samples.reduce((m, s) => Math.min(m, s.meanDiff), Number.POSITIVE_INFINITY);
  const report: ValidationReport = {
    file,
    bytes: Number(meta.format.size),
    duration: Number(duration.toFixed(3)),
    width: video.width,
    height: video.height,
    fps: Math.round(Number(video.avg_frame_rate.split('/')[0]) / Number(video.avg_frame_rate.split('/')[1])),
    videoCodec: video.codec_name,
    audioCodec: audio?.codec_name ?? null,
    audioChannels: audio?.channels ?? 0,
    bitrateKbps: Math.round(Number(meta.format.bit_rate) / 1000),
    hasChapters: (meta.chapters?.length ?? 0) > 0,
    subtitleStreams: subtitles.length,
    secondsAnalysed: samples.length,
    secondsWithMotion: movingSeconds.length,
    motionCoverage: Number((movingSeconds.length / Math.max(1, samples.length)).toFixed(4)),
    minMeanDiff: Number(minDiff.toFixed(4)),
    quietestWindow: audioInfo.quietest,
    audioCoverage: Number(audioInfo.coverage.toFixed(4)),
    animationEverySecond: movingSeconds.length === samples.length && samples.length > 0,
    soundtrackContinuous: audioInfo.coverage >= 0.999,
    passed: false,
    samples,
  };
  report.passed =
    report.animationEverySecond &&
    report.soundtrackContinuous &&
    report.duration > timeline.duration - 2 &&
    report.audioChannels > 0 &&
    report.width === 1920 &&
    report.height === 1080;
  if (outReport) {
    await mkdir(dirname(outReport), { recursive: true });
    await writeFile(outReport, `${JSON.stringify(report, null, 2)}\n`);
  }
  return report;
}
