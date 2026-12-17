/**
 * Motion-density proof — decodes every reel at 1 fps (160×90 gray) and asserts
 * that EVERY consecutive second differs (animation present in every second).
 */
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import { ACTS } from './curriculum.js';
import { reelPlan, reelFinalFile } from './render.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const W = 160; const H = 90; const N = W * H;
const MIN_CHANGED = 0.004; // ≥0.4% of pixels must change second-to-second

let fails = 0;
for (const a of ACTS) {
  for (const rl of reelPlan(a.id)) {
    const f = reelFinalFile(a.id, rl.idx, rl.of);
    const r = spawnSync(ffmpegPath.path, [
      '-v', 'error', '-i', f, '-vf', `fps=1,scale=${W}:${H}`,
      '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1',
    ], { encoding: 'buffer', maxBuffer: 512 * 1024 * 1024 });
    if (r.status !== 0) { console.error(`FAIL ${f}: decode error`); fails++; continue; }
    const buf = r.stdout as Buffer;
    const frames = Math.floor(buf.length / N);
    let still = 0; let minCh = 1; const stillList: number[] = [];
    for (let i = 1; i < frames; i++) {
      const p0 = (i - 1) * N; const p1 = i * N;
      let diff = 0;
      for (let k = 0; k < N; k += 3) {
        if (Math.abs(buf[p0 + k] - buf[p1 + k]) > 6) diff++;
      }
      const ch = diff / (N / 3);
      if (ch < minCh) minCh = ch;
      if (ch < MIN_CHANGED) { still++; stillList.push(i); }
    }
    const ok = still === 0;
    if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} act${a.id}r${rl.idx}: ${frames}s sampled, min second-to-second change ${(minCh * 100).toFixed(2)}%, still seconds: ${still}${stillList.length ? ' @[' + stillList.join(',') + ']' : ''}`);
  }
}
if (fails) { console.error(`\n${fails} reel(s) FAILED motion check`); process.exit(1); }
console.log('\nMOTION IN EVERY SECOND ✔');
void __dirname;
