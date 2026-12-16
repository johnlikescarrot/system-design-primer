# System Design Masterclass — presenter transcript

**Format:** silent, timed visual tutorial with on-screen teaching points. **Runtime:** 14:06 at 24 fps.

This original teaching outline is based on the English System Design Primer, its topic index, worked system-design solutions, OOD exercises, study guidance, and question bank. It is a learning companion, not a replacement for the detailed source material. Verify current product, protocol, and operational details before applying them.

## 01 · FIELD GUIDE · Design systems that survive success

Welcome. This is a practical field guide to designing large-scale software and explaining your decisions under interview pressure. We will go from requirements and estimates through architecture, data, reliability, security, and several end-to-end designs.

- A complete, visual playbook for large-scale system design
- From an open-ended prompt to a defensible architecture
- Principles, numbers, failure modes, worked designs, and interview practice

**Design rule:** The best design is the simplest one that meets the measured requirements.

## 02 · FIELD GUIDE · How to use this masterclass

The accompanying transcript preserves the teaching notes. For practice, pick a prompt, set a forty-minute timer, and produce a diagram, estimates, one critical data model, and a failure strategy before consulting examples.

- Pause on each diagram and explain it aloud before reading the reveal
- Treat every number as an assumption to validate—not a fact to memorize
- Keep a one-page design journal: requirement → choice → trade-off → risk

**Design rule:** Interview readiness comes from repeated, timed design—not passive watching.

## 03 · 01 · THE INTERVIEW · A system design interview is a collaboration

System design is not a trivia contest. Interviewers want to see structured problem solving, communication, prioritization, and the ability to adapt when assumptions change.

- The interviewer is testing how you reason with incomplete information
- Narrate assumptions, expose alternatives, and invite correction early
- A polished diagram matters less than a coherent chain of decisions

**Design rule:** Make your thinking observable; do not silently invent a giant solution.

## 04 · 01 · THE INTERVIEW · A repeatable 40-minute rhythm

The exact timing varies. The useful habit is to time-box clarification and the first sketch, then spend most of the session on the one or two hardest workload-specific decisions.

- 0–5 min · clarify scope, users, and success criteria
- 5–10 min · quantify traffic, storage, and latency targets
- 10–17 min · draw the request path and core data model
- 17–32 min · deep dive, bottlenecks, consistency, and failure
- 32–40 min · trade-offs, operations, security, and recap

**Design rule:** Protect time for deep dives and failure handling; do not spend 20 minutes on boxes.

## 05 · 01 · THE INTERVIEW · Step 1 · define the product before the platform

For a feed, ask whether home timelines are chronological or ranked, how fresh they must be, and how many followers an account may have. For storage, ask about object sizes, retention, sharing, and synchronization.

- Name the primary user journeys and the one core success metric
- Separate must-have behavior from explicit out-of-scope features
- Ask about reads versus writes, fanout, freshness, retention, and geography
- Turn vague words—fast, global, reliable—into measurable targets

**Design rule:** A design without a workload is just a collection of technologies.

## 06 · 01 · THE INTERVIEW · Functional requirements vs. quality attributes

Use cases set product behavior. Non-functional requirements determine the shape of the system. Explicitly name regulatory and operational constraints; they can rule out otherwise attractive options.

- Functional: what can a user create, read, update, search, or delete?
- Quality attributes: latency percentiles, availability, durability, freshness
- Constraints: budget, team, region, compliance, legacy, launch schedule
- Prioritize the top three; every extra requirement consumes design time

**Design rule:** Write the requirements on the board; use them to reject irrelevant complexity.

## 07 · 01 · THE INTERVIEW · Scope the hard edges

Large-scale systems are often dominated by their outliers: celebrity accounts, huge files, hot keys, and bursty campaigns. Ask which of those are in scope before choosing a partition or fanout model.

- Who owns identity, permissions, and tenancy?
- What is the largest customer, file, message, or graph degree?
- Can operations be delayed, duplicated, or eventually consistent?
- What must happen during a regional outage or a dependency failure?

**Design rule:** Ask about skew and failure—not only average traffic.

## 08 · 01 · THE INTERVIEW · Step 2 · estimate before scaling

Back-of-the-envelope calculations are a forcing function. The goal is not to guess the production number; it is to expose the order of magnitude and what the architecture must tolerate.

- Users × active fraction × actions per user gives a first request rate
- Average and peak are different; plan for burst shape and seasonality
- Reads, writes, bytes, and background work have separate budgets
- State the estimate and ask the interviewer to correct your assumptions

**Design rule:** Order-of-magnitude arithmetic is more valuable than false precision.

## 09 · 01 · THE INTERVIEW · Worked estimate · a short-link service

Show the arithmetic: divide daily requests by 86,400 seconds. Then apply a stated peak multiplier. Include metadata, indexes, and replication in storage estimates, and keep the assumptions visible.

- Assume 10M new links/day → about 116 writes/second on average
- At 100M redirects/day → about 1,160 reads/second average
- If peak is 8× average: roughly 930 writes/s and 9,300 reads/s
- At 500 bytes per record: ~18 TB raw per 10 years, before indexes/replicas

**Design rule:** Read-heavy traffic suggests caching; retention and replicas multiply storage.

## 10 · 01 · THE INTERVIEW · A small calculator beats memorized trivia

Keep powers of ten in your head and round to one significant digit. If an estimate sits near a capacity boundary, call out that you would benchmark the actual service.

- 1 day ≈ 86,400 seconds; 1 year ≈ 31.5 million seconds
- 100 requests/s is ~8.6M requests/day; 10k/s is ~864M/day
- Storage = writes/day × average bytes × retention × replica factor
- Bandwidth = requests/s × bytes/response; distinguish payload from overhead

**Design rule:** Round aggressively; spend precision only where it changes a decision.

## 11 · 01 · THE INTERVIEW · Powers of two and latency intuition

The Primer appendix includes powers of two and latency numbers. Those figures are useful for intuition but age quickly; preserve the ratios and replace exact numbers with current benchmarks when they affect capacity.

- 2^10 ≈ 1K; 2^20 ≈ 1M; 2^30 ≈ 1B; 2^40 ≈ 1T
- A memory access is far cheaper than a network round trip; disk seeks cost more
- Latency tables are historical order-of-magnitude guides, not current guarantees
- For a real design, measure p50/p95/p99 on your hardware, region, and payload

**Design rule:** Memorize relative cost tiers, then validate the numbers you rely on.

## 12 · 01 · THE INTERVIEW · Step 3 · draw one end-to-end request

A high-level design is a map of responsibilities and data flow. Draw the simplest plausible path, then evolve only where a stated requirement or measured bottleneck demands it.

- Start with client → edge → stateless service → durable source of truth
- Show where authentication, cache, queue, and storage actually sit
- Label read and write paths separately; mark synchronous boundaries
- Keep a simple baseline before introducing replicas or microservices

**Design rule:** The architecture should explain a user action from entry to durable outcome.

## 13 · 01 · THE INTERVIEW · Step 4 · pick a deep dive tied to risk

Do not deep dive every box. Choose the dominant risk, explain its mechanism, and keep the rest at a useful conceptual level.

- Hot partition? Explain key choice, distribution, and rebalancing
- Tail latency? Explain queues, deadlines, cache, and fanout
- Strong consistency? Explain the write path and coordination cost
- Large files? Explain chunking, metadata, retries, and object storage

**Design rule:** A deep dive earns trust when it follows directly from your workload.

## 14 · 01 · THE INTERVIEW · Close with a crisp design review

End by making the design falsifiable. State what you would measure, what would trigger scaling, and which part you would revisit first.

- Restate the target and the architecture in one minute
- Name the main trade-off and the most likely bottleneck
- Describe the first dashboard, load test, and failure drill you would run
- Offer a sensible next step if traffic grows by 10×

**Design rule:** A design is not complete until you can explain how you will know it works.

## 15 · 02 · SCALE & CAPACITY · Performance is not scalability

Performance and scalability are related but distinct. A system can be fast today yet hit a hard ceiling, or scale linearly while still having poor absolute latency.

- Performance asks: how quickly does one workload complete now?
- Scalability asks: how does performance change as workload grows?
- Vertical scaling adds resources to a node; horizontal scaling adds nodes
- A fast single machine can still be a poor scalable architecture

**Design rule:** Optimize the measured bottleneck, not a vague desire to “scale.”

## 16 · 02 · SCALE & CAPACITY · Latency and throughput are separate budgets

When latency rises, look at service time and queue wait separately. A growing queue can create a feedback loop: higher latency means more in-flight requests and more resource pressure.

- Latency is elapsed time for one operation; throughput is work per unit time
- Little’s Law: in-flight work ≈ arrival rate × time in system
- Queues grow when sustained arrival rate exceeds service capacity
- p95/p99 reveal user pain hidden by a healthy-looking average

**Design rule:** Control concurrency and queueing; more workers do not fix unlimited demand.

## 17 · 02 · SCALE & CAPACITY · SLOs turn “fast and reliable” into an engineering contract

An internal component can be healthy while the customer journey is failing. Choose indicators from the user promise and trace them across the full path.

- Set user-facing service-level indicators: success, latency, freshness
- Choose objectives by journey and percentile; do not promise 100% uptime
- Error budget makes reliability investment a conscious product decision
- Track dependencies and end-to-end latency, not only each service’s health

**Design rule:** Measure the experience that matters, then spend budget deliberately.

## 18 · 02 · SCALE & CAPACITY · Availability compounds across dependencies

Redundancy helps when components fail independently and failover works. Shared networks, control planes, or data stores can create common-mode failure.

- Serial dependencies multiply failure probability: 99.9% × 99.9% ≈ 99.8%
- Parallel redundancy helps only when failure modes are independent
- Retries, DNS, shared credentials, and control planes can defeat redundancy
- Quantify downtime in minutes per year and define the service boundary

**Design rule:** More boxes are not automatically more availability.

## 19 · 02 · SCALE & CAPACITY · Availability patterns: fail over, replicate, degrade

Describe the RTO and RPO you need. Test failover, fencing, and promotion under realistic partitions; a standby that has never been exercised is only a diagram.

- Active-passive: simpler authority, but standby readiness matters
- Active-active: local service continues, but writes conflict and routing is harder
- Replication improves resilience and reads; it adds lag and repair work
- Graceful degradation preserves core journeys when optional services fail

**Design rule:** State the recovery objective, promotion rule, and data-loss window.

## 20 · 02 · SCALE & CAPACITY · Availability has a real downtime budget

Availability math makes architectural trade-offs tangible. Parallel redundancy only helps when failures are independent and failover works; a common control plane can erase the gain.

- 99.9% availability allows about 8h 46m downtime per year
- 99.99% allows about 52m 36s per year—about 39m less downtime per month
- Serial dependencies multiply availability; two 99.9% services yield about 99.8%
- Independent parallel redundancy: 1 − (1−A) × (1−B)

**Design rule:** Translate “four nines” into an error budget, dependency budget, and recovery plan.

## 21 · 02 · SCALE & CAPACITY · Consistency is a product choice

Consistency is not a database checkbox. State which invariant must hold, for how long, and what the user sees when a replica is stale.

- Strong consistency: reads reflect the latest committed write under the contract
- Eventual consistency: replicas converge if updates stop; temporary staleness is allowed
- Weak consistency accepts that some updates may be lost or missed
- Use stronger semantics for money and ownership; weaker semantics for counters/feed

**Design rule:** Name the allowed staleness, conflict rule, and user-visible behavior.

## 22 · 02 · SCALE & CAPACITY · CAP theorem, used carefully

Avoid the interview cliché that every system is simply CP or AP. Explain which operations remain available during a partition and how conflicts or stale reads are handled.

- During a network partition, a distributed system cannot guarantee both all requests succeed and one-copy consistency
- CP behavior may reject or delay some operations to preserve consistency
- AP behavior may accept operations and reconcile divergent state later
- CAP is about partition-time choices—not a simple permanent label for a database

**Design rule:** Discuss behavior during partition, plus latency and failure recovery.

## 23 · 02 · SCALE & CAPACITY · Consistency has three useful levels

The Primer distinguishes weak, eventual, and strong consistency. Examples are shorthand: real behavior depends on the protocol and product contract, so state the exact guarantee that clients rely on.

- Weak: best-effort visibility; okay when missing a transient update is acceptable
- Eventual: replicas converge after writes stop; DNS and feeds tolerate bounded staleness
- Strong: reads observe committed writes or fail; useful for ownership and transactions
- Specify read-your-writes, ordering, conflict resolution, and maximum stale age

**Design rule:** Pick consistency per operation and invariant—not with one global database label.

## 24 · 02 · SCALE & CAPACITY · Reliability starts with a failure model

A timeout does not mean the remote operation did not happen. Idempotency keys, bounded retry budgets, and explicit cancellation protect correctness and capacity.

- List node, zone, region, network, disk, operator, and dependency failures
- Use timeouts and deadlines; retry only bounded, safe, idempotent operations
- Use exponential backoff with jitter to avoid synchronized retry storms
- Circuit breakers and bulkheads stop one failure consuming all capacity

**Design rule:** Design for partial failure; distributed calls can hang, fail, or return late.

## 25 · 03 · THE BUILDING BLOCKS · The request path, from name to service

DNS is a control-plane step with cached answers. A CDN is valuable for cacheable content, while application data often still needs authorization and origin validation.

- DNS maps a name to an address; caching and TTLs affect changeover
- CDNs serve cacheable bytes near users and reduce origin load
- Reverse proxies terminate, route, compress, or protect HTTP traffic
- Load balancers spread work; health checks and draining shape failover

**Design rule:** Put each edge component on the path for a reason; each adds a failure mode.

## 26 · 03 · THE BUILDING BLOCKS · Load balancing and horizontal scale

Load balancing distributes work; it does not eliminate overload. Sticky sessions may help legacy state but can harm balancing and failover.

- Layer 4 routes connections/packets; layer 7 understands HTTP semantics
- Round robin, least connections, weighted, locality, or consistent hashing
- Stateless services scale out cleanly; externalize sessions and coordination
- Use health checks, connection draining, overload protection, and sane limits

**Design rule:** Balance traffic without hiding a hot shard or unhealthy dependency.

## 27 · 03 · THE BUILDING BLOCKS · DNS and CDNs: route near the user

DNS records and resolver caches influence failover speed. CDN push versus pull is a storage-versus-refresh trade-off; dynamic or private content needs careful cache keys and access controls.

- DNS resolves names through layered, cached records; TTL makes changes gradual
- A CDN moves cacheable content close to users and reduces origin traffic
- Push CDNs pre-position changed objects; pull CDNs fetch on the first cache miss
- Versioned URLs, invalidation, origin shielding, and egress cost shape the design

**Design rule:** Edge caching improves latency only when freshness and authorization semantics fit.

## 28 · 03 · THE BUILDING BLOCKS · Service boundaries and discovery

Service boundaries are organizational and data boundaries, not just deployment units. Split for a concrete reason and preserve end-to-end observability.

- Start with cohesive modules; split services when ownership or scaling needs it
- Discovery maps logical service names to healthy endpoints
- Microservices add independent deployability—but also network, tracing, and data complexity
- Avoid chatty calls and synchronous dependency chains

**Design rule:** A modular monolith is often the right first architecture.

## 29 · 03 · THE BUILDING BLOCKS · Choose storage from access patterns

The primer contrasts relational systems with key-value, document, wide-column, and graph stores. Treat each as a data-model and workload choice, not a universal replacement.

- Relational SQL: transactions, constraints, joins, and flexible queries
- Key-value: direct lookup by key; document: aggregate-shaped records
- Wide-column: high-volume sparse rows; graph: relationship traversals
- Object storage: durable large blobs; search index: derived retrieval structure

**Design rule:** Ask what you read, write, query, and transact—not which database is fashionable.

## 30 · 03 · THE BUILDING BLOCKS · SQL: scale the simplest source of truth first

Begin with a managed relational database and a clear schema. Query tuning and indexes often buy more than an early migration to a distributed store.

- Index the actual predicates and ordering; inspect query plans
- Tune query shape, connection pools, batching, and transaction scope
- Use replicas for read capacity only when replication lag is acceptable
- Normalize for integrity; denormalize deliberately for a measured read path

**Design rule:** A well-designed relational database handles a surprising amount of load.

## 31 · 03 · THE BUILDING BLOCKS · Replication, federation, and sharding

Read replicas can become stale. Shards need routing, migration, and repair plans. A hot key remains hot no matter how many nodes exist until the workload itself is reshaped.

- Replication copies data; it is not a substitute for backup or restore drills
- Federation splits by domain or function; it reduces shared contention
- Sharding partitions rows by key; key choice determines locality and skew
- Plan resharding, rebalancing, hot-key mitigation, and cross-shard queries

**Design rule:** Partitioning raises operational and query complexity—earn it with evidence.

## 32 · 03 · THE BUILDING BLOCKS · NoSQL trade-offs: model around the query

Most NoSQL systems trade general-purpose query flexibility for a more focused access path or distributed write/read characteristics. Design the schema from the operations.

- Key-value is fast for known-key access, weak for ad hoc relational queries
- Documents keep aggregates together, but large updates and duplication matter
- Wide-column designs depend on partition key and clustering order
- Graph stores optimize traversals; they do not make every query cheap

**Design rule:** Write the query patterns and consistency needs before choosing the model.

## 33 · 03 · THE BUILDING BLOCKS · Transactions and relational scaling

SQL is not inherently unscalable. The Primer details replication, federation, sharding, denormalization, and query tuning; each adds a distinct operational or consistency cost.

- ACID: atomicity, consistency, isolation, durability—precise transaction guarantees
- Read replicas increase read capacity but add lag and failover complexity
- Federation splits domains; sharding splits a dataset and complicates joins
- Master–master writes need conflict policy; denormalization trades write work for reads

**Design rule:** Use transactions for invariants, then scale the dominant query with measured techniques.

## 34 · 03 · THE BUILDING BLOCKS · BASE is a lens, not a free availability switch

The Primer uses BASE to contrast a family of availability-oriented approaches with ACID. Modern data stores span many guarantees; ask about the specific operation and failure mode.

- Basically available: favor a response even when some copies are unreachable
- Soft state: replicas and derived views can change as updates propagate
- Eventual consistency: copies converge if updates stop and repair succeeds
- NoSQL systems vary widely; many support transactions or stronger consistency

**Design rule:** Do not equate NoSQL with “no transactions” or SQL with “cannot scale.”

## 35 · 03 · THE BUILDING BLOCKS · Indexes, denormalization, and query cost

A denormalized view can be rebuilt from its source of truth. Be explicit about whether updates are synchronous, streamed, or periodic, and how you reconcile missed events.

- An index accelerates selected reads but consumes storage and write work
- Denormalize when repeated joins or fanout dominate a critical read
- Precompute aggregates for predictable queries; record freshness guarantees
- Avoid unbounded scans, N+1 calls, and accidental full-table sorts

**Design rule:** Every derived copy needs an owner, update path, and repair strategy.

## 36 · 03 · THE BUILDING BLOCKS · Caches: faster reads, more states to reason about

Cache-aside is common and simple. Write-behind can lose acknowledged writes if the cache fails. No cache strategy makes invalidation disappear.

- Cache at client, CDN, reverse proxy, application, or database layers
- Cache-aside: read-through on miss; simple, but cold misses hit origin
- Write-through: update cache with source; write-behind: acknowledge before durable flush
- Refresh-ahead can reduce misses, but only with useful freshness prediction

**Design rule:** Define TTL, invalidation, stampede control, and stale-data behavior.

## 37 · 03 · THE BUILDING BLOCKS · Cache failure modes are architecture work

If stale data is allowed, say how stale and for which fields. Protect the origin from synchronized expiration and treat cache outages as load events.

- Stampedes: many misses request one hot object at once
- Staleness: a cached authorization or price can become dangerous
- Eviction: LRU/LFU approximations and TTLs shape hit rate
- Mitigate with request coalescing, jitter, negative caching, and origin limits

**Design rule:** A cache is a derived, disposable layer—not the authoritative record.

## 38 · 03 · THE BUILDING BLOCKS · Four cache-write policies, four failure shapes

The Primer lays out cache-aside, write-through, write-behind, and refresh-ahead. Cache-aside is a common starting point; write-behind needs a durable queue or log if acknowledged data must not be lost.

- Cache-aside: app loads on miss; simple, but cold misses and staleness remain
- Write-through: cache synchronously updates storage; slower write, fresh cache
- Write-behind: acknowledge then flush later; fast, but durability risk is higher
- Refresh-ahead: refresh hot keys before expiry; poor prediction wastes work

**Design rule:** Choose cache policy from write semantics, freshness, and loss tolerance.

## 39 · 03 · THE BUILDING BLOCKS · Queues make time and load explicit

Clarify delivery semantics, duplicate handling, ordering, poison messages, and queue retention. Monitor age of oldest message, not just queue depth.

- Message queues decouple producers and consumers; task queues schedule work
- At-least-once delivery is common: consumers must be idempotent
- Dead-letter queues, retry limits, visibility timeouts, and ordering are design choices
- Back pressure prevents producers from overwhelming downstream capacity

**Design rule:** Queues absorb bursts; they cannot fix a permanently overloaded consumer.

## 40 · 03 · THE BUILDING BLOCKS · Async workflows need durable state transitions

Avoid dual writes that commit a database row but lose the event. An outbox relay can publish transactionally recorded intent; downstream consumers still deduplicate.

- Persist intent before publishing; use an outbox or equivalent atomic handoff
- Model long work as a state machine with retries and compensating actions
- Separate user acknowledgement from completion when product semantics allow
- Track correlation IDs from request through event and background task

**Design rule:** “Exactly once” is usually an end-to-end effect, not a broker feature.

## 41 · 03 · THE BUILDING BLOCKS · Task queues, back pressure, and worker safety

Queues are useful for expensive work and burst absorption. When the queue fills, return a clear busy response or throttle producers, then retry safely with exponential backoff and jitter.

- Message queues carry events; task queues schedule work and return job state
- Bound queue size and concurrency; reject or defer work when saturated
- Retry transient errors with limits; dead-letter poison tasks; dedupe side effects
- Monitor oldest-message age, service time, retry rate, and completion lag

**Design rule:** Back pressure protects the system; an unbounded queue turns overload into delayed failure.

## 42 · 03 · THE BUILDING BLOCKS · HTTP semantics make retries safer

The Primer compares HTTP methods, TCP and UDP, RPC and REST. The key operational lesson is to know which requests can be retried and whether duplicate delivery changes state.

- GET is safe and idempotent; PUT and DELETE are idempotent by intent
- POST may create duplicate effects; use an idempotency key for retryable writes
- TCP provides ordered reliable bytes; UDP permits loss/reordering for timeliness
- REST models resources; RPC exposes operations—both still need deadlines and versioning

**Design rule:** Protocol choice does not remove distributed failure or retry ambiguity.

## 43 · 03 · THE BUILDING BLOCKS · HTTP, TCP, UDP, RPC, and REST

REST and RPC are interface styles over network protocols. The crucial distributed-systems difference is that a remote call has latency, partial failure, and uncertain outcome.

- HTTP defines request/response semantics; TCP provides ordered reliable byte streams
- UDP is datagram-based: useful when the application handles loss/timing trade-offs
- REST emphasizes resource-oriented HTTP; RPC emphasizes calling remote operations
- Remote calls fail differently from local calls: add deadlines, limits, and versioning

**Design rule:** Choose a protocol for semantics, compatibility, streaming, and operational needs.

## 44 · 03 · THE BUILDING BLOCKS · Security is part of the request path

Security is not a closing checklist. Include identity and authorization in the core path; plan auditability, secret rotation, least privilege, and abuse controls.

- Authenticate identity; authorize every action against object and tenant boundaries
- Encrypt in transit and at rest; manage keys and secrets outside source code
- Rate limit by identity, IP, tenant, and costly operation
- Validate input; defend against injection, SSRF, replay, abuse, and data leakage

**Design rule:** Threat-model assets, actors, trust boundaries, and blast radius.

## 45 · 03 · THE BUILDING BLOCKS · Observability turns architecture into operations

Instrument key journeys and dependencies. Correlation IDs and distributed tracing reveal where latency accumulates; alerts should route to an actionable response.

- Metrics show rates, errors, saturation, queue age, and tail latency
- Structured logs explain events; traces connect cross-service critical paths
- Alert on user-impacting SLO burn, not every transient CPU spike
- Runbooks, dashboards, and game days test whether humans can recover

**Design rule:** If the system cannot explain its failures, it cannot be operated safely.

## 46 · 04 · SYSTEM DESIGN PATTERNS · Start with one service and one database

The primer’s AWS scaling walkthrough deliberately starts with one box and grows in stages. That sequence teaches more than beginning with a global microservice architecture.

- A single deployable system is easy to understand, test, and change
- Serve static assets separately only when delivery needs justify it
- Split application and database hosts when CPU, memory, or isolation requires it
- Benchmark and profile before adding cache, replicas, and partitions

**Design rule:** Scale by observed bottleneck, one reversible step at a time.

## 47 · 04 · SYSTEM DESIGN PATTERNS · A practical growth ladder

Scale out only after load testing tells you where the constraint lies. Keep rollback paths and a capacity trigger rather than guessing at the final architecture.

- 1 · optimize queries, connections, and payloads
- 2 · add CDN and cache for repeatable, safe reads
- 3 · add stateless app replicas behind a balancer
- 4 · add read replicas or async pipelines where the workload fits
- 5 · partition or multi-region only when evidence and requirements demand

**Design rule:** Each scaling step buys capacity and introduces new consistency or operations costs.

## 48 · 04 · SYSTEM DESIGN PATTERNS · Multi-region is a consistency decision

Separate stateless global traffic from stateful ownership. For each write, know who is authoritative, how conflicts resolve, and what happens during a cross-region partition.

- Active-passive simplifies writes but makes failover and recovery critical
- Active-active reduces distance for users but brings conflict and ownership questions
- Choose home region, quorum, or partition ownership per data domain
- Plan replication lag, failback, data residency, and split-brain prevention

**Design rule:** Global routing is easier than globally correct mutable state.

## 49 · 04 · SYSTEM DESIGN PATTERNS · File and blob systems: split metadata from bytes

This pattern underlies file sync and image sharing. Keep bulk traffic off application servers, but ensure authorization, version consistency, and deletion semantics are preserved.

- Store metadata, permissions, versions, and chunk manifests in a database
- Send large payloads directly to object storage using short-lived signed URLs
- Chunk uploads for resumability; checksum blocks and make retries idempotent
- CDN-download immutable versions; garbage-collect abandoned multipart uploads

**Design rule:** The control plane governs access; the data plane moves large bytes.

## 50 · 04 · SYSTEM DESIGN PATTERNS · Search and crawling are pipelines

The web crawler solution highlights URL scheduling, duplicate detection, crawl refresh policy, and MapReduce-style parallel work. Search results are derived data that can be rebuilt.

- Frontier schedules URLs; fetchers obey host politeness, robots, and limits
- Deduplicate normalized URLs and content; retain crawl state and retry policy
- Parse and index asynchronously; serve queries from a derived search index
- Partition by crawl key or index shard; prioritize freshness and relevance

**Design rule:** Separate ingestion, transformation, indexing, and query-serving concerns.

## 51 · 04 · SYSTEM DESIGN PATTERNS · Real-time systems need an explicit state owner

Real-time does not mean every update must be strongly consistent. Separate durable events from ephemeral presence and state which server or partition owns a live session.

- Chat: durable message log plus per-user delivery state and presence
- Online games: authoritative server, tick/update model, and reconnect tokens
- Collaborative editing: operations, ordering, conflict resolution, and snapshots
- Use WebSockets or streaming only when the interaction requires them

**Design rule:** Presence can be ephemeral; message history and ownership need durable rules.

## 52 · 04 · SYSTEM DESIGN PATTERNS · Rate limiting and top-K are workload shapes

Rate limiting may be enforced at edge and service layers. Trending topics and top-K request designs need windowing, late data handling, and a choice between exactness and bounded memory.

- Token bucket allows bursts; leaky bucket smooths a sustained output rate
- Counters can be local, distributed, approximate, or exact—with different costs
- Top-K over windows often uses streaming aggregation and bounded summaries
- Define fairness scope, cardinality, reset window, and abuse behavior

**Design rule:** Approximation is useful when its error bound is explicit and acceptable.

## 53 · 04 · SYSTEM DESIGN PATTERNS · MapReduce, scatter-gather, and consistent hashing

The Primer flags MapReduce, consistent hashing, and scatter-gather as topics under development. These patterns generalize to batch aggregation, sharded queries, and key placement, but each has partial-failure and skew costs.

- Map partitions independent records; reduce combines values by key
- Scatter-gather fans a request to shards, then merges partial answers
- Consistent hashing limits remapping when nodes join or leave
- All three need skew handling, timeouts, partial-result policy, and observability

**Design rule:** Parallelism helps only when coordination and stragglers stay bounded.

## 54 · 05 · WORKED DESIGN: PASTEBIN · Pastebin · requirements and API

The worked design starts with functionality and rough traffic. Keep the URL identifier unguessable enough for the product’s privacy promise, and be clear that obscurity is not authorization.

- Create a paste, retrieve it by short ID, optionally expire or delete it
- Assume 10:1 reads to writes; large body is separate from small metadata
- POST /pastes returns an opaque ID; GET /{id} reads the immutable body
- Decide privacy, abuse scanning, ID collision, retention, and custom aliases

**Design rule:** A tiny product still exercises IDs, storage, cache, expiry, and abuse.

## 55 · 05 · WORKED DESIGN: PASTEBIN · Pastebin · write and read paths

For a small payload, one database may be sufficient. For larger content, separate the body and metadata. Avoid promising immediate deletion if CDN caches or asynchronous cleanup lag.

- Write: validate → assign ID → persist metadata/body → return URL
- Read: CDN/cache → metadata lookup → object/body fetch → response
- Store large immutable bodies in object storage; metadata in SQL or key-value
- Cache popular reads with TTL; expire by TTL index or asynchronous cleanup

**Design rule:** Make expiration and deletion semantics explicit across every storage layer.

## 56 · 05 · WORKED DESIGN: PASTEBIN · Pastebin · scale and failure questions

The first scalable design is not the most complex one. Ask whether an acknowledged paste must survive a region loss, whether deletion is immediate, and what abuse controls are mandatory.

- Short ID: random collision detection or allocated ranges; preserve uniqueness
- Hot paste: cache at edge and shield origin; defend against cache stampede
- Durability: replicate data, backup metadata, and test restore
- Abuse: rate limits, malware/content rules, takedown, and privacy controls

**Design rule:** State the consistency contract for create, delete, and expiration.

## 57 · 06 · WORKED DESIGN: SOCIAL FEED · Timeline · the fanout dilemma

The Twitter-style design is a classic workload trade-off. Fanout-on-write moves cost to posting; fanout-on-read moves cost to viewing. A hybrid limits pathological celebrity fanout.

- Post fanout: write a new item into each follower’s home timeline
- Read fanout: merge recent posts from followed accounts on demand
- Push is fast for ordinary users; pull avoids huge work for celebrities
- Hybrid strategy handles high-degree accounts and latency-sensitive feeds

**Design rule:** The right choice depends on follower skew, freshness, and read/write ratio.

## 58 · 06 · WORKED DESIGN: SOCIAL FEED · Timeline · write path and ordering

A durable source of truth plus asynchronous fanout balances write acknowledgement and feed latency. Define what “newest” means and how deletes or privacy changes propagate.

- Persist the post before publishing its event; deduplicate event delivery
- Fanout asynchronously to eligible follower inboxes or timeline stores
- Use stable IDs and server timestamps; handle retries and out-of-order work
- Keep user-authored history separate from the materialized home feed

**Design rule:** A materialized feed is derived state; rebuild and repair it from durable events.

## 59 · 06 · WORKED DESIGN: SOCIAL FEED · Timeline · read path and search

A timeline is usually a bounded recent window. Search and ranking are separate derived systems with their own freshness and feature pipelines.

- Read precomputed recent IDs, hydrate post objects, filter, rank, and paginate
- Cache timelines and post objects separately; invalidate on deletion or privacy change
- Search indexes update asynchronously; disclose freshness and handle reindexing
- Hot accounts, large follow graphs, and fanout lag need dedicated metrics

**Design rule:** Optimize time-to-first-page; do not eagerly materialize infinite history.

## 60 · 07 · WORKED DESIGN: CRAWLER · Crawler · schedule politely and deduplicate

The crawler design must balance throughput with politeness, retries, and freshness. Host-level scheduling prevents a large site from monopolizing workers.

- Normalize URL; consult visited set, robots policy, host quota, and crawl priority
- Queue by host/domain to enforce politeness and avoid hammering one site
- Fetcher records status, headers, redirects, and content hash
- Parser extracts links and content; scheduler selects revisit time

**Design rule:** The frontier is a distributed scheduler, not just a FIFO queue.

## 61 · 07 · WORKED DESIGN: CRAWLER · Crawler · scale and correctness

A crawler’s workload is naturally distributed, but it is vulnerable to duplicate work, traps, slow hosts, and continually changing pages. Make progress observable and replay safe.

- Use URL fingerprints and content hashes to catch equivalent and duplicate pages
- Partition work by host or URL key; maintain a durable frontier and lease
- Retry transient failures with caps; quarantine poison URLs and oversized content
- Index asynchronously and track crawl freshness, coverage, and error rates

**Design rule:** Exactly-once crawling is less useful than idempotent state and bounded retries.

## 62 · 08 · WORKED DESIGN: FINTECH · Mint-style finance · correctness first

The Mint case combines third-party integration, ETL, categorization, caching, and a sensitive threat model. The system must tolerate provider outages and corrected transaction history.

- Connect accounts through a trusted provider; protect credentials and consent
- Ingest transactions idempotently; reconcile corrections and duplicate records
- Normalize merchant/category data; preserve an audit trail for user changes
- Budget recommendations can be asynchronous and explainable

**Design rule:** Financial data needs privacy, auditability, and reconciliation—not just scale.

## 63 · 09 · WORKED DESIGN: ANALYTICS · Sales ranking · batch plus streaming

MapReduce makes the batch calculation clear: map events into product/category keys, aggregate, then rank per category. A stream can maintain fresher provisional results.

- Ingest purchase events with event time, idempotency key, and category snapshot
- Aggregate counts by product/category/window; handle late and duplicate events
- Publish a ranked result view; precompute the top list for fast reads
- Use a batch recomputation as a correctness baseline and repair path

**Design rule:** A leaderboard is a time-windowed aggregation with freshness semantics.

## 64 · 10 · WORKED DESIGN: GRAPH · Social graph · shortest path

The primer’s social graph example uses traditional data structures to reason about shortest paths. At scale, adjacency locality and distributed breadth-first search become the central challenge.

- Represent people as vertices and relationships as edges
- For unweighted shortest path, breadth-first search expands by distance layers
- At scale, shard adjacency lists and batch lookups across partitions
- High-degree nodes and cross-shard joins dominate latency and network cost

**Design rule:** A graph-shaped question is about traversal cost, not just graph database branding.

## 65 · 11 · WORKED DESIGN: QUERY CACHE · Query cache · LRU and key semantics

A cache can accidentally leak data if tenant or permission context is missing from its key. LRU is a useful data-structure exercise, but production eviction and memory limits require care.

- Cache key must include every input that affects the response and permissions
- LRU uses a map plus doubly linked list for near-constant-time lookup and eviction
- Bound memory by bytes as well as entry count; watch large-value skew
- Use TTL, invalidation, and stale policy based on query correctness

**Design rule:** A cache key is part of correctness and authorization.

## 66 · 12 · OBJECT-ORIENTED DESIGN · OOD interviews: model behavior, not nouns

The primer also covers object-oriented interview exercises. Begin with requirements and interaction flow, then define classes that own behavior and invariants.

- Clarify scope and actors; identify state transitions and invariants
- Assign responsibilities with cohesive classes and explicit interfaces
- Prefer composition for changing behavior; avoid inheritance for code reuse alone
- Discuss concurrency, persistence, test seams, and extension points

**Design rule:** A good object model makes illegal states difficult to represent.

## 67 · 12 · OBJECT-ORIENTED DESIGN · OOD case · parking lot and call center

The parking-lot and call-center exercises reward clear domain rules. Keep the allocation or routing policy replaceable and specify behavior when capacity runs out.

- Parking lot: vehicle, spot, level, ticket, pricing, and allocation policy
- Call center: caller, employee rank, call state, queue, escalation, and routing
- Use interfaces for policies; keep state transitions explicit and testable
- Handle unavailable capacity, reassignment, timeouts, and concurrent requests

**Design rule:** The central design question is who owns the state transition.

## 68 · 12 · OBJECT-ORIENTED DESIGN · OOD case · cards, hash maps, and LRU

These exercises connect object design to data structures. State complexity and invariants, then discuss how the in-memory model changes when persistence or concurrency is introduced.

- Deck of cards: card identity/value, deck operations, shuffle, and game rules
- Hash map: hash, buckets, collision handling, resizing, and load factor
- LRU cache: map to nodes plus recency list; define capacity and concurrency
- Online chat: users, conversations, messages, delivery, and presence lifetimes
- Circular array: wraparound indices plus empty/full invariants

**Design rule:** Explain invariants and complexity before polishing class diagrams.

## 69 · 13 · INTERVIEW QUESTION BANK · Common prompt families · storage and files

For file systems, split control and data planes. For a key-value store, ask about operations, consistency, durability, partitioning, and read/write distribution.

- Dropbox / file sync: chunks, versions, metadata, conflict resolution, offline sync
- Pastebin / TinyURL: identifiers, redirects, expiry, abuse, and hot keys
- Key-value store / cache: partitioning, replication, eviction, consistency
- Photo sharing: upload pipeline, thumbnails, metadata, privacy, CDN delivery

**Design rule:** Recognize the underlying workload; do not reuse an unrelated template.

## 70 · 13 · INTERVIEW QUESTION BANK · Common prompt families · social and messaging

Messaging and collaboration prompts often turn on semantics: whether a message is durable, whether edits converge, and how reconnecting clients recover missed updates.

- News feed / timeline: fanout, ranking, freshness, and celebrity skew
- Chat / WhatsApp: ordering, delivery state, presence, reconnect, and history
- Graph search: relationship traversal, indexing, permissions, and ranking
- Google Docs: concurrent edits, operation ordering, conflict resolution, snapshots

**Design rule:** Ask whether the product promises order, delivery, or merely eventual visibility.

## 71 · 13 · INTERVIEW QUESTION BANK · Common prompt families · compute and real time

A search engine is several systems: crawling, parsing, indexing, ranking, and query serving. A stock exchange adds ordering and correctness constraints that are fundamentally different from approximate trends.

- Search engine / crawler: frontier, dedupe, indexing, query latency, freshness
- Recommendation system: features, candidate generation, ranking, feedback loop
- Trending topics / top-K: event windows, late data, approximation, hot categories
- Rate limiter / ID generator / exchange: ordering, fairness, uniqueness, throughput

**Design rule:** Derive the dataflow and state ownership from the product promise.

## 72 · 13 · INTERVIEW QUESTION BANK · Recommendation systems · a distinct pipeline

Recommendation design adds a model and feature pipeline to the system problem. Ask about response latency, personalization freshness, explainability, and how events update future recommendations.

- Build candidate sets from behavior, content, and collaborative signals
- Rank candidates with freshness, quality, diversity, and policy constraints
- Serve a cached first page; update user features and feedback asynchronously
- Guard for cold start, feedback loops, privacy, and offline/online skew

**Design rule:** Separate candidate generation from ranking and close the feedback loop.

## 73 · 13 · INTERVIEW QUESTION BANK · More prompts worth practicing

Practice across storage, graph, real-time, analytics, and control-plane problems. New prompts are combinations of familiar workload shapes and invariants.

- Content delivery network; multi-data-center data serving; multiplayer game
- Random ID generation; garbage collection; API throttling
- Stock exchange; payment system; notification delivery; job scheduler
- Design for “millions of users” by stating actual workload and growth curve

**Design rule:** A broad question bank is a practice map—not a promise that every prompt is identical.

## 74 · 14 · OPERATING THE DESIGN · Capacity planning is a feedback loop

The primer recommends iterative load testing and profiling. Treat scale as a measured process, not a one-time diagram exercise.

- Load test realistic mixes, payload sizes, skew, and burst patterns
- Profile CPU, memory, disk, network, locks, queue depth, and downstream limits
- Set headroom and autoscaling signals; account for cold start and warm-up
- Repeat after each change; verify the bottleneck actually moved

**Design rule:** Benchmark → profile → change one thing → benchmark again.

## 75 · 14 · OPERATING THE DESIGN · Data safety, backups, and migrations

Safe growth includes migration and recovery. Explain how you roll forward, how you revert, and how data written during a migration stays compatible.

- Replication is not backup: accidental deletes replicate too
- Test point-in-time restore and define recovery point/time objectives
- Use expand–migrate–contract for schema and API evolution
- Backfill idempotently; throttle it so migration work cannot starve production

**Design rule:** A backup that has not been restored is an assumption, not a recovery plan.

## 76 · 14 · OPERATING THE DESIGN · Cost and complexity are design constraints

A theoretically scalable system can fail through cost or operational burden. Tie architecture to team maturity, deployment frequency, on-call capacity, and business value.

- Estimate egress, storage, replication, cache memory, and always-on capacity
- Prefer managed building blocks when operational leverage is worth the price
- Avoid premature microservices, global consistency, and custom databases
- Make cost per user/action visible alongside latency and reliability

**Design rule:** The sustainable design is the one your team can afford to operate.

## 77 · 15 · THE FINAL PLAYBOOK · The universal architecture checklist

This checklist is designed to transfer across system prompts. It makes assumptions and missing requirements visible before the design calcifies.

- Requirements · users, APIs, invariants, SLOs, constraints, exclusions
- Workload · QPS, peak, bytes, retention, skew, growth, locality
- Data · model, indexes, ownership, consistency, partition, lifecycle
- Flow · edge, service, cache, queue, source of truth, derived views
- Operations · overload, failure, security, observability, recovery, cost

**Design rule:** If any box is blank, turn it into a question before choosing a technology.

## 78 · 15 · THE FINAL PLAYBOOK · Trade-offs to say out loud

The primer emphasizes that everything is a trade-off. Use “I choose X because requirement Y dominates; the cost is Z; if condition W changes, I would revisit.”

- Latency vs consistency; freshness vs cost; write amplification vs read speed
- Availability vs coordination; simplicity vs independent deployment
- Precompute vs query-time work; cache hit rate vs staleness risk
- Global reach vs data locality; automation vs control and blast radius

**Design rule:** Every meaningful choice should include the downside and the condition that changes it.

## 79 · 15 · THE FINAL PLAYBOOK · A strong answer sounds like this

Strong interview communication is conditional and precise. Avoid claiming a technology “scales” without identifying its mechanism and the operational cost it introduces.

- “I will assume 5M daily active users and an 8× peak; is that reasonable?”
- “I’ll start with a relational source of truth; reads are the current bottleneck.”
- “A queue absorbs bursts, but the feed may lag; I’ll expose and monitor that lag.”
- “If the target becomes multi-region writes, ownership and conflict policy change.”

**Design rule:** Speak in assumptions, mechanisms, consequences, and revisit conditions.

## 80 · 15 · THE FINAL PLAYBOOK · Practice plan · four deliberate repetitions

Practice with a partner or a timer. Compare your result against the primer’s worked solutions, but explain why your assumptions lead to the design rather than memorizing its boxes.

- Round 1: Pastebin or URL shortener—API, IDs, cache, expiry
- Round 2: social feed—fanout, ordering, hot users, derived state
- Round 3: crawler or search—queues, dedupe, indexing, freshness
- Round 4: file sync or chat—large payloads, reconnect, consistency
- After each: record assumptions, missed failure, and one better trade-off

**Design rule:** Repeat the same framework on different workload shapes until it becomes fluent.

## 81 · 15 · THE FINAL PLAYBOOK · The shortest version to remember

When time is short, return to this sequence. It prevents premature technology choices and leaves room to discuss the hard parts.

- Clarify what matters
- Quantify the workload
- Sketch the simplest end-to-end path
- Deep dive on the bottleneck and the invariant
- Stress failure, security, operations, and cost

**Design rule:** Design for the stated workload. Measure what changes. Keep the trade-off visible.

## 82 · SOURCES & NEXT STEPS · Study the source material by pattern

This film condenses the repository into a learning path. It is based on Donne Martin’s System Design Primer, licensed CC BY 4.0. The source guide and worked solutions contain more detailed diagrams, links, code, and exercises.

- System Design Primer · guide, study plan, topics, latency appendix, question bank
- Worked solutions · Pastebin, Twitter, crawler, Mint, social graph, query cache
- Also: sales rank, AWS scaling, OO exercises, diagrams, flashcard decks
- Based on Donne Martin’s System Design Primer · CC BY 4.0

**Design rule:** Read architecture stories for the problem solved and lesson learned.

## 83 · SOURCES & NEXT STEPS · Keep learning in public

The Primer is an open community resource. Use it as a map, verify current operational details, and contribute improvements when you find gaps.

- Revisit the guide as systems, tools, and interview formats evolve
- Contribute corrections, clearer explanations, examples, or translations
- Practice explaining the same design to product, operations, and engineering
- Build small prototypes; real measurements refine intuition

**Design rule:** System design is an engineering practice, not a finished syllabus.

## 84 · END · Now design something real

Thank you for watching. Pause here, pick a system, and practice the framework aloud. The point is not to produce the same architecture every time, but to make sound, explainable choices.

- Choose one prompt from the question bank
- Set a timer; draw the read path, write path, and one failure path
- State your assumptions, then defend your first trade-off

**Design rule:** Scope → estimate → sketch → deep dive → stress-test.
