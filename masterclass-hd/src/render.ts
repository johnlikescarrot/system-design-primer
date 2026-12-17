/**
 * Renders the masterclass: canvas frames -> raw RGBA pipe -> libx264 + AAC.
 *
 *   npm run render               full film to out/system-design-masterclass-hd.mp4
 *   npm run render -- --preview  first 60 seconds only (quick check)
 *
 * Env: FFMPEG_PATH (ffmpeg binary), CRF (default 8), OUT (output path), WORK (scratch dir).
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { renderSoundtrack, SR } from './audio.js';
import { CHAPTERS } from './content.js';
import { W, H } from './draw.js';
import { buildTimeline, drawFrame, FPS } from './scenes.js';

const args = process.argv.slice(2);
const preview = args.includes('--preview');
const OUT = resolve(process.env.OUT ?? 'out/system-design-masterclass-hd.mp4');
const WORK = resolve(process.env.WORK ?? '/tmp/sdm-hd');
const CRF = process.env.CRF ?? '8';
const FFMPEG = process.env.FFMPEG_PATH ?? 'ffmpeg';

async function main(): Promise<void> {
  mkdirSync(dirname(OUT), { recursive: true });
  mkdirSync(WORK, { recursive: true });
  const tl = buildTimeline(CHAPTERS);
  const seconds = preview ? Math.min(60, tl.total) : tl.total;
  const frames = Math.round(seconds * FPS);
  const wav = resolve(WORK, 'soundtrack.wav');

  console.log(`timeline: ${tl.segments.length} segments, ${tl.total.toFixed(1)} s, rendering ${seconds.toFixed(1)} s`);
  const t0 = Date.now();
  renderSoundtrack(wav, seconds);
  console.log(`soundtrack ${(statSync(wav).size / 1e6).toFixed(1)} MB at ${SR} Hz in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

  const ff = spawn(
    FFMPEG,
    [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
      '-i', wav,
      '-map', '0:v:0', '-map', '1:a:0',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-tune', 'animation',
      '-profile:v', 'high', '-level:v', '4.2',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:a', 'aac', '-b:a', '320k', '-ar', String(SR), '-ac', '2',
      '-t', String(seconds),
      '-movflags', '+faststart',
      OUT,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const exited = once(ff, 'close');

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const started = Date.now();
  for (let f = 0; f < frames; f++) {
    drawFrame(ctx, f / FPS, tl);
    const buf = canvas.data();
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
    if (f % (FPS * 60) === 0) {
      const el = (Date.now() - started) / 1000;
      console.log(`frame ${f}/${frames} (${((f / frames) * 100).toFixed(1)}%) ${((f + 1) / Math.max(el, 0.001)).toFixed(1)} fps`);
    }
  }
  ff.stdin.end();
  const [code] = await exited;
  if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
  console.log(`wrote ${OUT} (${(statSync(OUT).size / 1e6).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
