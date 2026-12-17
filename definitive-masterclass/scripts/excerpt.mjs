#!/usr/bin/env node
/**
 * Cut a review excerpt from the rendered master that fits Git's 100 MB
 * per-file limit while keeping the highest quality that fits: the target
 * duration is encoded with a small CRF search (each attempt decodes the
 * master once and re-encodes the window).
 *
 * Usage: node scripts/excerpt.mjs [startSeconds] [durationSeconds] [maxMB]
 */
import { spawn } from 'node:child_process';
import { stat, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SRC = resolve(ROOT, 'out/system-design-masterclass.mp4');
const START = Number(process.argv[2] ?? 60);
const DUR = Number(process.argv[3] ?? 780);
const MAX_MB = Number(process.argv[4] ?? 95);
const MAX = MAX_MB * 1024 * 1024;

function encode(crf, out) {
  return new Promise((ok, bad) => {
    const ff = spawn(ffmpegInstaller.path, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-ss', String(START), '-i', SRC, '-t', String(DUR),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf),
      '-tune', 'animation', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out,
    ], { stdio: ['ignore', 'ignore', 'inherit'] });
    ff.on('close', (c) => (c === 0 ? ok() : bad(new Error('ffmpeg ' + c))));
  });
}

async function main() {
  let crf = 23;
  let out = resolve(ROOT, 'out/excerpt.mp4');
  for (let i = 0; i < 8; i++) {
    await encode(crf, out);
    const size = (await stat(out)).size;
    console.log(`crf=${crf} -> ${(size / 1048576).toFixed(1)} MB (limit ${MAX_MB} MB)`);
    if (size <= MAX) {
      const bigger = await (async () => {
        let c = crf - 1;
        if (c < 14) return null;
        const alt = resolve(ROOT, 'out/excerpt-alt.mp4');
        await encode(c, alt);
        const s = (await stat(alt)).size;
        if (s <= MAX) {
          await rm(out, { force: true });
          await (await import('node:fs/promises')).rename(alt, out);
          console.log(`crf=${c} -> ${(s / 1048576).toFixed(1)} MB (better quality, still under limit)`);
          return c;
        }
        await rm(alt, { force: true });
        return null;
      })();
      console.log(`excerpt ready: out/excerpt.mp4 (crf=${bigger ?? crf}, ${DUR}s from t=${START}s)`);
      return;
    }
    crf += 2;
  }
  throw new Error('could not fit excerpt under limit');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
