/**
 * Stages the rendered master for checksum-gated publication.
 *
 * The release asset host is not reachable from the production sandbox, so the
 * film is staged as content-addressed Git blobs (the Git Data API is the one
 * binary transport that works here). `scripts/publish_release.py` on a GitHub
 * runner reconstructs the exact bytes, rechecks every part and the complete
 * SHA-256, confirms `out/verification.json`, and only then uploads the asset.
 *
 * No binary part is committed to a branch or attached to a Git ref; blob
 * objects unreferenced by a commit are the transport, the release is storage.
 *
 * Usage: tsx src/stage-release.ts [--film out/system-design-masterclass.mp4]
 */
import { createHash } from 'node:crypto';
import { open, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PART_BYTES = 40_000_000;
const MAX_PARTS = 64;

function gh(args: string[], input?: string): string {
  return execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...(input ? { input } : {}) });
}

async function stage(film: string, requestPath: string, cachePath: string) {
  const verification = JSON.parse(await readFile(resolve(ROOT, 'out/verification.json'), 'utf8'));
  if (verification.passed !== true) throw new Error('out/verification.json has not passed; run `npm run verify` first');
  const repo = gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner']).trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`unexpected repository ${repo}`);
  const cache: Record<string, string> = await readFile(cachePath, 'utf8').then(JSON.parse).catch(() => ({}));
  const parts: { sha: string; bytes: number }[] = [];
  const digest = createHash('sha256');
  const file = await open(film, 'r');
  let total = 0;
  try {
    while (true) {
      const buffer = Buffer.alloc(PART_BYTES);
      const { bytesRead } = await file.read(buffer, 0, buffer.length, null);
      if (!bytesRead) break;
      const bytes = buffer.subarray(0, bytesRead);
      const partSha256 = createHash('sha256').update(bytes).digest('hex');
      const key = `${repo}:${partSha256}`;
      const expected = createHash('sha1').update(`blob ${bytesRead}\0`).update(bytes).digest('hex');
      let sha = cache[key];
      digest.update(bytes);
      total += bytesRead;
      if (!sha) {
        const input = resolve(ROOT, '.cache/release-part.json');
        await mkdir(dirname(input), { recursive: true });
        await writeFile(input, JSON.stringify({ content: bytes.toString('base64'), encoding: 'base64' }));
        try {
          for (let attempt = 1; attempt <= 5; attempt++) {
            try {
              const response = JSON.parse(gh(['api', '--method', 'POST', `repos/${repo}/git/blobs`, '--input', input]));
              sha = response.sha;
              if (sha !== expected) throw new Error(`blob sha mismatch ${sha} != ${expected}`);
              break;
            } catch (error) {
              if (attempt === 5 || !/HTTP (?:429|5\d\d)|EOF|connection reset|timed?\s*out/i.test(String(error))) throw error;
              console.warn(`transient staging failure; retry ${attempt}/4 for part ${parts.length + 1}`);
              await new Promise((r) => setTimeout(r, attempt * 2000));
            }
          }
          cache[key] = sha!;
          await writeFile(cachePath, JSON.stringify(cache, null, 2) + '\n');
        } finally {
          await rm(input, { force: true });
        }
      }
      if (!sha || sha !== expected) throw new Error(`invalid staged part ${parts.length + 1}`);
      parts.push({ sha, bytes: bytesRead });
      if (parts.length > MAX_PARTS) throw new Error(`artifact needs more than ${MAX_PARTS} parts`);
      console.log(`staged part ${parts.length}: ${(bytesRead / 1e6).toFixed(2)} MB (${sha})`);
    }
  } finally {
    await file.close();
  }
  const sha256 = digest.digest('hex');
  if (total !== verification.bytes || sha256 !== verification.sha256) {
    throw new Error(`film does not match out/verification.json (${total} B ${sha256})`);
  }
  await writeFile(
    requestPath,
    JSON.stringify({ state: 'publish', format: 'github-git-blobs-v1', sha256, bytes: total, parts }, null, 2) + '\n',
  );
  console.log(`staged ${parts.length} parts, ${(total / 1e6).toFixed(1)} MB, sha256 ${sha256}`);
  console.log('commit and push release/publish-request.json to trigger the checksum-gated publisher');
}

const filmIdx = process.argv.indexOf('--film');
const film = resolve(ROOT, filmIdx >= 0 ? process.argv[filmIdx + 1] : 'out/system-design-masterclass.mp4');
await stage(
  film,
  resolve(ROOT, 'release/publish-request.json'),
  resolve(ROOT, '.cache/release-staging.json'),
);
