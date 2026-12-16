/**
 * Static preview generator: renders representative frames for QA of layout,
 * typography and diagram placement without encoding video.
 *
 *   npx tsx src/render/preview.ts [--part 3] [--scene 12] [--out dir]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { registerFonts } from './theme.js';
import { getFrameCanvas } from './draw.js';
import { previewScene, renderSceneAt } from './scene.js';
import { loadAllParts } from '../content/index.js';
import type { Scene, SentenceTiming } from '../content/types.js';

function faSentences(scene: Scene): SentenceTiming[] {
  let cursor = 0.45;
  return scene.narration.map((text, index) => {
    const dur = Math.max(2.4, text.split(/\s+/).length / 2.65 + 0.55);
    const s = { index, start: cursor, end: cursor + dur, text };
    cursor += dur + 0.28;
    return s;
  });
}

async function main(): Promise<void> {
  registerFonts();
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const outDir = path.resolve(get('--out') ?? '.cache/preview');
  mkdirSync(outDir, { recursive: true });
  const parts = await loadAllParts();
  const wantPart = get('--part') ? Number(get('--part')) : undefined;
  const wantScene = get('--scene') ? Number(get('--scene')) : undefined;
  const { canvas, ctx } = getFrameCanvas();

  let count = 0;
  for (const part of parts) {
    if (wantPart && part.part !== wantPart) continue;
    let start = 0;
    const durations = part.scenes.map((sc) => {
      const sents = faSentences(sc);
      const d = sents[sents.length - 1]!.end + 1.2;
      const entry = { sc, sents, d, start };
      start += d;
      return entry;
    });
    const total = start;
    durations.forEach(({ sc, sents, d, start: st }, idx) => {
      if (wantScene !== undefined && idx !== wantScene) return;
      const input = { scene: sc, sceneIndex: idx, sceneCount: part.scenes.length, partNo: part.part, partTotal: parts.length, start: st, duration: d, sentences: sents, preview: true };
      // two frames per scene: early (entrance) and settled
      const times = [Math.min(d * 0.45, sents[0]!.start + 2.2), Math.max(d - 1.5, d * 0.8)];
      times.forEach((tt, ti) => {
        if (ti === 0) previewScene(ctx, input, tt, total);
        else renderSceneAt(ctx, input, tt, st + tt, total);
        const file = path.join(outDir, `p${part.part}-s${String(idx).padStart(2, '0')}-${sc.id}-${ti}.png`);
        writeFileSync(file, canvas.toBuffer('image/png'));
        count++;
      });
    });
  }
  console.log(`Wrote ${count} preview frames to ${outDir}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
