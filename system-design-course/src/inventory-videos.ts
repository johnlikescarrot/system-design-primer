/** Metadata inventory of repository MP4s; not a substitute for viewing them. */
import { execFileSync } from 'node:child_process';
import { stat, writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { FFPROBE, ROOT, main } from './util.js';

type Stream = { codec_type?: string; codec_name?: string; width?: number; height?: number; avg_frame_rate?: string; channels?: number; sample_rate?: string };
type Probe = { format?: { duration?: string }; streams?: Stream[] };
export type VideoRecord = { path: string; bytes: number; durationSeconds: number | null; video: { codec: string | null; width: number | null; height: number | null; averageFrameRate: string | null } | null; audio: { codec: string | null; channels: number | null; sampleRate: string | null }[] };
export function summarize(path: string, bytes: number, probe: Probe): VideoRecord {
 const video = probe.streams?.find(s => s.codec_type === 'video');
 const duration = Number(probe.format?.duration);
 return { path, bytes, durationSeconds: Number.isFinite(duration) && duration > 0 ? duration : null,
  video: video ? { codec: video.codec_name ?? null, width: video.width ?? null, height: video.height ?? null, averageFrameRate: video.avg_frame_rate ?? null } : null,
  audio: (probe.streams ?? []).filter(s => s.codec_type === 'audio').map(s => ({ codec: s.codec_name ?? null, channels: s.channels ?? null, sampleRate: s.sample_rate ?? null })) };
}
export async function inventory(repo: string): Promise<VideoRecord[]> {
 // Only tracked files: avoid accidentally publishing local renders or node_modules.
 const names = execFileSync('git', ['ls-files', '-z', '--', '*.mp4', '*.MP4'], { cwd: repo }).toString().split('\0').filter(Boolean);
 const records: VideoRecord[] = [];
 for (const name of names) {
  const path = resolve(repo, name);
  const bytes = (await stat(path)).size;
  try {
   const output = execFileSync(FFPROBE, ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', path], { encoding: 'utf8' });
   records.push(summarize(name, bytes, JSON.parse(output) as Probe));
  } catch (error) { throw new Error(`Could not probe ${name}: ${String(error)}`); }
 }
 return records.sort((a,b) => b.bytes - a.bytes || a.path.localeCompare(b.path));
}
if (main(import.meta.url)) {
 const repo = resolve(ROOT, '..');
 const records = await inventory(repo);
 const destination = resolve(ROOT, 'output/video-inventory.json');
 await writeFile(destination, JSON.stringify({ description: 'Tracked repository MP4 metadata, sorted by file size. Metadata is not a content review.', files: records }, null, 2) + '\n');
 console.log(`Probed ${records.length} tracked MP4s; wrote ${relative(repo, destination)}`);
}
