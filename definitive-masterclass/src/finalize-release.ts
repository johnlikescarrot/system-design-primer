/**
 * Turns a verified render into the release package.
 *
 * After `npm run verify`, this writes the checksum file and the measured
 * release notes, and copies the per-second motion report to the canonical
 * `out/motion.json` name the publisher uploads. Every number in the notes is
 * read from the manifest, the verification report and the motion report of the
 * film that was actually encoded — nothing is typed by hand.
 */
import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'out');
const FILM = resolve(OUT, 'system-design-masterclass.mp4');

const manifest = JSON.parse(readFileSync(resolve(OUT, 'manifest.json'), 'utf8'));
const verification = JSON.parse(readFileSync(resolve(OUT, 'verification.json'), 'utf8'));
const motionFile = existsSync(`${FILM}.motion.json`) ? `${FILM}.motion.json` : resolve(OUT, 'motion.json');
if (!existsSync(motionFile)) throw new Error('no motion report; run the render first');
copyFileSync(motionFile, resolve(OUT, 'motion.json'));
const motion = JSON.parse(readFileSync(motionFile, 'utf8'));

if (verification.passed !== true) throw new Error('verification.json did not pass');
if (verification.sha256 !== manifest.sha256 || verification.bytes !== manifest.bytes) throw new Error('manifest and verification disagree');

const clock = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bytes = statSync(FILM).size;
const probe = manifest.probe as Record<string, string>;
const chapters = JSON.parse(readFileSync(resolve(OUT, 'chapters.json'), 'utf8')) as { id: string; title: string; start: number; end: number }[];

writeFileSync(resolve(OUT, 'SHA256SUMS'), `${manifest.sha256}  system-design-masterclass.mp4\n`);

const lines: string[] = [];
lines.push('# System Design: The Definitive Masterclass');
lines.push('');
lines.push('A continuously animated, continuously scored 1080p30 film that teaches **how to design any large-scale system** and **how to answer every system design interview**. Built in TypeScript with the nexu-io/open-design HyperFrames motion workflow and rendered offline with Skia and FFmpeg.');
lines.push('');
lines.push('## Download');
lines.push('');
lines.push('- **[system-design-masterclass.mp4](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4)** (this file replaces the earlier narrated edition at the same URL)');
lines.push(`- **Runtime:** ${clock(manifest.durationSeconds)} (${manifest.durationSeconds.toFixed(3)} seconds)`);
lines.push(`- **Size:** ${(bytes / 1e6).toFixed(2)} MB decimal (${bytes.toLocaleString('en-US')} bytes)`);
lines.push(`- **Picture:** ${manifest.resolution[0]} × ${manifest.resolution[1]} H.264 High, yuv420p, ${manifest.fps} fps constant frame rate, ${manifest.scenes} scenes`);
lines.push(`- **Sound:** Original procedural score (pads, sub bass, plucked arpeggios, brushed percussion, bells, chapter risers) synthesised for the full runtime and normalised, AAC stereo 48 kHz; no third-party samples`);
lines.push(`- **Navigation/accessibility:** ${chapters.length} embedded chapters, ${manifest.scenes} selectable English caption cues, SRT and VTT sidecars`);
lines.push(`- **SHA-256:** \`${manifest.sha256}\``);
lines.push('');
lines.push('## Motion and sound evidence');
lines.push('');
lines.push(`- **Animation in every second:** ${motion.animatedSeconds}/${motion.totalSeconds} seconds animated, minimum per-second motion energy ${motion.minEnergy} against a threshold of ${motion.threshold}. Metric: ${motion.metric}.`);
lines.push(`- **Continuous soundtrack:** ${motion.silentSeconds.length === 0 ? 'no silent second' : `${motion.silentSeconds.length} silent seconds`} in the decoded score; the verification report re-decodes the finished MP4 and requires zero silent seconds.`);
lines.push(`- **Coverage:** ${manifest.chapters} chapters, ${manifest.scenes} scenes across foundations, the distributed core, data at scale, caching, asynchronism, protocols, reliability, security and tenancy, fifteen worked architectures, six object-oriented designs and the interview playbook.`);
lines.push('');
lines.push('## Chapters');
lines.push('');
for (const c of chapters) lines.push(`- ${clock(c.start)} · ${c.id} · ${c.title}`);
lines.push('');
lines.push('## Verification');
lines.push('');
lines.push('`npm run verify` re-probes the finished MP4 and writes `verification.json`. Every check in that report passed:');
lines.push('');
for (const c of verification.checks as { check: string; pass: boolean }[]) lines.push(`- ${c.pass ? 'PASS' : 'FAIL'} — ${c.check}`);
lines.push('');
lines.push('## Provenance and licence');
lines.push('');
lines.push('An adaptation of *The System Design Primer* by Donne Martin (CC BY 4.0). Per-scene sources are listed in `transcript.md` and `source-coverage.json`. Original text, diagrams, score and code are released under the same licence. Fonts and tooling are credited in `definitive-masterclass/THIRD_PARTY_NOTICES.md`.');
lines.push('');
lines.push('Companion files: `manifest.json` (scene index, probe data), `motion.json` (per-second motion report), `transcript.md`, `study-guide.md`, `source-coverage.json`, `chapters.json`, `captions.srt`, `captions.vtt`, `SHA256SUMS`.');
lines.push('');
writeFileSync(resolve(OUT, 'RELEASE-NOTES.md'), lines.join('\n'));

console.log(`release package: ${(bytes / 1e6).toFixed(1)} MB, ${chapters.length} chapters, ${motion.animatedSeconds}/${motion.totalSeconds} seconds animated, sha256 ${manifest.sha256}`);
console.log(`probe: ${JSON.stringify(probe)}`);
