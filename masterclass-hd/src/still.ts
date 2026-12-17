/** Writes PNG stills at given seconds for layout QA: tsx src/still.ts 3 40 200 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { CHAPTERS } from './content.js';
import { buildTimeline, drawFrame } from './scenes.js';

const tl = buildTimeline(CHAPTERS);
mkdirSync('/tmp/sdm-stills', { recursive: true });
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
for (const s of process.argv.slice(2).map(Number)) {
  drawFrame(ctx, s, tl);
  writeFileSync(`/tmp/sdm-stills/t${s}.png`, canvas.toBuffer('image/png'));
  console.log(`/tmp/sdm-stills/t${s}.png`);
}
console.log('total seconds', tl.total, 'beats', tl.beatCount);
