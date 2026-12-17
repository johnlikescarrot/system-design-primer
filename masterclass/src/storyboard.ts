import type { Timeline } from './types.js';

export interface StoryboardBeat {
  id: string;
  index: number;
  act: string;
  actName: string;
  kind: string;
  start: number;
  end: number;
  duration: number;
  kicker: string;
  title: string;
  lead?: string;
  bullets?: string[];
  takeaway?: string;
  visual?: string;
  stats?: { value: string; label: string }[];
  compare?: string[];
  steps?: string[];
  codeLang?: string;
  matrix?: string[];
}

export interface Storyboard {
  title: string;
  edition: string;
  generatedBy: string;
  width: number;
  height: number;
  fps: number;
  durationSeconds: number;
  totalFrames: number;
  beatCount: number;
  actCount: number;
  acts: { number: string; name: string; start: number; end: number; beats: number; key: string }[];
  beats: StoryboardBeat[];
}

export function buildStoryboard(timeline: Timeline, meta: { width: number; height: number; fps: number }): Storyboard {
  return {
    title: 'System Design Masterclass — Definitive Edition',
    edition: 'v2 · 2026',
    generatedBy: 'masterclass/src (TypeScript · OpenDesign HyperFrames motion model · procedural score)',
    width: meta.width,
    height: meta.height,
    fps: meta.fps,
    durationSeconds: timeline.duration,
    totalFrames: timeline.totalFrames,
    beatCount: timeline.beats.length,
    actCount: timeline.acts.length,
    acts: timeline.acts.map(({ act, start, end }) => ({
      number: act.number,
      name: act.name,
      start,
      end,
      beats: act.beats.length,
      key: act.key,
    })),
    beats: timeline.beats.map(({ beat, act, index, start, end }) => ({
      id: beat.id,
      index,
      act: act.number,
      actName: act.name,
      kind: beat.kind,
      start: Number(start.toFixed(3)),
      end: Number(end.toFixed(3)),
      duration: beat.dur,
      kicker: beat.kicker,
      title: beat.title,
      lead: beat.lead,
      bullets: beat.bullets,
      takeaway: beat.takeaway,
      visual: beat.visual?.kind,
      stats: beat.stats?.map((s) => ({ value: s.value, label: s.label })),
      compare: beat.compare?.map((c) => c.title),
      steps: beat.steps?.map((s) => s.label),
      codeLang: beat.code?.lang,
      matrix: beat.matrix?.columns,
    })),
  };
}
