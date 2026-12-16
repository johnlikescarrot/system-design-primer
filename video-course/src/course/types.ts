export type Layout = 'title' | 'cards' | 'flow' | 'compare' | 'metric' | 'checklist' | 'closing';

export interface Scene {
  id: string;
  title: string;
  eyebrow?: string;
  layout?: Layout;
  points: string[];
  flow?: string[];
  metric?: { value: string; label: string; detail: string };
  compare?: { left: [string, string, string]; right: [string, string, string] };
  note?: string;
  quiz?: string;
  narration: string;
  sources: string[];
}

export interface Module {
  id: string;
  title: string;
  label: string;
  summary: string;
  scenes: Scene[];
}

export const s = (value: Scene): Scene => value;
export const m = (value: Module): Module => value;

export const primer = (anchor: string) => `README.md#${anchor}`;
export const solution = (name: string) => `solutions/system_design/${name}/README.md`;
export const object = (name: string, file: string) => `solutions/object_oriented_design/${name}/${file}`;
