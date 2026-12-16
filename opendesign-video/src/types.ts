/**
 * Scene model for the System Design Primer tutorial video.
 *
 * Follows the nexu-io/open-design `video-hyperframes` skill conventions:
 * every scene is one continuous "frame" with a duration, and scenes are
 * stitched with fade transitions into a Remotion/Hyperframes-compatible
 * timeline that our TypeScript renderer encodes to MP4.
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

export type SceneSpec =
  | {
      kind: 'chapter';
      part: string;
      title: string;
      contents: string[];
      dur: number;
    }
  | {
      kind: 'quote';
      text: string;
      attrib?: string;
      dur: number;
    }
  | {
      kind: 'bullets';
      kicker?: string;
      title: string;
      bullets: Bullet[];
      dur: number;
    }
  | {
      kind: 'flow';
      kicker?: string;
      title: string;
      steps: string[];
      caption?: string;
      dur: number;
    }
  | {
      kind: 'compare';
      kicker?: string;
      title: string;
      left: { head: string; items: string[] };
      right: { head: string; items: string[] };
      caption?: string;
      dur: number;
    }
  | {
      kind: 'diagram';
      kicker?: string;
      title: string;
      nodes: DiagramNode[];
      edges: DiagramEdge[];
      caption?: string;
      dur: number;
    }
  | {
      kind: 'code';
      kicker?: string;
      title: string;
      code: string[];
      caption?: string;
      dur: number;
    }
  | {
      kind: 'stats';
      kicker?: string;
      title: string;
      stats: { value: string; label: string }[];
      caption?: string;
      dur: number;
    }
  | {
      kind: 'table';
      kicker?: string;
      title: string;
      headers: string[];
      rows: string[][];
      caption?: string;
      dur: number;
    }
  | {
      kind: 'timeline';
      kicker?: string;
      title: string;
      items: { when: string; what: string }[];
      dur: number;
    };

export interface Part {
  id: number;
  slug: string;
  name: string;
  /** Output filename (MP4) for this part. */
  filename: string;
  scenes: SceneSpec[];
}
