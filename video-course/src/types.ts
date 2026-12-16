/**
 * Scene type system for the System Design Primer video course.
 * Each chapter is a typed list of scenes; the build pipeline compiles
 * these into HyperFrames HTML compositions (HTML + CSS + GSAP) which
 * render deterministically to MP4 via headless Chrome + FFmpeg.
 */

export type Anim = "up" | "down" | "left" | "right" | "fade" | "pop";

export interface TitleScene {
  kind: "title";
  dur: number;
  eyebrow: string;
  title: string;
  lead?: string;
  chips?: string[];
}

export interface BulletsScene {
  kind: "bullets";
  dur: number;
  eyebrow?: string;
  title: string;
  items: { t: string; sub?: string }[];
  note?: string;
}

export interface CardsScene {
  kind: "cards";
  dur: number;
  eyebrow?: string;
  title: string;
  cards: {
    title: string;
    body: string;
    tag?: string;
    tone?: "warm" | "cool" | "good" | "bad" | "neutral";
  }[];
  note?: string;
}

export interface SplitScene {
  kind: "split";
  dur: number;
  eyebrow?: string;
  title: string;
  left: { title: string; items: string[] };
  right: { title: string; items: string[] };
  note?: string;
}

export interface DiagNode {
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  kind?: "client" | "service" | "db" | "cache" | "queue" | "lb" | "hl";
}

export interface DiagEdge {
  from: string;
  to: string;
  label?: string;
  kind?: "solid" | "dashed";
  color?: "warm" | "cool" | "muted";
}

export interface DiagramScene {
  kind: "diagram";
  dur: number;
  eyebrow?: string;
  title: string;
  nodes: DiagNode[];
  edges: DiagEdge[];
  note?: string;
}

export interface CodePart {
  t: string;
  c?: "kw" | "str" | "num" | "com" | "fn" | "op";
}

export interface CodeScene {
  kind: "code";
  dur: number;
  eyebrow?: string;
  title: string;
  window?: string;
  lines: { parts: CodePart[] }[];
  note?: string;
}

export interface StatsScene {
  kind: "stats";
  dur: number;
  eyebrow?: string;
  title: string;
  stats: { v: string; l: string; sub?: string }[];
  note?: string;
}

export interface StepsScene {
  kind: "steps";
  dur: number;
  eyebrow?: string;
  title: string;
  steps: { n: string; t: string; d?: string }[];
  note?: string;
}

export interface BarsScene {
  kind: "bars";
  dur: number;
  eyebrow?: string;
  title: string;
  /** v is the bar fill fraction 0..1 (pre-scaled by the author) */
  bars: { l: string; v: number; label: string; tone?: "warm" | "cool" | "muted" }[];
  note?: string;
}

export interface QuoteScene {
  kind: "quote";
  dur: number;
  text: string;
  by?: string;
}

export interface OutroScene {
  kind: "outro";
  dur: number;
  title: string;
  recap: string[];
  next?: string;
}

export type Scene =
  | TitleScene
  | BulletsScene
  | CardsScene
  | SplitScene
  | DiagramScene
  | CodeScene
  | StatsScene
  | StepsScene
  | BarsScene
  | QuoteScene
  | OutroScene;

export interface Chapter {
  id: string; // e.g. "ch01"
  num: number; // 1..10
  slug: string; // e.g. "orientation"
  title: string; // chapter display title
  subtitle: string;
  scenes: Scene[];
}
