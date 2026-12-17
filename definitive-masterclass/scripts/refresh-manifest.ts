/** Refresh the measured fields of out/manifest.json after a re-mux, keeping the authored scene index intact. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';

const OUT = resolve(import.meta.dirname, '..', 'out');
const film = resolve(OUT, 'system-design-masterclass.mp4');
const manifestPath = resolve(OUT, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const buf = readFileSync(film);
const probeOut = execFileSync(ffprobeInstaller.path, [
  '-v', 'error', '-show_entries', 'format=duration,size,bit_rate',
  '-show_entries', 'stream=codec_name,width,height,r_frame_rate,channels,sample_rate,bit_rate',
  '-of', 'default=nw=1', film,
]).toString();
manifest.file = film;
manifest.bytes = buf.length;
manifest.sha256 = createHash('sha256').update(buf).digest('hex');
manifest.probe = Object.fromEntries(probeOut.trim().split('\n').map((l) => l.split('=') as [string, string]));
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest refreshed: ${manifest.bytes} bytes, sha256 ${manifest.sha256}`);
