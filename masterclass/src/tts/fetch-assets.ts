/**
 * Fetches the Kokoro-82M narration assets into `.cache/kokoro/`.
 *
 * The model and voice packs total ~103 MB and are deliberately NOT committed
 * to Git. Both are pulled from public npm tarballs, so no GitHub release
 * download or Hugging Face TLS access is required:
 *
 *   - model:  `kokoro-q8-shards@1.0.0` → kokoro-q8.part{0..5}.bin
 *             (q8 export of hexgrad/Kokoro-82M, Apache-2.0) — the six shards
 *             are concatenated back into `model_quantized.onnx`.
 *             sha256 of the joined file:
 *             fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478
 *   - voices: `kokoro-js@1.2.1` → package/voices/*.bin (28 packs)
 *
 * Usage:  npx tsx src/tts/fetch-assets.ts
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CACHE = path.join(ROOT, '.cache/kokoro');
const VOICES = path.join(CACHE, 'voices');
const TMP = path.join(ROOT, '.cache/tmp-assets');

const MODEL_PKG = { name: 'kokoro-q8-shards', version: '1.0.0', shards: 6 };
const VOICES_PKG = { name: 'kokoro-js', version: '1.2.1' };
const MODEL_SHA256 = 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478';

function tarballUrl(pkg: { name: string; version: string }): string {
  return `https://registry.npmjs.org/${pkg.name}/-/${pkg.name}-${pkg.version}.tgz`;
}

function download(pkg: { name: string; version: string }): string {
  mkdirSync(TMP, { recursive: true });
  const file = path.join(TMP, `${pkg.name}-${pkg.version}.tgz`);
  console.log(`  fetching ${tarballUrl(pkg)}`);
  execFileSync('curl', ['-sSL', '--fail', '-o', file, tarballUrl(pkg)], { stdio: 'inherit' });
  return file;
}

function extract(tgz: string, dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['xzf', tgz, '-C', dir], { stdio: 'inherit' });
}

async function main(): Promise<void> {
  mkdirSync(VOICES, { recursive: true });

  // ---- 1. Model (6 shards → one ONNX file) ------------------------------
  const modelPath = path.join(CACHE, 'model_quantized.onnx');
  if (existsSync(modelPath) && statSync(modelPath).size > 10_000_000) {
    console.log(`model present: ${path.relative(ROOT, modelPath)} (${(statSync(modelPath).size / 1e6).toFixed(1)} MB)`);
  } else {
    console.log(`Fetching model from ${MODEL_PKG.name}@${MODEL_PKG.version}`);
    const tgz = download(MODEL_PKG);
    const dir = path.join(TMP, 'model');
    extract(tgz, dir);
    const pkgDir = path.join(dir, 'package');
    const chunks: Buffer[] = [];
    for (let i = 0; i < MODEL_PKG.shards; i++) {
      const shard = path.join(pkgDir, `kokoro-q8.part${i}.bin`);
      if (!existsSync(shard)) throw new Error(`Missing shard ${shard}`);
      chunks.push(readFileSync(shard));
    }
    const joined = Buffer.concat(chunks);
    const sha = createHash('sha256').update(joined).digest('hex');
    if (sha !== MODEL_SHA256) throw new Error(`Model sha256 mismatch: ${sha}`);
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(modelPath, joined);
    console.log(`  model: ${(joined.length / 1e6).toFixed(1)} MB, sha256 verified → .cache/kokoro/model_quantized.onnx`);
  }

  // ---- 2. Voices --------------------------------------------------------
  const existing = existsSync(VOICES) ? readdirSync(VOICES).filter((n) => n.endsWith('.bin')) : [];
  if (existing.length >= 16) {
    console.log(`voices present: ${existing.length} voice packs`);
  } else {
    console.log(`Fetching voices from ${VOICES_PKG.name}@${VOICES_PKG.version}`);
    const tgz = download(VOICES_PKG);
    const dir = path.join(TMP, 'voices');
    extract(tgz, dir);
    mkdirSync(VOICES, { recursive: true });
    let moved = 0;
    const walk = (d: string): void => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.bin')) {
          writeFileSync(path.join(VOICES, entry.name), readFileSync(full));
          moved++;
        }
      }
    };
    walk(dir);
    console.log(`  voices: ${moved} packs → .cache/kokoro/voices/`);
  }

  writeFileSync(
    path.join(CACHE, 'SOURCES.txt'),
    [
      'Kokoro-82M narration assets (not committed; fetched by src/tts/fetch-assets.ts)',
      `model:  ${tarballUrl(MODEL_PKG)} (6 shards, sha256 ${MODEL_SHA256})`,
      `voices: ${tarballUrl(VOICES_PKG)} (package/voices/*.bin)`,
      'Model: hexgrad/Kokoro-82M (Apache-2.0), q8 ONNX export via onnx-community.',
      '',
    ].join('\n'),
  );
  rmSync(TMP, { recursive: true, force: true });
  console.log('Assets ready in .cache/kokoro/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
