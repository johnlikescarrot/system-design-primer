import type { Chapter, SceneSpec } from './types.js';
import { block1 } from './content/block1.js';
import { block2 } from './content/block2.js';
import { block3 } from './content/block3.js';
import { block4 } from './content/block4.js';
import { FPS } from './theme.js';

/** The full definitive masterclass — 12 chapters, end to end. */
export const CHAPTERS: Chapter[] = [...block1, ...block2, ...block3, ...block4];

export interface TimedScene {
  spec: SceneSpec;
  chapter: Chapter;
  chapterIndex: number;
  indexInChapter: number;
  /** Global index across the whole film. */
  globalIndex: number;
  startFrame: number;
  frames: number;
}

export interface Timeline {
  scenes: TimedScene[];
  chapterStarts: { chapter: Chapter; index: number; startFrame: number; frames: number }[];
  totalFrames: number;
}

/** Assemble the global frame-accurate timeline. */
export function buildTimeline(): Timeline {
  const scenes: TimedScene[] = [];
  const chapterStarts: Timeline['chapterStarts'] = [];
  let cursor = 0;
  let globalIndex = 0;
  CHAPTERS.forEach((chapter, ci) => {
    const startFrame = cursor;
    chapter.scenes.forEach((spec, si) => {
      const frames = Math.max(1, Math.round(spec.dur * FPS));
      scenes.push({
        spec,
        chapter,
        chapterIndex: ci,
        indexInChapter: si,
        globalIndex,
        startFrame: cursor,
        frames,
      });
      cursor += frames;
      globalIndex++;
    });
    chapterStarts.push({ chapter, index: ci, startFrame, frames: cursor - startFrame });
  });
  return { scenes, chapterStarts, totalFrames: cursor };
}

/** Scene-change times in seconds (for soundtrack bells). */
export function sceneMarks(tl: Timeline): number[] {
  return tl.scenes.map((s) => s.startFrame / FPS);
}

/** Chapter-start times in seconds (for soundtrack risers/impacts). */
export function chapterMarks(tl: Timeline): number[] {
  return tl.chapterStarts.map((c) => c.startFrame / FPS);
}
