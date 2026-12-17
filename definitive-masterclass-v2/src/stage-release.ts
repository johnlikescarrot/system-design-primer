/**
 * Stages the verified complete film for release publication.
 *
 * This sandbox cannot reach GitHub's release-upload host
 * (`uploads.github.com` — direct `gh release upload` fails with EOF), so,
 * following the v1 course's proven pattern
 * (`../system-design-course/src/stage-release.ts`), the film is split into
 * 40 MB parts and uploaded as content-addressed Git blobs through the
 * regular Git Data API (`api.github.com`, which is reachable). No binary
 * part is committed or attached to a Git ref. Pushing the resulting
 * `out/publish-request.json` triggers
 * `.github/workflows/publish-definitive-edition-v2.yml`, whose runner
 * reconstructs the exact bytes, verifies every part and the full SHA-256,
 * preserves the previous canonical asset as a backup, and uploads the
 * film (replacing `system-design-masterclass.mp4` in the v1 release) plus
 * its companion files.
 *
 * Run AFTER `npm run verify -- out/system-design-masterclass-definitive.mp4 --write`.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(ROOT, 'out');
const FILM = resolve(OUT, 'system-design-masterclass-definitive.mp4');
const TAG = 'system-design-masterclass-v1-8bc64717';
const ASSET_NAME = 'system-design-masterclass.mp4';
const PART_BYTES = 40_000_000;

function sha256File(path: string): string {
  const h = createHash('sha256');
  const buf = Buffer.alloc(1024 * 1024);
  const fd = openSync(path, 'r');
  try {
    let n: number;
    while ((n = readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally { closeSync(fd); }
  return h.digest('hex');
}

function gh(args: string[], input?: string): string {
  return execFileSync('gh', args, { encoding: 'utf8', input, maxBuffer: 64 * 1024 * 1024 });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main(): Promise<void> {
  const verification = JSON.parse(readFileSync(resolve(OUT, 'verification.json'), 'utf8'));
  const entry = verification.files?.find((f: any) => String(f.file).endsWith('system-design-masterclass-definitive.mp4'));
  if (!entry?.passed) throw new Error('verification.json does not show a PASS for the complete film — run npm run verify first');
  const bytes = statSync(FILM).size;
  if (bytes !== entry.bytes) throw new Error(`film bytes ${bytes} != verified bytes ${entry.bytes}; re-verify`);
  const sha256 = sha256File(FILM);
  console.log(`complete film: ${bytes} bytes sha256=${sha256}`);

  const repo = JSON.parse(gh(['repo', 'view', '--json', 'nameWithOwner'])).nameWithOwner as string;
  const cachePath = resolve(OUT, 'staging-cache.json');
  const cache: Record<string, string> = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
  const data = readFileSync(FILM);
  const parts: Array<{ sha: string; bytes: number }> = [];
  const tmpJson = resolve(OUT, '.release-part.json');

  for (let off = 0, idx = 0; off < data.length; off += PART_BYTES, idx++) {
    const chunk = data.subarray(off, Math.min(off + PART_BYTES, data.length));
    const partSha256 = createHash('sha256').update(chunk).digest('hex');
    const expectedGitSha = createHash('sha1').update(`blob ${chunk.length}\0`).update(chunk).digest('hex');
    const key = `${repo}:${partSha256}`;
    let gitSha = cache[key];
    if (!gitSha) {
      writeFileSync(tmpJson, JSON.stringify({ content: chunk.toString('base64'), encoding: 'base64' }));
      try {
        for (let attempt = 1; attempt <= 5; attempt++) {
          try {
            const resp = JSON.parse(gh(['api', '--method', 'POST', `repos/${repo}/git/blobs`, '--input', tmpJson]));
            gitSha = resp.sha;
            if (gitSha !== expectedGitSha) throw new Error(`blob sha mismatch: ${gitSha} != ${expectedGitSha}`);
            break;
          } catch (err) {
            if (attempt === 5 || !/HTTP (?:429|5\d\d)|EOF|connection reset|timed?\s*out/i.test(String(err))) throw err;
            console.warn(`transient staging failure (attempt ${attempt}/5), retrying…`);
            await sleep(attempt * 3000);
          }
        }
      } finally { rmSync(tmpJson, { force: true }); }
      cache[key] = gitSha!;
      writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n');
    }
    parts.push({ sha: gitSha!, bytes: chunk.length });
    console.log(`staged part ${idx + 1}/${Math.ceil(data.length / PART_BYTES)}: ${chunk.length} bytes (${gitSha})`);
  }

  const request = {
    state: 'publish',
    format: 'github-git-blobs-v1',
    tag: TAG,
    assetName: ASSET_NAME,
    backupAssetName: 'system-design-masterclass-predefinitive-v2-backup.mp4',
    sha256,
    bytes,
    parts,
    companions: ['captions.srt', 'captions.vtt', 'chapters.json', 'chapters.txt', 'transcript.md', 'study-guide.md', 'verification.json', 'SHA256SUMS', 'RELEASE-NOTES.md'],
  };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(resolve(OUT, 'publish-request.json'), JSON.stringify(request, null, 2) + '\n');

  // SHA256SUMS for the film + companions.
  const lines: string[] = [`${sha256}  ${ASSET_NAME}`];
  for (const name of request.companions) {
    if (name === 'SHA256SUMS') continue;
    const p = resolve(OUT, name);
    if (existsSync(p)) lines.push(`${sha256File(p)}  ${name}`);
  }
  writeFileSync(resolve(OUT, 'SHA256SUMS'), lines.join('\n') + '\n');
  console.log(`wrote out/publish-request.json (${parts.length} parts) and out/SHA256SUMS`);
  console.log('Next: npm run guide (already run), commit + push publish-request.json to trigger the publisher workflow.');
}

await main();
