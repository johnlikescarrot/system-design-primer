export type VisualKind = 'cover' | 'diagram' | 'comparison' | 'code' | 'metric' | 'exercise';
export interface Lesson {
  title: string;
  points: string[];
  narration: string;
  visual: string;
  kind: VisualKind;
  code?: string;
  metric?: string;
}
export interface Chapter {
  id: string;
  title: string;
  part: string;
  sources: string[];
  extension: boolean;
  lessons: Lesson[];
}
export interface TimedScene extends Lesson {
  id: string;
  chapterId: string;
  chapterTitle: string;
  part: string;
  sources: string[];
  extension: boolean;
  start: number;
  duration: number;
  sentences: { text: string; spoken: string; start: number; duration: number; path?: string }[];
}
export const L = (title: string, points: string, narration: string, visual = 'request', kind: VisualKind = 'diagram', extra: Partial<Lesson> = {}): Lesson => ({
  title, points: points.split('|').map(x => x.trim()), narration: narration.trim().replace(/\s+/g, ' '), visual, kind, ...extra,
});
export const C = (id: string, title: string, part: string, sources: string[], lessons: Lesson[], extension = false): Chapter => ({id, title, part, sources, lessons, extension});
