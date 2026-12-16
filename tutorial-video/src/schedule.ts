// Caption pacing engine.
//
// Scenes author captions with *intended* start times (`caps(0.4, 'text', 7.2, 'text')`).
// If the captions arrive faster than a viewer can read them, the raw timeline would
// flash text past at 30+ chars/sec. Instead of hand-tuning 260 timestamps, every scene
// is paced here: each caption is held for at least `len / CPS` seconds (and at least
// MIN_HOLD), subsequent captions are pushed later if needed, and the scene's duration is
// extended to cover the final caption plus a short tail. Everything (renderer, stills,
// chrome, transcript) consumes the same effective schedule so they can never disagree.
import type { Caption } from './chrome';

/** comfortable reading speed for on-screen narration, characters per second */
export const CPS = 16;
/** never show a caption for less than this (seconds) */
export const MIN_HOLD = 2.0;
/** quiet tail after the last caption before the scene ends */
export const TAIL = 0.9;
/** breathing room after the tail (matches the old captionDuration()+0.6) */
export const PAD = 0.6;
/** how long the fade-in takes before a caption becomes fully opaque */
export const CAP_FADE = 0.25;

export type Paced = {
  /** captions with monotonic, readable start times */
  caps: Caption[];
  /** total scene duration in seconds */
  duration: number;
  /** start time of each caption in the paced timeline */
  starts: number[];
};

const cache = new WeakMap<Caption[], Paced>();

export function pace(captions: Caption[] | undefined, minDuration = 0): Paced {
  const list = captions ?? [];
  const hit = cache.get(list);
  if (hit && hit.duration >= minDuration) return hit;

  const out: Caption[] = [];
  let cursor = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    const start = Math.max(c.t, cursor);
    const hold = Math.max(MIN_HOLD, c.text.length / CPS);
    out.push({ t: start, text: c.text });
    cursor = start + hold;
    // the next caption must not start before this hold completes
    if (i + 1 < list.length) cursor = Math.max(cursor, Math.min(list[i + 1].t, cursor));
  }
  const last = out.length ? out[out.length - 1].t + Math.max(MIN_HOLD, out[out.length - 1].text.length / CPS) : 0;
  const duration = Math.max(minDuration ?? 0, Math.ceil(last + TAIL) + PAD);
  const res: Paced = { caps: out, duration, starts: out.map((c) => c.t) };
  cache.set(list, res);
  return res;
}

/** effective duration of a scene: the larger of its authored minimum and its paced narration */
export function sceneDuration(sc: { duration?: number; captions?: Caption[] }): number {
  return pace(sc.captions, sc.duration ?? 6).duration;
}
