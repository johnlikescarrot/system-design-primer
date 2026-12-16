/**
 * One-shot pipeline: fetch assets → synthesize narration → render all parts →
 * generate docs → verify. Every stage is resumable, so re-running skips work
 * that is already on disk.
 *
 *   npx tsx src/render/build-all.ts [--parts 1,2,3] [--skip-tts] [--skip-render]
 *                                   [--skip-docs] [--skip-verify] [--crf 23] [--preset veryfast]
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAllParts } from '../content/index.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUTPUT = path.join(ROOT, 'output');
const AUDIO = path.join(OUTPUT, 'audio');

function arg(flag: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : fallback;
}
function has(flag: string): boolean {
  return process.argv.includes(flag);
}

function run(script: string, args: string[]): void {
  const res = spawnSync(process.execPath, [path.join(HERE, script), ...args], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, NODE_OPTIONS: process.env.NODE_OPTIONS ?? '' },
  });
  if (res.status !== 0) throw new Error(`${script} ${args.join(' ')} failed with exit code ${res.status}`);
}

async function main(): Promise<void> {
  const parts = await loadAllParts();
  const selected = arg('--parts')
    ? new Set(arg('--parts')!.split(',').map((n) => Number(n.trim())))
    : null;
  const list = selected ? parts.filter((p) => selected.has(p.part)) : parts;
  mkdirSync(AUDIO, { recursive: true });

  // ---- 1. Assets ---------------------------------------------------------
  const model = path.join(ROOT, '.cache/kokoro/model_quantized.onnx');
  if (!existsSync(model)) {
    console.log('==> Fetching Kokoro assets');
    run('../../src/tts/fetch-assets.ts', []);
  } else {
    console.log('==> Kokoro assets present');
  }

  // ---- 2. TTS ------------------------------------------------------------
  if (!has('--skip-tts')) {
    const engine = path.join(HERE, '../tts/synthesize.ts');
    // synthesize.ts accepts --part N only; loop per part so the run is resumable
    for (const part of list) {
      const nn = String(part.part).padStart(2, '0');
      if (existsSync(path.join(AUDIO, `part${nn}.json`)) && existsSync(path.join(AUDIO, `part${nn}.wav`))) {
        console.log(`==> TTS part ${part.part}: manifest present, skipping`);
        continue;
      }
      console.log(`==> TTS part ${part.part}: ${part.title}`);
      const res = spawnSync(process.execPath, [engine, '--part', String(part.part)], { cwd: ROOT, stdio: 'inherit' });
      if (res.status !== 0) throw new Error(`TTS failed for part ${part.part}`);
    }
  }

  // ---- 3. Render ---------------------------------------------------------
  if (!has('--skip-render')) {
    const renderArgs: string[] = [];
    if (arg('--crf')) renderArgs.push('--crf', arg('--crf')!);
    if (arg('--preset')) renderArgs.push('--preset', arg('--preset')!);
    for (const part of list) {
      const out = path.join(OUTPUT, `${part.file}.mp4`);
      if (existsSync(out) && statSync(out).size > 500_000) {
        console.log(`==> render part ${part.part}: ${path.basename(out)} present, skipping`);
        continue;
      }
      console.log(`==> render part ${part.part}: ${part.title}`);
      run('render.ts', ['--part', String(part.part), ...renderArgs]);
    }
  }

  // ---- 4. Docs -----------------------------------------------------------
  if (!has('--skip-docs')) {
    console.log('==> docs');
    run('docs.ts', []);
  }

  // ---- 5. Verify + summary ------------------------------------------------
  if (!has('--skip-verify')) {
    console.log('==> verify');
    run('verify.ts', []);
  }

  // ---- 6. Build summary ---------------------------------------------------
  const lines: string[] = ['# Build summary', ''];
  let totalMB = 0;
  let totalSec = 0;
  for (const part of parts) {
    const mp4 = path.join(OUTPUT, `${part.file}.mp4`);
    const man = path.join(AUDIO, `part${String(part.part).padStart(2, '0')}.json`);
    let dur = 0;
    if (existsSync(man)) {
      try {
        dur = (JSON.parse(readFileSyncSafe(man)) as { duration: number }).duration;
      } catch {
        dur = 0;
      }
    }
    if (existsSync(mp4)) {
      const mb = statSync(mp4).size / 1e6;
      totalMB += mb;
      totalSec += dur;
      lines.push(`- [x] part ${String(part.part).padStart(2, '0')} — ${part.title} — ${mb.toFixed(1)} MB — ${dur.toFixed(0)} s — \`output/${path.basename(mp4)}\``);
    } else {
      lines.push(`- [ ] part ${String(part.part).padStart(2, '0')} — ${part.title} — not rendered`);
    }
  }
  lines.push('', `Total: ${totalMB.toFixed(1)} MB across ${list.length} rendered part(s), ${(totalSec / 60).toFixed(1)} min of narration.`, '');
  writeFileSync(path.join(OUTPUT, 'BUILD.md'), lines.join('\n'));
  console.log(`\n==> Build complete: ${totalMB.toFixed(1)} MB, ${(totalSec / 60).toFixed(1)} min → output/BUILD.md`);
  const rendered = readdirSync(OUTPUT).filter((n) => n.endsWith('.mp4')).length;
  console.log(`==> ${rendered} MP4 file(s) in output/`);
}

function readFileSyncSafe(p: string): string {
  return readFileSync(p, 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
