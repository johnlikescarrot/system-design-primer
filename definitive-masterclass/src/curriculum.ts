import type { Part } from './types.js';
import { trailer } from './content/trailer.js';

/**
 * The Definitive Edition curriculum.
 *
 * Parts 01–06 adapt the complete OpenDesign course in
 * `../opendesign-video/src/content/` (same CC BY 4.0 Primer source),
 * refreshed with per-scene narration. Parts 07–09 are new, closing the
 * coverage gaps identified in `AUDIT.md` from the v1 release course
 * (33 chapters), the field manual and the reasoning masterclass.
 *
 * Content files are added part by part in synchronized PRs; until a part
 * file exists it is not listed here, so the renderer always builds.
 */
export const PARTS: Part[] = [];

export { trailer };
