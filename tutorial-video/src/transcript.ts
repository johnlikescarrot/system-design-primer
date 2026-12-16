#!/usr/bin/env -S npx tsx
/**
 * Generates TRANSCRIPT.md from the same scene/caption data that drives the film,
 * so the written narration can never drift from what is rendered.
 *   tsx src/transcript.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from './sections';
import { pace, sceneDuration } from './schedule';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

function tc(sec: number): string {
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

const lines: string[] = [];
lines.push('# Designing Systems That Stay Up — transcript');
lines.push('');
lines.push('Generated from the renderer’s own caption data (`npx tsx src/transcript.ts`), so it matches');
lines.push('`dist/tutorial.mp4` exactly. Timestamps are mm:ss from the start of the film. All narration');
lines.push('appears on screen as captions; the film is silent so it can be read at your own pace.');
lines.push('');
lines.push('Adapted from Donne Martin’s System Design Primer (CC BY 4.0).');
lines.push('');

let cursor = 0;
for (const sec of SECTIONS) {
  lines.push(`## ${sec.section}`);
  lines.push('');
  lines.push(`*${sec.title}*`);
  lines.push('');
  let local = 0;
  for (const sc of sec.scenes) {
    const paced = pace(sc.captions, sc.duration ?? 6);
    const dur = sceneDuration(sc);
    lines.push(`### ${tc(cursor)} — ${sc.title}`);
    lines.push('');
    for (const c of paced.caps) {
      lines.push(`- **${tc(cursor + c.t)}** ${c.text}`);
    }
    if (!sc.captions?.length) lines.push('*(visual scene — no captions)*');
    lines.push('');
    cursor += dur;
    local += dur;
  }
  void local;
}

lines.push('---');
lines.push('');
lines.push(
  `Total runtime: ${Math.floor(cursor / 60)}m ${Math.round(cursor % 60)}s · ` +
    `${SECTIONS.reduce((a, s) => a + s.scenes.length, 0)} scenes · ${SECTIONS.length} sections.`
);
lines.push('');
lines.push('Sources: `README.md`, `solutions/system_design/*/README.md`, `solutions/object_oriented_design/`.');
lines.push('License: CC BY 4.0 (see LICENSE.txt).');

fs.writeFileSync(path.join(ROOT, 'TRANSCRIPT.md'), lines.join('\n') + '\n');
console.log(`wrote TRANSCRIPT.md (${lines.length} lines, ${tc(cursor)} runtime)`);
