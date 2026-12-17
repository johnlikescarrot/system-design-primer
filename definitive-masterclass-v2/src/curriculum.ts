import type { Part } from './types.js';
import { trailer } from './content/trailer.js';
import { part01 } from './content/part01.js';
import { part02 } from './content/part02.js';
import { part03 } from './content/part03.js';
import { part04 } from './content/part04.js';
import { part05 } from './content/part05.js';
import { part06 } from './content/part06.js';
import { part07 } from './content/part07.js';
import { part08 } from './content/part08.js';
import { part09 } from './content/part09.js';
import { part10 } from './content/part10.js';
import { part11 } from './content/part11.js';
import { part12 } from './content/part12.js';
import { part13 } from './content/part13.js';
import { part14 } from './content/part14.js';
import { part15 } from './content/part15.js';
import { part16 } from './content/part16.js';

/**
 * The Definitive Edition curriculum — 16 parts in the finished film:
 *
 * - Parts 01–12 (below): the complete OpenDesign course from
 *   `../opendesign-video/` (method, trade-offs, availability &
 *   infrastructure, databases, caching & asynchronism, networking/APIs/
 *   security, interview playbook with all 8 case studies + OOD),
 *   adapted with per-scene narration by `src/adapt-content.ts` and
 *   split into half-parts so each rendered MP4 stays under Git's
 *   100 MB limit at CRF 18.
 * - Parts 13–16: new material closing the gaps found in AUDIT.md —
 *   production depth (estimation drills, tails/queues, security/
 *   privacy/abuse, circuit breakers; migrations, outbox/idempotency/
 *   sagas, consensus/quorums/clocks, multi-region, cost), extended
 *   case studies (chat/notifications, media, payments, search;
 *   recommendations, collaboration, location/dispatch, ads), and the
 *   timed mock-interview lab with object-oriented rapid-fire.
 */
export const PARTS: Part[] = [
  part01, part02, part03, part04, part05, part06,
  part07, part08, part09, part10, part11, part12,
  part13, part14, part15, part16,
];

export { trailer };
