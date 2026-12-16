import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const base='ae9bbd7b02d90b9866215de185217d33f39ab733';
const paths=execFileSync('git',['ls-tree','-r','--name-only',base],{cwd:root,encoding:'utf8'}).trim().split('\n');
const inventory=paths.map(path=>{
  const bytes=execFileSync('git',['show',`${base}:${path}`],{cwd:root,maxBuffer:40*1024*1024});
  const ext=path.split('.').at(-1);
  let role='Repository support / metadata';
  if(path==='README.md') role='Primary English concept source; adapted in chapters 01–10, 20–23';
  else if(/README-(ja|zh)/.test(path)) role='Translated parallel text; English canonical lessons consolidate duplicate material';
  else if(path.includes('solutions/system_design/') && ext==='md') role='Worked example; chapters 11–18';
  else if(path.includes('solutions/object_oriented_design/') && ['py','ipynb'].includes(ext!)) role='Object model / notebook sketch; chapter 19 and TypeScript exercises';
  else if(path.startsWith('solutions/') && ext==='py') role='Historical code sketch; discussed in associated worked example, not claimed production-ready';
  else if(['png','jpg','jpeg'].includes(ext!)) role='Original illustration reference; course uses original redraws, not exhaustive reproduction';
  else if(ext==='graffle') role='Binary/XML authoring counterpart to illustration; inventoried, not separately narrated';
  else if(ext==='apkg') role='Spaced-repetition deck; usage discussed in chapter 22; card contents not all narrated';
  const text=['md','py','sh','yaml','yml'].includes(ext!) || ['.gitignore','.gitattributes','LICENSE.txt'].includes(path);
  let headings:string[]=[]; let definitions:string[]=[]; let notebookCells:number|undefined;
  if(text) { const s=bytes.toString(); headings=[...s.matchAll(/^#{1,6}\s+(.+)$/gm)].map(x=>x[1]);definitions=[...s.matchAll(/^\s*(?:class|def)\s+([^(:]+)/gm)].map(x=>x[1]); }
  if(ext==='ipynb') { const n=JSON.parse(bytes.toString()); notebookCells=(n.cells??n.worksheets?.flatMap((w:any)=>w.cells)??[]).length; }
  return {path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),role,...(headings.length?{headings}:{}),...(definitions.length?{definitions}:{}),...(notebookCells!==undefined?{notebookCells}:{})};
});
writeFileSync(resolve(root,'reasoning-masterclass/source-inventory.json'),JSON.stringify({base,scope:'All files checked into the base commit. Inventory is not a claim of exhaustive human review of every binary, translation, flashcard or external link.',files:inventory},null,2)+'\n');
const map:Record<string,string>={
'Motivation':'01, 22 — course orientation; realistic interview expectations',
'Anki flashcards':'22 — retrieval practice; decks inventoried, not read aloud in full',
'Contributing':'Companion README and attribution; project process, not technical lecture',
'Index of system design topics':'All technical topics consolidated below',
'Study guide':'22 — timelines, practice and self-assessment',
'How to approach a system design interview question':'01, 02, 22 — four passes and mock interview',
'System design interview questions with solutions':'11–18 — all eight worked case studies',
'Object-oriented design interview questions with solutions':'19 — all six exercises; 16, 23 — LRU and tested examples',
'System design topics: start here':'01 — orientation; linked external lecture/article remain further reading',
'Performance vs scalability':'02 — bottlenecks and scale dimensions',
'Latency vs throughput':'02 — queueing, Little’s law and tail latency',
'Availability vs consistency':'03 — precise CAP discussion and operation-specific choices',
'Consistency patterns':'03, 06 — weak/eventual/strong and session guarantees',
'Availability patterns':'03, 18 — failover, replication, recovery and arithmetic',
'Domain name system':'04 — records, caching, routing and DNS limitations',
'Content delivery network':'04, 21 — push/pull, key safety, origin and video delivery',
'Load balancer':'04 — L4/L7, algorithms, draining and horizontal scale',
'Reverse proxy (web server)':'04 — overlapping proxy and load-balancer roles',
'Application layer':'04 — statelessness, microservices and service discovery',
'Database':'06 — relational tuning, replication, federation, sharding, denormalization; four NoSQL families',
'Cache':'07, 16 — locations, query/object granularity, aside/through/behind/ahead, failure and LRU',
'Asynchronism':'08 — message/task queues, backpressure, ordering, batch and streams',
'Communication':'05 — HTTP, TCP, UDP/QUIC, RPC, REST and API failure contracts',
'Security':'10, 21 — threat model, auth, encryption, tenancy, abuse and cost',
'Appendix':'02, 20–22 — estimation, additional prompt families and bibliography guidance; not every external architecture reproduced',
'Under development':'06, 08, 20 — consistent hashing, MapReduce, scatter/gather explicitly supplemented',
'Credits':'Closing narration and THIRD_PARTY_NOTICES.md',
'Contact info':'Source project metadata; intentionally not narrated as course contact details',
'License':'Opening/closing, README and THIRD_PARTY_NOTICES.md — CC BY 4.0 attribution',
};
const readme=inventory.find(f=>f.path==='README.md')!;
const original=execFileSync('git',['show',`${base}:README.md`],{cwd:root,encoding:'utf8'});
const h2=[...original.matchAll(/^## (.+)$/gm)].map(m=>m[1]);
for(const h of h2) if(!map[h]) throw new Error('Missing source section classification: '+h);
const links=new Set([...original.matchAll(/https?:\/\/[^\s)>"\]]+/g)].map(m=>m[0]));
const report=`# Source coverage and editorial decisions\n\nBase: \`${base}\`. Inventoried **${inventory.length} checked-in files**, with hashes and text structure in [source-inventory.json](source-inventory.json). This is a scope/accountability report, not a claim that every external link, translation, binary authoring file or flashcard was exhaustively studied or narrated.\n\n## Main source map\n\n| README section | Course treatment |\n|---|---|\n${h2.map(h=>`| ${h} | ${map[h]} |`).join('\n')}\n\n## Worked designs\n\n${['pastebin','twitter','web_crawler','mint','social_graph','query_cache','sales_rank','scaling_aws'].map((n,i)=>`- Chapter ${11+i}: [${n}](../solutions/system_design/${n}/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.`).join('\n')}\n\n## Low-level exercises\n\nChapter 19 covers deck of cards, parking lot, call center, hash table, LRU cache and online chat. Notebook cells and Python definitions are indexed in the inventory. Incomplete source methods are discussed as sketches, not silently represented as runnable complete implementations.\n\n## Deliberate corrections\n\n- CAP: operation-specific behavior during partitions; formal availability is not an uptime SLA.\n- NoSQL: avoid the historical blanket claim that the category lacks transactions or strong consistency.\n- Cache: write-through is not an automatic cross-system transaction; TTL alone is not a universal staleness proof.\n- Crawler reducer: emitting only count=1 drops all repeated URLs. Emit each unique key once.\n- Crawler transport: HTTP fetchers cannot arbitrarily switch remote websites to raw UDP.\n- Financial credentials: one-way password hashes cannot authenticate to an external bank. Prefer consent tokens; recoverable secrets require encryption and access controls.\n- Historical hardware latencies and service sizes are examples, not current benchmark guarantees.\n- Random short identifiers still require atomic uniqueness enforcement; MD5 is not a security mechanism.\n\n## External bibliography and non-lecture material\n\nThe primary README contains ${links.size} distinct HTTP(S) references (simple source extraction). Those include company engineering blogs, real-world architectures, books, videos and attribution links. They remain source bibliography, **not verified current resources and not all fetched**. Translated README and worked-example variants are parallel text, not extra English chapters. Images and Graffle files are illustration references; original teaching diagrams replace them in the course. Contribution/translation instructions, contact metadata, EPUB tooling and GitHub templates are repository support, not system-design lessons. Anki decks are companion revision aids rather than an additional claim of fully narrated content.\n\n## Explicit extensions beyond this historical checkout\n\nSession/causal guarantees, idempotency, outbox/sagas, operational SLOs, deployment and schema migration, rate limiting, modern upload/video delivery, payment workflows, consensus/fencing, approximate structures, geospatial/ID considerations and collaborative editing are original introductory extensions. They are not attributed to nonexistent completed source sections. Their depth is introductory; they do not replace specialist protocol literature.\n\n## Publication limitations\n\nThe result is a broad roughly hour-long course, not a defensible claim to be the most comprehensive tutorial ever produced. Narration is offline synthetic speech. Captions use proportional word timing, not speech alignment. MP4 rendering is an offline SVG/FFmpeg export of the same scene assets; OpenDesign daemon export is **not** claimed to have run.\n`;
writeFileSync(resolve(root,'reasoning-masterclass/COVERAGE.md'),report);
console.log(`Inventoried ${inventory.length} files, ${readme.headings?.length} README headings, ${h2.length} major sections, ${links.size} external references.`);
