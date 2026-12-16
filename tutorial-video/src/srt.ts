#!/usr/bin/env -S npx tsx
/**
 * Emits dist/tutorial.srt from the same paced caption schedule the video uses,
 * so the subtitles match the film frame for frame.
 *   tsx src/srt.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from './sections';
import { pace, sceneDuration } from './schedule';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(HERE, '..', 'dist');

function stamp(sec: number): string {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
}

let cursor = 0;
let n = 0;
const out: string[] = [];
for (const sec of SECTIONS) {
  for (const sc of sec.scenes) {
    const dur = sceneDuration(sc);
    const paced = pace(sc.captions, sc.duration ?? 6);
    paced.caps.forEach((c, i) => {
      const start = cursor + c.t + 0.05;
      // the caption is replaced by the next one, or held until the scene fades out
      const rawEnd = i + 1 < paced.caps.length ? cursor + paced.caps[i + 1].t : cursor + dur - 0.35;
      const end = Math.min(rawEnd, cursor + dur - 0.3);
      n++;
      out.push(String(n));
      out.push(`${stamp(start)} --> ${stamp(Math.max(start + 0.8, end))}`);
      out.push(c.text);
      out.push('');
    });
    cursor += dur;
  }
}

fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'tutorial.srt'), out.join('\n'));
console.log(`wrote dist/tutorial.srt (${n} cues, ${stamp(cursor)} runtime)`);
