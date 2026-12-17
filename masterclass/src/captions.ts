import type { Timeline } from './types.js';

const pad = (n: number, w = 2): string => String(Math.floor(n)).padStart(w, '0');

function stamp(seconds: number, msSep: ',' | '.'): string {
  const total = Math.max(0, seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = Math.floor(total % 60);
  const ms = Math.round((total - Math.floor(total)) * 1000);
  const safeMs = ms === 1000 ? 999 : ms;
  return `${pad(h)}:${pad(m)}:${pad(s)}${msSep}${pad(safeMs, 3)}`;
}

function captionText(title: string, takeaway?: string): string {
  if (!takeaway) return title;
  return `${title}\n${takeaway}`;
}

export function toSrt(timeline: Timeline): string {
  return (
    timeline.beats
      .map((placed, i) => {
        const start = placed.start + 0.05;
        const end = Math.max(start + 0.4, placed.end - 0.02);
        return `${i + 1}\n${stamp(start, ',')} --> ${stamp(end, ',')}\n${captionText(
          placed.beat.title,
          placed.beat.takeaway,
        )}\n`;
      })
      .join('\n') + '\n'
  );
}

export function toVtt(timeline: Timeline): string {
  const chapters = timeline.acts
    .map(({ act, start, end }, i) => {
      const next = timeline.acts[i + 1]?.start ?? end;
      return `${stamp(start, '.')} --> ${stamp(Math.min(end, next), '.')}\nACT ${act.number} · ${act.name}\n`;
    })
    .join('\n');
  return ['WEBVTT', '', 'NOTE System Design Masterclass — chapter markers', '', chapters].join('\n');
}

export function toChapterMetadata(timeline: Timeline, title: string): string {
  const lines = [';FFMETADATA1', `title=${title}`, 'artist=System Design Primer', 'comment=Definitive edition · TypeScript + OpenDesign HyperFrames', ''];
  timeline.acts.forEach(({ act, start }) => {
    lines.push('[CHAPTER]', 'TIMEBASE=1/1000', `START=${Math.round(start * 1000)}`, `END=${Math.round((start + 0.001) * 1000) + 1}`, `title=ACT ${act.number} · ${act.name}`);
    lines.push('');
  });
  // ffmpeg requires non-overlapping chapters: rebuild with correct ends.
  const out = [';FFMETADATA1', `title=${title}`, 'artist=System Design Primer'];
  timeline.acts.forEach(({ act, start, end }, i) => {
    const next = timeline.acts[i + 1]?.start ?? timeline.duration;
    out.push('[CHAPTER]', 'TIMEBASE=1/1000', `START=${Math.round(start * 1000)}`, `END=${Math.round(Math.min(end, next) * 1000)}`, `title=ACT ${act.number} · ${act.name}`);
  });
  return out.join('\n') + '\n';
}
