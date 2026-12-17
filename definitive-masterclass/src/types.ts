/**
 * Typed scene model for the Definitive System Design Masterclass.
 *
 * Every scene is a pure function of time: given the scene-relative progress
 * `p` in [0,1] and the absolute timeline second `t`, the renderer paints one
 * complete 1920x1080 frame. Nothing is random at paint time; the ambient layer
 * uses a seeded generator so every re-render is byte-identical.
 */

export type Tone = 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' | 'rose' | 'slate';

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  col: number;
  row: number;
  tone?: Tone;
  icon?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  tone?: Tone;
}

export type Visual =
  | {
      kind: 'hero';
      kicker: string;
      title: string;
      subtitle: string;
      meta?: string[];
    }
  | {
      kind: 'bullets';
      items: { head: string; body: string; icon?: string }[];
    }
  | {
      kind: 'diagram';
      nodes: DiagramNode[];
      edges: DiagramEdge[];
      note?: string;
      columns?: number;
      rows?: number;
    }
  | {
      kind: 'layers';
      layers: { name: string; detail: string; tone?: Tone }[];
      note?: string;
    }
  | {
      kind: 'bars';
      unit?: string;
      series: { label: string; value: number; note?: string; tone?: Tone }[];
      note?: string;
    }
  | {
      kind: 'compare';
      left: { title: string; tone?: Tone; items: string[] };
      right: { title: string; tone?: Tone; items: string[] };
      verdict?: string;
    }
  | {
      kind: 'steps';
      steps: { label: string; detail: string }[];
      note?: string;
    }
  | {
      kind: 'code';
      lang: string;
      lines: string[];
      highlight?: number[];
      note?: string;
    }
  | {
      kind: 'timeline';
      items: { when: string; what: string; tone?: Tone }[];
      note?: string;
    }
  | {
      kind: 'stats';
      stats: { value: string; label: string; detail?: string; tone?: Tone }[];
      note?: string;
    }
  | {
      kind: 'matrix';
      axisX: [string, string];
      axisY: [string, string];
      cells: { x: number; y: number; label: string; tone?: Tone; glyph?: string }[];
      note?: string;
    }
  | {
      kind: 'sequence';
      actors: string[];
      messages: { from: number; to: number; label: string; dashed?: boolean }[];
      note?: string;
    }
  | {
      kind: 'ladder';
      rows: { op: string; ms: string; meter: number; tone?: Tone }[];
      note?: string;
    };

export interface Scene {
  /** Stable identifier used by captions, chapters and the verification report. */
  id: string;
  /** Chapter id this scene belongs to, e.g. "04". */
  chapter: string;
  /** Short on-screen section label. */
  section: string;
  /** Headline of the scene. */
  title: string;
  /** Two or three sentences of teaching, shown as an animated caption bar. */
  caption: string;
  /** Seconds; scenes are laid out on a fixed grid so captions stay legible. */
  seconds: number;
  visual: Visual;
  /** Provenance inside the Primer (relative path / section). */
  source: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  accent: Tone;
  scenes: Scene[];
}

export interface PlacedScene extends Scene {
  start: number;
  end: number;
  chapterTitle: string;
  chapterNumber: number;
  accent: Tone;
  indexInChapter: number;
  chapterSceneCount: number;
}

/**
 * Legacy parallel-generation model, preserved for the adapted OpenDesign-course
 * parts (`src/content/part01.ts` … `part12.ts`, written by `src/adapt-content.ts`).
 * Those data files belong to the earlier part-series edition whose rendered
 * MP4s remain committed under `out/part-*.mp4`; the current film is assembled
 * from `partA`–`partC` via `src/curriculum.ts`. Kept loose so both generations
 * coexist without coupling the active engine to retired scene shapes.
 */
export interface Part {
  id: number;
  slug: string;
  name: string;
  /** Output filename (MP4) for this part. */
  filename: string;
  scenes: Array<Record<string, unknown>>;
}
