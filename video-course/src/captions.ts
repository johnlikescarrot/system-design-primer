import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { modules, scenes, sceneModule } from './course/index.js';
import { outputDir, workDir } from './paths.js';

export interface Timing { id: string; duration: number; segments: Array<{ text: string; start: number; end: number }>; }
export interface Chapter { id: string; title: string; start: number; end: number; }

const stamp = (seconds: number, separator = ',') => {
  const ms = Math.round(seconds * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, remainder = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${separator}${String(remainder).padStart(3, '0')}`;
};
const assStamp = (seconds: number) => { const value = stamp(seconds, '.'); return value.slice(0, -1); };
const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}');
const wrap = (text: string, max = 78) => {
  const words = text.split(/\s+/); const lines: string[] = []; let line = '';
  for (const word of words) { if (line && `${line} ${word}`.length > max) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word; }
  if (line) lines.push(line); return lines;
};
const chunks = (text: string) => {
  if (text.length <= 145) return [text];
  const count = Math.ceil(text.length / 145), words = text.split(/\s+/), result: string[] = [];
  let current = '', used = 0;
  for (let index = 0; index < words.length; index++) {
    const word = words[index], next = current ? `${current} ${word}` : word;
    const target = (text.length - used) / (count - result.length);
    const nextWord = words[index + 1];
    if (current && nextWord && result.length < count - 1 && (Math.abs(next.length - target) >= Math.abs(current.length - target) || next.length > 145)) { result.push(current); used += current.length + 1; current = word; }
    else current = next;
  }
  if (current) result.push(current); return result;
};

export async function captions(timings: Timing[]) {
  await mkdir(outputDir, { recursive: true });
  const byId = new Map(timings.map(t => [t.id, t]));
  let cursor = 0;
  const all: Array<{ start: number; end: number; text: string }> = [];
  const chapters: Chapter[] = [];
  const sceneTimes: Array<{ id: string; title: string; module: string; start: number; end: number }> = [];
  for (const module of modules) {
    const start = cursor;
    for (const scene of module.scenes) {
      const timing = byId.get(scene.id); if (!timing) throw new Error(`Missing audio timing for ${scene.id}`);
      const sceneStart = cursor;
      for (const segment of timing.segments) {
        const pieces = chunks(segment.text); const total = pieces.reduce((sum, value) => sum + value.length, 0); let offset = segment.start;
        for (const piece of pieces) {
          const length = (segment.end - segment.start) * piece.length / total;
          all.push({ start: cursor + offset, end: cursor + offset + length, text: piece }); offset += length;
        }
      }
      cursor += timing.duration;
      sceneTimes.push({ id: scene.id, title: scene.title.replace(/\n/g, ' '), module: module.id, start: sceneStart, end: cursor });
    }
    chapters.push({ id: module.id, title: `${module.id} — ${module.title}`, start, end: cursor });
  }
  const srt = all.map((item, index) => `${index + 1}\n${stamp(item.start)} --> ${stamp(item.end)}\n${wrap(item.text).join('\n')}\n`).join('\n');
  const vtt = `WEBVTT\n\n${all.map(item => `${stamp(item.start, '.')} --> ${stamp(item.end, '.')}\n${wrap(item.text).join('\n')}\n`).join('\n')}`;
  const assHeader = `[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,DejaVu Sans,34,&H00F2F5F8,&H000000FF,&H0020120B,&H900B1220,0,0,0,0,100,100,0,0,3,2,0,2,120,120,45,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const ass = assHeader + all.map(item => `Dialogue: 0,${assStamp(item.start)},${assStamp(item.end)},Default,,0,0,0,,${wrap(item.text).map(escape).join('\\N')}`).join('\n') + '\n';
  const metadata = `;FFMETADATA1\ntitle=System Design / Field Manual\nartist=Independent adaptation of The System Design Primer by Donne Martin\ncomment=TypeScript-authored OpenDesign HyperFrames course; CC BY 4.0 adaptation.\n\n` + chapters.map(chapter => `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(chapter.start * 1000)}\nEND=${Math.round(chapter.end * 1000)}\ntitle=${chapter.title}\n`).join('\n');
  const chapterText = chapters.map(chapter => `${stamp(chapter.start, '.').slice(0, -4)} ${chapter.title}`).join('\n') + '\n';
  const sceneCsv = 'start,end,module,id,title\n' + sceneTimes.map(scene => `${scene.start.toFixed(3)},${scene.end.toFixed(3)},${scene.module},${scene.id},"${scene.title.replace(/"/g, '""')}"`).join('\n') + '\n';
  const transcript = `# System Design / Field Manual — transcript\n\n${modules.map(module => `## ${module.id} — ${module.title}\n\n${module.scenes.map(scene => `### ${scene.title.replace(/\n/g, ' ')}\n\n${scene.narration}\n\nSources: ${scene.sources.join(', ')}\n`).join('\n')}`).join('\n')}`;
  await Promise.all([
    writeFile(path.join(outputDir, 'captions.srt'), srt), writeFile(path.join(outputDir, 'captions.vtt'), vtt), writeFile(path.join(workDir, 'captions.ass'), ass), writeFile(path.join(workDir, 'chapters.ffmeta'), metadata), writeFile(path.join(outputDir, 'chapters.txt'), chapterText), writeFile(path.join(outputDir, 'scenes.csv'), sceneCsv), writeFile(path.join(outputDir, 'transcript.md'), transcript), writeFile(path.join(outputDir, 'chapters.json'), JSON.stringify({ duration: cursor, chapters, scenes: sceneTimes }, null, 2)),
  ]);
  return { chapters, sceneTimes, duration: cursor };
}
