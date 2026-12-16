/**
 * Builds the written companion docs from the same TypeScript content the
 * videos are rendered from:
 *
 *   docs/course-outline.md   — every part and scene, with durations once TTS exists
 *   docs/transcript.md       — full narration script, part by part
 *   docs/study-guide.md      — flash-card table of every keyIdea and formula
 *
 * Usage:  npx tsx src/render/docs.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAllParts } from '../content/index.js';
import type { Part, PartAudioManifest, Scene } from '../content/types.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const DOCS = path.join(ROOT, 'docs');
const AUDIO = path.join(ROOT, 'output/audio');

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  const sec = Math.round(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function manifestFor(part: Part): PartAudioManifest | null {
  const p = path.join(AUDIO, `part${String(part.part).padStart(2, '0')}.json`);
  if (!existsSync(p)) return null;
  return JSON.parse(readFileSync(p, 'utf8')) as PartAudioManifest;
}

function sceneKindLabel(scene: Scene): string {
  if (scene.kind === 'cover') return 'cover';
  if (scene.kind === 'chapter') return 'chapter';
  return scene.visual ? scene.visual.kind : 'narration';
}

async function main(): Promise<void> {
  const parts = await loadAllParts();
  mkdirSync(DOCS, { recursive: true });

  // ---------------------------------------------------------------- outline
  let outline = `# The System Design Primer · Masterclass — Course Outline

A ${parts.length}-part, fully narrated video course built from
[donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer).

`;
  let totalDuration = 0;
  let totalScenes = 0;
  let totalWords = 0;
  const manifestRows: string[] = [];

  for (const part of parts) {
    const m = manifestFor(part);
    const words = part.scenes.flatMap((s) => s.narration).join(' ').split(/\s+/).length;
    totalWords += words;
    totalScenes += part.scenes.length;
    if (m) totalDuration += m.duration;
    const durLabel = m ? ` · ${fmt(m.duration)}` : '';
    manifestRows.push(
      `| ${String(part.part).padStart(2, '0')} | ${part.title} | ${part.scenes.length} | ${words} | ${m ? fmt(m.duration) : '—'} | \`output/${part.file}.mp4\` |`,
    );
    outline += `## Part ${String(part.part).padStart(2, '0')} · ${part.title}${durLabel}\n\n`;
    outline += `> ${part.subtitle}\n\n`;
    outline += `Output: \`output/${part.file}.mp4\` · ${part.scenes.length} scenes · ${words} words\n\n`;
    outline += `| # | Scene | Visual | Start | Duration |\n|---|-------|--------|-------|----------|\n`;
    part.scenes.forEach((scene, i) => {
      const t = m?.scenes[i];
      outline += `| ${String(i + 1).padStart(2, '0')} | ${scene.title} | ${sceneKindLabel(scene)} | ${t ? fmt(t.start) : '—'} | ${t ? fmt(t.duration) : '—'} |\n`;
    });
    outline += '\n';
    const keys = part.scenes.filter((s) => s.keyIdea);
    if (keys.length > 0) {
      outline += `**Key ideas:**\n\n`;
      for (const k of keys) outline += `- ${k.title} — ${k.keyIdea}\n`;
      outline += '\n';
    }
  }
  outline = outline.replace(
    'A ' + parts.length + '-part, fully narrated video course built from',
    `## Summary\n\n| Part | Title | Scenes | Words | Narration | Video |\n|------|-------|--------|-------|-----------|-------|\n` +
      manifestRows.join('\n') +
      `\n\n**Total: ${parts.length} parts · ${totalScenes} scenes · ${totalWords.toLocaleString('en-US')} words` +
      (totalDuration > 0 ? ` · ${fmt(totalDuration)} of narration` : '') +
      `**\n\nA ${parts.length}-part, fully narrated video course built from`,
  ) + `\n## Provenance & licenses\n\n- Content adapted from the System Design Primer (CC BY 4.0, Donne Martin).\n- Narration synthesized locally with Kokoro-82M (Apache-2.0) via \`src/tts/kokoro.ts\`.\n- Design system and motion guidance adapted from nexu-io/open-design (Apache-2.0).\n- Fonts: Fraunces, Space Grotesk, JetBrains Mono (SIL Open Font License).\n`;
  writeFileSync(path.join(DOCS, 'course-outline.md'), outline);

  // ------------------------------------------------------------- transcript
  let transcript = `# The System Design Primer · Masterclass — Transcript\n\nFull narration script, exported from \`src/content/part*.ts\`.\n\n`;
  for (const part of parts) {
    transcript += `\n---\n\n## Part ${String(part.part).padStart(2, '0')} · ${part.title}\n\n`;
    part.scenes.forEach((scene, i) => {
      transcript += `### ${String(i + 1).padStart(2, '0')}. ${scene.title}\n\n`;
      if (scene.deck) transcript += `_${scene.deck}_\n\n`;
      for (const line of scene.narration) transcript += `${line}\n\n`;
    });
  }
  writeFileSync(path.join(DOCS, 'transcript.md'), transcript);

  // ------------------------------------------------------------ study guide
  let guide = `# Study Guide — Key Ideas & Formulas\n\nOne line per scene, extracted from the same source as the videos.\n\n`;
  for (const part of parts) {
    guide += `## Part ${String(part.part).padStart(2, '0')} · ${part.title}\n\n`;
    for (const scene of part.scenes) {
      const bits: string[] = [];
      if (scene.keyIdea) bits.push(`**${scene.keyIdea}**`);
      if (scene.visual?.kind === 'formula') bits.push(`\`${scene.visual.formula}\``);
      if (bits.length === 0 && scene.deck) bits.push(scene.deck);
      if (bits.length > 0) guide += `- **${scene.title}** — ${bits.join(' · ')}\n`;
    }
    guide += '\n';
  }
  writeFileSync(path.join(DOCS, 'study-guide.md'), guide);

  console.log(`Wrote docs/course-outline.md (${parts.length} parts, ${totalScenes} scenes)`);
  console.log(`Wrote docs/transcript.md (${totalWords.toLocaleString('en-US')} words)`);
  console.log('Wrote docs/study-guide.md');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
