export type Tone = 'mint' | 'blue' | 'amber' | 'rose' | 'violet' | 'slate';

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  /** Coordinates in the diagram's 1600 x 560 design space. */
  x: number;
  y: number;
  w?: number;
  tone?: Tone;
  shape?: 'box' | 'cylinder' | 'circle' | 'hex' | 'diamond';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  kind?: 'sync' | 'async' | 'replica' | 'dashed';
  curve?: number;
}

export interface Diagram {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  caption?: string;
  /** Optional editorial labels rendered inside the diagram canvas. */
  notes?: { x: number; y: number; text: string; tone?: Tone }[];
}

export interface Bar {
  label: string;
  /** 0..1 relative magnitude. */
  value: number;
  display: string;
  tone?: Tone;
}

export interface Stat {
  value: string;
  label: string;
  note?: string;
  tone?: Tone;
}

export type Visual =
  | { kind: 'diagram'; diagram: Diagram }
  | { kind: 'bars'; bars: Bar[]; caption?: string }
  | { kind: 'shards'; caption?: string }
  | { kind: 'quorum'; n: number; r: number; w: number; caption?: string }
  | { kind: 'nines'; caption?: string }
  | { kind: 'spectrum'; position: number; caption?: string }
  | { kind: 'strip'; items: { title: string; detail: string }[] }
  | { kind: 'none' };

export type BeatKind =
  | 'thesis'
  | 'list'
  | 'diagram'
  | 'stats'
  | 'compare'
  | 'code'
  | 'steps'
  | 'case'
  | 'matrix'
  | 'closing'
  | 'bars'
  | 'quorum'
  | 'spectrum'
  | 'nines';

export interface Beat {
  id: string;
  kind: BeatKind;
  kicker: string;
  title: string;
  lead?: string;
  bullets?: string[];
  takeaway?: string;
  visual?: Visual;
  stats?: Stat[];
  compare?: { title: string; lines: string[]; tone?: Tone }[];
  code?: { lang: string; lines: string[]; caption?: string };
  steps?: { label: string; detail: string }[];
  matrix?: { columns: string[]; rows: (string | number)[][]; caption?: string };
  /** Seconds on screen. */
  dur: number;
}

export interface BeatInput extends Omit<Beat, 'id' | 'kicker'> {
  kicker?: string;
}

export interface ActInput {
  number: string;
  name: string;
  tone: Tone;
  key: string;
  beats: BeatInput[];
}

export interface Act {
  id: string;
  number: string;
  name: string;
  tone: Tone;
  /** Musical key/chord centre for the soundtrack section, e.g. "D minor". */
  key: string;
  beats: Beat[];
}

export interface PlacedBeat {
  beat: Beat;
  act: Act;
  index: number;
  start: number;
  end: number;
  actIndex: number;
  beatInAct: number;
}

export interface Timeline {
  beats: PlacedBeat[];
  acts: { act: Act; start: number; end: number; index: number }[];
  duration: number;
  totalFrames: number;
}
