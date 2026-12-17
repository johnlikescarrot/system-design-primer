/** Caption (SRT/VTT) and FFMetadata chapter generation from scene timings. */
import { LEAD_IN } from './narrate.js';

export interface CueTiming {
  start: number;
  duration: number;
  narrationSeconds: number;
  say: string;
}

const clockSrt = (s: number) => {
  const ms = Math.round(s * 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const clockMeta = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.round((s % 1) * 1000)).padStart(3, '0')}`;

export interface Cue { start: number; end: number; text: string }

export function cuesFromTimings(timings: CueTiming[], offset = 0, wordsPerCue = 13): Cue[] {
  const cues: Cue[] = [];
  for (const t of timings) {
    const words = t.say.split(/\s+/).filter(Boolean);
    const voiceStart = offset + t.start + LEAD_IN;
    const voiceSpan = Math.max(0.4, t.narrationSeconds);
    for (let i = 0; i < words.length; i += wordsPerCue) {
      const chunk = words.slice(i, i + wordsPerCue);
      const start = voiceStart + (voiceSpan * i) / words.length;
      const end = voiceStart + (voiceSpan * Math.min(i + wordsPerCue, words.length)) / words.length;
      cues.push({ start, end: Math.max(end, start + 0.4), text: chunk.join(' ') });
    }
  }
  return cues;
}

export function buildSrt(cues: Cue[]): string {
  return cues.map((c, i) => `${i + 1}\n${clockSrt(c.start)} --> ${clockSrt(c.end)}\n${c.text}\n`).join('\n');
}

export function buildVtt(cues: Cue[]): string {
  const body = cues.map((c) => `${clockSrt(c.start).replace(',', '.')} --> ${clockSrt(c.end).replace(',', '.')}\n${c.text}\n`).join('\n');
  return `WEBVTT\n\n${body}`;
}

export interface Chapter { start: number; end: number; title: string }

export function buildFfmetadata(chapters: Chapter[], meta: { title: string; artist: string; comment: string }): string {
  const esc = (v: string) => v.replace(/([\\=;#\n])/g, '\\$1');
  let out = `;FFMETADATA1\ntitle=${esc(meta.title)}\nartist=${esc(meta.artist)}\ncomment=${esc(meta.comment)}\n`;
  for (const c of chapters) {
    out += `\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(c.start * 1000)}\nEND=${Math.round(c.end * 1000)}\ntitle=${esc(c.title)}\n`;
  }
  return out;
}

export { clockMeta };
