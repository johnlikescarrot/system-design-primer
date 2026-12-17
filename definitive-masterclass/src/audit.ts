/**
 * Probes every `.mp4` in the repository (largest first) and writes
 * `audit-data.json` next to this package. Run: `npm run audit`.
 * The human-readable result is committed as `AUDIT.md`.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import ffprobePath from '@ffprobe-installer/ffprobe';

const ROOT = resolve(import.meta.dirname, '..', '..');

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (name.endsWith('.mp4')) acc.push(p);
  }
  return acc;
}

interface Row {
  file: string;
  bytes: number;
  mb: number;
  dur_s: number;
  dur_min: number;
  res: string;
  vcodec: string;
  fps: string;
  frames: string;
  acodec: string;
  ach: number;
  sr: number;
  subs: number;
}

const rows: Row[] = walk(ROOT).map((file) => {
  const out = execFileSync(ffprobePath.path, [
    '-v', 'error',
    '-show_entries',
    'format=duration,size:stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames,channels,sample_rate',
    '-of', 'json', file,
  ]).toString();
  const j = JSON.parse(out);
  const v = j.streams.find((s: any) => s.codec_type === 'video') ?? {};
  const a = j.streams.find((s: any) => s.codec_type === 'audio');
  const subs = j.streams.filter((s: any) => s.codec_type === 'subtitle').length;
  const dur = Number(j.format.duration ?? 0);
  return {
    file: relative(ROOT, file),
    bytes: Number(j.format.size ?? statSync(file).size),
    mb: Math.round((Number(j.format.size ?? 0) / 1e6) * 100) / 100,
    dur_s: Math.round(dur * 10) / 10,
    dur_min: Math.round((dur / 60) * 100) / 100,
    res: v.width ? `${v.width}x${v.height}` : '-',
    vcodec: v.codec_name ?? '-',
    fps: v.avg_frame_rate ?? '-',
    frames: v.nb_frames ?? '-',
    acodec: a?.codec_name ?? 'none',
    ach: a?.channels ?? 0,
    sr: Number(a?.sample_rate ?? 0),
    subs,
  };
}).sort((a, b) => b.bytes - a.bytes);

writeFileSync(resolve(import.meta.dirname, '..', 'audit-data.json'), JSON.stringify(rows, null, 2) + '\n');
console.table(rows.map((r) => ({ file: r.file, mb: r.mb, dur_min: r.dur_min, res: r.res, audio: r.acodec })));
console.log(`\n${rows.length} mp4 files, ${(rows.reduce((s, r) => s + r.mb, 0)).toFixed(1)} MB, ${(rows.reduce((s, r) => s + r.dur_min, 0)).toFixed(1)} minutes.`);
