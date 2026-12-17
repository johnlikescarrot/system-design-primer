// Inventory tracked MP4 streams, not a substitute for viewing/listening to the films.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '../..');
const ffprobe = process.env.FFPROBE_PATH ?? resolve(dirname(require.resolve('@ffprobe-installer/linux-x64/package.json')), 'ffprobe');
const files = execFileSync('git', ['ls-files', '-z', '--', '*.mp4'], {cwd: root}).toString().split('\0').filter(Boolean).sort();
const videos = files.map(path => {
  const p = JSON.parse(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,channels', '-of', 'json', resolve(root, path)], {encoding: 'utf8'}));
  return {path, bytes: Number(p.format.size), durationSeconds: Number(p.format.duration), streams: p.streams};
});
console.log(JSON.stringify({baseCommit: execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding:'utf8'}).trim(), scope: 'Tracked checkout MP4s only; stream metadata, not audiovisual or content review. Release assets are separate.', count: videos.length, videos}, null, 2));
