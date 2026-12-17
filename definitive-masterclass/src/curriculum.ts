import { PART_A } from './content/partA.js';
import { PART_B } from './content/partB.js';
import { PART_C } from './content/partC.js';
import type { Chapter, PlacedScene, Scene, Tone } from './types.js';

interface ChapterMeta {
  id: string;
  title: string;
  subtitle: string;
  accent: Tone;
}

export const CHAPTER_META: ChapterMeta[] = [
  { id: '01', title: 'Orientation & method', subtitle: 'The four-step loop, requirements and estimation', accent: 'blue' },
  { id: '02', title: 'Foundations', subtitle: 'Performance, latency, availability and consistency', accent: 'cyan' },
  { id: '03', title: 'Scaling the edge', subtitle: 'DNS, CDN, load balancers and proxies', accent: 'violet' },
  { id: '04', title: 'Data at scale', subtitle: 'Replication, sharding and choosing a store', accent: 'emerald' },
  { id: '05', title: 'Caching', subtitle: 'Layers, patterns, eviction and invalidation', accent: 'amber' },
  { id: '06', title: 'Asynchronism', subtitle: 'Queues, back pressure, sagas and idempotency', accent: 'cyan' },
  { id: '07', title: 'Protocols & APIs', subtitle: 'TCP, HTTP, REST, gRPC and contracts', accent: 'blue' },
  { id: '08', title: 'The distributed core', subtitle: 'Quorums, consensus, clocks and conflict', accent: 'rose' },
  { id: '09', title: 'Storage & analytics', subtitle: 'Blobs, search, lakehouse and CDC', accent: 'violet' },
  { id: '10', title: 'Reliability', subtitle: 'SLOs, tracing, capacity and disaster recovery', accent: 'emerald' },
  { id: '11', title: 'Security & tenancy', subtitle: 'Identity, encryption and isolation', accent: 'rose' },
  { id: '12', title: 'Worked designs I', subtitle: 'Shortener, timeline, crawler, chat, feeds', accent: 'amber' },
  { id: '13', title: 'Worked designs II', subtitle: 'Video, sync, payments, geo and reservations', accent: 'blue' },
  { id: '14', title: 'Object-oriented design', subtitle: 'The six classic OO interview designs', accent: 'violet' },
  { id: '15', title: 'Interview playbook', subtitle: 'Choreography, drills and the cheat sheet', accent: 'cyan' },
];

export const ALL_SCENES: Scene[] = [...PART_A, ...PART_B, ...PART_C];

export const CHAPTERS: Chapter[] = CHAPTER_META.map((meta) => {
  const scenes = ALL_SCENES.filter((s) => s.chapter === meta.id);
  if (!scenes.length) throw new Error(`Chapter ${meta.id} has no scenes`);
  return { id: meta.id, number: Number(meta.id), title: meta.title, subtitle: meta.subtitle, accent: meta.accent, scenes };
});

export function placeScenes(): PlacedScene[] {
  const placed: PlacedScene[] = [];
  let cursor = 0;
  for (const chapter of CHAPTERS) {
    chapter.scenes.forEach((scene, index) => {
      placed.push({
        ...scene,
        start: Number(cursor.toFixed(3)),
        end: Number((cursor + scene.seconds).toFixed(3)),
        chapterTitle: chapter.title,
        chapterNumber: chapter.number,
        accent: chapter.accent,
        indexInChapter: index,
        chapterSceneCount: chapter.scenes.length,
      });
      cursor += scene.seconds;
    });
  }
  return placed;
}

export function totalDuration(): number {
  return ALL_SCENES.reduce((sum, s) => sum + s.seconds, 0);
}

export interface ValidationIssue {
  scene: string;
  problem: string;
}

/** Structural checks that keep the film legible: caption length, duplicate ids, empty content. */
export function validateCurriculum(): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set<string>();
  for (const s of ALL_SCENES) {
    if (ids.has(s.id)) issues.push({ scene: s.id, problem: 'duplicate id' });
    ids.add(s.id);
    if (!s.caption.trim()) issues.push({ scene: s.id, problem: 'empty caption' });
    if (s.caption.length > 205) issues.push({ scene: s.id, problem: `caption too long (${s.caption.length})` });
    if (s.seconds < 18 || s.seconds > 40) issues.push({ scene: s.id, problem: `odd duration ${s.seconds}` });
    if (s.title.length > 74) issues.push({ scene: s.id, problem: `title long (${s.title.length})` });
    if (!s.source.trim()) issues.push({ scene: s.id, problem: 'missing source' });
    if (s.chapter !== s.id.slice(1, 3)) issues.push({ scene: s.id, problem: 'id/chapter mismatch' });
  }
  return issues;
}

if (process.argv[1]?.endsWith('curriculum.ts') || process.argv[1]?.endsWith('curriculum.js')) {
  const issues = validateCurriculum();
  console.log(`chapters: ${CHAPTERS.length}`);
  console.log(`scenes:   ${ALL_SCENES.length}`);
  console.log(`duration: ${(totalDuration() / 60).toFixed(1)} min`);
  for (const ch of CHAPTERS) {
    const secs = ch.scenes.reduce((s, x) => s + x.seconds, 0);
    console.log(`  ${ch.id} ${ch.title.padEnd(26)} ${String(ch.scenes.length).padStart(3)} scenes  ${(secs / 60).toFixed(1)} min`);
  }
  if (issues.length) {
    console.log('\nissues:');
    for (const i of issues) console.log(`  ${i.scene}: ${i.problem}`);
    process.exitCode = 1;
  } else {
    console.log('\nno structural issues');
  }
}
