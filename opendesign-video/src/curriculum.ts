import type { Part } from './types.js';
import { part01 } from './content/part01.js';
import { part02 } from './content/part02.js';
import { part03 } from './content/part03.js';
import { part04 } from './content/part04.js';
import { part05 } from './content/part05.js';
import { part06 } from './content/part06.js';

/**
 * The complete course curriculum — every topic in
 * `johnlikescarrot/system-design-primer` (README + solutions/), ordered for
 * learning: method -> trade-offs -> infrastructure -> data -> async -> APIs ->
 * interview case studies.
 */
export const PARTS: Part[] = [part01, part02, part03, part04, part05, part06];

export const curriculum = PARTS;
