import { FPS } from './theme.js';
import { PACE } from './curriculum.js';
import type { Act, SceneSpec } from './types.js';

/** Crossfade overlap between consecutive scenes (seconds). */
export const XFADE = 0.7;

export interface TimelineCue { spec: SceneSpec; start: number; end: number; dur: number }

export function sceneDur(s: SceneSpec): number {
  return (s as { dur: number }).dur * PACE;
}

/** Overlapping timeline: each scene starts XFADE before the previous ends. */
export function buildTimeline(act: Act): { cues: TimelineCue[]; total: number; frames: number } {
  const cues: TimelineCue[] = [];
  let cursor = 0;
  for (const spec of act.scenes) {
    const dur = sceneDur(spec);
    cues.push({ spec, start: cursor, end: cursor + dur, dur });
    cursor += dur - XFADE;
  }
  const total = cursor + XFADE;
  return { cues, total, frames: Math.round(total * FPS) };
}

