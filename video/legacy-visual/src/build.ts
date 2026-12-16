import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import sharp from 'sharp';
import { scenes } from './scenes.js';

const ROOT = path.resolve(import.meta.dirname, '../../..');
const CACHE = path.join(ROOT, '.hyperframes-cache', 'masterclass');
const FRAMES = path.join(CACHE, 'frames');
const PREVIEW = process.argv.includes('--preview');
const PLAN = PREVIEW ? scenes.slice(0, 4) : scenes;
const OUT = PREVIEW ? path.join(CACHE, 'preview.mp4') : path.join(ROOT, 'system-design-primer-masterclass.mp4');
const FFMPEG = path.resolve(import.meta.dirname, '../node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
const W = 1280, H = 720, FPS = 30;
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

function wrap(text: string, max: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function textSvg(lines: string[], x: number, y: number, size: number, color: string, weight = 400, lineHeight = Math.round(size * 1.4)): string {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="DejaVu Sans,Arial,sans-serif" font-size="${size}" font-weight="${weight}">${lines.map((line, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lineHeight}">${esc(line)}</tspan>`).join('')}</text>`;
}
function flowSvg(flow: string, y: number): string {
  const parts = flow.split(/\s*(?:→|\||·)\s*/).map(s => s.trim()).filter(Boolean).slice(0, 5);
  if (!parts.length) return '';
  const gap = 20, left = 80, totalW = 1120;
  const itemW = Math.min(250, (totalW - gap * (parts.length - 1)) / parts.length);
  const used = itemW * parts.length + gap * (parts.length - 1);
  const start = left + (totalW - used) / 2;
  return parts.map((part, i) => {
    const x = start + i * (itemW + gap);
    const label = part.length > 26 ? `${part.slice(0, 24)}…` : part;
    const connector = i < parts.length - 1 ? `<path d="M ${x + itemW + 4} ${y + 24} L ${x + itemW + gap - 6} ${y + 24}" stroke="#4edcca" stroke-width="2"/><path d="M ${x + itemW + gap - 12} ${y + 19} L ${x + itemW + gap - 6} ${y + 24} L ${x + itemW + gap - 12} ${y + 29}" fill="none" stroke="#4edcca" stroke-width="2"/>` : '';
    return `<rect x="${x}" y="${y}" width="${itemW}" height="48" rx="12" fill="#11262e" stroke="#25515a"/><text x="${x + itemW / 2}" y="${y + 30}" fill="#d6e7e7" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" text-anchor="middle">${esc(label)}</text>${connector}`;
  }).join('');
}
function sceneSvg(i: number, total: number, chapter: string, title: string, body: string, takeaway: string | undefined, flow: string | undefined, progress: number): string {
  const titleLines = wrap(title, 36).slice(0, 2);
  const bodyLines = wrap(body, 76).slice(0, 5);
  const titleSize = title.length > 48 ? 43 : 50;
  const titleBlock = textSvg(titleLines, 82, 208, titleSize, '#f3f5f3', 650, 62);
  const bodyY = 292 + (titleLines.length - 1) * 58;
  const bodyBlock = textSvg(bodyLines, 84, bodyY, 26, '#c4d0d0', 400, 43);
  const diagramY = Math.min(542, bodyY + bodyLines.length * 43 + 30);
  const flowBlock = flow ? flowSvg(flow, diagramY) : '';
  const takeawayY = flow ? 635 : Math.min(623, bodyY + bodyLines.length * 43 + 58);
  const takeawayBlock = takeaway ? `<rect x="80" y="${takeawayY - 31}" width="4" height="40" rx="2" fill="#ffb86d"/>${textSvg(wrap(takeaway, 91).slice(0, 1), 101, takeawayY, 21, '#ffcf9c', 600, 28)}` : '';
  const barW = Math.round(1120 * progress);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1318"/><stop offset="0.58" stop-color="#101b22"/><stop offset="1" stop-color="#101522"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#153b3a" stop-opacity=".36"/><stop offset="1" stop-color="#153b3a" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="720" fill="url(#bg)"/><circle cx="1120" cy="115" r="390" fill="url(#glow)"/>
    <path d="M 980 0 L 1280 0 L 1280 420 Z" fill="#17252b" opacity=".55"/><path d="M 0 645 L 335 720 L 0 720 Z" fill="#142128" opacity=".5"/>
    <g opacity=".12" stroke="#7c9b9c" stroke-width="1"><path d="M0 120H1280M0 600H1280"/><path d="M80 0V720M1200 0V720"/></g>
    <rect x="82" y="76" width="36" height="3" rx="2" fill="#4edcca"/><text x="132" y="84" fill="#80aaa7" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" font-weight="600" letter-spacing="2.2">SYSTEM DESIGN · FIELD GUIDE</text>
    <text x="1196" y="82" fill="#90a5a7" font-family="DejaVu Sans,Arial,sans-serif" font-size="15" text-anchor="end">${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</text>
    <text x="83" y="153" fill="#4edcca" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="1.6">${esc(chapter)}</text>
    ${titleBlock}${bodyBlock}${flowBlock}${takeawayBlock}
    <text x="84" y="687" fill="#788b90" font-family="DejaVu Sans,Arial,sans-serif" font-size="14">A practical masterclass · requirements → architecture → trade-offs</text>
    <text x="1196" y="687" fill="#788b90" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" text-anchor="end">${Math.round(progress * 100)}%</text>
    <rect x="80" y="704" width="1120" height="3" rx="1.5" fill="#29383d"/><rect x="80" y="704" width="${barW}" height="3" rx="1.5" fill="#4edcca"/>
  </svg>`;
}
function durationFor(words: number): number { return Math.max(8, Math.min(15, 5.5 + words / 3.05)); }

async function writeAmbientWav(file: string, seconds: number): Promise<void> {
  const sampleRate = 22050;
  const samples = Math.ceil(seconds * sampleRate);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + samples * 2, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(samples * 2, 40);
  const fs = await import('node:fs');
  const out = fs.createWriteStream(file); out.write(header);
  const blockSamples = 8192;
  const progression = [[110,164.81,220,261.63],[87.31,130.81,174.61,220],[98,146.83,196,246.94],[73.42,110,146.83,196]];
  for (let start = 0; start < samples; start += blockSamples) {
    const count = Math.min(blockSamples, samples - start), block = Buffer.alloc(count * 2);
    for (let j = 0; j < count; j++) {
      const t = (start + j) / sampleRate;
      const chord = progression[Math.floor(t / 16) % progression.length];
      const phase = (t % 16) / 16;
      const swell = 0.48 + 0.52 * Math.sin(Math.PI * phase) ** 2;
      const fadeIn = Math.min(1, t / 5), fadeOut = Math.min(1, (seconds - t) / 7);
      let sample = 0;
      for (let n = 0; n < chord.length; n++) {
        const f = chord[n];
        sample += Math.sin(2 * Math.PI * f * t + n * 0.32) * (0.42 / (n + 1));
        sample += Math.sin(2 * Math.PI * f * 2 * t + n * 0.19) * (0.09 / (n + 1));
      }
      // A restrained, slowly swelling pad: no vocals, no abrupt transients.
      sample = Math.max(-1, Math.min(1, sample * 0.075 * swell * fadeIn * fadeOut));
      block.writeInt16LE(Math.round(sample * 32767), j * 2);
    }
    if (!out.write(block)) await new Promise<void>(resolve => out.once('drain', resolve));
  }
  await new Promise<void>((resolve, reject) => { out.once('error', reject); out.end(resolve); });
}
function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(`${path.basename(command)} exited ${code}`)));
  });
}

async function main(): Promise<void> {
  if (!FFMPEG) throw new Error('FFmpeg executable is missing. Run npm ci in video/legacy-visual/.');
  await mkdir(FRAMES, { recursive: true });
  const durations: number[] = [];
  const clipImages: string[] = [];
  const imageHtml: string[] = [];
  let cursor = 0;
  for (let i = 0; i < PLAN.length; i++) {
    const s = PLAN[i];
    const words = `${s.title} ${s.body} ${s.takeaway ?? ''}`.trim().split(/\s+/).length;
    const duration = durationFor(words); durations.push(duration);
    const rel = `frames/scene-${String(i + 1).padStart(3, '0')}.png`;
    const imagePath = path.join(CACHE, rel); clipImages.push(imagePath);
    const svg = sceneSvg(i, PLAN.length, s.chapter, s.title, s.body, s.takeaway, s.flow, (i + 1) / PLAN.length);
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(imagePath);
    imageHtml.push(`<img class="clip" alt="${esc(s.title)}" src="${rel}" data-start="${cursor.toFixed(2)}" data-duration="${duration.toFixed(2)}" data-track-index="0" style="position:absolute;inset:0;width:1280px;height:720px;object-fit:cover;opacity:0"/>`);
    cursor += duration;
  }
  const totalSeconds = cursor;
  let transcriptTime = 0;
  const transcript = ['# System Design Masterclass — transcript', '', 'On-screen lesson text; original ambient instrumental score; no spoken narration.', ''] as string[];
  for (const scene of scenes) {
    const words = `${scene.title} ${scene.body} ${scene.takeaway ?? ''}`.trim().split(/\s+/).length;
    const duration = durationFor(words);
    const stamp = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    transcript.push(`## ${stamp(transcriptTime)} · ${scene.chapter} — ${scene.title}`, '', scene.body);
    if (scene.takeaway) transcript.push('', `**Key idea:** ${scene.takeaway}`);
    transcript.push('');
    transcriptTime += duration;
  }
  await writeFile(path.join(ROOT, 'video', 'masterclass-transcript.md'), transcript.join('\n'));
  const timeline = imageHtml.map((img, i) => {
    const start = durations.slice(0, i).reduce((a, b) => a + b, 0);
    const selector = `".clip:nth-of-type(${i + 1})"`;
    const exit = start + durations[i] - 0.34;
    return `tl.fromTo(${selector}, { opacity: 0, scale: 1.015 }, { opacity: 1, scale: 1, duration: 0.42, ease: "power2.out" }, ${start.toFixed(2)});tl.to(${selector}, { opacity: 0, duration: 0.34, ease: "none" }, ${exit.toFixed(2)});`;
  }).join('\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1280,height=720"/><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>*{box-sizing:border-box}html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#0b1318}#root{width:1280px;height:720px;position:relative}.clip{transform-origin:center}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${totalSeconds.toFixed(3)}" data-width="1280" data-height="720">${imageHtml.join('\n')}</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});${timeline}window.__timelines["main"]=tl;tl.seek(0);</script></body></html>`;
  await writeFile(path.join(CACHE, 'index.html'), html);
  await writeFile(path.join(CACHE, 'meta.json'), JSON.stringify({ title: 'System Design Masterclass', durationSeconds: totalSeconds, width: W, height: H, fps: FPS, source: 'TypeScript scene script; HyperFrames-compatible HTML timeline' }, null, 2));
  await writeFile(path.join(CACHE, 'hyperframes.json'), JSON.stringify({ version: 1, composition: 'main', width: W, height: H, fps: FPS, durationSeconds: Number(totalSeconds.toFixed(3)), render: { format: 'mp4', videoCodec: 'h264', audioCodec: 'aac' }, assets: clipImages.map(p => path.relative(CACHE, p)) }, null, 2));
  const wav = path.join(CACHE, 'ambient.wav');
  const roundedDuration = Math.round(totalSeconds);
  console.log(`Rendered ${PLAN.length} original SVG lesson cards; ${Math.floor(roundedDuration / 60)} min ${roundedDuration % 60} sec.`);
  await writeAmbientWav(wav, totalSeconds);

  const filters: string[] = [];
  const labels: string[] = [];
  for (let i = 0; i < PLAN.length; i++) {
    const frames = Math.round(durations[i] * FPS);
    const lab = `v${i}`; labels.push(`[${lab}]`);
    const outFadeStart = Math.max(0, durations[i] - 0.38);
    filters.push(`[${i}:v]scale=${W}:${H},zoompan=z='min(1.025,1+on*0.000025)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},trim=end_frame=${frames},setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.32,fade=t=out:st=${outFadeStart.toFixed(2)}:d=0.32,format=yuv420p[${lab}]`);
  }
  filters.push(`${labels.join('')}concat=n=${PLAN.length}:v=1:a=0[vout]`);
  const args: string[] = ['-hide_banner', '-loglevel', 'error', '-nostats', '-y'];
  for (let i = 0; i < clipImages.length; i++) args.push('-loop', '1', '-framerate', String(FPS), '-t', durations[i].toFixed(3), '-i', clipImages[i]);
  args.push('-i', wav, '-filter_complex', filters.join(';'), '-map', '[vout]', '-map', `${PLAN.length}:a:0`, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', OUT);
  console.log('Encoding MP4 (subtle motion, gentle original ambient score)...');
  await run(FFMPEG, args);
  console.log(`Finished: ${OUT} (${(totalSeconds / 60).toFixed(1)} min, ${PLAN.length} scenes).`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
