import type { DiagramKind } from './diagrams.js';

export interface Beat {
  title: string;
  bullets: string[];
  diagram: { kind: DiagramKind; labels: string[] };
  takeaway: string;
}

export interface Chapter {
  title: string;
  kicker: string;
  beats: Beat[];
}

/**
 * Curriculum for designing any large-scale system and for system design interviews.
 * Figures are standard engineering rules of thumb (latency numbers, powers of two, QPS arithmetic).
 */
export const CHAPTERS: Chapter[] = [
  {
    title: 'Frame the problem',
    kicker: 'Interview framework',
    beats: [
      {
        title: 'Clarify before you design',
        bullets: [
          'Functional requirements: what the system must do, such as post, read, search or pay.',
          'Non-functional requirements: latency, availability, durability, consistency and cost.',
          'Name what you will not build today, so scope stays under control.',
        ],
        diagram: { kind: 'flow', labels: ['Clarify', 'Estimate', 'API', 'Data', 'Scale', 'Operate'] },
        takeaway: 'Spend the first five minutes on questions; requirements drive every later choice.',
      },
      {
        title: 'Sketch the happy path',
        bullets: [
          'Name the core entities and the main read and write paths.',
          'Start with one client, one service and one store.',
          'Add components only when a stated requirement demands them.',
        ],
        diagram: { kind: 'flow', labels: ['Client', 'API', 'Service', 'Store'] },
        takeaway: 'A simple, correct design beats a complex one nobody can explain.',
      },
      {
        title: 'Make trade-offs explicit',
        bullets: [
          'Every design choice gains one property and costs another.',
          'Say the trade-off aloud: latency against consistency, cost against redundancy.',
          'Interviewers grade the reasoning, not one "right" architecture.',
        ],
        diagram: { kind: 'fanout', labels: ['Decision', 'Lower latency', 'Higher cost', 'Weaker consistency'] },
        takeaway: 'State the decision, the gain, the cost and the condition under which you would reverse it.',
      },
    ],
  },
  {
    title: 'Estimate the scale',
    kicker: 'Back-of-envelope numbers',
    beats: [
      {
        title: 'Latency numbers to memorize',
        bullets: [
          'Main memory access is about 100 ns; an SSD random read is about 100 µs.',
          'A disk seek is about 10 ms, so random disk I/O is roughly 100 times slower than SSD.',
          'Round trip inside one datacenter is about 0.5 ms; across an ocean about 150 ms.',
        ],
        diagram: { kind: 'timeline', labels: ['RAM 100 ns', 'SSD 100 µs', 'Disk seek 10 ms', 'DC RTT 0.5 ms', 'Ocean 150 ms'] },
        takeaway: 'Memory is about a thousand times faster than SSD, and the network is the cost you must budget.',
      },
      {
        title: 'From users to QPS',
        bullets: [
          'A day has 86,400 seconds, so average QPS = requests per day ÷ 86,400.',
          'Peak traffic is commonly two to three times the average.',
          'Example: 100 million daily users × 10 requests ≈ 1 billion a day ≈ 11.6K QPS average.',
        ],
        diagram: { kind: 'timeline', labels: ['Average 11.6K', 'Peak ×3 ≈ 35K', 'Node budget 5K', 'Nodes ≈ 7'] },
        takeaway: 'Turn users into requests per second, then requests per second into machines.',
      },
      {
        title: 'Storage, bandwidth and units',
        bullets: [
          'Storage = writes per day × record size × retention × replication factor.',
          'Know powers of two: 2^10 ≈ 1 thousand, 2^20 ≈ 1 million, 2^30 ≈ 1 billion.',
          'Bandwidth = QPS × response size; 1 Gbps is about 125 MB per second.',
        ],
        diagram: { kind: 'timeline', labels: ['1 KB', '1 MB', '1 GB', '1 TB', '1 PB'] },
        takeaway: 'Round aggressively, state your assumptions and keep the units visible.',
      },
    ],
  },
  {
    title: 'Edge and traffic entry',
    kicker: 'Getting requests in',
    beats: [
      {
        title: 'DNS and global routing',
        bullets: [
          'DNS maps names to addresses; its TTL controls how long resolvers cache the answer.',
          'GeoDNS or anycast sends each user toward a nearby region.',
          'DNS failover is slowed by TTLs and by resolver caches that ignore them.',
        ],
        diagram: { kind: 'flow', labels: ['Client', 'DNS', 'Anycast edge', 'Region', 'Service'] },
        takeaway: 'Route users to the nearest healthy region, and plan for DNS to change slowly.',
      },
      {
        title: 'CDN and static content',
        bullets: [
          'A CDN caches static and cacheable responses at points of presence near users.',
          'Cache keys, TTLs and invalidation decide how fresh content can be.',
          'Edge caching cuts origin load and bandwidth dramatically for read-heavy content.',
        ],
        diagram: { kind: 'fanout', labels: ['Origin', 'Edge Europe', 'Edge Asia', 'Edge Americas'] },
        takeaway: 'Push everything cacheable to the edge; keep the origin for what must be fresh.',
      },
      {
        title: 'Load balancers and reverse proxies',
        bullets: [
          'L4 balancers route TCP or UDP; L7 balancers route on paths, headers and cookies.',
          'Algorithms include round robin, least connections and consistent hashing.',
          'Health checks remove failing backends from rotation automatically.',
        ],
        diagram: { kind: 'flow', labels: ['Clients', 'Load balancer', 'Health check', 'Server pool'] },
        takeaway: 'The balancer is itself a component to make redundant, not a single box.',
      },
    ],
  },
  {
    title: 'Scale services horizontally',
    kicker: 'Compute tier',
    beats: [
      {
        title: 'Vertical versus horizontal scaling',
        bullets: [
          'Vertical scaling is simple but limited by hardware and by a larger blast radius.',
          'Horizontal scaling needs stateless services or externalized state.',
          'Sessions and uploads must not depend on any one machine.',
        ],
        diagram: { kind: 'fanout', labels: ['Load balancer', 'App 1', 'App 2', 'App 3'] },
        takeaway: 'Scale out by adding identical stateless workers behind a balancer.',
      },
      {
        title: 'Stateless services and idempotency',
        bullets: [
          'Stateless instances can be added, removed and replaced at any time.',
          'Retried requests must be safe; use idempotency keys for writes.',
          'Store sessions in a shared store or in signed tokens.',
        ],
        diagram: { kind: 'flow', labels: ['Request', 'Idempotency key', 'Handler', 'Store', 'Response'] },
        takeaway: 'Any instance must be able to serve any request, and retries must never duplicate work.',
      },
      {
        title: 'Autoscaling and headroom',
        bullets: [
          'Scale on queue depth or latency, not only on CPU.',
          'Keep headroom to survive a zone failure, often N+1 or N+2 capacity.',
          'Warm-up time and cold caches shape how fast scaling can react.',
        ],
        diagram: { kind: 'timeline', labels: ['Load rises', 'Trigger', 'Scale out', 'Warm caches', 'Stable'] },
        takeaway: 'Autoscaling reacts late; design so the first minutes of a spike are survivable.',
      },
    ],
  },
  {
    title: 'Data storage and replication',
    kicker: 'Choosing and copying data',
    beats: [
      {
        title: 'Choose the store by access pattern',
        bullets: [
          'Relational stores give joins, constraints and transactions; reads scale with replicas.',
          'Key-value and wide-column stores scale massively for known access keys.',
          'Document, graph, search and time-series stores fit specific query shapes.',
        ],
        diagram: { kind: 'flow', labels: ['Access pattern', 'Relational', 'Key-value', 'Wide-column', 'Search'] },
        takeaway: 'Start from the queries you must serve, then pick the store that answers them cheaply.',
      },
      {
        title: 'Replication: leader, followers, quorum',
        bullets: [
          'Leader-follower replication scales reads and gives you failover candidates.',
          'Synchronous replication is durable but adds write latency.',
          'Replication lag means followers can serve stale reads.',
        ],
        diagram: { kind: 'replicas', labels: ['Leader', 'Follower 1', 'Follower 2', 'Follower 3'] },
        takeaway: 'Every replica you wait for buys durability and costs latency.',
      },
      {
        title: 'Indexes and query cost',
        bullets: [
          'A B-tree index trades write cost and storage for fast point and range lookups.',
          'Covering indexes avoid row fetches; column order in composite indexes matters.',
          'Denormalize on purpose for read-heavy paths, and keep the source of truth clear.',
        ],
        diagram: { kind: 'flow', labels: ['Query', 'Index seek', 'Row fetch', 'Result'] },
        takeaway: 'Every index is a write tax; add the ones your top queries need and no more.',
      },
    ],
  },
  {
    title: 'Partitioning and sharding',
    kicker: 'Splitting data across machines',
    beats: [
      {
        title: 'Shard keys and hot spots',
        bullets: [
          'Pick a shard key with high cardinality and an even access pattern.',
          'Celebrity accounts and hot keys can overload one shard, however many you have.',
          'Range sharding helps scans, but sequential keys create write hot spots.',
        ],
        diagram: { kind: 'grid', labels: ['Shard A', 'Shard B', 'Shard C', 'Shard D'] },
        takeaway: 'The shard key decides your scaling ceiling; choose it from the dominant query.',
      },
      {
        title: 'Consistent hashing',
        bullets: [
          'Hash keys and nodes onto one ring; each key belongs to the next node clockwise.',
          'Adding a node moves only about 1/N of the keys instead of nearly all of them.',
          'Virtual nodes smooth out load imbalance between machines.',
        ],
        diagram: { kind: 'ring', labels: ['Node A', 'Node B', 'Node C', 'Node D'] },
        takeaway: 'Consistent hashing makes membership changes cheap; it does not fix hot keys.',
      },
      {
        title: 'Resharding and global IDs',
        bullets: [
          'Plan resharding from the start, with a directory or with consistent hashing.',
          'Snowflake-style IDs embed time and worker bits for unique, roughly ordered keys.',
          'Cross-shard joins and transactions are costly; design access patterns to avoid them.',
        ],
        diagram: { kind: 'flow', labels: ['Client', 'Directory', 'Shard', 'Result'] },
        takeaway: 'Make the common request single-shard; accept multi-shard work only when it is rare.',
      },
    ],
  },
  {
    title: 'Consistency, CAP and transactions',
    kicker: 'What "correct" means',
    beats: [
      {
        title: 'CAP in practice',
        bullets: [
          'During a network partition you must choose consistency or availability.',
          'CAP concerns the partition case; in normal operation you can have both.',
          'PACELC adds the everyday trade-off: without partitions, latency against consistency.',
        ],
        diagram: { kind: 'cap', labels: ['Consistency', 'Availability', 'Partition tolerance'] },
        takeaway: 'Partitions happen, so decide per operation whether to refuse or to serve stale data.',
      },
      {
        title: 'Consistency models',
        bullets: [
          'Strong consistency: reads observe the latest acknowledged write.',
          'Read-your-writes and monotonic reads cover most user-facing needs cheaply.',
          'Eventual consistency converges once writes stop arriving.',
        ],
        diagram: { kind: 'replicas', labels: ['Writer', 'Replica A', 'Replica B', 'Replica C'] },
        takeaway: 'Name the consistency model each feature needs instead of asking for "consistency" in general.',
      },
      {
        title: 'Transactions, sagas and the outbox',
        bullets: [
          'ACID transactions protect invariants inside one database.',
          'Across services, use sagas: a sequence of steps with compensating actions.',
          'The outbox pattern writes events in the same transaction, then publishes them reliably.',
        ],
        diagram: { kind: 'flow', labels: ['Order', 'Payment', 'Inventory', 'Compensate'] },
        takeaway: 'Distributed work becomes a sequence of local transactions plus clear compensation.',
      },
    ],
  },
  {
    title: 'Caching',
    kicker: 'Trading freshness for speed',
    beats: [
      {
        title: 'Where caches live',
        bullets: [
          'Client, CDN, application and database caches each remove a different kind of latency.',
          'Cache-aside: read the cache, on a miss load the database, then fill the cache.',
          'Write-through and write-back trade durability against write speed.',
        ],
        diagram: { kind: 'cache', labels: ['Client', 'Cache', 'Database'] },
        takeaway: 'Cache where the request would otherwise travel the furthest or do the most work.',
      },
      {
        title: 'Eviction and time to live',
        bullets: [
          'LRU is a strong default; LFU suits skewed popularity distributions.',
          'A TTL bounds staleness; add jitter so many keys do not expire together.',
          'Size the cache for the working set, not for the total data size.',
        ],
        diagram: { kind: 'timeline', labels: ['Insert', 'Hit', 'Expire', 'Evict', 'Refill'] },
        takeaway: 'Measure the hit ratio; a cache you cannot measure is a guess.',
      },
      {
        title: 'Stampedes and invalidation',
        bullets: [
          'When a hot key expires, thousands of requests can hit the database at once.',
          'Use request coalescing, a lock, or serve stale while revalidating in the background.',
          'Invalidate with versioned keys or events; deleting is often safer than updating.',
        ],
        diagram: { kind: 'cache', labels: ['Clients', 'Cache', 'Origin database'] },
        takeaway: 'Protect the origin first; a cache stampede can take down the system it was meant to protect.',
      },
    ],
  },
  {
    title: 'Asynchronous processing',
    kicker: 'Queues, logs and streams',
    beats: [
      {
        title: 'Queues decouple producers and consumers',
        bullets: [
          'Queues absorb bursts and smooth the load on downstream services.',
          'Consumers scale independently of the producers that feed them.',
          'At-least-once delivery means consumers must be idempotent.',
        ],
        diagram: { kind: 'queue', labels: ['Producer', 'Queue', 'Worker A', 'Worker B'] },
        takeaway: 'Move slow or bursty work off the request path and acknowledge the user early.',
      },
      {
        title: 'Retries, backoff and dead letters',
        bullets: [
          'Retry with exponential backoff and random jitter, under a retry budget.',
          'Poison messages move to a dead-letter queue after a bounded number of attempts.',
          'Track queue age, not only queue length, to detect a falling-behind consumer.',
        ],
        diagram: { kind: 'flow', labels: ['Message', 'Attempt', 'Retry with backoff', 'Dead letter'] },
        takeaway: 'Unbounded retries turn a small failure into a self-inflicted outage.',
      },
      {
        title: 'Logs, streams and backpressure',
        bullets: [
          'Log-based systems such as Kafka keep ordered, replayable partitions.',
          'Consumers track offsets; replay lets you rebuild derived views.',
          'Backpressure limits in-flight work instead of letting the system crash.',
        ],
        diagram: { kind: 'queue', labels: ['Producer', 'Partition log', 'Consumer group'] },
        takeaway: 'A replayable log is a durable record of what happened and a rebuild path for every view.',
      },
    ],
  },
  {
    title: 'Reliability and traffic control',
    kicker: 'Failing gracefully',
    beats: [
      {
        title: 'Redundancy and failover',
        bullets: [
          'Remove single points of failure at every layer, including the balancer and the DNS.',
          'Active-passive is simpler; active-active serves more capacity but needs conflict handling.',
          'Practice failover regularly; an untested standby is not a standby.',
        ],
        diagram: { kind: 'replicas', labels: ['Primary', 'Standby A', 'Standby B'] },
        takeaway: 'Redundancy you have never exercised is a hypothesis, not a guarantee.',
      },
      {
        title: 'Timeouts, retries and circuit breakers',
        bullets: [
          'Every remote call needs a timeout and a bounded retry budget.',
          'A circuit breaker fails fast while a dependency is unhealthy.',
          'Bulkheads isolate thread and connection pools so one dependency cannot drain everything.',
        ],
        diagram: { kind: 'flow', labels: ['Call', 'Timeout', 'Breaker', 'Fallback'] },
        takeaway: 'Fail fast and serve a degraded answer rather than hanging every caller.',
      },
      {
        title: 'Rate limiting',
        bullets: [
          'Token bucket allows bursts; leaky bucket smooths the output rate.',
          'Limit per user, per API key and per IP at the edge, not only in the application.',
          'Return 429 with Retry-After and keep limiter counters in a fast shared store.',
        ],
        diagram: { kind: 'fanout', labels: ['Rate limiter', 'User A', 'User B', 'User C'] },
        takeaway: 'Protect shared capacity from the busiest callers first, and say so clearly to clients.',
      },
    ],
  },
  {
    title: 'Operations and delivery',
    kicker: 'Running it for years',
    beats: [
      {
        title: 'SLIs, SLOs and error budgets',
        bullets: [
          'An SLI is a measured signal, such as request success rate or p99 latency.',
          'An SLO is a target over a window, such as 99.9 percent over 30 days.',
          'The error budget balances feature velocity against reliability work.',
        ],
        diagram: { kind: 'timeline', labels: ['Budget 100%', 'Burn', 'Alert', 'Freeze', 'Recover'] },
        takeaway: 'Alert on the symptoms users feel and on the budget burning too fast.',
      },
      {
        title: 'Logs, metrics and traces',
        bullets: [
          'Metrics show trends, logs explain events, and traces follow one request across services.',
          'Propagate a trace ID through every hop, including queues.',
          'Keep high-cardinality detail in logs and traces; keep metrics cheap.',
        ],
        diagram: { kind: 'flow', labels: ['Request', 'Service A', 'Service B', 'Trace'] },
        takeaway: 'You cannot fix what you cannot see; instrument before the incident, not during it.',
      },
      {
        title: 'Safe deployments',
        bullets: [
          'Canary releases expose a small slice of traffic before the full rollout.',
          'Blue-green deployments allow an immediate rollback by switching traffic.',
          'Feature flags separate deploying code from releasing behavior.',
        ],
        diagram: { kind: 'fanout', labels: ['Deploy', 'Canary 1%', 'Stable 99%'] },
        takeaway: 'Make every change small, observable and reversible.',
      },
    ],
  },
  {
    title: 'Security, privacy and cost',
    kicker: 'Constraints every design must meet',
    beats: [
      {
        title: 'Authentication and authorization',
        bullets: [
          'Authenticate with OAuth 2.0 or OpenID Connect and use short-lived tokens.',
          'Authorize every object access, not only the entry point.',
          'Keep secrets in a vault and rotate them on a schedule.',
        ],
        diagram: { kind: 'flow', labels: ['Login', 'Token', 'Gateway', 'Policy check', 'Resource'] },
        takeaway: 'Check permissions where the data lives, because every entry point can be bypassed.',
      },
      {
        title: 'Data protection',
        bullets: [
          'Encrypt in transit with TLS and at rest with managed keys.',
          'Grant services and databases least privilege.',
          'Minimize personal data and enforce retention limits.',
        ],
        diagram: { kind: 'fanout', labels: ['Data', 'TLS in transit', 'Encryption at rest', 'Access policy'] },
        takeaway: 'Data you never store cannot leak; retention limits are a security control.',
      },
      {
        title: 'Cost awareness',
        bullets: [
          'Storage, egress and idle capacity usually dominate cost.',
          'Tier data: hot in memory, warm on SSD, cold in object storage, archived beyond that.',
          'Track cost per request and per active user to keep growth honest.',
        ],
        diagram: { kind: 'timeline', labels: ['Hot memory', 'Warm SSD', 'Cold object store', 'Archive'] },
        takeaway: 'Design the cost curve alongside the latency curve.',
      },
    ],
  },
  {
    title: 'Worked designs',
    kicker: 'Applying the building blocks',
    beats: [
      {
        title: 'URL shortener',
        bullets: [
          'Write: generate unique short codes from base62 IDs and store the mapping.',
          'Read: cache hot codes at the edge; 301 caches better, 302 keeps analytics accurate.',
          'Scale: shard by code and record click analytics asynchronously through a queue.',
        ],
        diagram: { kind: 'flow', labels: ['Client', 'Edge cache', 'API', 'Key-value store', 'Analytics queue'] },
        takeaway: 'Reads dominate writes by orders of magnitude, so optimize the redirect path first.',
      },
      {
        title: 'News feed',
        bullets: [
          'Fan-out on write precomputes feeds; fan-out on read suits accounts with huge audiences.',
          'Hybrid designs push for ordinary users and pull for celebrity accounts.',
          'Rank in a separate service and cache the top N items per user.',
        ],
        diagram: { kind: 'fanout', labels: ['New post', 'Feed of A', 'Feed of B', 'Feed of C'] },
        takeaway: 'Choose the expensive side of the fan-out based on the follower distribution.',
      },
      {
        title: 'Chat and real-time messaging',
        bullets: [
          'WebSockets keep a persistent channel; route each user to a gateway node.',
          'Store messages by conversation key and deliver them through queues.',
          'Presence and read receipts can be eventually consistent.',
        ],
        diagram: { kind: 'queue', labels: ['Sender', 'Gateway', 'Queue', 'Recipient'] },
        takeaway: 'Message order is per conversation, so partition the log by conversation.',
      },
      {
        title: 'Video streaming',
        bullets: [
          'Transcode into adaptive bitrate renditions such as HLS or DASH.',
          'Store segments in object storage and serve them through a CDN.',
          'The upload pipeline is asynchronous and reports progress as events.',
        ],
        diagram: { kind: 'flow', labels: ['Upload', 'Transcode', 'Segments', 'CDN', 'Player'] },
        takeaway: 'Heavy compute happens once in the pipeline; the CDN serves millions of cheap reads.',
      },
      {
        title: 'Location and ride matching',
        bullets: [
          'Index moving drivers in geospatial cells such as geohash or S2.',
          'Keep high-rate location updates in memory and persist them asynchronously.',
          'Reserve a driver with a short lock or lease to prevent double booking.',
        ],
        diagram: { kind: 'grid', labels: ['Cell 1', 'Cell 2', 'Cell 3', 'Cell 4'] },
        takeaway: 'Hot, ephemeral state belongs in memory with a lease; durable history belongs on disk.',
      },
    ],
  },
  {
    title: 'The interview playbook',
    kicker: 'Performing under the clock',
    beats: [
      {
        title: 'A 45-minute timeline',
        bullets: [
          'Minutes 0 to 5: requirements and scope.',
          'Minutes 5 to 10: estimates. Minutes 10 to 25: high-level design and APIs.',
          'Minutes 25 to 40: deep dive into the bottleneck. Minutes 40 to 45: failures, metrics and next steps.',
        ],
        diagram: { kind: 'timeline', labels: ['Scope', 'Estimate', 'Design', 'Deep dive', 'Wrap-up'] },
        takeaway: 'Keep a visible clock and move on when a section has answered its question.',
      },
      {
        title: 'Common mistakes',
        bullets: [
          'Jumping to components before the requirements are clear.',
          'Ignoring failure modes, data growth and hot keys.',
          'Naming technologies without justifying why they fit this requirement.',
        ],
        diagram: { kind: 'flow', labels: ['Mistake', 'Symptom', 'Fix'] },
        takeaway: 'Every technology you name should answer a requirement you already stated.',
      },
      {
        title: 'Final checklist',
        bullets: [
          'Requirements, scale, API, data model, bottleneck, failures, monitoring and trade-offs.',
          'For each component, can you explain why it exists and what breaks without it?',
          'Practice aloud with a timer until the whole design fits in forty-five minutes.',
        ],
        diagram: { kind: 'fanout', labels: ['Checklist', 'Clarify', 'Scale', 'Fail safely'] },
        takeaway: 'Clarify, estimate, design, deep dive, operate: the same loop works for any large-scale system.',
      },
    ],
  },
];
