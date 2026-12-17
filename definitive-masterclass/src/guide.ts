/**
 * Generates the companion files for the Definitive Edition from the render
 * manifests — the exact same timings and narration text as the picture:
 * transcript, SRT/VTT captions, chapter list, and a study guide built for
 * active recall (every scene becomes a checkbox prompt with its timestamp).
 *
 * Usage: tsx src/guide.ts [--trailer]   (default: all curriculum parts)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PARTS, trailer } from './curriculum.js';
import { buildSrt, buildVtt, cuesFromTimings, clockMeta } from './captions.js';
import { createHash } from 'node:crypto';

const OUT_DIR = resolve(import.meta.dirname, '..', 'out');

function loadManifests(trailerOnly: boolean): any[] {
  if (trailerOnly) return [JSON.parse(readFileSync(join(OUT_DIR, 'manifest-trailer.json'), 'utf8'))];
  return PARTS.map((p) => {
    const mp = join(OUT_DIR, `manifest-part${String(p.id).padStart(2, '0')}.json`);
    if (!existsSync(mp)) throw new Error(`missing ${mp} — render part ${p.id} first`);
    return JSON.parse(readFileSync(mp, 'utf8'));
  });
}

function main(): void {
  const trailerOnly = process.argv.includes('--trailer');
  const manifests = loadManifests(trailerOnly);
  const suffix = trailerOnly ? '-trailer' : '';

  let offset = 0;
  const allScenes: Array<{ manifest: any; scene: any; start: number }> = [];
  for (const m of manifests) {
    for (const sc of m.scenes) allScenes.push({ manifest: m, scene: sc, start: offset + sc.start });
    offset += m.totalDuration;
  }
  const timings = allScenes.map(({ scene, start }) => ({ start, duration: scene.duration, narrationSeconds: scene.narrationSeconds, say: scene.say }));
  const cues = cuesFromTimings(timings);
  writeFileSync(join(OUT_DIR, `captions${suffix}.srt`), buildSrt(cues));
  writeFileSync(join(OUT_DIR, `captions${suffix}.vtt`), buildVtt(cues));

  const chaptersTxt = allScenes.map(({ manifest, scene, start }) => `${clockMeta(start).slice(0, 8)}  ${manifest.label} — ${scene.title}`).join('\n') + '\n';
  writeFileSync(join(OUT_DIR, `chapters${suffix}.txt`), chaptersTxt);
  writeFileSync(join(OUT_DIR, `chapters${suffix}.json`), JSON.stringify(allScenes.map(({ manifest, scene, start }) => ({ start: +start.toFixed(3), part: manifest.id, kind: scene.kind, title: scene.title })), null, 2) + '\n');

  const transcript = [
    '# System Design Masterclass — Definitive Edition: Transcript',
    '',
    'Synthetic English narration (eSpeak NG), generated from the same scene source as the picture and captions. Adapted from the System Design Primer (Donne Martin and contributors), CC BY 4.0.',
    '',
    ...allScenes.map(({ manifest, scene, start }) =>
      `## ${clockMeta(start)} · ${manifest.label} · ${scene.title}\n\n${scene.say}\n`),
  ].join('\n');
  writeFileSync(join(OUT_DIR, `transcript${suffix}.md`), transcript);

  // Study guide: active-recall checklist per part.
  const guide: string[] = [
    '# System Design Masterclass — Definitive Edition: Study Guide',
    '',
    'Built for active recall. Watch a part once with the sound on (the soundtrack runs throughout; narration is synthetic).',
    'Then re-watch muted and say each scene\'s answer out loud before the narration does. Check boxes only when you can teach it back.',
    '',
    '## How to use this course',
    '',
    '- **Breadth first, then depth.** Parts 01–06 are the complete Primer spine; Parts 07–09 close production and interview-lab gaps.',
    '- **Say the trade-off out loud.** Every scene ends with a cost; interviewers grade judgment, not diagrams.',
    '- **Numbers by heart:** powers of two, the latency table (Part 01), and the estimation drills (Part 07).',
    '- **Timed practice:** Part 09 scenes give minute-by-minute scripts; rehearse one per day with a timer.',
    '',
  ];
  for (const m of manifests) {
    guide.push(`## Part ${String(m.id).padStart(2, '0')} · ${m.name}`, '');
    const partScenes = allScenes.filter((x) => x.manifest.id === m.id);
    for (const { scene, start } of partScenes) {
      const firstSentence = scene.say.split(/(?<=[.!?])\s+/)[0];
      guide.push(`- [ ] **${clockMeta(start).slice(0, 8)} — ${scene.title}** (${scene.kind})`, `  ${firstSentence}`);
    }
    guide.push('');
  }
  guide.push('---', '', '_Generated from the render manifests; timestamps match the MP4 chapters exactly._', '');
  writeFileSync(join(OUT_DIR, `study-guide${suffix}.md`), guide.join('\n'));

  const combined = JSON.stringify(manifests.map((m) => ({ part: m.id, name: m.name, file: m.filename, bytes: m.bytes, duration: m.totalDuration, sha256: existsSync(join(OUT_DIR, m.filename)) ? createHash('sha256').update(readFileSync(join(OUT_DIR, m.filename))).digest('hex') : null })), null, 2);
  writeFileSync(join(OUT_DIR, `release-index${suffix}.json`), combined + '\n');
  console.log(`wrote transcript${suffix}.md, captions${suffix}.srt/.vtt, chapters${suffix}.txt/.json, study-guide${suffix}.md (${allScenes.length} scenes, ${cues.length} cues, ${offset.toFixed(1)}s)`);
}

main();
