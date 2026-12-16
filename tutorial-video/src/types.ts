import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import type { Caption } from './chrome';

export type SceneModel = {
  id: string;
  section: string;
  kicker: string;
  title: string;
  transition?: 'fade' | 'cut' | 'wipe';
  /** explicit minimum duration in seconds */
  duration?: number;
  captions?: Caption[];
  draw: (ctx: Ctx, t: number, d: number) => void;
};

/** helper to build caption list tersely: caps(0, 'a', 3.2, 'b', ...) */
export function caps(...pairs: (number | string)[]): Caption[] {
  const out: Caption[] = [];
  for (let i = 0; i + 1 < pairs.length; i += 2) {
    out.push({ t: Number(pairs[i]), text: String(pairs[i + 1]) });
  }
  return out;
}

/** derive a minimum duration from captions so text is always readable */
export function captionDuration(c: Caption[] | undefined): number {
  if (!c || !c.length) return 0;
  let need = 0;
  for (let i = 0; i < c.length; i++) {
    const start = c[i].t;
    const end = i + 1 < c.length ? c[i + 1].t : start + Math.max(2.2, c[i].text.length / 13);
    need = Math.max(need, end);
  }
  return Math.ceil(need + 0.9);
}
