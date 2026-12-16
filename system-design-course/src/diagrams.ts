import { esc } from './util.js';
type Labels = [string,string,string,string,string,string];
const graphs:Record<string,Labels>={
 overview:['Requirements|What users need','Invariants|What must stay true','Ownership|Who decides','Scale|Measure the limit','Failure|Recover safely','Evidence|Test the promise'],
 request:['Client|User or device','Edge / proxy|Route and protect','Application|Business contract','Cache|Reusable answers','SQL source|Authoritative state','Object store|Large immutable bytes'],
 requirements:['Actors|Who uses it?','Workflows|What do they do?','Scope|What is excluded?','SLOs|How good is good?','Invariants|What cannot break?','Assumptions|What may change?'],
 invariants:['Intent|Requested action','Authorize|Allowed for this user?','Atomic decision|Protect the invariant','Commit|Durable source','Projection|Derived read model','Reconcile|Detect and repair'],
 method:['1 · Clarify|Scope and promises','2 · Estimate|Rates and units','3 · Baseline|Trace read and write','4 · Deep dive|Hardest invariant','5 · Stress|Scale and failure','6 · Summarize|Trade-offs and gaps'],
 learning:['Recall|Explain from memory','Sketch|Draw before reading','Compare|Find the difference','Counterexample|Break an assumption','Implement|Test a small model','Repeat|Spaced review'],
 capacity:['Demand|Events / period','Rate|Average and peak','Amplification|Internal operations','Footprint|Bytes and retention','Headroom|Survive loss','Validation|Load test the model'],
 latency:['Client|End-to-end budget','Network|RTT and transfer','Queue|Waiting for capacity','CPU|Work and serialization','Storage|Access and contention','Tail|Slowest dependency'],
 fanout:['Committed event|Stable identity','Partition work|Bound the chunks','Worker pool|Retries and budgets','Recipient A|Materialized inbox','Recipient B|Materialized inbox','Read + merge|Hydrate and authorize'],
 observability:['User outcome|Success and freshness','Metrics|Rates and distributions','Trace|Critical request path','Logs|Structured events','Saturation|Queue / IO / CPU','Action|Runbook and owner'],
 consistency:['Client write|Acknowledgement point','Primary|Order the mutation','Replica|Apply the log','Fresh read|Version-aware route','Stale read|Defined allowance','Repair|Catch up safely'],
 transactions:['Request A|Concurrent intent','Request B|Concurrent intent','State owner|Serialize or constrain','Invariant|Still valid after commit','Commit log|Durable change','Readers|Chosen isolation'],
 quorum:['Client|Read / write request','Leader or router|Protocol and membership','Replica 1|Versioned state','Replica 2|Versioned state','Replica 3|Versioned state','Commit rule|R + W needs context'],
 consensus:['Client|Stable command ID','Leader · epoch 7|Propose log entry','Follower 1|Replicate and vote','Follower 2|Replicate and vote','Quorum commit|Ordered decision','State machine|Apply deterministically'],
 availability:['Traffic|User-visible success','Routing|Health and admission','Zone A|Independent capacity','Zone B|Independent capacity','Shared risk|Code / config / keys','Recovery|Tested failover'],
 failover:['Primary · epoch 7|Current writer','Failure detector|Uncertainty, not proof','Quorum|Authorize promotion','Standby · epoch 8|New writer','Fence old leader|Reject epoch 7','Client routing|Reconnect and retry'],
 recovery:['Committed state|Durability contract','Replica|Fast service recovery','Isolated backup|Recover older history','Restore|Clean environment','Validate|Integrity and freshness','Resume|RTO and RPO'],
 reliability:['Incoming work|Deadline and priority','Admission|Bound in-flight work','Core path|Protect essentials','Optional path|Shed or degrade','Retry budget|Backoff and jitter','Recovery|Observe and reconcile'],
 edge:['Client|Cached DNS answer','Resolver|Recursive lookup','Authoritative DNS|Endpoint records','CDN edge|Cache eligible content','Load balancer|Healthy destination','Origin|Protected capacity'],
 balancer:['Clients|Peak offered load','Load balancer|Route / drain / limit','App replica A|Bounded connections','App replica B|Bounded connections','Shared state|Sessions and data','Downstream|Finite capacity'],
 api:['Consumer|Stable contract','HTTP / RPC|Identity and deadline','Service owner|Validate and authorize','State|Atomic decision','Result|Success or pending','Compatibility|Versions and limits'],
 protocols:['Application|Message semantics','Framing|Request and response','Transport|Stream or datagram','Network|Loss and delay','Timeout|Outcome may be unknown','Recovery|Safe replay or repair'],
 services:['Boundary|Business ownership','Module A|Local invariant','Module B|Local invariant','Contract|Explicit remote calls','Discovery|Identity and health','Operations|Deploy and observe'],
 index:['Access pattern|Filter and order','Query planner|Choose the path','B-tree index|Composite key order','Table rows|Fetch needed fields','Write path|Maintain each index','Measure|Plan / rows / latency'],
 projection:['Source of truth|Committed facts','Durable log|Versioned events','Projector|Idempotent processing','Read model|Fast derived answer','Freshness|Observable delay','Rebuild|Replay and reconcile'],
 sharding:['Logical dataset|Ownership key','Partition map|Versioned routing','Shard A|Subset + replicas','Shard B|Subset + replicas','Shard C|Subset + replicas','Cross-shard work|Bound fanout'],
 migration:['Old owner|Current authority','Snapshot|Consistent boundary','Change stream|Catch up mutations','New owner|Verify parity','Cutover|Epoch or cohort','Rollback|Preserve new writes'],
 stores:['Access pattern|Start here','Relational|Constraints and joins','Key-value|Direct keyed access','Document|Aggregate records','Wide-column|Partition + clustering','Specialized|Graph / search / OLAP'],
 cache:['Client|Requested object','Application|Freshness policy','Cache|Hit: return answer','Origin|Miss: authoritative read','Fill / invalidate|Version and TTL','Protection|Coalesce and limit'],
 lru:['Key lookup|Hash map','Newest · head|Most recently used','Middle node|prev ↔ next','Oldest · tail|Eviction candidate','On hit|Detach + prepend','On eviction|Delete list + map'],
 queue:['Producer|Durable acceptance','Queue / log|Bounded retained work','Worker pool|Controlled concurrency','Side effect|Stable operation ID','Retry / DLQ|Budget and ownership','Status|Pending → completed'],
 log:['Committed events|Stable identity','Partition 0|Ordered sequence','Partition 1|Ordered sequence','Consumer A|Own cursor and state','Consumer B|Own cursor and state','Checkpoint|Replayable progress'],
 outbox:['Business request|Stable operation ID','One transaction|State + outbox row','Committed outbox|No dual-write gap','Relay / CDC|May publish again','Consumer|Deduplicate + apply','External effect|Reconcile uncertainty'],
 hashring:['Key space|Stable hash','Membership|Versioned node set','Owner A|Virtual partitions','Owner B|Virtual partitions','Owner C|Virtual partitions','Membership change|Move only affected keys'],
 mapreduce:['Input records|Validate and parse','Map|Emit typed key / value','Shuffle|Group equal keys','Reduce|Aggregate safely','Rank / publish|Stable comparator','Recompute|Deterministic replay'],
 stream:['Events|Event time + identity','Partitioned log|Durable replay','Stateful processor|Window and dedupe','Watermark|Lateness policy','Materialized result|Versioned updates','Checkpoint|State + input position'],
 security:['Caller|Untrusted input','Authenticate|Establish identity','Authorize|Object + tenant scope','Validate|Size / type / protocol','Secrets and keys|Least privilege','Audit|Sensitive-data limits'],
 lifecycle:['Collect|Minimum needed data','Store|Owner and retention','Derive|Cache / index / view','Revoke or delete|Policy and tombstone','Backup|Explicit retained history','Verify|No accidental resurrection'],
 ratelimit:['Caller identity|Account / tenant / key','Token bucket|Capacity + refill rate','Atomic consume|Enough tokens?','Admit|Bounded useful work','Reject / delay|Retry guidance','Observe|Fairness and abuse'],
 cost:['Useful action|Chosen denominator','Compute|Active + spare capacity','Data|Storage + indexes','Transfer|Egress + replication','Operations|People and risk','Unit cost|Measure and improve'],
 pastebin:['Create / read|POST / GET','Paste API|Validate + expiry','Metadata SQL|ID → object + lifetime','Object storage|Text body','Cache / CDN|Bounded public reuse','Analytics log|Async counts'],
 ids:['Input identity|Range or secure entropy','Allocator|Unique ownership','Encoding|Base62 ≠ encryption','Unique index|Atomic collision check','Public ID|Scope and access policy','Retry / reserve|No check-then-insert race'],
 timeline:['Post API|Commit source + event','Author store|Durable post history','Fanout workers|Bounded recipient chunks','Home inbox|Post IDs, not full copies','Read + hydrate|Merge celebrity posts','Search index|Separate freshness path'],
 crawler:['Frontier|Priority + next fetch','Host scheduler|Politeness and lease','Fetcher|Restricted network','Parser + dedupe|Text / links / signature','Object archive|Versioned fetch record','Search index|Async projection'],
 finance:['Link accounts|Delegated access','Scheduler|Provider rate budgets','Import workers|Cursor and provenance','Transactions|Dedupe + corrections','Spending view|Month / category / currency','Budget alerts|Stable delivery intent'],
 graph:['Source user|BFS frontier','Routing map|Person → shard','Adjacency A|Batch neighbor lists','Adjacency B|Batch neighbor lists','Visited + parent|Per-query state','Path result|Privacy + work budget'],
 ranking:['Sales facts|Stable sale identity','Hourly buckets|Category + product','Rolling sum|Window and corrections','Top-k|Descending stable score','New generation|Validate complete result','Serving cache|Atomic version pointer'],
 evolution:['One simple system|Observe first','Separate resources|App / SQL / blobs','Replicate apps|Availability + capacity','Relieve reads|Index / cache / replicas','Async work|Bounded workers','Partition|Only when justified'],
 chat:['Device A|Stable message identity','Gateway|Connection lease','Conversation owner|Authorize + sequence','Message log|Durable acceptance','Delivery workers|Device cursors','Device B|Replay and dedupe'],
 media:['Authorize upload|Scope / size / expiry','Object ingest|Resumable transfer','Validate + scan|Quarantine unsafe input','Transcode DAG|Versioned renditions','Manifest + segments|Adaptive delivery','CDN + client|Bandwidth and access'],
 files:['Sync client|Local changes + cursor','Metadata owner|File identity + version','Object manifest|Ordered chunk references','Chunk store|Integrity + lifecycle','Change log|Versions + tombstones','Other clients|Reconcile conflicts'],
 payments:['Payment intent|Caller-scoped identity','Workflow state|Pending is not failed','Provider|Uncertain external effect','Ledger|Balanced committed facts','Reconciliation|Callback + query + audit','Notification|Derived status'],
 reservation:['Browse view|May be slightly stale','Hold request|Idempotent operation','Inventory owner|Atomic seat decision','Payment intent|External workflow','Confirm / expire|Versioned transition','Reconcile|Late success policy'],
 exchange:['Validated order|Identity and risk','Sequencer|Instrument-local order','Matching engine|Deterministic state','Durable journal|Replay and failover','Market data|Committed outcomes','Reporting|Off the critical path'],
 search:['Documents|Versioned source','Ingestion|Parse and tokenize','Inverted index|Term → postings','Query analysis|Normalize semantics','Retrieve + rank|Bounded scatter-gather','Hydrate + allow|Current access policy'],
 recommendation:['Signals|Consent + identity','Candidate generation|Bounded diverse set','Feature access|Fresh and compatible','Ranker|Versioned model','Policy filter|Safety and availability','Feedback|Quality + outcomes'],
 storageengine:['Write request|Durability boundary','WAL|Sync policy','Memory table|Mutable sorted state','Immutable files|Flush + indexes','Compaction|Read / write / space cost','Recovery|Replay + tombstones'],
 collaboration:['Editor A|Local operation IDs','Document owner|Authorize + order','Operation log|Durable history','Merge algorithm|OT or chosen CRDT','Snapshot|Known log boundary','Editor B|Reconnect + reconcile'],
 geo:['Location updates|Version + expiry','Spatial cells|Resolution + ownership','Candidate query|Neighbor cells','Exact distance|Filter and rank','Assignment owner|Exclusive reservation','Privacy|Scope + precision'],
 game:['Client input|Untrusted commands','Game owner|Validate turn / action','Authoritative state|Deterministic rules','Durable history|Replay or checkpoint','Client projection|Prediction + reconcile','Hidden information|Do not disclose'],
 callcenter:['Incoming call|Required capability','Dispatcher|Fair queue policy','Operator pool|Available ownership','Supervisor pool|Escalation path','Director pool|Final capability','Completion|Release + dispatch'],
 cards:['Deck|52 unique identities','Shuffle policy|Appropriate randomness','Deal|Transfer one card','Hand|Own card collection','Scoring strategy|Game-specific rules','Invariant|No duplicate dealing'],
 parking:['Vehicle request|Fit + required count','Level / row|Contiguous candidates','Validate set|All spots available','Reserve atomically|No partial ownership','Parked vehicle|Track every spot','Release once|Restore exact capacity'],
 ringbuffer:['Logical index|Public array view','Offset|Normalized rotation','Physical index|(offset + i) mod N','Storage|Backing array','Iteration|Same mapping rule','Boundaries|Empty / full semantics'],
};
const aliases:Record<string,string>={slo:'availability',tradeoffs:'overview',storage:'stores',replication:'consistency'};
export const diagramNames=Object.keys(graphs).concat(Object.keys(aliases),['cap']);
const svgHeader='<svg class="architecture" viewBox="0 0 1040 570" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logical architecture diagram">';
export function diagram(name:string):string {
 if(name==='cap')return svgHeader+`<defs><marker id="arrow-cap" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9" fill="#9bb1ce"/></marker></defs><rect x="40" y="80" width="430" height="330" rx="24" fill="#10243a" stroke="#3f607c"/><rect x="570" y="80" width="430" height="330" rx="24" fill="#10243a" stroke="#3f607c"/><text x="80" y="133" class="svg-label">REGION A</text><text x="610" y="133" class="svg-label">REGION B</text><rect x="100" y="190" width="310" height="120" rx="18" fill="#183c43" stroke="#76e5c1"/><rect x="630" y="190" width="310" height="120" rx="18" fill="#183c43" stroke="#76e5c1"/><text x="255" y="240" text-anchor="middle" class="svg-title">Replica A</text><text x="255" y="278" text-anchor="middle" class="svg-detail">balance: 100</text><text x="785" y="240" text-anchor="middle" class="svg-title">Replica B</text><text x="785" y="278" text-anchor="middle" class="svg-detail">balance: ?</text><path d="M415 250H490M550 250H625" stroke="#ffb580" stroke-width="5" stroke-dasharray="10 8"/><path d="M507 227L534 274M534 227L507 274" stroke="#ffb580" stroke-width="6"/><text x="520" y="458" text-anchor="middle" class="svg-title" fill="#ffb580">PARTITION: REQUIRED COMMUNICATION FAILS</text><text x="520" y="505" text-anchor="middle" class="svg-detail">Reject / delay for one-copy order — or accept a weaker contract</text></svg>`;
 const labels=graphs[aliases[name]??name];if(!labels)throw new Error(`unknown diagram ${name}`);
 type Edge=[number,number];
 // Sequential models use a reading-order snake. Architectures below specify
 // their real dependencies instead of forcing every system through one chain.
 const snake=[[170,140],[520,140],[870,140],[870,390],[520,390],[170,390]];
 const grid=[[170,140],[520,140],[870,140],[170,390],[520,390],[870,390]];
 const plans:Record<string,{coords:number[][];edges:Edge[];note:string}>={
  request:{coords:grid,edges:[[0,1],[1,2],[2,3],[2,4],[2,5]],note:'REQUEST PATH + DATA DEPENDENCIES · RESPONSES OMITTED'},
  fanout:{coords:grid,edges:[[0,1],[1,2],[2,3],[2,4],[3,5],[4,5]],note:'DURABLE SOURCE → BOUNDED WORK → MATERIALIZED INBOXES'},
  transactions:{coords:grid,edges:[[0,2],[1,2],[2,3],[3,4],[4,5]],note:'CONCURRENT INTENTS MEET AT ONE INVARIANT OWNER'},
  quorum:{coords:grid,edges:[[0,1],[1,2],[1,3],[1,4],[2,5],[3,5],[4,5]],note:'COMMIT DEPENDS ON THE PROTOCOL, NOT JUST THE COUNT'},
  consensus:{coords:grid,edges:[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]],note:'LEADER PROPOSES · QUORUM COMMITS · STATE MACHINE APPLIES'},
  availability:{coords:grid,edges:[[0,1],[1,2],[1,3],[4,2],[4,3],[2,5],[3,5]],note:'MULTIPLE ZONES DO NOT REMOVE SHARED FAILURE MODES'},
  balancer:{coords:grid,edges:[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[3,5]],note:'ROUTE ONLY TO HEALTHY CAPACITY · BOUND DOWNSTREAM LOAD'},
  sharding:{coords:grid,edges:[[0,1],[1,2],[1,3],[1,4],[2,5],[3,5],[4,5]],note:'OWNERSHIP PARTITIONS DATA · REPLICATION IS WITHIN A SHARD'},
  stores:{coords:grid,edges:[[0,1],[0,2],[0,3],[0,4],[0,5]],note:'ALTERNATIVES, NOT A MANDATORY STACK · CHOOSE BY ACCESS PATTERN'},
  cache:{coords:grid,edges:[[0,1],[1,2],[1,3],[3,4],[4,2],[5,1]],note:'HIT: REUSE · MISS: READ ORIGIN · FILL / INVALIDATE WITH POLICY'},
  log:{coords:grid,edges:[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]],note:'ORDER IS PER PARTITION · CONSUMERS OWN THEIR PROGRESS'},
  hashring:{coords:grid,edges:[[0,1],[1,2],[1,3],[1,4],[5,1]],note:'MEMBERSHIP CHANGE MOVES A SUBSET OF KEYS · HOT KEYS REMAIN'},
  pastebin:{coords:snake,edges:[[0,1],[1,2],[1,3],[2,4],[3,4],[1,5]],note:'SQL OWNS ID + EXPIRY · OBJECT STORE OWNS BODY · CACHE IS DERIVED'},
  timeline:{coords:snake,edges:[[0,1],[1,2],[2,3],[3,4],[1,4],[1,5]],note:'PUSH ORDINARY AUTHORS · PULL CELEBRITIES · HYDRATE AND AUTHORIZE'},
  graph:{coords:grid,edges:[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]],note:'BATCH ADJACENCY FETCHES · VISITED AND PARENT STATE ARE REQUEST-LOCAL'},
  reservation:{coords:snake,edges:[[0,1],[1,2],[2,3],[3,4],[4,2],[3,5],[5,4]],note:'INVENTORY OWNER DECIDES · PAYMENT OUTCOME MAY ARRIVE LATE'},
  payments:{coords:snake,edges:[[0,1],[1,2],[1,3],[2,4],[4,1],[3,5]],note:'WORKFLOW OWNS STATUS · LEDGER OWNS FACTS · RECONCILE UNCERTAINTY'},
  search:{coords:grid,edges:[[0,1],[1,2],[3,4],[2,4],[4,5]],note:'INDEX BUILD PATH ABOVE · QUERY PATH BELOW · AUTHORIZE AT SERVING'},
  callcenter:{coords:snake,edges:[[0,1],[1,2],[2,3],[3,4],[2,5],[4,5],[5,1]],note:'ESCALATE REQUIRED CAPABILITY · COMPLETION RELEASES OWNERSHIP'},
 };
 const plan=plans[aliases[name]??name],coords=plan?.coords??snake;
 const edges:Edge[]=plan?.edges??[[0,1],[1,2],[2,3],[3,4],[4,5]];
 const edge=(a:number,b:number)=>{
  const [x,y]=coords[a],[u,v]=coords[b],dx=u-x,dy=v-y;
  // A long horizontal edge must arc around the intervening node.
  if(dy===0&&Math.abs(dx)>400){const sign=y<250?1:-1,ay=y+70*sign,cy=y+135*sign;return `<path d="M${x},${ay} C${x},${cy} ${u},${cy} ${u},${ay}" class="edge"/>`;}
  const horizontal=Math.abs(dx)>=Math.abs(dy),rx=horizontal?145:0,ry=horizontal?0:70;
  const ax=x+(dx?Math.sign(dx)*rx:0),ay=y+(dy?Math.sign(dy)*ry:0),bx=u-(dx?Math.sign(dx)*rx:0),by=v-(dy?Math.sign(dy)*ry:0);
  return `<path d="M${ax},${ay} L${bx},${by}" class="edge"/>`;
 };
 let out=svgHeader+`<defs><marker id="a-${name}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9" fill="#8aabc7"/></marker></defs><g fill="none" stroke="#627f9f" stroke-width="3" marker-end="url(#a-${name})">`;
 out+=edges.map(([a,b])=>edge(a,b)).join('')+'</g>';
 const wrap=(s:string,n:number)=>{const lines:string[]=[];let line='';for(const w of s.split(' ')){if(line&&line.length+w.length+1>n){lines.push(line);line=w;}else line+=(line?' ':'')+w;}if(line)lines.push(line);return lines;};
 labels.forEach((s,i)=>{
  const [title,detail]=s.split('|'),[x,y]=coords[i],titles=wrap(title,18),details=wrap(detail,29);
  const text=(lines:string[],start:number,step:number,cls:string)=>`<text x="${x}" y="${start}" text-anchor="middle" class="${cls}">`+lines.map((line,j)=>`<tspan x="${x}" dy="${j?step:0}">${esc(line)}</tspan>`).join('')+'</text>';
  out+=`<g class="node node-${i}" data-node="${i}"><rect x="${x-145}" y="${y-70}" width="290" height="140" rx="20" fill="${i===0?'#173934':'#11243a'}" stroke="${i===0?'#76e5c1':'#45627d'}" stroke-width="2.5"/>${text(titles,y-(titles.length>1?32:12),28,'svg-title')}${text(details,y+24,23,'svg-detail')}</g>`;
 });
 return out+`<text x="520" y="552" text-anchor="middle" class="svg-note">${esc(plan?.note??'REASONING SEQUENCE · OWNERSHIP AND GUARANTEES MATTER MORE THAN BOX COUNT')}</text></svg>`;
}
