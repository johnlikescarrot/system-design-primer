/**
 * Scene model for the Definitive Edition.
 *
 * Follows the nexu-io/open-design `video-hyperframes` skill conventions
 * (see `../opendesign-video/open-design/skills/video-hyperframes/SKILL.md`):
 * the timeline is a sequence of scenes, each with a duration, stitched with
 * fades into a HyperFrames-compatible composition that this TypeScript
 * renderer encodes to MP4 with FFmpeg.
 *
 * Definitive Edition additions over the OpenDesign course model:
 * - `say` — the exact narration sentence(s) for the scene. On-screen text
 *   and spoken text are generated from the same source, so the captions,
 *   transcript and study guide can never drift from the picture.
 * - Scene durations in `dur` are *minimum* display times (silent-reading
 *   pace). The renderer uses `max(dur, narrationDuration + reviewPad)`,
 *   so a heavily narrated scene is never rushed off screen.
 * - Every scene kind is drawn with continuous, deterministic motion as a
 *   pure function of time (see `motion.ts`): packets flow along edges,
 *   highlights sweep, counters breathe and a particle field drifts — in
 *   every frame, not only during entrances.
 */

export interface Bullet {
  text: string;
  /** Optional secondary line rendered dimmed underneath. */
  sub?: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  /** Normalized coordinates (0..1) of the node center. */
  x: number;
  y: number;
  /** Width/height in pixels (defaults sized to label). */
  w?: number;
  h?: number;
  tone?: 'accent' | 'muted' | 'warn';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  /** Straight line instead of elbow routing. */
  straight?: boolean;
  dashed?: boolean;
}

type Say = { say: string };

export type SceneSpec =
  | (Say & {
      kind: 'chapter';
      part: string;
      title: string;
      contents: string[];
      dur: number;
    })
  | (Say & {
      kind: 'quote';
      text: string;
      attrib?: string;
      dur: number;
    })
  | (Say & {
      kind: 'bullets';
      kicker?: string;
      title: string;
      bullets: Bullet[];
      dur: number;
    })
  | (Say & {
      kind: 'flow';
      kicker?: string;
      title: string;
      steps: string[];
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'compare';
      kicker?: string;
      title: string;
      left: { head: string; items: string[] };
      right: { head: string; items: string[] };
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'diagram';
      kicker?: string;
      title: string;
      nodes: DiagramNode[];
      edges: DiagramEdge[];
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'code';
      kicker?: string;
      title: string;
      code: string[];
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'stats';
      kicker?: string;
      title: string;
      stats: { value: string; label: string }[];
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'table';
      kicker?: string;
      title: string;
      headers: string[];
      rows: string[][];
      caption?: string;
      dur: number;
    })
  | (Say & {
      kind: 'timeline';
      kicker?: string;
      title: string;
      items: { when: string; what: string }[];
      dur: number;
    });

export interface Part {
  id: number;
  slug: string;
  name: string;
  /** Output filename (MP4) for this part. */
  filename: string;
  scenes: SceneSpec[];
}
