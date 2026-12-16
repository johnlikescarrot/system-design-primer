import { ChapterDef } from '../types.ts';
import { CHAPTERS_01_03 } from './chapters-01-03.ts';
import { CHAPTERS_04_06 } from './chapters-04-06.ts';
import { CHAPTERS_07_10 } from './chapters-07-10.ts';

export const ALL_CHAPTERS: ChapterDef[] = [
  ...CHAPTERS_01_03,
  ...CHAPTERS_04_06,
  ...CHAPTERS_07_10,
];

export function chapterNarrationText(ch: ChapterDef): string {
  return ch.scenes.map((s) => s.narration.trim()).join(' ');
}

export function totalSceneCount(): number {
  return ALL_CHAPTERS.reduce((acc, c) => acc + c.scenes.length, 0);
}
