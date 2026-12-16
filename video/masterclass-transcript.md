# System Design Masterclass — transcript

On-screen lesson text; original ambient instrumental score; no spoken narration.

## 00:00 · OPENING — Design is a sequence of justified decisions

A large system is not a box diagram. It is a set of user promises, measurable constraints, data flows, failure modes, and trade-offs that evolve as evidence arrives.

**Key idea:** Start with the promise. Earn every box.

## 00:15 · OPENING — One framework; many problem statements

Feeds, paste services, crawlers, financial dashboards, caches, ranking systems, and chat all reuse a small toolkit. The workload changes; the reasoning process stays recognizable.

## 00:30 · OPENING — What an interview is actually testing

Interviewers look for clarification, prioritization, quantitative thinking, sound interfaces, data ownership, failure awareness, and the ability to explain alternatives—not a memorized “perfect” architecture.

**Key idea:** Show how you think, not how many boxes you know.

## 00:45 · 01 · THE INTERVIEW — Use the clock deliberately

A practical 45-minute rhythm: clarify and scope for 5 minutes; estimate and sketch for 5; develop the core design for 20; scale, failures, and trade-offs for 10; reserve 5 to summarize and invite critique.

## 01:00 · 01 · THE INTERVIEW — Step 1 — clarify use cases

Name the actors and their most important actions. Separate must-have paths from out-of-scope features. Ask about reads, writes, ordering, freshness, privacy, geography, and what “done” means.

**Key idea:** A short requirements list beats a long speculative design.

## 01:15 · 01 · THE INTERVIEW — Turn adjectives into service goals

Ask what “fast,” “reliable,” or “real-time” means. Express targets as measurable latency percentiles, availability, freshness, durability, throughput, and recovery objectives—then identify which are negotiable.

## 01:30 · 01 · THE INTERVIEW — Step 2 — state assumptions

Make uncertain inputs explicit: user counts, active fraction, request mix, payload size, retention, regional distribution, and peakiness. Ask the interviewer where an assumption materially changes your answer.

**Key idea:** Assumptions are handles for discussion, not fake precision.

## 01:45 · 01 · THE INTERVIEW — Functional and non-functional requirements

Functional requirements define what the system does. Non-functional requirements constrain how well it does it: latency, scale, availability, consistency, durability, security, operability, cost, and compliance.

## 02:00 · 01 · THE INTERVIEW — Step 3 — estimate orders of magnitude

Estimate average and peak QPS, read/write mix, bytes per record, growth, retention, and bandwidth. Round numbers; expose the formula. A correct order of magnitude is more useful than false precision.

**Key idea:** Write the assumptions beside the arithmetic.

## 02:15 · 01 · THE INTERVIEW — Back-of-the-envelope: requests

Requests per second ≈ requests per day ÷ 86,400. For 100 million daily reads, that is about 1,160 average reads/second; a 5× peak implies roughly 5,800 at busy periods.

## 02:30 · 01 · THE INTERVIEW — Back-of-the-envelope: storage

Storage ≈ records/day × bytes/record × retention. Add indexes, replicas, metadata, and growth headroom. Compression may help, but do not count it as a guarantee before measuring real data.

## 02:45 · 01 · THE INTERVIEW — Tail latency and the fan-out trap

A request that waits on many parallel dependencies is governed by slow tails. If each of 20 independent calls meets 99% latency, the chance all meet it is only about 82%.

**Key idea:** Reduce fan-out; budget latency across the path.

## 03:00 · 01 · THE INTERVIEW — Step 4 — draw the simplest complete system

Start with client, edge, stateless API, durable source of truth, and any essential asynchronous workers. Label request directions, data ownership, and the read/write path before adding optimizations.

## 03:15 · 01 · THE INTERVIEW — Step 5 — deep-dive core components

Choose the hardest or highest-risk path. Specify API behavior, schema and indexes, partition key, cache semantics, queue guarantees, idempotency, and what happens when each dependency fails.

**Key idea:** Depth on the critical path beats shallow coverage everywhere.

## 03:30 · 01 · THE INTERVIEW — Step 6 — scale by evidence

Name a bottleneck, propose a measurable test, compare at least one alternative, explain the trade-off, and repeat. Do not jump from a toy sketch to a globally distributed architecture.

## 03:45 · 01 · THE INTERVIEW — Communicate as you design

Narrate decisions, keep a visible list of assumptions, invite correction, and recap what is solved versus open. If time is short, state what you would investigate next and why.

**Key idea:** A good design is also a clear conversation.

## 04:00 · 02 · CORE TRADE-OFFS — Performance is not scalability

Performance describes behavior at a given load. Scalability describes how behavior changes as load or data grows. A fast single server can be performant today and impossible to scale tomorrow.

## 04:15 · 02 · CORE TRADE-OFFS — Latency and throughput are different axes

Latency is time per operation; throughput is completed operations per unit time. Batching can raise throughput while increasing individual wait time. Optimize the metric users and workloads actually need.

## 04:30 · 02 · CORE TRADE-OFFS — Availability, reliability, durability

Availability asks whether a service responds correctly now. Reliability concerns sustained correct operation. Durability asks whether acknowledged data survives. A service can be available yet lose writes.

**Key idea:** Do not use these quality attributes interchangeably.

## 04:45 · 02 · CORE TRADE-OFFS — Nines have an operational cost

99.9% availability allows about 8 hours 46 minutes of annual downtime; 99.99% allows about 52 minutes. Ask whether the incremental investment protects a proportionate user or business outcome.

## 05:00 · 02 · CORE TRADE-OFFS — Sequential and parallel availability

For dependencies in sequence, every dependency must work: availabilities multiply. Redundant independent paths improve availability: failure probabilities multiply. Correlated failures weaken the benefit of redundancy.

## 05:15 · 02 · CORE TRADE-OFFS — CAP is about a partition

When a network partition prevents coordination, a distributed system cannot guarantee both a single consistent view and a successful response from every side. CAP is not a permanent choice of only two letters.

**Key idea:** Discuss the behavior during partition, not the acronym.

## 05:30 · 02 · CORE TRADE-OFFS — CP and AP are workload choices

A CP path may reject or delay requests until it can preserve consistency. An AP path may serve with stale or conflicting data and reconcile later. The right behavior depends on the meaning of the data.

## 05:45 · 02 · CORE TRADE-OFFS — Consistency has a spectrum

Strong consistency makes completed writes visible according to a defined order. Eventual consistency permits temporary stale reads but converges if updates stop. Weak guarantees require the client to tolerate more uncertainty.

**Key idea:** State the actual read-after-write contract.

## 06:00 · 02 · CORE TRADE-OFFS — Quorums make the trade visible

In replicated systems, read and write quorum sizes affect overlap, latency, and availability. With N replicas, R reads, and W writes, R + W > N gives overlap under the model—but not every system’s full consistency semantics.

## 06:15 · 02 · CORE TRADE-OFFS — Replication is not a backup

Replication can improve read scale and failover, but it may copy accidental deletion, corruption, or ransomware. Backups need independent retention, access controls, and regularly tested restores.

**Key idea:** Availability replicas; recoverable, isolated backups.

## 06:30 · 02 · CORE TRADE-OFFS — Active-passive versus active-active

Active-passive simplifies ownership but needs promotion, health checks, and acceptable failover time. Active-active serves in multiple locations but must handle conflict resolution, routing, and wider consistency trade-offs.

## 06:45 · 02 · CORE TRADE-OFFS — The end-to-end latency budget

Allocate time across DNS, connection setup, edge, application, storage, and downstream calls. Measure p50, p95, and p99; averages hide the slow requests that dominate user complaints.

## 07:00 · 02 · CORE TRADE-OFFS — Useful scale anchors

The Primer’s reference table estimates a sequential 1 MB memory read near 250 microseconds, SSD roughly four times slower, and disk roughly 80 times slower. Treat these as historical orders of magnitude; benchmark current hardware.

**Key idea:** Memorize orders of magnitude; verify modern hardware.

## 07:15 · 02 · CORE TRADE-OFFS — Powers of two make capacity legible

Know 2¹⁰ ≈ 10³, 2²⁰ ≈ 10⁶, and 2³⁰ ≈ 10⁹. Binary units are KiB, MiB, and GiB; decimal KB, MB, and GB differ. State units to catch storage and bandwidth mistakes.

## 07:30 · 02 · CORE TRADE-OFFS — Availability targets need a measurement window

Convert uptime percentages into a downtime budget and define the window, exclusions, and what counts as an error. A meaningful SLO follows real user journeys, not only server health.

**Key idea:** Agree on the denominator before promising nines.

## 07:45 · 03 · EDGE & APPLICATION — DNS: names, records, and caching

DNS maps names to records and often participates in traffic steering and failover. TTL caches improve speed but make changes propagate gradually; resolver behavior means DNS is not instant failover.

## 08:00 · 03 · EDGE & APPLICATION — CDNs move content near users

A CDN caches static or cacheable content at edge locations, reducing origin load and user distance. Define cache keys, TTLs, purge strategy, private-content rules, and origin-failure behavior.

## 08:15 · 03 · EDGE & APPLICATION — Push or pull CDN?

Push distributes selected assets ahead of demand and suits controlled, known content. Pull fetches on first request and suits broad or changing catalogs. Both need freshness, invalidation, and cache-miss planning.

**Key idea:** Optimize for content lifecycle, not fashion.

## 08:30 · 03 · EDGE & APPLICATION — Load balancers spread work

A load balancer routes requests among healthy backends using health checks and an algorithm. Layer 4 routes by transport data; Layer 7 can inspect HTTP paths, headers, and application context.

## 08:45 · 03 · EDGE & APPLICATION — Horizontal scaling needs statelessness

Add instances to share load, keep session state outside individual processes, and make handlers safe to retry. Stateful workers need explicit ownership, rebalancing, and recovery when membership changes.

**Key idea:** Scale out only after removing hidden instance affinity.

## 09:00 · 03 · EDGE & APPLICATION — Reverse proxy and web server

A reverse proxy stands in front of services: TLS termination, routing, compression, request limits, caching, and access control. It can simplify the edge but also become a bottleneck or failure domain.

## 09:15 · 03 · EDGE & APPLICATION — Application layer: boundaries with purpose

Separate components when independent scaling, ownership, security, or deployment justify it. Microservices add network failures, schema evolution, observability, and operational overhead; a modular monolith can be the better start.

**Key idea:** A service boundary is a responsibility, not a box.

## 09:30 · 03 · EDGE & APPLICATION — Service discovery and health

Clients need a current way to find service instances: DNS, a registry, or a platform control plane. Distinguish process liveness from readiness to serve; bad health checks can amplify an outage.

## 09:45 · 03 · EDGE & APPLICATION — Design APIs around promises

Define resources, operations, pagination, validation, errors, authentication, versioning, and idempotency. Public interfaces should evolve compatibly; internal contracts still need timeouts and schema discipline.

**Key idea:** An API is a long-lived contract.

## 10:00 · 03 · EDGE & APPLICATION — REST and RPC solve different needs

REST uses resource-oriented HTTP conventions and broad tooling. RPC makes operation calls explicit and can be efficient for service-to-service use. Compare coupling, discoverability, streaming, and compatibility.

## 10:15 · 03 · EDGE & APPLICATION — HTTP, TCP, UDP: choose semantics

HTTP provides application-level request semantics. TCP offers ordered reliable byte streams with connection setup and congestion control. UDP offers datagrams without those guarantees, so the application must supply what it needs.

**Key idea:** Transport choice does not erase network failure.

## 10:30 · 03 · EDGE & APPLICATION — Timeouts, retries, and circuit breakers

Set deadlines across the whole request path. Retry only transient failures with bounded exponential backoff and jitter; use idempotency keys. Circuit breakers and bulkheads stop one failure from consuming all capacity.

## 10:45 · 03 · EDGE & APPLICATION — Backpressure protects the system

When producers outrun consumers, queues grow until memory, latency, or storage fails. Bound queues, reject or shed low-value work, slow producers, and expose lag before the backlog becomes an outage.

**Key idea:** A queue delays overload; it does not remove it.

## 11:00 · 04 · DATA SYSTEMS — Model data from access patterns

List the reads, writes, filters, ordering, joins, and retention before choosing storage. The data model and partition key should make critical queries affordable without making writes or operations impossible.

## 11:15 · 04 · DATA SYSTEMS — Relational databases: explicit structure

SQL systems provide schemas, joins, constraints, and transactional tools. They suit related entities and invariants. Scale reads with replicas and careful queries; scale writes with partitioning or redesign when evidence requires.

**Key idea:** ACID and relational modeling are features, not limits.

## 11:30 · 04 · DATA SYSTEMS — Normalize first; denormalize deliberately

Normalization reduces duplicate facts and update anomalies. Denormalization can accelerate read-heavy paths but creates duplicated state, write amplification, repair jobs, and consistency choices.

## 11:44 · 04 · DATA SYSTEMS — Indexes trade write cost for read speed

An index can turn a scan into a selective lookup, but consumes disk and memory and must be maintained on writes. Index the predicates and sort orders actually used; inspect execution plans.

**Key idea:** Measure query plans; more indexes are not free.

## 11:59 · 04 · DATA SYSTEMS — SQL tuning: fix the expensive path

Choose narrow schemas, avoid returning unused columns, use good composite indexes, reduce unnecessary joins, paginate safely, partition only when it helps, and validate cache behavior under realistic load.

## 12:14 · 04 · DATA SYSTEMS — Replication: read scaling and failover

Master–replica designs direct writes to a primary and distribute reads, accepting possible replication lag. Multi-primary writes increase availability options but introduce conflict handling and harder correctness.

**Key idea:** Tell users which reads may be stale.

## 12:29 · 04 · DATA SYSTEMS — Federation and sharding are not synonyms

Federation splits data by function or domain, such as users versus billing. Sharding partitions a dataset by key. Both reduce pressure on a single node but add routing and cross-boundary query costs.

## 12:44 · 04 · DATA SYSTEMS — Choose a shard key for the future

A good key distributes load while keeping common queries local. Watch for hot keys, skew, growth limits, resharding, and cross-shard transactions. Hashing balances; ranges help ordered scans but can hotspot.

**Key idea:** Partitioning moves complexity into operations and queries.

## 12:59 · 04 · DATA SYSTEMS — NoSQL describes multiple models

Key-value stores excel at direct lookup; document stores at flexible nested records; wide-column stores at partitioned high-volume access; graph databases at relationship traversal. Pick by query shape and consistency needs.

## 13:14 · 04 · DATA SYSTEMS — SQL or NoSQL is not a religion

Compare access patterns, transactions, schema evolution, joins, scale, operations, consistency, and team expertise. Polyglot persistence can fit different workloads, but every extra datastore adds operational burden.

**Key idea:** Choose the simplest store that meets measured needs.

## 13:29 · 04 · DATA SYSTEMS — Partitioning and MapReduce

For batch work, map records into intermediate keys, shuffle/group, then reduce. It scales aggregation across workers but is not a substitute for an online query path or a suitable index.

## 13:44 · 04 · DATA SYSTEMS — Transactions, events, and derived state

Keep authoritative state changes atomic where required. For async side effects, an outbox or durable event log can bridge a database commit to downstream work; consumers must tolerate replay and duplicates.

**Key idea:** Exactly-once effects usually require idempotency and careful boundaries.

## 13:59 · 05 · CACHING — Cache close to the hot path

Caches can live in clients, CDNs, web servers, applications, or databases. Decide what belongs at each layer, who can see it, how freshness is enforced, and what happens on a miss.

## 14:14 · 05 · CACHING — Cache data, not vague hopes

Cache query results when repeated query computation dominates; cache objects when shared entities are reused. Define keys, value size, TTL, eviction policy, and versioning before launch.

**Key idea:** A cache key is part of correctness.

## 14:29 · 05 · CACHING — Cache-aside

The application checks cache, reads the source on a miss, then populates the cache. It is simple and lazy, but cold starts, stampedes, stale entries, and invalidation races need a plan.

## 14:44 · 05 · CACHING — Write-through and write-behind

Write-through updates cache and source together for stronger cache freshness at higher write latency. Write-behind acknowledges cache first and persists later—fast, but vulnerable to loss and ordering issues.

**Key idea:** Fast acknowledgement shifts durability risk.

## 14:59 · 05 · CACHING — Refresh-ahead and stampede control

Refresh-ahead renews likely-hot values before expiry. Stagger TTLs, coalesce concurrent misses, use request collapsing, and provide stale-while-revalidate where safe to prevent thundering herds.

## 15:13 · 05 · CACHING — Cache invalidation is a consistency decision

Choose TTL, explicit invalidation, versioned keys, or update-on-write based on acceptable staleness. Define behavior when cache and source disagree; monitor hit ratio and origin load together.

**Key idea:** A high hit rate can still serve wrong data.

## 15:28 · 06 · ASYNC SYSTEMS — Queues decouple time and load

A producer places durable work on a queue; workers consume independently. Queues smooth bursts and allow retries, but add delay, ordering questions, duplicate delivery, and another system to operate.

## 15:43 · 06 · ASYNC SYSTEMS — Message queue or task queue?

Message queues distribute events to interested consumers; task queues assign executable jobs and may track completion. In both, document delivery guarantees, visibility timeout, ordering, retention, and dead-letter handling.

**Key idea:** Assume at-least-once unless proven otherwise.

## 15:58 · 06 · ASYNC SYSTEMS — Make consumers idempotent

A worker may crash after applying an effect but before acknowledging it. Use stable event IDs, deduplication records, idempotency keys, and atomic state transitions so replay does not double-charge or double-publish.

## 16:13 · 06 · ASYNC SYSTEMS — Retry, dead-letter, and poison messages

Bound retries and separate transient from permanent failures. Dead-letter messages with context and a replay procedure; alert on age and volume. A poison message must not block a whole partition.

**Key idea:** A DLQ without ownership and replay policy is an attic.

## 16:28 · 06 · ASYNC SYSTEMS — Queues need capacity math

Estimate arrival and service rates, consumer concurrency, backlog growth, and drain time. If input exceeds service rate for long enough, backlog diverges. Autoscaling helps only when downstream capacity exists.

## 16:43 · 07 · SECURITY & OPERATIONS — Security belongs in the first sketch

Threat-model assets, actors, trust boundaries, and abuse cases. Use least privilege, strong authentication, authorization checks, secret management, encryption in transit and at rest, and audited access.

**Key idea:** Secure defaults must cross every service boundary.

## 16:58 · 07 · SECURITY & OPERATIONS — Protect data throughout its lifecycle

Classify data, minimize collection, constrain retention, redact logs, and define deletion, export, and access workflows. Consider tenant isolation, regulatory scope, key rotation, and backup exposure.

## 17:13 · 07 · SECURITY & OPERATIONS — Observability is a product capability

Metrics reveal trends and saturation; logs explain events; traces show cross-service paths. Correlate them with request IDs, protect sensitive fields, and make SLOs and queue lag visible.

**Key idea:** You cannot operate what you cannot see.

## 17:28 · 07 · SECURITY & OPERATIONS — Capacity, graceful degradation, and overload

Define priorities before a crisis. Rate-limit abusive callers, shed optional work, serve safe stale data, cap expensive queries, and reserve resources for critical operations. Practice recovery.

## 17:43 · 07 · SECURITY & OPERATIONS — Disaster recovery must be rehearsed

Set RPO and RTO with stakeholders, replicate backups outside the failure domain, automate restore steps, and test regional failover. A backup that has never been restored is an assumption.

**Key idea:** Measure recovery, not merely backup success.

## 17:58 · 08 · CASE STUDY: PASTEBIN / URL SHORTENER — Define the paste service

Create, retrieve, and optionally expire a text blob by a short identifier. Clarify public versus private pastes, maximum size, custom aliases, abuse reporting, and retention.

## 18:13 · 08 · CASE STUDY: PASTEBIN / URL SHORTENER — Generate identifiers and model access

A random or encoded unique ID must resist collisions and enumeration if privacy matters. Store metadata separately from blob content when size, retention, or access patterns justify object storage.

**Key idea:** Short IDs are not authorization tokens.

## 18:28 · 08 · CASE STUDY: PASTEBIN / URL SHORTENER — Scale reads without losing writes

Use a durable database for ID-to-object metadata and a CDN/cache for hot retrievals. Expiration can be asynchronous; make cache TTL and deletion semantics agree with privacy requirements.

## 18:43 · 09 · CASE STUDY: SOCIAL FEED — Clarify what a feed means

Ask about follow relationships, post creation, ranking, pagination, freshness, privacy, edits, deletion, and fan-out. Home timelines and search are distinct read paths with different latency and relevance needs.

## 18:58 · 09 · CASE STUDY: SOCIAL FEED — Fan-out on write

Precompute feed entries when a user publishes, so reads are fast. This works for ordinary follow graphs but makes writes expensive for celebrities with millions of followers.

**Key idea:** Fast reads trade against write amplification.

## 19:13 · 09 · CASE STUDY: SOCIAL FEED — Fan-out on read

Store posts once and assemble a feed at request time. Writes are cheap, but reads must merge many sources, increasing latency and load for users with broad follow graphs.

**Key idea:** Cheap writes trade against read fan-in.

## 19:28 · 09 · CASE STUDY: SOCIAL FEED — Hybrid feeds and ranked search

Use write fan-out for typical accounts and pull for high-fan-out accounts; merge and rank at read time. Keep post storage separate from search indexing, and treat indexing as eventually consistent.

## 19:43 · 09 · CASE STUDY: SOCIAL FEED — Pagination, privacy, and deletion

Use stable cursor pagination rather than deep offsets. Recheck access controls when serving cached feed items. Deletion must propagate through feed materializations, caches, and search indexes.

**Key idea:** Derived copies are part of the data lifecycle.

## 19:58 · 10 · CASE STUDY: WEB CRAWLER — Crawler: frontier, fetch, and index

A crawler needs a URL frontier, scheduler, fetchers, robots policy, deduplication, parsing, content store, and index pipeline. Separate politeness and freshness from raw worker throughput.

## 20:13 · 10 · CASE STUDY: WEB CRAWLER — Avoid loops and duplicate work

Canonicalize URLs, track visited keys in a distributed store, and guard against cycles, tracking parameters, and redirects. A Bloom filter can reduce lookups but has false positives.

**Key idea:** Do not silently drop valuable pages on a probabilistic guess.

## 20:28 · 10 · CASE STUDY: WEB CRAWLER — Respect robots and host politeness

Schedule by host, obey robots directives, rate-limit requests, and honor crawl delay where applicable. Connection pools and DNS caches improve efficiency, but must not defeat fairness or freshness.

## 20:43 · 10 · CASE STUDY: WEB CRAWLER — Scale indexing as a batch pipeline

Partition crawl work and index shards. MapReduce-style aggregation can deduplicate URLs or compute large summaries. Refresh frequency should follow page change rate, popularity, and resource cost.

**Key idea:** Freshness is a budgeted product choice.

## 20:58 · 11 · CASE STUDY: FINANCIAL DASHBOARD — Mint-style workload: write-heavy ledger

A Primer example assumes 10 million users, 30 million accounts, and 5 billion transactions monthly. At roughly 50 bytes each, that is about 250 GB of raw new transaction data per month.

## 21:13 · 11 · CASE STUDY: FINANCIAL DASHBOARD — Separate ingestion from user requests

Account linking starts an asynchronous extraction job. Workers fetch transactions, normalize and categorize them, update durable records and monthly aggregates, then notify the user when processing completes.

## 21:28 · 11 · CASE STUDY: FINANCIAL DASHBOARD — Make sensitive workflows safe

Encrypt credentials and financial data, minimize access, use audit trails, and isolate third-party connectors. Budget alerts may tolerate delay; transaction correctness and duplicate prevention cannot.

**Key idea:** Freshness targets differ by workflow.

## 21:43 · 11 · CASE STUDY: FINANCIAL DASHBOARD — Derive budgets from canonical transactions

Use seller-category defaults with explicit user overrides; aggregate by user, category, and month. Avoid unnecessary per-user defaults by calculating templates and storing only overrides where appropriate.

## 21:58 · 12 · CASE STUDY: SOCIAL GRAPH — Social network: model relationships

Clarify directed follows versus mutual friendships, graph size, privacy, recommendations, and traversal depth. Store adjacency for fast neighbor lookup; design separately for high-degree nodes and graph analytics.

## 22:13 · 12 · CASE STUDY: SOCIAL GRAPH — Online graph paths versus batch analytics

A graph store can make relationship traversals natural; a key-value adjacency model may serve predictable neighbor lookups. Large recommendation computations often belong in offline or streaming pipelines.

**Key idea:** Optimize the common traversal, not every theoretical query.

## 22:28 · 13 · CASE STUDY: KEY-VALUE STORE — Build the key-value system around its contract

Specify key and value limits, read/write consistency, durability, expiry, atomic operations, and availability. Partition by key, replicate, and define behavior on node loss and network split.

## 22:43 · 13 · CASE STUDY: KEY-VALUE STORE — Placement, replication, and rebalancing

Consistent hashing can reduce remapping as nodes change; virtual nodes improve balance. Replication factor, quorum, hinted handoff, repair, and membership changes must be designed as a coherent protocol.

**Key idea:** Hashing places data; it does not solve consistency.

## 22:58 · 13 · CASE STUDY: SEARCH — Search: crawl, index, retrieve, rank

Store document metadata and build an inverted index from normalized terms to document postings. Parse queries, retrieve candidate documents, rank them, and fetch titles and snippets from a document service.

## 23:13 · 13 · CASE STUDY: SEARCH — Search indexing at scale

Partition postings by term or document and balance query fan-out against write distribution. Popular queries can be cached; spelling, normalization, freshness, and ranking quality all shape perceived relevance.

**Key idea:** Search is a pipeline, not merely a database lookup.

## 23:28 · 13 · CASE STUDY: QUERY CACHE — Query cache and stale results

Cache repeated expensive query results with keys that include relevant parameters and permissions. Set freshness limits, invalidate after source updates when needed, and protect the source from synchronized cache expiry.

## 23:43 · 14 · CASE STUDY: RANKING & SCALE — Sales rank: exactness versus freshness

Category sales rankings combine events into aggregates and order results. Clarify time windows, tie-breaking, update delay, and category cardinality. Stream or batch aggregation can avoid sorting every raw event per request.

## 23:58 · 14 · CASE STUDY: RANKING & SCALE — Top-K without sorting everything

Maintain per-category candidate structures or distributed partial top-K summaries, then merge. For approximate trends, sketches can save memory; for exact rankings, reconcile authoritative counts and ties.

**Key idea:** Approximation is a product decision, not a hidden implementation detail.

## 24:13 · 14 · CASE STUDY: RANKING & SCALE — Scale a single service iteratively

The Primer’s cloud scaling walkthrough progresses from one host toward DNS, load balancing, multiple application servers, caches, replicated data, and partitioning as measured bottlenecks appear.

## 24:28 · 14 · CASE STUDY: RANKING & SCALE — Every scale step adds a new failure mode

A load balancer needs health checks; replicas introduce lag; shards complicate queries; caches risk staleness; queues accumulate backlog. Every optimization needs a fallback, a metric, and an operator story.

**Key idea:** Scale and operability must grow together.

## 24:43 · 15 · OBJECT-ORIENTED DESIGN — OOD interviews start with responsibilities

Clarify actors, use cases, and constraints; identify core entities and relationships; define interfaces; then discuss invariants, extensibility, and test cases. Keep the design cohesive and avoid speculative frameworks.

## 24:58 · 15 · OBJECT-ORIENTED DESIGN — Practice the canonical OOD exercises

The Primer includes call center, deck of cards, hash table, LRU cache, online chat, and parking lot. For each, model state transitions, edge cases, concurrency, and ownership—not just class names.

**Key idea:** Use behavior and invariants to shape the model.

## 25:13 · 15 · OBJECT-ORIENTED DESIGN — Example: LRU cache

Combine a hash map for O(1) key lookup with a doubly linked list for O(1) recency updates and eviction. Define capacity, replacement semantics, synchronization, and what happens on missing keys.

## 25:28 · 15 · OBJECT-ORIENTED DESIGN — Example: parking lot and call center

Represent parking availability and vehicle fit as explicit policies; model ticket lifecycle and payment. In a call center, route calls by skill and availability, then define escalation and state transitions.

**Key idea:** Policies vary; core state transitions should remain explicit.

## 25:43 · 15 · OBJECT-ORIENTED DESIGN — Example: chat and cards

Chat needs users, conversations, messages, delivery state, and online presence; separate durable history from transient presence. A deck models card identity, ordering, shuffle, and game-specific rules.

## 25:58 · 15 · OBJECT-ORIENTED DESIGN — Design for invariants and concurrency

Ask who can mutate each object, which transitions are legal, whether operations must be atomic, and how conflicts are handled. Tests should cover boundary states, races, and failure recovery.

**Key idea:** A clean class diagram without invariants is incomplete.

## 26:13 · 16 · PUT IT INTO PRACTICE — A reusable whiteboard checklist

Use cases and exclusions · SLOs and assumptions · QPS/storage/peak math · API and data model · high-level flow · critical-path detail · bottlenecks · failures · security · observability · trade-offs.

## 26:28 · 16 · PUT IT INTO PRACTICE — When the interviewer changes the problem

Revisit the requirements and workload first. A change in freshness, fan-out, retention, geography, or consistency can change the data model and architecture. Preserve what still works; replace what no longer fits.

**Key idea:** Adapt from first principles, not memorized diagrams.

## 26:43 · 16 · PUT IT INTO PRACTICE — Study plan: build fluency, not flashcards alone

Review scalability fundamentals, latency and availability, storage and caching, messaging and communication. Then solve varied prompts aloud, estimate capacity, compare designs, and revisit weak areas.

## 26:58 · 16 · PUT IT INTO PRACTICE — Use reference architectures critically

Read real-world and company architecture write-ups as evidence of context-specific choices. Ask which workload, team size, failure history, and business constraints made that design sensible.

**Key idea:** A famous architecture is not a universal template.

## 27:13 · 16 · PUT IT INTO PRACTICE — A strong closing summary

Restate the core user path, the key scale assumption, the bottleneck addressed, the consistency and failure behavior, and the most important unresolved risk. Say what you would measure next.

## 27:28 · CLOSING — There is no universal architecture

There is a universal habit: make the workload explicit, preserve the right invariants, keep the design as simple as possible, measure reality, and evolve the system without losing its promises.

**Key idea:** Reason clearly. Design deliberately. Learn continuously.

## 27:43 · CLOSING — Keep learning from the source

This masterclass is a visual study companion to the System Design Primer. Revisit its topic index, worked designs, object-oriented exercises, latency appendix, and community references for deeper dives.

**Key idea:** Source: github.com/johnlikescarrot/system-design-primer
