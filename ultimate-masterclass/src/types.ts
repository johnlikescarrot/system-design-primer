/** Scene content model — one idea per scene, open-design hyperframes style. */

export interface Bullet { text: string; sub?: string }
export interface FlowStep { label: string; sub?: string }
export interface CompareCol { head: string; items: string[] }
export interface Stat { value: string; num?: number; prefix?: string; suffix?: string; label: string }
export interface DiagNode {
  id: string; label: string; x: number; y: number; // fractions of stage
  w: number; h: number; tone?: 'accent' | 'warn' | 'violet' | 'plain';
}
export interface DiagEdge { from: string; to: string; label?: string; dashed?: boolean }
export interface TimelineItem { when: string; what: string }

export type SceneSpec =
  | { kind: 'chapter'; part: string; title: string; contents: string[]; dur: number }
  | { kind: 'quote'; text: string; attrib: string; dur: number }
  | { kind: 'bullets'; kicker: string; title: string; bullets: Bullet[]; caption?: string; dur: number }
  | { kind: 'flow'; kicker: string; title: string; steps: (string | FlowStep)[]; caption?: string; vertical?: boolean; dur: number }
  | { kind: 'compare'; kicker: string; title: string; left: CompareCol; right: CompareCol; caption?: string; dur: number }
  | { kind: 'table'; kicker: string; title: string; headers: string[]; rows: string[][]; caption?: string; dur: number }
  | { kind: 'stats'; kicker: string; title: string; stats: Stat[]; caption?: string; dur: number }
  | { kind: 'diagram'; kicker: string; title: string; nodes: DiagNode[]; edges: DiagEdge[]; caption?: string; dur: number }
  | { kind: 'code'; kicker: string; title: string; code: string[]; caption?: string; dur: number }
  | { kind: 'timeline'; kicker: string; title: string; items: TimelineItem[]; dur: number }
  | { kind: 'metric'; kicker: string; title: string; big: string; num?: number; prefix?: string; suffix?: string; decimals?: number; points: string[]; caption?: string; dur: number }
  | { kind: 'close'; title: string; lines: string[]; dur: number };

export interface Act {
  id: number;
  slug: string;
  name: string;
  kicker: string;
  /** Musical character of this act: 0 calm .. 1 driving. */
  energy: number;
  /** Chord roots (semitones relative to A2=110Hz root area) + mode color per act. */
  roots: number[];
  filename: string;
  scenes: SceneSpec[];
}

export const sceneDur = (s: SceneSpec): number => s.dur;
