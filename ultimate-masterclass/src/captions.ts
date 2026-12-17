/**
 * Release sidecars — chapters + subtitle navigation generated from the same
 * curriculum/timeline the film is rendered from (timestamps always match).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACTS, actStartTimes } from './curriculum.js';
import { buildTimeline } from './timeline.js';
import type { SceneSpec } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'out');

function titleOf(s: SceneSpec): string {
  const x = s as unknown as Record<string, string>;
  return x.title ?? x.text ?? x.kind;
}
function kickerOf(s: SceneSpec): string {
  const x = s as unknown as Record<string, string>;
  return x.kicker ?? (s.kind === 'chapter' ? `ACT ${x.part}` : s.kind.toUpperCase());
}
function bodyOf(s: SceneSpec): string {
  const x = s as unknown as any;
  if (s.kind === 'bullets') return x.bullets.map((b: any) => b.text).join(' / ').slice(0, 220);
  if (s.kind === 'flow') return (x.steps as any[]).map((q) => (typeof q === 'string' ? q : q.label)).join(' → ');
  if (s.kind === 'compare') return `${x.left.head} vs ${x.right.head}`;
  if (s.kind === 'table') return x.headers.join(' | ');
  if (s.kind === 'stats') return x.stats.map((q: any) => `${q.value} ${q.label}`).join(' / ').slice(0, 220);
  if (s.kind === 'timeline') return x.items.map((q: any) => q.when).join(' / ');
  if (s.kind === 'quote') return x.attrib;
  if (s.kind === 'close') return x.lines.join(' / ').slice(0, 220);
  if (s.kind === 'chapter') return x.contents.join(' / ').slice(0, 240);
  return x.caption ?? '';
}
const ts = (s: number): string => {
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const ss = Math.floor(s % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};
const srtTs = (s: number): string => `${ts(s)},${String(Math.floor((s % 1) * 1000)).padStart(3, '0')}`;
const vttTs = (s: number): string => `${ts(s)}.${String(Math.floor((s % 1) * 1000)).padStart(3, '0')}`;

mkdirSync(OUT, { recursive: true });
const starts = actStartTimes();
interface Cue { t0: number; t1: number; head: string; body: string }
const cues: Cue[] = [];
const chapters: { time: string; seconds: number; title: string }[] = [];
ACTS.forEach((a, ai) => {
  const { cues: tl } = buildTimeline(a);
  chapters.push({ time: ts(starts[ai]), seconds: Math.round(starts[ai]), title: `Act ${String(a.id).padStart(2, '0')} — ${a.name}` });
  tl.forEach((c, i) => {
    const t0 = starts[ai] + c.start;
    const t1 = starts[ai] + c.end;
    const head = `[Act ${a.id} · ${kickerOf(c.spec)}] ${titleOf(c.spec)}`;
    cues.push({ t0, t1, head, body: bodyOf(c.spec) });
    void i;
  });
});

writeFileSync(join(OUT, 'chapters.txt'), chapters.map((c) => `${c.time}  ${c.title}`).join('\n') + '\n');
writeFileSync(join(OUT, 'chapters.json'), JSON.stringify({ title: 'System Design — Ultimate Masterclass', chapters, scenes: cues.length }, null, 2));
let srt = '';
cues.forEach((c, i) => { srt += `${i + 1}\n${srtTs(c.t0)} --> ${srtTs(c.t1)}\n${c.head}\n${c.body}\n\n`; });
writeFileSync(join(OUT, 'captions.srt'), srt);
let vtt = 'WEBVTT\n\n';
cues.forEach((c) => { vtt += `${vttTs(c.t0)} --> ${vttTs(c.t1)}\n${c.head}\n${c.body}\n\n`; });
writeFileSync(join(OUT, 'captions.vtt'), vtt);
console.log(`wrote chapters + captions for ${cues.length} scenes, ${chapters.length} acts`);
