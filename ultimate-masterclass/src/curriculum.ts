import type { Act } from './types.js';
import { act01 } from './content/act01.js';
import { act02 } from './content/act02.js';
import { act03 } from './content/act03.js';
import { act04 } from './content/act04.js';
import { act05 } from './content/act05.js';
import { act06 } from './content/act06.js';
import { act07 } from './content/act07.js';
import { act08 } from './content/act08.js';

/**
 * The Ultimate Masterclass curriculum — 8 acts covering every topic in the
 * primer (README + solutions) plus modern extensions: Little's law, quorums,
 * consistent hashing, reliability patterns, observability, tail latency, and
 * modern drills (video pipeline, chat, rate limiting).
 */
export const ACTS: Act[] = [act01, act02, act03, act04, act05, act06, act07, act08];

/** Global pace multiplier: scales every scene duration (1 = as authored). */
export const PACE = Number(process.env.UM_PACE ?? 1);

export function actDuration(act: Act): number {
  return act.scenes.reduce((s, sc) => s + (sc as { dur: number }).dur * PACE, 0);
}

export function totalDuration(): number {
  return ACTS.reduce((s, a) => s + actDuration(a), 0);
}

/** Global start time (seconds) of each act in the final concatenated film. */
export function actStartTimes(): number[] {
  const starts: number[] = [];
  let t = 0;
  for (const a of ACTS) { starts.push(t); t += actDuration(a); }
  return starts;
}
