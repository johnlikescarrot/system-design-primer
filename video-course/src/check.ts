import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { modules, scenes, totalWords } from './course/index.js';

const root = path.resolve(import.meta.dirname, '../..');
const failures: string[] = [];
if (modules.length !== 8) failures.push(`Expected 8 modules, got ${modules.length}`);
if (new Set(scenes.map(scene => scene.id)).size !== scenes.length) failures.push('Duplicate scene IDs');
for (const scene of scenes) {
  if (scene.points.length < 2 || scene.points.length > 4) failures.push(`${scene.id}: expected 2–4 visual points`);
  if (scene.narration.split(/\s+/).length < 65) failures.push(`${scene.id}: narration too short`);
  if (scene.narration.split(/\s+/).length > 190) failures.push(`${scene.id}: narration too long`);
  if (!scene.sources.length) failures.push(`${scene.id}: no source`);
  for (const source of scene.sources) {
    const file = source.split('#')[0];
    if (!existsSync(path.join(root, file))) failures.push(`${scene.id}: missing source ${source}`);
    if (source.includes('#')) {
      const text = readFileSync(path.join(root, file), 'utf8');
      const anchor = source.split('#')[1];
      const headings = [...text.matchAll(/^#+\s+(.+)$/gm)].map(match => match[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s+/g, '-'));
      if (!headings.includes(anchor)) failures.push(`${scene.id}: unknown anchor ${source}`);
    }
  }
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`OK: ${modules.length} modules, ${scenes.length} scenes, ${totalWords.toLocaleString()} narration words; source paths and anchors verified.`);
