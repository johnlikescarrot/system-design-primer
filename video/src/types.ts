export type Tone = 'neutral' | 'accent' | 'sage' | 'terracotta' | 'slate';

export type NodeKind =
  | 'client'
  | 'dns'
  | 'cdn'
  | 'lb'
  | 'web'
  | 'app'
  | 'cache'
  | 'queue'
  | 'worker'
  | 'sql'
  | 'nosql'
  | 'object'
  | 'search'
  | 'service'
  | 'warehouse'
  | 'external'
  | 'generic';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  kind?: NodeKind;
  x: number; // in SVG viewBox coordinates
  y: number;
  w?: number;
  h?: number;
  tone?: Tone;
  badge?: string;
  step?: number; // progressive reveal group (0, 1, 2)
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  fromSide?: 'left' | 'right' | 'top' | 'bottom';
  toSide?: 'left' | 'right' | 'top' | 'bottom';
  dashed?: boolean;
  bidirectional?: boolean;
  tone?: Tone;
  curve?: number; // quadratic bezier offset
  step?: number;
  labelOffset?: { x?: number; y?: number };
}

export interface DiagramGroup {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  dashed?: boolean;
}

export type DiagramSpec =
  | {
      type: 'graph';
      viewBox?: [number, number];
      caption?: string;
      groups?: DiagramGroup[];
      nodes: DiagramNode[];
      edges: DiagramEdge[];
    }
  | {
      type: 'custom';
      id:
        | 'cap-triangle'
        | 'consistency-lanes'
        | 'failover-modes'
        | 'dns-hierarchy'
        | 'cdn-push-pull'
        | 'l4-vs-l7'
        | 'vertical-vs-horizontal'
        | 'cache-layers'
        | 'cache-aside-write-through'
        | 'cache-write-behind-refresh'
        | 'tcp-vs-udp'
        | 'rpc-flow'
        | 'consistent-hashing'
        | 'mapreduce-scatter'
        | 'latency-bars'
        | 'redis-timeline-layout'
        | 'lru-structure'
        | 'sales-rank-mr'
        | 'hash-table-chaining'
        | 'call-center-ladder'
        | 'parking-lot-fit'
        | 'snowflake-id'
        | 'perf-scale-quadrant'
        | 'scaling-loop';
      caption?: string;
    };

export interface BulletItem {
  lead?: string;
  text: string;
  tone?: Tone;
  tag?: string;
}

export interface StatItem {
  value: string;
  label: string;
  detail?: string;
  tone?: Tone;
}

export interface CodeBlock {
  title: string;
  language?: string;
  code: string;
  compact?: boolean;
}

export interface TableSpec {
  headers: string[];
  rows: string[][];
  colWidths?: string[];
  highlightCol?: number;
  compact?: boolean;
  caption?: string;
}

export interface CompareColumn {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  tone?: Tone;
  diagram?: DiagramSpec;
  stats?: StatItem[];
  bullets: BulletItem[];
  code?: CodeBlock;
  footer?: string;
}

export interface AtlasCard {
  index?: string;
  title: string;
  category?: string;
  tone?: Tone;
  summary: string;
  tags?: string[];
  meta?: string;
}

export interface TimelineStep {
  num: string;
  title: string;
  subtitle?: string;
  tone?: Tone;
  bullets: string[];
  tag?: string;
}

export interface CalloutBox {
  label?: string;
  text: string;
  tone?: Tone;
  formula?: string;
}

export type SceneLayout =
  | {
      kind: 'hero';
      eyebrow: string;
      title: string;
      titleItalic?: string;
      subtitle: string;
      tagline: string;
      ghost: string;
      stats: StatItem[];
      footerNote: string;
    }
  | {
      kind: 'chapter';
      number: string;
      eyebrow: string;
      title: string;
      subtitle: string;
      outline: string[];
      ghost: string;
    }
  | {
      kind: 'split';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      ratio?: '40-60' | '42-58' | '44-56' | '45-55' | '46-54' | '48-52' | '50-50' | '52-48' | '54-46' | '55-45' | '60-40';
      diagramSide?: 'left' | 'right';
      stats?: StatItem[];
      bullets?: BulletItem[];
      code?: CodeBlock;
      table?: TableSpec;
      callout?: CalloutBox;
      diagram: DiagramSpec;
      bottomStrip?: StatItem[];
    }
  | {
      kind: 'diagram-focus';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      diagram: DiagramSpec;
      strip: { label: string; value: string; tone?: Tone }[];
      note?: string;
    }
  | {
      kind: 'compare';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      columns: CompareColumn[]; // 2 or 3
      callout?: CalloutBox;
    }
  | {
      kind: 'matrix';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      table: TableSpec;
      side?: {
        heading?: string;
        stats?: StatItem[];
        bullets?: BulletItem[];
        callouts?: CalloutBox[];
        code?: CodeBlock;
      };
      callout?: CalloutBox;
      secondaryTable?: TableSpec;
    }
  | {
      kind: 'chart';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      diagram: DiagramSpec;
      sideHeading?: string;
      stats?: StatItem[];
      bullets?: BulletItem[];
      callout?: CalloutBox;
    }
  | {
      kind: 'timeline';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      steps: TimelineStep[];
      diagram?: DiagramSpec;
      callout?: CalloutBox;
    }
  | {
      kind: 'atlas';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      cols: 2 | 3 | 4;
      cards: AtlasCard[];
      callout?: CalloutBox;
      dense?: boolean;
    }
  | {
      kind: 'code-split';
      eyebrow: string;
      title: string;
      subtitle?: string;
      ghost?: string;
      codes: CodeBlock[]; // 1 or 2 stacked on left
      diagram?: DiagramSpec;
      bullets?: BulletItem[];
      stats?: StatItem[];
      callout?: CalloutBox;
      ratio?: '40-60' | '42-58' | '44-56' | '45-55' | '46-54' | '48-52' | '50-50' | '52-48' | '54-46' | '55-45' | '60-40';
    };

export interface SceneDef {
  id: string;
  label: string; // short breadcrumb
  narration: string; // plain spoken sentences (no markdown/brackets)
  layout: SceneLayout;
  motionStyle?: 'crisp' | 'editorial' | 'architectural' | 'kinetic';
}

export interface ChapterDef {
  index: number; // 1..10
  slug: string; // e.g. 'ch01-foundations'
  shortTitle: string;
  title: string;
  description: string;
  scenes: SceneDef[];
}

export interface CaptionCue {
  sceneId: string;
  index: number;
  start: number;
  end: number;
  text: string;
}

export interface SceneTiming {
  sceneId: string;
  start: number;
  duration: number;
  captions: CaptionCue[];
}

export interface ChapterTiming {
  chapterSlug: string;
  audioDuration: number;
  audioOffset: number; // intro chime pad before narration starts
  totalDuration: number;
  scenes: SceneTiming[];
}
