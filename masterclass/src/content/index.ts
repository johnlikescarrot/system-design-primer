/** Loads all 14 parts that exist on disk (part01.ts … part14.ts). */
import type { Part } from './types.js';

const TOTAL_PARTS = 14;

export async function loadAllParts(): Promise<Part[]> {
  const parts: Part[] = [];
  for (let i = 1; i <= TOTAL_PARTS; i++) {
    const id = `part${String(i).padStart(2, '0')}`;
    try {
      const mod = (await import(`./${id}.js`)) as Record<string, Part>;
      const part = mod[id];
      if (part) parts.push(part);
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    }
  }
  return parts;
}

export async function loadPart(n: number): Promise<Part> {
  const id = `part${String(n).padStart(2, '0')}`;
  const mod = (await import(`./${id}.js`)) as Record<string, Part>;
  const part = mod[id];
  if (!part) throw new Error(`Part ${n} not found`);
  return part;
}
