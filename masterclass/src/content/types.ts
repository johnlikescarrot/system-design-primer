/**
 * Content model for the System Design Masterclass.
 *
 * A Part is a sequence of Scenes. Each Scene pairs narration sentences
 * (synthesized by the local Kokoro TTS engine) with a declarative Visual
 * drawn on a 1920x1080 canvas. Visual "steps" are revealed on sentence
 * boundaries so motion stays synchronized with the voiceover.
 */

export type Tone = 'amber' | 'ice' | 'mint' | 'rose' | 'violet' | 'neutral';

export interface BulletItem {
  text: string;
  sub?: string;
  tone?: Tone;
}

export interface FlowNode {
  label: string;
  sub?: string;
  tone?: Tone;
}

export interface CardSpec {
  title: string;
  body: string;
  tag?: string;
  tone?: Tone;
}

export interface VisualHero {
  kind: 'hero';
  eyebrow?: string;
  chips?: string[];
}

export interface VisualBullets {
  kind: 'bullets';
  items: BulletItem[];
  note?: string;
  accent?: Tone;
}

export interface VisualCompare {
  kind: 'compare';
  left: { title: string; tone?: Tone; items: BulletItem[] };
  right: { title: string; tone?: Tone; items: BulletItem[] };
  verdict?: string;
}

export interface VisualCards {
  kind: 'cards';
  cards: CardSpec[];
  cols?: 2 | 3 | 4;
  note?: string;
}

export interface VisualFlow {
  kind: 'flow';
  direction?: 'h' | 'v';
  nodes: FlowNode[];
  note?: string;
}

export interface VisualArch {
  kind: 'arch';
  tiers: { label?: string; tone?: Tone; nodes: FlowNode[] }[];
  note?: string;
}

export interface VisualTable {
  kind: 'table';
  columns: string[];
  rows: string[][];
  note?: string;
  colWeights?: number[];
  highlightCol?: number;
}

export interface VisualStats {
  kind: 'stats';
  stats: { value: string; label: string; sub?: string; tone?: Tone }[];
  note?: string;
}

export interface VisualCode {
  kind: 'code';
  title?: string;
  language?: string;
  code: string;
  bullets?: string[];
  note?: string;
}

export interface VisualFormula {
  kind: 'formula';
  formula: string;
  terms: { sym: string; meaning: string }[];
  example?: string;
  note?: string;
}

export interface VisualBars {
  kind: 'bars';
  bars: { label: string; value: number; display: string; tone?: Tone }[];
  scale?: 'log' | 'linear';
  note?: string;
}

export interface VisualGraph {
  kind: 'graph';
  nodes: { id: string; label: string; x: number; y: number; tone?: Tone }[];
  edges: [string, string][];
  note?: string;
}

export interface VisualSteps {
  kind: 'steps';
  steps: { title: string; body: string; tone?: Tone }[];
  orientation?: 'h' | 'v';
  note?: string;
}

export interface VisualSplit {
  kind: 'split';
  bullets: BulletItem[];
  diagram:
    | { kind: 'flow'; direction?: 'h' | 'v'; nodes: FlowNode[] }
    | { kind: 'arch'; tiers: { label?: string; tone?: Tone; nodes: FlowNode[] }[] }
    | { kind: 'graph'; nodes: { id: string; label: string; x: number; y: number; tone?: Tone }[]; edges: [string, string][] }
    | { kind: 'cards'; cards: CardSpec[]; cols?: 2 | 3 | 4 };
  note?: string;
}

export type Visual =
  | VisualHero
  | VisualBullets
  | VisualCompare
  | VisualCards
  | VisualFlow
  | VisualArch
  | VisualTable
  | VisualStats
  | VisualCode
  | VisualFormula
  | VisualBars
  | VisualGraph
  | VisualSteps
  | VisualSplit;

export interface Scene {
  /** Stable identifier, e.g. "p1-04-performance-vs-scalability". */
  id: string;
  /** Chapter label shown in the chrome, e.g. "03 · Foundations". */
  chapter: string;
  title: string;
  /** Optional short deck line under the title. */
  deck?: string;
  /** Narration sentences, synthesized in order. */
  narration: string[];
  /** Visual shown beside/after the title. */
  visual?: Visual;
  /** Extra seconds to hold after narration completes. */
  hold?: number;
  /** Special scene kinds (cover and chapter cards use large-type layouts). */
  kind?: 'lesson' | 'chapter' | 'cover';
  /** Scene kind marker for chapter cards (displays a big chapter number). */
  chapterNo?: string;
  /** Key idea line pinned in the footer band. */
  keyIdea?: string;
}

export interface Part {
  part: number;
  slug: string;
  title: string;
  subtitle: string;
  /** Output file name (without extension). */
  file: string;
  scenes: Scene[];
}

/** Per-sentence timing produced by the TTS pass (scene-local seconds). */
export interface SentenceTiming {
  index: number;
  start: number;
  end: number;
  text: string;
}

export interface SceneTiming {
  id: string;
  /** Global start time of this scene in the part, seconds. */
  start: number;
  duration: number;
  sentences: SentenceTiming[];
}

export interface PartAudioManifest {
  part: number;
  slug: string;
  title: string;
  duration: number;
  voice: string;
  speed: number;
  scenes: SceneTiming[];
}
