# System Design Masterclass — visual edition

**Format:** captioned on-screen teaching, no spoken narration. Each chapter card is displayed for seven seconds. This is a curated synthesis, not a claim that one short video can cover every implementation or interview. Use the linked Primer and practice exercises for depth.

## 01. Design systems that survive success

_SYSTEM DESIGN · THE COMPLETE FIELD GUIDE_ — A practical framework for architecture, scale, reliability, and the system design interview.

- Start with users and measurable requirements
- Build the simplest design that meets them
- Scale bottlenecks deliberately; explain every trade-off

> A system is not “scalable” in the abstract. It is fit for a workload.

## 02. Scale is a workload, not a slogan

_01 · THE MINDSET_ — Performance asks how fast one task runs. Scalability asks what happens as load grows.

- Latency: time for one request; throughput: work per unit time
- Tail latency (p95 / p99) matters to user experience
- Capacity is constrained by the saturated resource
- Optimize the bottleneck, not the most visible component

> Measure end-to-end, then break latency into network, compute, storage, and queue time.

## 03. Begin with the contract

_01 · THE MINDSET_ — Clarify the problem before drawing boxes.

- Users, core use cases, APIs, and data lifecycle
- Read/write ratio, QPS, payload sizes, growth, and geography
- Availability, durability, consistency, latency SLOs
- Privacy, security, compliance, budget, and team constraints

> Separate functional requirements from non-functional requirements. Name what is out of scope.

## 04. Lead the conversation in six moves

_02 · INTERVIEW METHOD_ — An open-ended design interview rewards structure, communication, and adaptation.

- 1. Scope: ask targeted questions; state assumptions
- 2. Model: APIs, entities, access patterns, constraints
- 3. Estimate: traffic, storage, bandwidth, hot spots
- 4. Sketch: simple end-to-end architecture
- 5. Deep dive: choose the riskiest component with interviewer
- 6. Validate: failure modes, trade-offs, evolution

> Keep a visible parking lot of unresolved questions and revisit it.

## 05. Estimate before you overbuild

_02 · INTERVIEW METHOD_ — Back-of-the-envelope arithmetic turns vague scale into design constraints.

- Requests/sec = active users × actions/user ÷ seconds
- Peak load ≈ average × peak factor; state the factor
- Storage = writes/day × bytes/record × retention × replicas
- Bandwidth = QPS × average payload; distinguish ingress/egress
- Use powers of two; round transparently; recalculate when assumptions change

> Example: 10M DAU × 20 writes/day = 200M writes/day ≈ 2.3K/s average.

## 06. Sketch the narrow waist first

_02 · INTERVIEW METHOD_ — A reliable baseline usually has fewer parts than the final architecture.

- Client → DNS / edge → load balancer → stateless services
- Services → durable database; cache for demonstrated hot reads
- Queue for work that need not block the response
- Observability, auth, rate limits, and backups are part of the system

> Trace one read and one write end-to-end before proposing scale-out.

## 07. Availability, consistency, and partitions

_03 · FOUNDATIONS_ — CAP is about behavior during a network partition—not a universal database ranking.

- A partition means nodes cannot reliably communicate
- CP favors consistent answers; some operations may be rejected
- AP favors responses; replicas may temporarily disagree
- PACELC adds latency-versus-consistency trade-offs when no partition exists

> Choose per operation: a bank transfer differs from a like counter.

## 08. Consistency is a product decision

_03 · FOUNDATIONS_ — Different data can tolerate different staleness.

- Strong: reads reflect the latest committed write under defined scope
- Eventual: replicas converge if updates stop; define convergence expectations
- Weak: no guarantee on when a write becomes visible
- Use monotonic reads, read-your-writes, or causal order where UX needs them

> Document the consistency contract and how clients handle conflicts.

## 09. Availability is engineered end-to-end

_03 · FOUNDATIONS_ — A healthy component does not guarantee a healthy user journey.

- Redundancy: active-passive or active-active; health checks and failover
- Replication improves availability but introduces lag and conflict handling
- Sequential dependencies multiply failure probability
- Retries need timeouts, budgets, jitter, and idempotency

> 99.9% allows ~8h 46m downtime/year; 99.99% allows ~53m.

## 10. DNS, CDN, proxies, and load balancing

_04 · TRAFFIC & EDGE_ — Move work closer to users and distribute traffic without hiding failure.

- DNS maps names to endpoints; caching/TTL makes changes gradual
- CDN caches static or cacheable content at edge; choose push vs pull
- L4 routes connections; L7 understands HTTP paths, headers, and policy
- Reverse proxies terminate TLS, route, compress, and shield origins
- Health checks, draining, affinity, and overload behavior matter

> Horizontal scaling requires stateless compute—or explicit shared state.

## 11. Capacity is more than adding servers

_04 · TRAFFIC & EDGE_ — Scale the limiting resource, and keep headroom for bursts and failure.

- Vertical scaling is simple until machine limits and blast radius dominate
- Horizontal scale adds coordination, routing, and rebalancing
- Autoscale on leading signals; queues and saturation can lag
- Load shed low-priority work; apply quotas and per-tenant fairness
- Use backpressure so producers cannot overwhelm consumers

> Test N−1 capacity: can the fleet survive one zone or node group lost?

## 12. Choose storage by access pattern

_05 · DATA_ — Model queries and invariants first; choose the database second.

- Relational: joins, constraints, transactions, flexible queries
- Key-value: simple key lookups and predictable low-latency access
- Document: aggregate-shaped records and evolving structures
- Wide-column: high-volume partitioned access patterns
- Graph: traversals and relationship-heavy queries

> NoSQL is not one thing. SQL vs NoSQL is not a scale-only decision.

## 13. Indexes and schema are architecture

_05 · DATA_ — Fast reads are paid for in storage and write amplification.

- Index the predicates and sort order actually used
- Composite-index column order matters; verify query plans
- Avoid unbounded scans, N+1 calls, and unnecessary joins
- Partition large tables deliberately; plan hot-key mitigation
- Denormalize selectively, with a clear source of truth and repair path

> Benchmark realistic data distributions—not only empty development tables.

## 14. Replication and partitioning solve different problems

_05 · DATA_ — Replication copies data; sharding divides ownership and load.

- Primary/replica: read scaling and failover, with replication lag
- Multi-primary: writes in more places, with conflict resolution
- Shard keys should distribute load and colocate common queries
- Resharding, hotspots, cross-shard transactions, and routing are real costs
- Backups and restore drills protect against logical as well as hardware failure

> A replica is not a backup; deletion and corruption can replicate too.

## 15. Cache what is expensive and reusable

_06 · CACHING_ — A cache is a performance layer with its own correctness and failure modes.

- Client, CDN, reverse proxy, application, and database caches
- Cache-aside: read cache, fill on miss; simple, but stale entries linger
- Write-through: update cache with storage; write-behind risks loss
- Refresh-ahead reduces misses but can waste work
- TTL, eviction, invalidation, stampede control, and cache warming

> Measure hit rate and origin load; protect the database during a cold start.

## 16. Cache correctness is a design choice

_06 · CACHING_ — Define freshness, keying, and failure behavior explicitly.

- Cache immutable/versioned assets aggressively
- Use bounded TTLs and explicit invalidation for mutable records
- Prevent stampedes with request coalescing, jitter, or stale-while-revalidate
- Avoid unbounded cardinality and sensitive data leakage
- Decide: fail open to origin, serve stale, or reject?

> Invalidation is hard because it couples writes to every cached representation.

## 17. Queues decouple time and capacity

_07 · ASYNC_ — Asynchronism smooths bursts and isolates slow work.

- Queue = durable handoff; task queue = work assignment to workers
- Acknowledge only after safe processing; plan retries and dead letters
- At-least-once delivery means consumers should be idempotent
- Ordering and exactly-once effects require scoped guarantees and deduplication
- Track queue age/depth; scale workers against arrival rate and service time

> A queue does not create capacity: if arrival rate stays above service rate, backlog grows.

## 18. Design every request to fail safely

_07 · ASYNC_ — Timeouts, retries, and circuit breakers can either help or amplify an outage.

- Set deadlines across the call chain; reserve time for response
- Retry transient errors only; exponential backoff + jitter + budget
- Use idempotency keys for retried mutations
- Circuit breakers stop repeated calls to unhealthy dependencies
- Bulkheads and load shedding prevent one tenant or task from taking all capacity

> Retries multiply load. Three layers each retrying three times can create 27 attempts.

## 19. Choose protocols for the interaction

_08 · COMMUNICATION_ — The wire format is only one part of the contract.

- HTTP is the application protocol; TCP provides ordered reliable streams
- UDP trades delivery guarantees for lower overhead and app-level control
- REST uses resource-oriented HTTP semantics; RPC models remote calls
- Streaming and WebSockets support long-lived or server-initiated updates
- Version APIs; validate inputs; bound payloads; preserve compatibility

> A remote call is not a local function: latency, partial failure, and retries apply.

## 20. Security and operations belong in the first diagram

_09 · SECURITY & OPERATIONS_ — Protect identities, data, dependencies, and the ability to recover.

- Authenticate users and services; authorize every sensitive action
- TLS in transit; encryption at rest; managed secrets and key rotation
- Validate input; rate-limit; defend against injection and abuse
- Least privilege, audit trails, data minimization, retention, deletion
- Logs, metrics, traces, SLOs, alerts, runbooks, incident learning

> Threat-model assets, actors, trust boundaries, abuse cases, and mitigations.

## 21. Pastebin: model the product and load

_10 · WALKTHROUGH: PASTEBIN_ — Short links, write-once content, high read volume, expiry, and abuse controls.

- POST /pastes → paste id, content, expiry; GET /{id} → content
- Assume read-heavy traffic; estimate IDs/day, bytes, retention, hot pastes
- Generate collision-safe IDs; enforce size limits and content policy
- Store metadata + body; shard by stable identifier; expire asynchronously

> Clarify public/private, deletion, custom aliases, and durability before the diagram.

## 22. Pastebin: design the hot path

_10 · WALKTHROUGH: PASTEBIN_ — Use edge caching for popular immutable pastes; keep writes durable.

- Write: API → validation/auth → durable store → return URL
- Read: CDN/cache → app → store on miss; use TTL/expiry-aware keys
- Large bodies may use object storage; metadata remains queryable
- Abuse detection, quotas, tombstones, and deletion propagation
- Discuss cache freshness, privacy, enumeration, and regional availability

> Trade-off: edge speed vs immediate deletion and access-control enforcement.

## 23. Feed design: fan-out is a workload trade-off

_10 · WALKTHROUGH: TIMELINE_ — A timeline combines write distribution, ranking, and freshness.

- Fan-out-on-write: precompute recipient feeds; fast reads, expensive celebrity writes
- Fan-out-on-read: assemble at request time; cheap writes, costly reads
- Hybrid: push ordinary users, pull high-follower accounts
- Store post and feed references separately; dedupe, paginate by cursor
- Search/indexing is a separate pipeline; avoid scanning the social graph online

> Rank with explicit freshness, relevance, and safety constraints.

## 24. A crawler is a distributed scheduler

_10 · WALKTHROUGH: CRAWLER_ — Fetch politely, deduplicate globally, and make progress despite failures.

- URL frontier with per-host queues and politeness delay
- Canonicalize URLs; seen-set / fingerprint prevents recrawls
- Workers fetch, parse links, filter scope, and enqueue discovered URLs
- Robots rules, DNS, retries, traps, malware, and hostile documents
- Partition by host or URL; leases and checkpoints recover crashed workers

> Measure useful pages/sec, not just raw fetch throughput.

## 25. The primer’s other exercises teach reusable shapes

_10 · WALKTHROUGH: OTHER PATTERNS_ — Mint, social graph, key-value store, rankings, cloud scaling, and object design.

- Mint: ingest financial events, normalize, reconcile, aggregate, protect privacy
- Social graph: adjacency, follow edges, privacy-aware traversal
- Key-value store: partitioning, replication, consistency, recovery
- Sales rank: streaming counts, windows, heavy hitters, batch correction
- AWS scaling: isolate tiers, use managed durability, test failover; avoid service sprawl

> OO design problems (parking lot, deck, call center, LRU, chat) test modeling and invariants.

## 26. Search, ranking, and analytics are pipelines

_11 · DEEP DIVE TOOLKIT_ — Separate online serving from asynchronous computation.

- Ingest events durably; validate schema and deduplicate
- Stream for fresh counters; batch for correction and large recomputation
- Partition by entity/time; handle late and out-of-order events
- Precompute popular aggregates; define window and tie-break behavior
- Serve from purpose-built indexes; trace freshness to source events

> A leaderboard needs a time window, category, tie policy, and update-lag target.

## 27. Multi-region design changes the contract

_11 · DEEP DIVE TOOLKIT_ — Geography improves latency and resilience, but increases coordination cost.

- Active-passive: simpler writes, slower failover; active-active: conflict complexity
- Choose data residency, replication direction, and failover authority
- Route users to healthy regions; avoid split brain with fencing/epochs
- RPO = acceptable data loss; RTO = recovery time
- Exercise regional evacuation and restoration, not just dashboards

> Never promise zero loss and instant recovery without defining the mechanism and cost.

## 28. A rubric for a strong answer

_12 · INTERVIEW PRACTICE_ — Demonstrate reasoning rather than reciting technology names.

- Requirements and assumptions are explicit and prioritized
- Capacity estimates influence concrete choices
- Core APIs, data model, and read/write paths are coherent
- Bottlenecks and failure modes are identified; mitigations have costs
- Trade-offs are compared; interviewer feedback changes the design

> Narrate why a component exists, what it protects, and what breaks without it.

## 29. Common traps—and better moves

_12 · INTERVIEW PRACTICE_ — Avoid maximal architectures and unexamined claims.

- “Use microservices” → start with clear boundaries; split for independent needs
- “Add cache” → name key, TTL, invalidation, stampede, and stale behavior
- “Exactly once” → explain idempotency, dedupe scope, and transaction boundary
- “Autoscale” → specify signal, warm-up, quota, and overload response
- “Highly available” → state SLO, failure domain, RTO/RPO, and test plan

> Do not solve for hypothetical billions when requirements say thousands.

## 30. Prepare for breadth, then build depth

_13 · PREPARATION PLAN_ — The Primer’s study guide correctly says: you do not need to know everything.

- Short runway: core topics + a few representative designs
- Medium runway: broaden topics and solve many questions aloud
- Long runway: deep dives, real architectures, company engineering blogs
- Use spaced repetition for vocabulary; redraw designs from memory
- Practice OOD separately: classes, responsibilities, invariants, and edge cases

> Practice explaining an answer in 35–45 minutes, then reflect on missed assumptions.

## 31. A repeatable practice loop

_13 · PREPARATION PLAN_ — Use the questions as drills—not templates to memorize.

- Pick a prompt: Pastebin, Twitter/feed, crawler, Mint, social graph, ranking
- Record assumptions and estimates before browsing a solution
- Present a high-level design; get critique; deepen one bottleneck
- Compare with sample diagrams and code; note alternatives and trade-offs
- Redo later from a blank page; maintain a personal error log

> Flashcards help recall; deliberate design practice builds judgment.

## 32. A compact checklist for any system

_14 · THE TAKEAWAY_ — Use this loop in interviews and production design reviews.

- What must the system do—and what is the SLO?
- What is the workload, data model, and dominant access path?
- Where is the bottleneck; what is the simplest scaling lever?
- How does it behave under overload, partition, corruption, and deploy?
- How is it secured, observed, backed up, and restored?

> Design for the workload you can defend; evolve from measured evidence.

## 33. Keep learning from the source repository

_FURTHER STUDY_ — This video synthesizes the Primer; it cannot replace its linked references or practice.

- System Design Primer · github.com/johnlikescarrot/system-design-primer
- Read topic trade-offs, diagrams, latency appendix, and worked solutions
- Inspect source code and diagrams for Pastebin, crawler, query cache, Twitter, Mint
- Read real-world architectures and engineering blogs; verify context and date
- Contribute corrections, translations, and improvements back to the community

> End of tutorial · concise visual edition · see accompanying study notes for full transcript

## Source coverage

Synthesized from the repository’s English guide: scaling and performance; latency/throughput; availability, CAP and consistency; failover/replication; DNS/CDN/load balancing/proxies; application services and discovery; relational and NoSQL data models, replication, federation, sharding, denormalization and SQL tuning; caching patterns; asynchronous queues and backpressure; HTTP/TCP/UDP/RPC/REST; security; estimation and interview approach; worked designs (Pastebin, Twitter, crawler, Mint, social graph, key-value store, rankings, AWS scaling); object-oriented design exercises; study guide, flashcards, real-world architectures, company architectures/blogs, and contribution/community context.
