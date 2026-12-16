import { SEC_OPENING } from './sections/sec00';
import { SEC_PRINCIPLES } from './sections/sec01';
import { SEC_NETWORKING } from './sections/sec02';
import { SEC_DATA } from './sections/sec03';
import { SEC_CACHING } from './sections/sec04';
import { SEC_ASYNC } from './sections/sec05';
import { SEC_PLAYBOOK } from './sections/sec06';
import { CASES } from './cases';
import { buildCase } from './caseKit';
import type { SceneModel } from './types';

export type Section = { id: string; section: string; title: string; scenes: SceneModel[] };

const caseScenes: SceneModel[] = CASES.flatMap((c) => buildCase(c));

export const SECTIONS: Section[] = [
  { id: 'sec-00', section: 'Opening', title: 'Opening · Why systems stay up (title, agenda, the 4-step method, estimation)', scenes: SEC_OPENING },
  { id: 'sec-01', section: 'Principles', title: 'Principles · Performance, latency, CAP, consistency, availability', scenes: SEC_PRINCIPLES },
  { id: 'sec-02', section: 'Networking', title: 'Networking · DNS, CDN, load balancers, reverse proxy, app layer', scenes: SEC_NETWORKING },
  { id: 'sec-03', section: 'Data', title: 'Data · ACID, replication, federation, sharding, SQL tuning, NoSQL', scenes: SEC_DATA },
  { id: 'sec-04', section: 'Caching', title: 'Caching · Cache levels, cache-aside, write-through, write-behind, refresh-ahead', scenes: SEC_CACHING },
  { id: 'sec-05', section: 'Async & comms', title: 'Async & comms · Queues, HTTP, TCP/UDP, RPC, REST', scenes: SEC_ASYNC },
  { id: 'sec-06', section: 'Playbook & close', title: 'Security, estimation method, interview clock, playbook, exercises, study guide, credits', scenes: SEC_PLAYBOOK },
  { id: 'sec-07', section: 'Worked designs', title: 'Worked designs · Eight complete systems, six scenes each', scenes: caseScenes },
];
