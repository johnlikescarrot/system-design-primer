import { createCanvas, loadImage } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type Scene = {
  index: number; section: string; title: string; bullets: string[]; takeaway: string;
  presenterNote: string; flow?: string[]; start: number; duration: number;
};
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(root, '../..');
const story = JSON.parse(await readFile(resolve(root, 'storyboard.json'), 'utf8')) as Scene[];
const width = 1280, height = 720;
const frameDir = resolve(root, 'renders/frames');
const output = resolve(root, 'system-design-masterclass.mp4');
const bundledFfmpeg = resolve(repo, 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
const bundledFfprobe = resolve(repo, 'node_modules/@ffprobe-installer/linux-x64/ffprobe');
const ffmpeg = existsSync(bundledFfmpeg) ? bundledFfmpeg : 'ffmpeg';
const ffprobe = existsSync(bundledFfprobe) ? bundledFfprobe : 'ffprobe';
await rm(frameDir, { recursive: true, force: true });
await mkdir(frameDir, { recursive: true });

const accents = ['#6ee7c8', '#80a9ff', '#ffc777'];
const hex = (v: string) => ({ r: parseInt(v.slice(1, 3), 16), g: parseInt(v.slice(3, 5), 16), b: parseInt(v.slice(5, 7), 16) });
function rounded(ctx: any, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
function lines(ctx: any, text: string, maxWidth: number): string[] {
  const result: string[] = [];
  let current = '';
  for (const word of text.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) { result.push(current); current = word; }
    else current = next;
  }
  if (current) result.push(current);
  return result;
}
function drawText(ctx: any, text: string, x: number, y: number, maxWidth: number, lineHeight: number, color: string, font: string, maxLines = 99): number {
  ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'top';
  const wrapped = lines(ctx, text, maxWidth).slice(0, maxLines);
  if (wrapped.length && lines(ctx, text, maxWidth).length > maxLines) wrapped[maxLines - 1] = wrapped[maxLines - 1].replace(/[ ,.;:!?-]*$/, '…');
  wrapped.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight, maxWidth));
  return wrapped.length * lineHeight;
}

function render(scene: Scene) {
  const canvas = createCanvas(width, height); const ctx = canvas.getContext('2d');
  const accent = accents[(scene.index - 1) % accents.length]; const a = hex(accent);
  const bg = ctx.createLinearGradient(0, 0, width, height); bg.addColorStop(0, '#08111e'); bg.addColorStop(.58, '#0a1423'); bg.addColorStop(1, '#101c2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(1040, 310, 20, 1040, 310, 480); glow.addColorStop(0, `rgba(${a.r},${a.g},${a.b},.10)`); glow.addColorStop(1, 'rgba(20,35,55,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(61, 46, 5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowColor = accent; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(61, 46, 3, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.font = '700 12px Arial'; ctx.fillStyle = '#d9e3f2'; ctx.textBaseline = 'middle'; ctx.fillText('SYSTEM DESIGN / FIELD GUIDE', 77, 46);
  ctx.font = '700 11px Arial'; ctx.fillStyle = accent; ctx.textAlign = 'right'; ctx.fillText(scene.section.toUpperCase(), 1222, 46); ctx.textAlign = 'left';

  const left = 56, rightStart = 840, rightWidth = 384;
  ctx.font = '800 13px Arial'; ctx.fillStyle = accent; ctx.fillText(`${String(scene.index).padStart(2, '0')}  —  ${scene.section.toUpperCase()}`, left, 103);
  const titleY = 132;
  const titleHeight = drawText(ctx, scene.title, left, titleY, 730, 47, '#f4f7fb', '700 39px Arial', 2);
  let y = titleY + titleHeight + 13;
  const maxBody = scene.bullets.length >= 5 ? 18 : 19;
  const bodyLine = maxBody + 7;
  for (const bullet of scene.bullets) {
    ctx.fillStyle = accent; ctx.beginPath(); ctx.roundRect(left + 1, y + 7, 7, 7, 2); ctx.fill();
    const h = drawText(ctx, bullet, left + 20, y, 690, bodyLine, '#c6d1df', `400 ${maxBody}px Arial`, 2);
    y += Math.max(bodyLine, h) + (scene.bullets.length >= 5 ? 5 : 8);
  }
  const ruleY = Math.min(Math.max(y + 4, 510), 566);
  rounded(ctx, left, ruleY, 730, 66, 8, 'rgba(16,29,47,.92)', '#34435a');
  ctx.fillStyle = accent; ctx.fillRect(left, ruleY + 1, 3, 64);
  ctx.font = '800 9px Arial'; ctx.fillStyle = accent; ctx.textBaseline = 'top'; ctx.fillText('DESIGN RULE', left + 16, ruleY + 13);
  drawText(ctx, scene.takeaway, left + 112, ruleY + 11, 596, 20, '#f2f5fa', '600 15px Arial', 2);

  const cardY = 184, cardH = 350;
  rounded(ctx, rightStart, cardY, rightWidth, cardH, 14, 'rgba(17,29,48,.96)', '#2a3b53');
  ctx.fillStyle = accent; ctx.fillRect(rightStart + 24, cardY, rightWidth - 48, 2);
  ctx.font = '800 10px Arial'; ctx.fillStyle = '#8798af'; ctx.textBaseline = 'top'; ctx.fillText(scene.flow?.length ? 'SYSTEM PATH' : 'DESIGN LENS', rightStart + 23, cardY + 20);
  if (scene.flow?.length) {
    const count = scene.flow.length, stepH = Math.min(50, count > 4 ? 41 : 49), gap = count > 4 ? 9 : 14;
    const total = count * stepH + (count - 1) * gap; let fy = cardY + (cardH - total) / 2 - 3;
    for (let i = 0; i < count; i++) {
      rounded(ctx, rightStart + 27, fy, rightWidth - 54, stepH, 8, '#142238', '#34435a');
      ctx.font = '800 10px Arial'; ctx.fillStyle = accent; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1).padStart(2, '0'), rightStart + 42, fy + stepH / 2);
      ctx.font = '600 15px Arial'; ctx.fillStyle = '#e5ebf5'; ctx.fillText(scene.flow[i], rightStart + 77, fy + stepH / 2, rightWidth - 125);
      fy += stepH;
      if (i < count - 1) { ctx.font = '600 15px Arial'; ctx.fillStyle = accent; ctx.textAlign = 'center'; ctx.fillText('↓', rightStart + rightWidth / 2, fy + gap / 2); ctx.textAlign = 'left'; fy += gap; }
    }
  } else {
    const labels = [['Workload', '#6ee7c8'], ['Data & state', '#80a9ff'], ['Failure & recovery', '#ffc777']];
    let ly = cardY + 92;
    for (const [label, color] of labels) {
      rounded(ctx, rightStart + 24, ly, rightWidth - 48, 55, 9, '#111f33', '#293950');
      const cc = hex(color); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(rightStart + 46, ly + 27, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.font = '600 17px Arial'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#d7e0eb'; ctx.fillText(label, rightStart + 63, ly + 27);
      ly += 68;
    }
  }
  ctx.font = '400 11px Arial'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#8292a8'; ctx.fillText(scene.flow?.length ? 'Follow the data, not the boxes' : 'Make the trade-off explicit', rightStart + 23, cardY + cardH - 17);

  ctx.strokeStyle = 'rgba(91,111,139,.23)'; ctx.beginPath(); ctx.moveTo(56, 646); ctx.lineTo(1224, 646); ctx.stroke();
  ctx.font = '700 9px Arial'; ctx.fillStyle = '#74839a'; ctx.textBaseline = 'middle'; ctx.fillText('THE SYSTEM DESIGN PRIMER  ·  VISUAL MASTERCLASS', 56, 666);
  ctx.textAlign = 'right'; ctx.fillText(`${String(scene.index).padStart(2, '0')} / ${String(story.length).padStart(2, '0')}`, 1224, 666); ctx.textAlign = 'left';
  ctx.fillStyle = '#1c2b3d'; ctx.fillRect(0, 717, width, 3); ctx.fillStyle = accent; ctx.fillRect(0, 717, width * scene.index / story.length, 3);
  return canvas.toBuffer('image/png');
}

const paths: string[] = [];
for (const scene of story) {
  const path = resolve(frameDir, `scene-${String(scene.index).padStart(3, '0')}.png`);
  await writeFile(path, render(scene)); paths.push(path);
}

// Generate short, deterministic dissolve frames between the designed cards.
// This keeps rendering independent of browser availability and old FFmpeg filter sets.
const fadeFrameCount = 8;
const fadeSeconds = fadeFrameCount / 24;
const concatLines: string[] = ['ffconcat version 1.0'];
for (let i = 0; i < story.length; i++) {
  concatLines.push(`file '${paths[i]}'`);
  concatLines.push(`duration ${(story[i].duration - (i < story.length - 1 ? fadeSeconds : 0)).toFixed(6)}`);
  if (i < story.length - 1) {
    const from = await loadImage(paths[i]); const to = await loadImage(paths[i + 1]);
    for (let f = 0; f < fadeFrameCount; f++) {
      const blend = createCanvas(width, height); const bctx = blend.getContext('2d');
      bctx.drawImage(from, 0, 0, width, height); bctx.globalAlpha = (f + 1) / (fadeFrameCount + 1); bctx.drawImage(to, 0, 0, width, height); bctx.globalAlpha = 1;
      const transitionPath = resolve(frameDir, `transition-${String(i + 1).padStart(3, '0')}-${String(f + 1).padStart(2, '0')}.png`);
      await writeFile(transitionPath, blend.toBuffer('image/png'));
      concatLines.push(`file '${transitionPath}'`); concatLines.push(`duration ${(1 / 24).toFixed(6)}`);
    }
  }
}
// The concat demuxer uses the following packet to anchor the final image's duration.
concatLines.push(`file '${paths[paths.length - 1]}'`);
const manifest = resolve(root, 'renders/slides.ffconcat');
await writeFile(manifest, `${concatLines.join('\n')}\n`);
const total = story.reduce((sum, s) => sum + s.duration, 0);
const args: string[] = ['-hide_banner', '-y', '-f', 'concat', '-safe', '0', '-i', manifest, '-vsync', 'vfr', '-r', '24', '-vf', 'tpad=stop_mode=clone:stop_duration=0.333333', '-t', String(total), '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output];
console.log(`Encoding ${story.length} designed scenes + ${fadeFrameCount * (story.length - 1)} dissolve frames · ${total}s · 24 fps`);
const proc = spawn(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; proc.stderr.setEncoding('utf8'); proc.stderr.on('data', (chunk) => { stderr += chunk; if (stderr.length > 8000) stderr = stderr.slice(-8000); });
const code: number = await new Promise((resolveCode, reject) => { proc.on('error', reject); proc.on('close', resolveCode); });
if (code !== 0) throw new Error(`FFmpeg exited ${code}:\n${stderr}`);
const probe = spawn(ffprobe, ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', output], { stdio: ['ignore', 'pipe', 'pipe'] });
let probeOut = '', probeErr = ''; probe.stdout.setEncoding('utf8'); probe.stderr.setEncoding('utf8'); probe.stdout.on('data', (x) => probeOut += x); probe.stderr.on('data', (x) => probeErr += x);
const probeCode: number = await new Promise((resolveCode, reject) => { probe.on('error', reject); probe.on('close', resolveCode); });
if (probeCode !== 0) throw new Error(`ffprobe failed: ${probeErr}`);
console.log(`Rendered ${output}\n${probeOut.trim()}`);
