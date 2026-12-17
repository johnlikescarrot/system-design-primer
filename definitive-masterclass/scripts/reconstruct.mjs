#!/usr/bin/env node
/**
 * Checksum gate for the publish workflow: rebuild the staged film from its
 * Git Data API blob parts, verify every part digest, the byte count and the
 * full SHA-256 against out/publish-request.json, and verify every committed
 * sidecar. Exits non-zero on any mismatch so a corrupted or swapped payload
 * can never reach the release.
 */
import { readFile, writeFile, stat, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

async function ghJson(args) {
  const { stdout } = await run('gh', args, { maxBuffer: 256 * 1024 * 1024 });
  return JSON.parse(stdout);
}

async function main() {
  const request = JSON.parse(await readFile(resolve(ROOT, 'out/publish-request.json'), 'utf8'));
  if (request.state !== 'publish' || request.format !== 'github-git-blobs-v1')
    throw new Error('unsupported publish request');
  const repo = (await run('gh', ['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner'])).stdout.trim();
  const target = resolve(ROOT, request.film);
  const tmp = target + '.reconstruct';

  const digest = createHash('sha256');
  let total = 0;
  await writeFile(tmp, Buffer.alloc(0));
  const fh = await open(tmp, 'a');
  try {
    for (const [i, part] of request.parts.entries()) {
      const blob = await ghJson(['api', `repos/${repo}/git/blobs/${part.sha}`]);
      if (blob.encoding !== 'base64') throw new Error(`part ${i + 1}: unexpected encoding`);
      const bytes = Buffer.from(blob.content, 'base64');
      if (bytes.length !== part.bytes) throw new Error(`part ${i + 1}: size mismatch`);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      if (sha256 !== part.sha256) throw new Error(`part ${i + 1}: sha256 mismatch`);
      const gitSha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
      if (gitSha !== part.sha) throw new Error(`part ${i + 1}: git sha mismatch`);
      await fh.write(bytes);
      digest.update(bytes);
      total += bytes.length;
      console.log(`verified part ${i + 1}/${request.parts.length} (${(bytes.length / 1e6).toFixed(1)} MB)`);
    }
  } finally {
    await fh.close();
  }
  const finalSha = digest.digest('hex');
  if (total !== request.bytes) throw new Error(`total bytes mismatch ${total} != ${request.bytes}`);
  if (finalSha !== request.sha256) throw new Error(`film sha256 mismatch ${finalSha} != ${request.sha256}`);

  for (const side of request.sidecars) {
    const buf = await readFile(resolve(ROOT, 'out', side.name));
    const sha256 = createHash('sha256').update(buf).digest('hex');
    if (sha256 !== side.sha256 || buf.length !== side.bytes)
      throw new Error(`sidecar ${side.name} mismatch`);
  }
  await rm(target, { force: true });
  await (await import('node:fs/promises')).rename(tmp, target);
  const size = (await stat(target)).size;
  console.log(`VERIFIED ${request.film}: ${size} bytes, sha256 ${finalSha}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
