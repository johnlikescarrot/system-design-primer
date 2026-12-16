import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ffmpeg, ffprobe, outputDir } from './paths.js';
import { modules } from './course/index.js';

const exec = promisify(execFile);
interface Chapter { id: string; title: string; start: number; end: number; }
const manifest = JSON.parse(await readFile(path.join(outputDir, 'chapters.json'), 'utf8')) as { chapters: Chapter[]; duration: number };
const root = path.join(outputDir, 'chapters'); await mkdir(root, { recursive: true });
const input = path.join(outputDir, 'system-design-field-manual.mp4');
const stamp = (seconds: number, separator = ',') => { const ms = Math.max(0, Math.round(seconds * 1000)); return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}${separator}${String(ms % 1000).padStart(3, '0')}`; };
const seconds = (value: string) => { const [h, m, s] = value.replace(',', '.').split(':').map(Number); return h * 3600 + m * 60 + s; };
const subtitles = (await readFile(path.join(outputDir, 'captions.srt'), 'utf8')).trim().split(/\n\s*\n/).map(block => { const lines = block.split('\n'); const [start, end] = lines[1].split(' --> '); return { start: seconds(start), end: seconds(end), text: lines.slice(2).join('\n') }; });
const slug = (id: string) => { const module = modules.find(item => item.id === id)!; return `${id}-${module.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`; };
const sha = async (file: string) => new Promise<string>((resolve, reject) => { const hash = createHash('sha256'); const stream = createReadStream(file); stream.on('data', chunk => hash.update(chunk)); stream.on('end', () => resolve(hash.digest('hex'))); stream.on('error', reject); });
const probe = async (file: string) => JSON.parse((await exec(ffprobe, ['-v', 'error', '-show_entries', 'format=duration,size:stream=index,codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,duration:chapter=start_time,end_time:chapter_tags=title', '-of', 'json', file])).stdout);
const entries: any[] = [];
for (const chapter of manifest.chapters) {
  const name = slug(chapter.id), file = path.join(root, `${name}.mp4`), srt = path.join(root, `${name}.srt`), vtt = path.join(root, `${name}.vtt`);
  const lines = subtitles.filter(item => item.start < chapter.end && item.end > chapter.start).map(item => ({ start: Math.max(item.start, chapter.start) - chapter.start, end: Math.min(item.end, chapter.end) - chapter.start, text: item.text }));
  await writeFile(srt, lines.map((item, index) => `${index + 1}\n${stamp(item.start)} --> ${stamp(item.end)}\n${item.text}\n`).join('\n'));
  await writeFile(vtt, `WEBVTT\n\n${lines.map(item => `${stamp(item.start, '.')} --> ${stamp(item.end, '.')}\n${item.text}\n`).join('\n')}`);
  await exec(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(chapter.start), '-i', input, '-i', srt, '-t', String(chapter.end - chapter.start), '-map', '0:v:0', '-map', '0:a:0', '-map', '1:s:0', '-map_metadata', '-1', '-map_chapters', '-1', '-c:v', 'copy', '-c:a', 'copy', '-c:s', 'mov_text', '-metadata', `title=${chapter.title}`, '-metadata:s:s:0', 'language=eng', '-metadata:s:a:0', 'language=eng', '-movflags', '+faststart', file]);
  const info = await probe(file), size = (await stat(file)).size;
  entries.push({ id: chapter.id, title: chapter.title, file: `chapters/${name}.mp4`, subtitles: `chapters/${name}.srt`, bytes: size, mb: Number((size / 1000000).toFixed(4)), duration: Number(info.format.duration), sha256: await sha(file) });
  console.log(`${name}: ${(size / 1000000).toFixed(2)} MB (${info.format.duration}s)`);
}
const full = await probe(input), size = (await stat(input)).size;
const output = { full: { file: 'system-design-field-manual.mp4', bytes: size, mb: Number((size / 1000000).toFixed(4)), duration: Number(full.format.duration), sha256: await sha(input), streams: full.streams, chapters: full.chapters }, chapters: entries, mergeOrder: [...entries].sort((a, b) => b.bytes - a.bytes).map(item => ({ id: item.id, mb: item.mb, file: item.file })) };
await writeFile(path.join(outputDir, 'manifest.json'), JSON.stringify(output, null, 2) + '\n');
await writeFile(path.join(root, 'README.md'), `# System Design / Field Manual — chapters\n\nThe complete course is in [system-design-field-manual.mp4](../system-design-field-manual.mp4). Each chapter below is independently playable and includes English subtitles. Sizes and SHA-256 hashes are recorded in [manifest.json](../manifest.json).\n\n${entries.map(item => `- [${item.title}](${path.basename(item.file)}) — ${item.mb.toFixed(2)} MB`).join('\n')}\n`);
console.log(`Full: ${(size / 1000000).toFixed(2)} MB (${full.format.duration}s). Descending chapter merge order: ${output.mergeOrder.map(item => item.id).join(', ')}`);
