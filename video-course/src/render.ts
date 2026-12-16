import { copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { scenes } from './course/index.js';
import { captions, type Timing } from './captions.js';
import { audioDir, compositionsDir, ffmpeg, framesDir, nodeModules, outputDir, workDir } from './paths.js';

const run = (command: string, args: string[], label: string) => new Promise<void>((resolve, reject) => {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let tail = '';
  const consume = (chunk: Buffer) => { const text = chunk.toString(); tail = (tail + text).slice(-10000); process.stderr.write(text); };
  child.stdout.on('data', consume); child.stderr.on('data', consume); child.on('error', reject); child.on('close', code => code === 0 ? resolve() : reject(new Error(`${label} exited ${code}: ${tail}`)));
});

async function browserPath() {
  const libs = path.join(workDir, 'chromium-libs');
  if (!existsSync(libs)) {
    await mkdir(libs, { recursive: true });
    const archive = brotliDecompressSync(await readFile(path.join(nodeModules, '@sparticuz/chromium/bin/al2023.tar.br')));
    const tar = path.join(workDir, 'chromium-libs.tar'); await writeFile(tar, archive); await run('tar', ['-xf', tar, '-C', libs, '--strip-components=1'], 'extract Chromium libraries');
  }
  process.env.LD_LIBRARY_PATH = [libs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  return chromium.executablePath();
}

await mkdir(framesDir, { recursive: true }); await mkdir(outputDir, { recursive: true });
const timings: Timing[] = JSON.parse(await readFile(path.join(workDir, 'timings.json'), 'utf8'));
const timing = new Map(timings.map(value => [value.id, value]));
const executablePath = process.env.CHROME_PATH ?? await browserPath();
const browser = await puppeteer.launch({ executablePath, args: chromium.args, headless: true, protocolTimeout: 60000 });
const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
let overflow = 0;
for (const [index, scene] of scenes.entries()) {
  const directory = path.join(framesDir, scene.id); await mkdir(directory, { recursive: true });
  const composition = path.join(compositionsDir, `${scene.id}.html`);
  const hash = createHash('sha256').update(await readFile(composition)).digest('hex');
  const hashFile = path.join(directory, 'hash.txt');
  const previous = existsSync(hashFile) ? (await readFile(hashFile, 'utf8')).trim() : '';
  await page.goto(pathToFileURL(composition).href, { waitUntil: 'load' });
  await page.evaluate(async () => { await document.fonts.ready; });
  const ready = await page.evaluate(id => Boolean((window as any).__timelines?.[id]), scene.id); if (!ready) throw new Error(`Missing HyperFrames timeline for ${scene.id}`);
  for (let frame = 0; frame < 12; frame++) {
    const output = path.join(directory, `frame-${String(frame).padStart(2, '0')}.png`);
    if (previous === hash && existsSync(output)) continue;
    await page.evaluate(({ id, time }) => { (window as any).__timelines[id].seek(time); }, { id: scene.id, time: frame / 12 });
    await page.screenshot({ path: output, type: 'png' });
  }
  await page.evaluate(id => { (window as any).__timelines[id].seek(1.2); }, scene.id);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('.body > *, .note')].map(element => ({ name: element.className, bottom: element.getBoundingClientRect().bottom, right: element.getBoundingClientRect().right })));
  for (const box of boxes) if (box.bottom > 920 || box.right > 1900) { console.error(`LAYOUT ${scene.id}: ${box.name} bottom=${box.bottom.toFixed(0)} right=${box.right.toFixed(0)}`); overflow++; }
  await writeFile(hashFile, hash);
  if ((index + 1) % 10 === 0 || index === scenes.length - 1) console.log(`Captured ${index + 1}/${scenes.length} HyperFrames scenes.`);
}
await browser.close();
if (overflow) throw new Error(`${overflow} layout overflow(s); fix before encoding.`);
await copyFile(path.join(framesDir, 'welcome', 'frame-11.png'), path.join(outputDir, 'poster.png'));

const meta = await captions(timings);
const quote = (value: string) => `'${value.replace(/'/g, "'\\''")}'`;
const visuals = ['ffconcat version 1.0'];
for (const scene of scenes) {
  const duration = timing.get(scene.id)!.duration;
  for (let frame = 0; frame < 12; frame++) visuals.push(`file ${quote(path.join(framesDir, scene.id, `frame-${String(frame).padStart(2, '0')}.png`))}`, 'duration 0.080000');
  visuals.push(`file ${quote(path.join(framesDir, scene.id, 'frame-11.png'))}`, `duration ${(duration - 0.96).toFixed(6)}`);
}
visuals.push(`file ${quote(path.join(framesDir, scenes.at(-1)!.id, 'frame-11.png'))}`);
const audio = ['ffconcat version 1.0', ...scenes.map(scene => `file ${quote(path.join(audioDir, `${scene.id}.wav`))}`)];
await writeFile(path.join(workDir, 'visuals.ffconcat'), visuals.join('\n') + '\n');
await writeFile(path.join(workDir, 'audio.ffconcat'), audio.join('\n') + '\n');
const keyframes = meta.chapters.map(chapter => chapter.start.toFixed(3)).join(',');
const ass = path.join(workDir, 'captions.ass').replace(/:/g, '\\:');
const temporary = path.join(workDir, 'system-design-field-manual.mp4');
const output = path.join(outputDir, 'system-design-field-manual.mp4');
await run(ffmpeg, ['-hide_banner', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(workDir, 'visuals.ffconcat'), '-f', 'concat', '-safe', '0', '-i', path.join(workDir, 'audio.ffconcat'), '-i', path.join(outputDir, 'captions.srt'), '-f', 'ffmetadata', '-i', path.join(workDir, 'chapters.ffmeta'), '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0', '-map_metadata', '3', '-vf', `fps=24,subtitles=${ass}:force_style='FontName=DejaVu Sans,FontSize=34,PrimaryColour=&H00F2F5F8,OutlineColour=&H0020120B,BackColour=&H900B1220,BorderStyle=3,Outline=2,Shadow=0,MarginV=45,Alignment=2'`, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-r', '24', '-g', '240', '-keyint_min', '48', '-sc_threshold', '0', '-force_key_frames', keyframes, '-c:a', 'aac', '-b:a', '64k', '-ar', '48000', '-ac', '1', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata:s:a:0', 'language=eng', '-movflags', '+faststart', '-t', meta.duration.toFixed(6), temporary], 'encode course');
await rename(temporary, output);
console.log(`Rendered ${output}`);
