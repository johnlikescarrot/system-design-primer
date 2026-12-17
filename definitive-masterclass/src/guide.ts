/**
 * Emits the companion study guide and a source-coverage index from the same
 * curriculum the film renders, so text and picture can never drift apart.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHAPTERS, placeScenes } from './curriculum.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'out');
mkdirSync(OUT, { recursive: true });

const scenes = placeScenes();
const total = scenes[scenes.length - 1].end;
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

let md = '# The Definitive System Design Masterclass — companion study guide\n\n';
md += `Runtime ${clock(total)} · ${CHAPTERS.length} chapters · ${scenes.length} scenes · 1920x1080 · 30 fps\n\n`;
md += 'Each section is one scene. The question is what you should be able to answer after watching it; ';
md += 'the note is the on-screen teaching; the source is where the Primer covers it.\n\n';

for (const chapter of CHAPTERS) {
  const chScenes = scenes.filter((s) => s.chapter === chapter.id);
  const first = chScenes[0];
  md += `\n## Chapter ${chapter.id} — ${chapter.title}  \n*${chapter.subtitle} · starts ${clock(first.start)}*\n\n`;
  for (const s of chScenes) {
    md += `### ${clock(s.start)} · ${s.title}\n\n`;
    md += `**Say this out loud:** ${s.caption}\n\n`;
    md += `*Source:* \`${s.source}\`\n\n`;
  }
}

md += '\n---\n\n## The ten-minute revision pass\n\n';
md += '1. Scope: users, three core actions, read/write ratio, consistency and latency targets, non-goals.\n';
md += '2. Estimate: QPS = DAU × actions ÷ 86,400 × peak; storage = rows × bytes × replication factor.\n';
md += '3. Draw the spine: client → edge → balancer → service → store, then scale each hop.\n';
md += '4. Name the bottleneck and the order of fixes: cache → replicas → queue → shard → multi-region.\n';
md += '5. Price every choice: what it buys, what it costs, at what scale you would reverse it.\n';
md += '6. End on failure: hot keys, stampedes, split brain, retry storms, queue backlog, and the SLO impact.\n';
writeFileSync(resolve(OUT, 'study-guide.md'), md);

const sourceCounts = new Map<string, number>();
for (const s of scenes) {
  const path = s.source.split(' — ')[0].split('#')[0].trim();
  sourceCounts.set(path, (sourceCounts.get(path) ?? 0) + 1);
}
const coverage = {
  generatedFrom: 'src/content/*.ts',
  chapters: CHAPTERS.map((c) => ({
    id: c.id,
    title: c.title,
    scenes: c.scenes.length,
    seconds: c.scenes.reduce((sum, s) => sum + s.seconds, 0),
    firstScene: c.scenes[0].id,
  })),
  totalScenes: scenes.length,
  totalSeconds: total,
  sources: [...sourceCounts.entries()].sort((a, b) => b[1] - a[1]).map(([path, count]) => ({ path, scenes: count })),
};
writeFileSync(resolve(OUT, 'source-coverage.json'), JSON.stringify(coverage, null, 2) + '\n');

console.log(`study guide: ${scenes.length} scenes, ${(md.length / 1024).toFixed(1)} KB`);
console.log(`sources: ${sourceCounts.size} distinct paths`);
