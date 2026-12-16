import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ffprobe, outputDir } from './paths.js';
import { modules, scenes } from './course/index.js';
const exec = promisify(execFile);
const json = async (name: string) => JSON.parse(await readFile(path.join(outputDir, name), 'utf8'));
const data = await json('chapters.json'), manifest = await json('manifest.json');
const probe = async (file: string) => JSON.parse((await exec(ffprobe, ['-v', 'error', '-show_entries', 'format=duration,size:stream=index,codec_name,codec_type,width,height,r_frame_rate,duration:chapter=start_time,end_time:chapter_tags=title', '-of', 'json', path.join(outputDir, file)])).stdout);
assert.equal(data.chapters.length, 8); assert.equal(data.scenes.length, scenes.length); assert.equal(manifest.chapters.length, modules.length);
const full = await probe(manifest.full.file); const video = full.streams.find((stream: any) => stream.codec_type === 'video'), audio = full.streams.find((stream: any) => stream.codec_type === 'audio'), subtitles = full.streams.find((stream: any) => stream.codec_type === 'subtitle');
assert.equal(video.codec_name, 'h264'); assert.equal(video.width, 1920); assert.equal(video.height, 1080); assert.equal(video.r_frame_rate, '24/1'); assert.equal(audio.codec_name, 'aac'); assert.equal(subtitles.codec_name, 'mov_text'); assert.equal(full.chapters.length, 8);
assert.ok(Math.abs(Number(full.format.duration) - data.duration) < 1, `duration ${full.format.duration} vs ${data.duration}`); assert.ok(Math.abs(Number(audio.duration) - data.duration) < 1, `audio ${audio.duration} vs ${data.duration}`);
for (const chapter of manifest.chapters) {
  const expected = data.chapters.find((value: any) => value.id === chapter.id); const file = path.join(outputDir, chapter.file); const actual = await stat(file); const info = await probe(chapter.file);
  assert.equal(actual.size, chapter.bytes); assert.ok(Math.abs(Number(info.format.duration) - (expected.end - expected.start)) < 0.3, `${chapter.id}: ${info.format.duration}`);
  assert.ok(info.streams.some((stream: any) => stream.codec_type === 'audio')); assert.ok(info.streams.some((stream: any) => stream.codec_type === 'subtitle'));
}
const sorted = [...manifest.chapters].sort((a, b) => b.bytes - a.bytes); assert.deepEqual(manifest.mergeOrder.map((item: any) => item.id), sorted.map(item => item.id));
console.log(`Validated ${scenes.length} scenes, 8 chapters, ${Number(full.format.duration).toFixed(3)}s, 1920×1080 H.264/AAC, English subtitles and descending chapter sizes.`);
