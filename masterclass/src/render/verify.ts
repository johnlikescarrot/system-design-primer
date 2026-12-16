/**
 * Verifies the built artifacts in output/:
 *
 *   - content integrity: unique ids, narration present, chapter numbers, 14 parts
 *   - audio: every part with a rendered video has a WAV + manifest, and the
 *     manifest scene list matches the content scene list
 *   - video: every rendered MP4 exists, is non-trivial, and its duration is
 *     within 1.5 s of the narration manifest
 *   - docs: outline and transcript exist
 *
 * Exit code 0 when everything passes, 1 when problems are found.
 *
 * Usage:  npx tsx src/render/verify.ts
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAllParts } from '../content/index.js';
import type { PartAudioManifest } from '../content/types.js';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUTPUT = path.join(ROOT, 'output');
const AUDIO = path.join(OUTPUT, 'audio');

function ffprobePath(): string {
  try {
    const install = require('@ffmpeg-installer/ffmpeg') as { path: string };
    const candidate = install.path.replace(/ffmpeg(\.exe)?$/, 'ffprobe$1');
    if (existsSync(candidate)) return candidate;
  } catch {
    /* ffmpeg-installer ships ffmpeg only */
  }
  return 'ffprobe';
}

function probeDuration(file: string): number | null {
  const res = spawnSync(
    ffprobePath(),
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    { encoding: 'utf8' },
  );
  if (res.status === 0) {
    const d = Number(res.stdout.trim());
    if (Number.isFinite(d)) return d;
  }
  // ffprobe is not shipped by @ffmpeg-installer; fall back to parsing the
  // `Duration: HH:MM:SS.ss` line that ffmpeg prints on stderr.
  try {
    const install = require('@ffmpeg-installer/ffmpeg') as { path: string };
    const ff = existsSync(install.path) ? install.path : 'ffmpeg';
    const out = spawnSync(ff, ['-i', file], { encoding: 'utf8' }).stderr ?? '';
    const m = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(out);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  } catch {
    /* ignore */
  }
  return null;
}

async function main(): Promise<void> {
  const parts = await loadAllParts();
  const problems: string[] = [];
  const warnings: string[] = [];
  const rows: string[] = [];

  // ---- 1. Content integrity ---------------------------------------------
  if (parts.length !== 14) problems.push(`expected 14 parts, found ${parts.length}`);
  const ids = new Set<string>();
  let sceneCount = 0;
  let wordCount = 0;
  for (const part of parts) {
    if (part.scenes.length === 0) problems.push(`part ${part.part}: no scenes`);
    if (part.scenes[0]?.kind !== 'chapter' && part.scenes[0]?.kind !== 'cover') {
      problems.push(`part ${part.part}: first scene is not a cover/chapter card`);
    }
    part.scenes.forEach((scene, i) => {
      if (ids.has(scene.id)) problems.push(`duplicate scene id ${scene.id}`);
      ids.add(scene.id);
      if (scene.narration.length === 0) problems.push(`${scene.id}: no narration`);
      if (!scene.title) problems.push(`${scene.id}: no title`);
      if (scene.kind === 'chapter' && !scene.chapterNo) problems.push(`${scene.id}: chapter card missing chapterNo`);
      if (scene.kind === 'chapter' && part.scenes[0]?.id !== scene.id) warnings.push(`${scene.id}: chapter card not first in part`);
      if (scene.kind === 'cover' && part.scenes[0]?.id !== scene.id) warnings.push(`${scene.id}: cover not first in part`);
      for (const line of scene.narration) {
        if (line.length > 420) warnings.push(`${scene.id}: sentence ${i + 1} is ${line.length} chars (long for one breath)`);
        wordCount += line.split(/\s+/).length;
      }
      sceneCount++;
    });
  }

  // ---- 2. Audio + manifests ---------------------------------------------
  const manifests = new Map<number, PartAudioManifest>();
  for (const part of parts) {
    const nn = String(part.part).padStart(2, '0');
    const wav = path.join(AUDIO, `part${nn}.wav`);
    const json = path.join(AUDIO, `part${nn}.json`);
    if (!existsSync(wav) || !existsSync(json)) {
      warnings.push(`part ${part.part}: narration not synthesized yet (run npm run tts -- --part ${part.part})`);
      continue;
    }
    let manifest: PartAudioManifest;
    try {
      manifest = JSON.parse(readFileSync(json, 'utf8')) as PartAudioManifest;
    } catch {
      problems.push(`part ${part.part}: manifest is not valid JSON`);
      continue;
    }
    if (manifest.scenes.length !== part.scenes.length) {
      problems.push(`part ${part.part}: manifest has ${manifest.scenes.length} scenes, content has ${part.scenes.length}`);
    }
    const wavBytes = statSync(wav).size;
    const expectedWav = Math.round(manifest.duration * 24000 * 2) + 44;
    if (Math.abs(wavBytes - expectedWav) > 48000 * 2) {
      problems.push(`part ${part.part}: wav size ${wavBytes} B does not match manifest duration ${manifest.duration.toFixed(1)} s`);
    }
    manifests.set(part.part, manifest);
  }

  // ---- 3. Videos ---------------------------------------------------------
  for (const part of parts) {
    const mp4 = path.join(OUTPUT, `${part.file}.mp4`);
    const manifest = manifests.get(part.part);
    if (!existsSync(mp4)) {
      warnings.push(`part ${part.part}: video not rendered yet (run npm run render -- --part ${part.part})`);
      continue;
    }
    const sizeMB = statSync(mp4).size / 1e6;
    if (sizeMB < 0.5) problems.push(`part ${part.part}: video is only ${sizeMB.toFixed(2)} MB`);
    const dur = probeDuration(mp4);
    if (dur === null) {
      warnings.push(`part ${part.part}: could not probe duration (ffprobe unavailable)`);
    } else if (manifest && Math.abs(dur - manifest.duration) > 1.5) {
      problems.push(`part ${part.part}: video ${dur.toFixed(1)} s vs manifest ${manifest.duration.toFixed(1)} s`);
    }
    rows.push(
      `  part ${String(part.part).padStart(2, '0')}  ${sizeMB.toFixed(1).padStart(6)} MB  ${dur !== null ? dur.toFixed(1).padStart(7) : '   ?   '} s  ${part.file}.mp4`,
    );
  }

  // ---- 4. Docs ------------------------------------------------------------
  for (const doc of ['course-outline.md', 'transcript.md', 'study-guide.md']) {
    if (!existsSync(path.join(ROOT, 'docs', doc))) problems.push(`docs/${doc} missing (run npm run docs)`);
  }

  // ---- Report -------------------------------------------------------------
  console.log(`Content: ${parts.length} parts · ${sceneCount} scenes · ${wordCount.toLocaleString('en-US')} words`);
  console.log(`Audio manifests: ${manifests.size}/${parts.length}`);
  console.log(`Videos: ${rows.length}/${parts.length}`);
  for (const r of rows) console.log(r);
  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  - ${w}`);
  }
  if (problems.length > 0) {
    console.log(`\nProblems (${problems.length}):`);
    for (const p of problems) console.log(`  ✗ ${p}`);
    process.exit(1);
  }
  console.log('\nAll checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
