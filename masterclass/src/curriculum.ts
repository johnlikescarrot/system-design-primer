import type { Act, ActInput, Beat, PlacedBeat, Timeline } from './types.js';
import { FPS } from './theme.js';
import { act00, act01, act02, act03 } from './content/part1.js';
import { act04, act05, act06 } from './content/part2.js';
import { act07, act08, act09 } from './content/part3.js';
import { act10, act11, act12 } from './content/part4.js';

const inputs: ActInput[] = [
  act00,
  act01,
  act02,
  act03,
  act04,
  act05,
  act06,
  act07,
  act08,
  act09,
  act10,
  act11,
  act12,
];

/**
 * The cut is calibrated against a fixed file budget: 15 minutes at 1080p24 with
 * a 640 kbps video stream and a 176 kbps score lands just under 92 MB, which is
 * the largest single artifact GitHub will accept in a repository.
 */
const DURATION_SCALE = 0.9;
const MIN_BEAT = 5.2;

let serial = 0;

/** Turn authored input into the canonical act list with stable beat ids. */
export function buildActs(): Act[] {
  serial = 0;
  return inputs.map((input, actIndex) => {
    const beats: Beat[] = input.beats.map((b) => {
      serial += 1;
      return {
        ...b,
        dur: Math.max(MIN_BEAT, Math.round(b.dur * DURATION_SCALE * 10) / 10),
        id: `s${String(serial).padStart(3, '0')}`,
        kicker: b.kicker ?? `${input.number} · ${input.name}`,
      } as Beat;
    });
    return {
      id: `act-${String(actIndex).padStart(2, '0')}`,
      number: input.number,
      name: input.name,
      tone: input.tone,
      key: input.key,
      beats,
    };
  });
}

export function buildTimeline(acts: Act[] = buildActs()): Timeline {
  const beats: PlacedBeat[] = [];
  const actSpans: Timeline['acts'] = [];
  let cursor = 0;
  acts.forEach((act, actIndex) => {
    const start = cursor;
    act.beats.forEach((beat, beatInAct) => {
      beats.push({
        beat,
        act,
        index: beats.length,
        start: cursor,
        end: cursor + beat.dur,
        actIndex,
        beatInAct,
      });
      cursor += beat.dur;
    });
    actSpans.push({ act, start, end: cursor, index: actIndex });
  });
  const duration = Number(cursor.toFixed(3));
  return { beats, acts: actSpans, duration, totalFrames: Math.round(duration * FPS) };
}

export function beatAt(timeline: Timeline, t: number): PlacedBeat {
  const clamped = Math.max(0, Math.min(t, timeline.duration - 1e-4));
  // Beats are sorted by start; binary search keeps frame lookup cheap.
  let lo = 0;
  let hi = timeline.beats.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (timeline.beats[mid].start <= clamped) lo = mid;
    else hi = mid - 1;
  }
  return timeline.beats[lo];
}

export function summary(timeline: Timeline): string {
  const lines = timeline.acts.map(({ act, start, end }) => {
    const mins = Math.floor(start / 60);
    const secs = Math.floor(start % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}  ACT ${act.number}  ${act.name}  ·  ${act.beats.length} beats  ·  ${(end - start).toFixed(1)}s`;
  });
  const total = timeline.duration;
  lines.push(
    `TOTAL ${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s · ${timeline.beats.length} beats · ${timeline.totalFrames} frames @ ${FPS}fps`,
  );
  return lines.join('\n');
}
