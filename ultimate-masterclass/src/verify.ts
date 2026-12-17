/**
 * Verification — every reel must be git-safe (<100MB), carry video+audio,
 * and match its planned duration; the final film must equal the sum of reels.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffprobePath from '@ffprobe-installer/ffprobe';
import { ACTS, actStartTimes } from './curriculum.js';
import { buildTimeline } from './timeline.js';
import { reelPlan, reelFinalFile } from './render.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'out');
const LIMIT = 100 * 1024 * 1024;

interface Probe { dur: number; streams: string[]; w: number; h: number; fps: string }

function probe(f: string): Probe {
  const raw = execFileSync(ffprobePath.path, [
    '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height,avg_frame_rate',
    '-of', 'json', f,
  ]).toString();
  const j = JSON.parse(raw);
  const vs = (j.streams as any[]).find((s) => s.width);
  return {
    dur: Number(j.format.duration ?? 0),
    streams: (j.streams as any[]).map((s) => s.codec_name),
    w: vs?.width ?? 0, h: vs?.height ?? 0, fps: vs?.avg_frame_rate ?? '?',
  };
}

const failures: string[] = [];
const report: Record<string, unknown>[] = [];
let filmSec = 0;

for (const a of ACTS) {
  for (const rl of reelPlan(a.id)) {
    const f = reelFinalFile(a.id, rl.idx, rl.of);
    const rel = f.slice(OUT.length + 1);
    if (!existsSync(f)) { failures.push(`missing ${rel}`); continue; }
    const size = statSync(f).size;
    const p = probe(f);
    const expect = rl.t1 - rl.t0;
    const drift = Math.abs(p.dur - expect);
    const okSize = size < LIMIT;
    const okAV = p.streams.includes('h264') && p.streams.includes('aac');
    const okRes = p.w === 1920 && p.h === 1080;
    const okDur = drift < 0.6;
    if (!okSize) failures.push(`${rel}: ${(size / 1048576).toFixed(1)}MB exceeds 100MB git limit`);
    if (!okAV) failures.push(`${rel}: streams=${p.streams.join('+')} (need h264+aac)`);
    if (!okRes) failures.push(`${rel}: ${p.w}x${p.h} (need 1920x1080)`);
    if (!okDur) failures.push(`${rel}: dur=${p.dur.toFixed(2)}s expected=${expect.toFixed(2)}s`);
    filmSec += p.dur;
    report.push({ file: rel, mb: Number((size / 1048576).toFixed(2)), dur: Number(p.dur.toFixed(2)), expect: Number(expect.toFixed(2)), streams: p.streams.join('+'), ok: okSize && okAV && okRes && okDur });
    console.log(`${okSize && okAV && okRes && okDur ? 'PASS' : 'FAIL'} ${rel} ${(size / 1048576).toFixed(1)}MB ${p.dur.toFixed(1)}s ${p.streams.join('+')}`);
  }
}

const film = join(OUT, 'system-design-masterclass.mp4');
if (existsSync(film)) {
  const size = statSync(film).size;
  const p = probe(film);
  const okAV = p.streams.includes('h264') && p.streams.includes('aac');
  const okDur = Math.abs(p.dur - filmSec) < 3;
  if (!okAV) failures.push(`film: streams=${p.streams.join('+')}`);
  if (!okDur) failures.push(`film: dur=${p.dur.toFixed(1)}s reels-sum=${filmSec.toFixed(1)}s`);
  console.log(`${okAV && okDur ? 'PASS' : 'FAIL'} system-design-masterclass.mp4 ${(size / 1048576).toFixed(1)}MB ${(p.dur / 60).toFixed(1)}min ${p.streams.join('+')}`);
  (report as Record<string, unknown>[]).push({ file: 'system-design-masterclass.mp4', mb: Number((size / 1048576).toFixed(2)), dur: Number(p.dur.toFixed(2)), reelsSum: Number(filmSec.toFixed(2)), streams: p.streams.join('+'), ok: okAV && okDur });
} else {
  console.log('SKIP system-design-masterclass.mp4 (not built yet)');
}

const starts = actStartTimes();
const expectFilm = starts[starts.length - 1] + buildTimeline(ACTS[ACTS.length - 1]).total;
console.log(`\nreels total: ${(filmSec / 60).toFixed(2)} min (curriculum: ${(expectFilm / 60).toFixed(2)} min)`);
writeFileSync(join(OUT, 'verification.json'), JSON.stringify({ failures, report }, null, 2));
if (failures.length) { console.error(`\n${failures.length} FAILURES:\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('\nALL CHECKS PASSED ✔');
