#!/usr/bin/env -S npx tsx
/**
 * Renders PNG stills for visual QA of individual scenes at given local times.
 *   tsx src/stills.ts --scene sec-00/title --at 3,7
 *   tsx src/stills.ts --section sec-00 --every 15 --max 8
 */
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawBackground, drawChrome } from './chrome';
import { FPS, H, W, clamp, ease, prog } from './lib';
import { SECTIONS } from './sections';
import type { SceneModel } from './types';
import { pace, sceneDuration } from './schedule';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, '.stills');

function loadFonts() {
  const dir = path.join(ROOT, 'assets', 'fonts');
  const files: [string, string][] = [
    ['SpaceGrotesk_400Regular.ttf', 'Space Grotesk'],
    ['SpaceGrotesk_500Medium.ttf', 'Space Grotesk'],
    ['SpaceGrotesk_700Bold.ttf', 'Space Grotesk'],
    ['JetBrainsMono_400Regular.ttf', 'JetBrains Mono'],
    ['JetBrainsMono_500Medium.ttf', 'JetBrains Mono'],
    ['JetBrainsMono_700Bold.ttf', 'JetBrains Mono'],
  ];
  for (const [file, family] of files) GlobalFonts.registerFromPath(path.join(dir, file), family);
}

const argv = process.argv.slice(2);
const arg = (n: string, d?: string) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const dur = (s: SceneModel) => sceneDuration(s);

function main() {
  loadFonts();
  fs.mkdirSync(OUT, { recursive: true });
  const cv = createCanvas(W, H);
  const ctx = cv.getContext('2d');

  const sceneArg = arg('scene');
  const sectionArg = arg('section');
  const atArg = arg('at');
  const every = Number(arg('every', '10'));
  const max = Number(arg('max', '8'));

  // global index map
  const flat = SECTIONS.flatMap((s) => s.scenes.map((sc) => ({ sec: s, sc })));
  let runtime = 0;
  for (const s of SECTIONS) for (const sc of s.scenes) runtime += dur(sc);

  const targets: { secId: string; scene: SceneModel; times: number[]; globalIdx: number }[] = [];
  let idx = 0;
  for (const sec of SECTIONS) {
    for (const sc of sec.scenes) {
      idx++;
      const times: number[] = [];
      if (sceneArg && sceneArg !== 'true') {
        if (sceneArg === `${sec.id}/${sc.id}`) {
          (atArg ?? '1,3').split(',').map(Number).forEach((x) => times.push(Math.min(dur(sc) - 0.05, x)));
        }
      } else if (sectionArg && sectionArg !== 'true') {
        if (sectionArg === sec.id) {
          for (let tt = Math.min(every, dur(sc) * 0.5); tt < dur(sc) - 1 && times.length < 2; tt += every) times.push(tt);
          if (!times.length) times.push(dur(sc) * 0.5);
        }
      } else {
        // first still per scene of every section
        times.push(Math.min(dur(sc) * 0.62, dur(sc) - 0.4));
      }
      if (times.length) targets.push({ secId: sec.id, scene: sc, times, globalIdx: idx });
    }
  }

  const limit = Math.min(targets.length, sceneArg ? targets.length : max);
  for (let ti = 0; ti < limit; ti++) {
    const tgt = targets[ti];
    for (const tt of tgt.times) {
      const f = Math.round(tt * FPS);
      const t = f / FPS;
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      drawBackground(ctx, t, 0);
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.textBaseline = 'alphabetic';
      ctx.setLineDash([]);
      try {
        tgt.scene.draw(ctx, t, dur(tgt.scene));
      } catch (e) {
        console.error('scene error', tgt.scene.id, e);
      }
      ctx.restore();
      drawChrome(ctx, {
        section: tgt.secId === 'sec-00' ? 'Opening' : tgt.scene.section,
        index: tgt.globalIdx,
        total: flat.length,
        title: tgt.scene.title,
        clock: t,
        runtime,
        captions: pace(tgt.scene.captions, dur(tgt.scene)).caps,
        t,
        sectionT: t,
      });
      ctx.restore();
      const name = `${tgt.secId}-${tgt.scene.id}-${t.toFixed(1)}s.png`;
      fs.writeFileSync(path.join(OUT, name), cv.toBuffer('image/png'));
      console.log('wrote', name);
    }
  }
}
main();
