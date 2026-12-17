import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import ffprobePath from '@ffprobe-installer/ffprobe';

const ROOT = resolve(__dirname, '..', '..');
const OUT = resolve(__dirname, '..', 'out', 'study');
mkdirSync(OUT, { recursive: true });

function findMp4s(dir: string, acc: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) findMp4s(p, acc);
    else if (e.name.endsWith('.mp4')) acc.push(p);
  }
  return acc;
}

interface Row {
  file: string; mb: number; dur: number; w: number; h: number; fps: string;
  vcodec: string; acodec: string; abitrate: string;
}

const files = findMp4s(ROOT).sort();
console.log(`found ${files.length} mp4 files`);
const rows: Row[] = [];
const thumbs: string[] = [];
for (const f of files) {
  const rel = f.slice(ROOT.length + 1);
  try {
    const raw = execFileSync(ffprobePath.path, [
      '-v', 'error', '-show_entries',
      'stream=codec_name,width,height,avg_frame_rate,bit_rate:stream_tags=:format=duration,size',
      '-of', 'json', f,
    ]).toString();
    const j = JSON.parse(raw);
    const vs = j.streams.find((s: any) => s.width);
    const as = j.streams.find((s: any) => !s.width && s.codec_name);
    const dur = Number(j.format.duration || 0);
    rows.push({
      file: rel, mb: statSync(f).size / 1048576, dur,
      w: vs?.width ?? 0, h: vs?.height ?? 0, fps: vs?.avg_frame_rate ?? '?',
      vcodec: vs?.codec_name ?? '?', acodec: as?.codec_name ?? 'none',
      abitrate: as?.bit_rate ? `${(Number(as.bit_rate) / 1000).toFixed(0)}k` : '-',
    });
    // Middle-frame thumbnail 480x270
    const safe = rel.replace(/[^a-zA-Z0-9]+/g, '_') + '.png';
    const tp = join(OUT, safe);
    execFileSync(ffmpegPath.path, [
      '-y', '-v', 'error', '-ss', String(dur * 0.5), '-i', f,
      '-frames:v', '1', '-vf', 'scale=480:270', tp,
    ]);
    thumbs.push(tp);
    console.log(`${rel} ${(statSync(f).size / 1048576).toFixed(1)}MB ${dur.toFixed(0)}s ${vs?.width}x${vs?.height} v:${vs?.codec_name} a:${as?.codec_name ?? 'none'}`);
  } catch (e) {
    console.log(`FAILED ${rel}: ${(e as Error).message.slice(0, 200)}`);
  }
}

// Contact sheet: tile all thumbs, 6 columns
const perRow = 6;
const nRows = Math.ceil(thumbs.length / perRow);
const listArgs: string[] = [];
for (const t of thumbs) listArgs.push('-i', t);
execFileSync(ffmpegPath.path, [
  '-y', '-v', 'error', ...listArgs,
  '-filter_complex',
  thumbs.map((_, i) => `[${i}]`).join('') +
    `concat=n=${thumbs.length}:v=1:a=0,tile=${perRow}x${nRows},scale=${perRow * 480}:${nRows * 270}`,
  '-frames:v', '1', join(OUT, 'contact-sheet.png'),
]);

const totalMB = rows.reduce((s, r) => s + r.mb, 0);
const totalDur = rows.reduce((s, r) => s + r.dur, 0);
let md = `# MP4 Study Report — all videos in johnlikescarrot/system-design-primer\n\n`;
md += `Surveyed **${rows.length} MP4 files**, **${totalMB.toFixed(1)} MB** total, **${(totalDur / 60).toFixed(1)} minutes** total runtime.\n\n`;
md += `| File | Size | Duration | Res | FPS | Video | Audio |\n|---|---|---|---|---|---|---|\n`;
for (const r of [...rows].sort((a, b) => b.mb - a.mb)) {
  md += `| \`${r.file}\` | ${r.mb.toFixed(1)} MB | ${(r.dur / 60).toFixed(1)} min | ${r.w}x${r.h} | ${r.fps} | ${r.vcodec} | ${r.acodec} ${r.abitrate} |\n`;
}
md += `\nLegend for contact-sheet.png (row-major, 6 per row, middle frame of each, alphabetical):\n\n`;
files.forEach((f, i) => { md += `${i + 1}. \`${f.slice(ROOT.length + 1)}\`\n`; });
writeFileSync(join(OUT, 'STUDY.md'), md);
console.log(`\nTOTAL: ${rows.length} files, ${totalMB.toFixed(1)} MB, ${(totalDur / 60).toFixed(1)} min`);
