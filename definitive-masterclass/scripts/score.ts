/** Re-synthesise the full-length score into out/score.m4a (no picture render). */
import { resolve } from 'node:path';
import { unlinkSync, existsSync } from 'node:fs';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';
import { renderScore } from '../src/music.js';
import { CHAPTERS, placeScenes } from '../src/curriculum.js';

const OUT = resolve(import.meta.dirname, '..', 'out');
const audioFile = resolve(OUT, 'score.m4a');
const all = placeScenes();
const total = all[all.length - 1].end;

if (existsSync(audioFile)) unlinkSync(audioFile);
console.log(`synthesising ${(total + 3).toFixed(1)} s score…`);
const seconds = await renderScore({
  duration: total + 1.5,
  chapters: CHAPTERS.map((ch) => {
    const first = all.find((s) => s.chapter === ch.id)!;
    const last = [...all].reverse().find((s) => s.chapter === ch.id)!;
    return { start: first.start, end: last.end, index: ch.number - 1 };
  }),
  outFile: audioFile,
  ffmpegPath: ffmpegInstaller.path,
  onProgress: (s, t) => process.stdout.write(`\rscore ${((s / t) * 100).toFixed(0)}%   `),
});
console.log(`\nwrote ${audioFile} (${seconds.toFixed(1)} s)`);

// Prove the file actually spans the film before anyone muxes it.
const probe = await new Promise<string>((ok, bad) => {
  import('node:child_process').then(({ execFile }) => {
    execFile(ffprobeInstaller.path, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audioFile], (e, out) =>
      e ? bad(e) : ok(out.trim()),
    );
  });
});
const dur = Number(probe);
if (!(dur >= total)) {
  console.error(`FAIL: score ${dur}s < film ${total}s`);
  process.exit(1);
}
console.log(`verified score duration ${dur.toFixed(1)} s >= film ${total.toFixed(1)} s`);
