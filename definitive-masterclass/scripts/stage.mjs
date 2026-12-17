#!/usr/bin/env node
/**
 * Stage the rendered master for release publication WITHOUT putting the
 * binary into a commit: the film is split into 40 MB parts, each part is
 * uploaded as an unreferenced blob through the GitHub Git Data API
 * (api.github.com — reachable from this environment), and
 * `out/publish-request.json` records the checksums. Pushing that request on
 * master triggers `.github/workflows/publish-definitive-masterclass.yml`,
 * which reconstructs the exact bytes, verifies every part and the full
 * SHA-256, and uploads the film to the release (largest asset first) with
 * `gh release upload --clobber`.
 *
 * Transport only: no binary part is ever committed or attached to a ref.
 * Adapted from system-design-course/src/stage-release.ts (same mechanism
 * that published the original 243.45 MB release asset).
 */
import { open, readFile, writeFile, mkdir, rm, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const FILM = resolve(ROOT, 'out/system-design-masterclass.mp4');
const PART_BYTES = 40_000_000;

async function ghJson(args) {
  const { stdout } = await run('gh', args, { maxBuffer: 64 * 1024 * 1024 });
  return JSON.parse(stdout);
}

async function main() {
  const filmStat = await stat(FILM);
  const manifest = JSON.parse(await readFile(resolve(ROOT, 'out/manifest.json'), 'utf8'));
  const expectedSha = manifest.sha256;
  if (!expectedSha || manifest.bytes !== filmStat.size) {
    throw new Error(`manifest mismatch: manifest.bytes=${manifest.bytes} file=${filmStat.size}`);
  }
  const repo = (await ghJson(['repo', 'view', '--json', 'nameWithOwner'])).nameWithOwner;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('bad repo: ' + repo);

  await mkdir(resolve(ROOT, '.cache'), { recursive: true });
  const cachePath = resolve(ROOT, '.cache/staging.json');
  const cache = await readFile(cachePath, 'utf8').then(JSON.parse).catch(() => ({}));

  const parts = [];
  const digest = createHash('sha256');
  const file = await open(FILM, 'r');
  let total = 0;
  try {
    while (true) {
      const buffer = Buffer.alloc(PART_BYTES);
      const { bytesRead } = await file.read(buffer, 0, buffer.length, null);
      if (!bytesRead) break;
      const bytes = buffer.subarray(0, bytesRead);
      const partSha256 = createHash('sha256').update(bytes).digest('hex');
      const key = `${repo}:${partSha256}`;
      const expectedGitSha = createHash('sha1').update(`blob ${bytesRead}\0`).update(bytes).digest('hex');
      digest.update(bytes);
      total += bytesRead;
      let sha = cache[key];
      if (!sha) {
        const input = resolve(ROOT, '.cache/staging-part.json');
        await writeFile(input, JSON.stringify({ content: bytes.toString('base64'), encoding: 'base64' }));
        try {
          for (let attempt = 1; attempt <= 5; attempt++) {
            try {
              const response = await ghJson(['api', '--method', 'POST', `repos/${repo}/git/blobs`, '--input', input]);
              sha = response.sha;
              if (sha !== expectedGitSha) throw new Error(`blob sha mismatch: ${sha} != ${expectedGitSha}`);
              break;
            } catch (error) {
              if (attempt === 5 || !/HTTP (?:429|5\d\d)|EOF|connection reset|timed?\s*out|mismatch/i.test(String(error)))
                throw error;
              console.warn(`Transient staging failure; retry ${attempt}/5 for part ${parts.length + 1}.`);
              await new Promise((r) => setTimeout(r, attempt * 2000));
            }
          }
        } finally {
          await rm(input, { force: true });
        }
      }
      if (sha !== expectedGitSha) throw new Error('cached blob sha mismatch');
      cache[key] = sha;
      await writeFile(cachePath, JSON.stringify(cache, null, 2) + '\n');
      parts.push({ sha, sha256: partSha256, bytes: bytesRead });
      console.log(`Staged part ${parts.length}: ${(bytesRead / 1e6).toFixed(2)} MB (${sha})`);
    }
  } finally {
    await file.close();
  }
  const finalSha = digest.digest('hex');
  if (total !== filmStat.size) throw new Error(`byte count mismatch ${total} != ${filmStat.size}`);
  if (finalSha !== expectedSha) throw new Error(`sha256 mismatch ${finalSha} != ${expectedSha}`);

  // Small sidecars are committed normally; record their checksums for the gate.
  const sidecars = [];
  for (const name of [
    'transcript.md', 'study-guide.md', 'source-coverage.json', 'captions.en.srt', 'captions.en.vtt',
    'chapters.json', 'chapters.txt', 'motion.json', 'verification.json', 'manifest.json',
  ]) {
    try {
      const buf = await readFile(resolve(ROOT, 'out', name));
      sidecars.push({ name, bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex') });
    } catch { /* optional */ }
  }

  const request = {
    state: 'publish',
    format: 'github-git-blobs-v1',
    tag: 'system-design-masterclass-v1-8bc64717',
    film: 'out/system-design-masterclass.mp4',
    sha256: finalSha,
    bytes: total,
    parts,
    sidecars,
    generated: new Date().toISOString(),
  };
  await writeFile(resolve(ROOT, 'out/publish-request.json'), JSON.stringify(request, null, 2) + '\n');
  console.log(`Release request prepared (${(total / 1e6).toFixed(1)} MB in ${parts.length} parts, sha256 ${finalSha}).`);
  console.log('Commit out/publish-request.json plus the sidecars and push to master to run the checksum-gated publisher.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
