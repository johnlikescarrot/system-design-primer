import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import type { Timeline } from './types.js';
import { toChapterMetadata, toSrt, toVtt } from './captions.js';
import { buildStoryboard } from './storyboard.js';
import { FPS, H, W } from './theme.js';

const run = (args: string[], label: string): Promise<void> =>
  new Promise((res, rej) => {
    const child = spawn(ffmpegPath.path, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    child.on('error', rej);
    child.on('close', (code) => (code === 0 ? res() : rej(new Error(`${label} exited ${code}`))));
  });

export interface EncodeOptions {
  workDir: string;
  outFile: string;
  segments: string[];
  audioFile: string;
  timeline: Timeline;
  audioBitrateK: number;
  title: string;
}

export async function encodeFilm(options: EncodeOptions): Promise<{ file: string; bytes: number; duration: number }> {
  await mkdir(options.workDir, { recursive: true });
  await mkdir(dirname(options.outFile), { recursive: true });
  for (const segment of options.segments) {
    if (!existsSync(segment)) throw new Error(`missing segment ${segment}`);
  }

  // Metadata side-cars travel with the film.
  const srt = resolve(options.workDir, 'captions.srt');
  const vtt = resolve(options.workDir, 'chapters.vtt');
  const ffmeta = resolve(options.workDir, 'chapters.ffmeta');
  const storyboard = resolve(options.workDir, 'storyboard.json');
  await writeFile(srt, toSrt(options.timeline));
  await writeFile(vtt, toVtt(options.timeline));
  await writeFile(ffmeta, toChapterMetadata(options.timeline, options.title));
  await writeFile(
    storyboard,
    `${JSON.stringify(buildStoryboard(options.timeline, { width: W, height: H, fps: FPS }), null, 2)}\n`,
  );

  const list = resolve(options.workDir, 'segments.txt');
  await writeFile(list, `${options.segments.map((s) => `file '${s.replace(/'/g, "'\\''")}'`).join('\n')}\n`);
  const joined = resolve(options.workDir, 'video-joined.mp4');
  await run(['-hide_banner', '-loglevel', 'warning', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined], 'concat');

  const args = [
    '-hide_banner',
    '-loglevel', 'warning',
    '-y',
    '-i', joined,
    '-i', options.audioFile,
    '-i', srt,
    '-f', 'ffmetadata',
    '-i', ffmeta,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-map', '2:s:0',
    '-map_metadata', '3',
    '-c:v', 'copy',
    '-af', 'loudnorm=I=-18:TP=-1.5:LRA=9',
    '-c:a', 'aac',
    '-b:a', `${options.audioBitrateK}k`,
    '-ar', '48000',
    '-ac', '2',
    '-c:s', 'mov_text',
    '-metadata:s:s:0', 'language=eng',
    '-metadata:s:a:0', 'language=eng',
    '-metadata', `title=${options.title}`,
    '-metadata', 'artist=System Design Primer',
    '-metadata', 'comment=Definitive edition · TypeScript · OpenDesign HyperFrames · original score',
    '-movflags', '+faststart',
    '-shortest',
    options.outFile,
  ];
  await run(args, 'mux');

  const info = await stat(options.outFile);
  return { file: options.outFile, bytes: info.size, duration: options.timeline.duration };
}
