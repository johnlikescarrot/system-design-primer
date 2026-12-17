# The Definitive System Design Masterclass — companion study guide

Runtime 65:34 · 15 chapters · 134 scenes · 1920x1080 · 30 fps

Each section is one scene. The question is what you should be able to answer after watching it; the note is the on-screen teaching; the source is where the Primer covers it.


## Chapter 01 — Orientation & method  
*The four-step loop, requirements and estimation · starts 00:00*

### 00:00 · Design any system. Pass any interview.

**Say this out loud:** A single operating system for system design: how to reason, what to estimate, which trade-offs to name, and how to defend them under pressure.

*Source:* `README.md — the system design interview`

### 00:26 · The four-step loop that never fails

**Say this out loud:** Every strong interview is the same loop: scope the problem, estimate the pressure, design the path, then attack your own design before the interviewer does.

*Source:* `README.md — how to approach a system design interview question`

### 01:00 · What the interviewer is actually scoring

**Say this out loud:** Not the diagram. They score how you navigate ambiguity, how deep you go when probed, whether your trade-offs are explicit, and whether you are pleasant to design with.

*Source:* `README.md — prep for the system design interview`

### 01:30 · Four questions that decide the architecture

**Say this out loud:** Functional scope sets the API; non-functional targets set the topology; constraints eliminate options; explicit non-goals keep the next forty minutes honest.

*Source:* `README.md — performance vs scalability, latency vs throughput`

### 02:02 · The latency ladder you must memorise

**Say this out loud:** Orders of magnitude, not decimals. Every design decision is about which rung of this ladder a request is allowed to touch inside its latency budget.

*Source:* `README.md — latency numbers every programmer should know`

### 02:32 · Back-of-envelope in four multiplications

**Say this out loud:** Requests per second = daily actives × actions per user ÷ 86,400, times a peak factor. Storage = records × bytes × replication. Cache = hot set only.

*Source:* `README.md — back-of-the-envelope calculations`

### 03:02 · Nines are a budget, not a badge

**Say this out loud:** Each nine costs roughly an order of magnitude more engineering. Pick the number your product actually needs, then spend redundancy only where the math demands it.

*Source:* `README.md — availability in numbers`

### 03:30 · The answer skeleton to reuse forever

**Say this out loud:** A repeatable spine frees your working memory for the hard part. Requirements, API, data model, high-level path, then bottleneck-by-bottleneck scaling with numbers.

*Source:* `README.md — how to approach a system design interview question`

### 04:02 · Weak answers versus strong answers

**Say this out loud:** Weak answers name technologies. Strong answers name forces: the read/write ratio, the consistency requirement, the failure they are buying insurance against.

*Source:* `README.md — everything is a trade-off`


## Chapter 02 — Foundations  
*Performance, latency, availability and consistency · starts 04:30*

### 04:30 · Foundations: the forces behind every diagram

**Say this out loud:** Before components, learn the physics: performance versus scalability, latency versus throughput, availability versus consistency. Every later choice is a consequence.

*Source:* `README.md — performance vs scalability`

### 04:54 · Performance is per request. Scalability is per growth.

**Say this out loud:** Performance asks how fast one request is. Scalability asks whether adding resources keeps that speed as load grows. A system can be fast and unscalable at once.

*Source:* `README.md — performance vs scalability`

### 05:22 · Latency is time. Throughput is volume.

**Say this out loud:** Batching raises throughput and ruins latency. Concurrency hides latency until queues form. Little’s Law ties them together: concurrency equals arrival rate times time in system.

*Source:* `README.md — latency vs throughput`

### 05:48 · CAP in one honest sentence

**Say this out loud:** When a network partition happens you must choose: refuse writes to stay consistent, or accept writes and reconcile later. Partitions are not optional; the choice is.

*Source:* `README.md — CAP theorem`

### 06:18 · The consistency spectrum, from strong to eventual

**Say this out loud:** Strong consistency means every read sees the latest write. Eventual means replicas converge. Between them sit read-your-writes, monotonic reads and causal ordering.

*Source:* `README.md — consistency patterns`

### 06:48 · Failover and replication: the two levers

**Say this out loud:** Active-passive buys simplicity with idle capacity; active-active buys utilisation with conflict resolution. Replication buys read scale and survival, and costs consistency.

*Source:* `README.md — availability patterns, fail-over`

### 07:18 · How redundancy actually multiplies

**Say this out loud:** Serial components multiply their failures, so a chain of five 99.9% services is only 99.5%. Redundant pairs add availability — but only if their failures are independent.

*Source:* `README.md — availability in numbers`

### 07:44 · Find the bottleneck, then remove the sharing

**Say this out loud:** Every scaling problem is a shared resource. Name it, measure its saturation, then shard it, cache it, replicate it, or make the work asynchronous.

*Source:* `README.md — next steps, scalability`


## Chapter 03 — Scaling the edge  
*DNS, CDN, load balancers and proxies · starts 08:12*

### 08:12 · Scaling the edge: DNS, CDN, balancers, proxies

**Say this out loud:** The first thirty milliseconds of every request are decided before your code runs. Own the edge and the core gets dramatically simpler.

*Source:* `README.md — domain name system, load balancer`

### 08:36 · The canonical request path

**Say this out loud:** Memorise this spine. Every scaling conversation is an edit to one hop: add a cache here, terminate TLS there, push static bytes to the edge.

*Source:* `README.md — domain name system, content delivery network`

### 09:06 · L4 versus L7, and which algorithm to pick

**Say this out loud:** L4 balances connections fast and blindly; L7 reads the request and routes by path, header or tenant. Algorithms matter most when request cost is uneven.

*Source:* `README.md — load balancer, layer 4 and layer 7`

### 09:38 · Health checks, draining and the retry storm

**Say this out loud:** A balancer is only as good as its health signal. Shallow checks lie, deep checks cascade. Drain connections before removal, and cap retries with jitter.

*Source:* `README.md — load balancer, reverse proxy`

### 10:08 · DNS is your first router and your first outage

**Say this out loud:** Low TTLs enable fast failover and raise query load. Geo and latency routing send users to the nearest healthy region, but resolvers and caches ignore you more than you think.

*Source:* `README.md — domain name system`

### 10:36 · Push or pull? Cache the bytes, not the truth

**Say this out loud:** Pull CDNs fill on demand and are the default. Push CDNs pre-seed content for launches and large files. Immutable, content-hashed assets get near-100% hit ratios.

*Source:* `README.md — content delivery network, push and pull CDNs`

### 11:06 · A hit ratio is a cost curve

**Say this out loud:** Origin load equals requests times miss rate. Moving a 92% hit ratio to 97% cuts origin traffic by more than a third — usually cheaper than any database upgrade.

*Source:* `README.md — CDN, cache-control`

### 11:32 · Stateless services scale; sticky sessions do not

**Say this out loud:** Push session state into a shared store or a signed token so any node can serve any request. Then autoscaling becomes a queue-length decision, not a migration.

*Source:* `README.md — horizontal scaling, application layer`

### 12:00 · Autoscaling needs a leading indicator

**Say this out loud:** CPU is a lagging signal: by the time it is hot, users are already waiting. Scale on queue depth or concurrency, keep headroom, and make startup fast.

*Source:* `README.md — horizontal scaling`

### 12:28 · Reverse proxies do the unglamorous work

**Say this out loud:** TLS termination, HTTP/2 multiplexing, compression, request buffering, static serving, and slow-client protection. They also hide your app servers from the internet.

*Source:* `README.md — reverse proxy, load balancer vs reverse proxy`

### 12:54 · Multi-region is a data problem, not a DNS problem

**Say this out loud:** Serving reads from three regions is easy. Writing to three regions forces a choice: single-writer with async replication, or consensus with higher write latency.

*Source:* `README.md — availability patterns, replication`


## Chapter 04 — Data at scale  
*Replication, sharding and choosing a store · starts 13:24*

### 13:24 · Data at scale: replication, partitioning, polyglot

**Say this out loud:** The database is where interviews are won. Know exactly what ACID costs, when a replica lies, and why your shard key is the most consequential decision you will make.

*Source:* `README.md — database`

### 13:50 · ACID, translated into engineering

**Say this out loud:** Atomicity means all-or-nothing. Consistency means invariants hold. Isolation means concurrent transactions do not corrupt each other. Durability means the log hit disk.

*Source:* `README.md — relational database management system`

### 14:20 · An index turns a scan into a seek

**Say this out loud:** B-trees give ordered range scans in O(log n); hash indexes give equality in O(1). Composite index order matters: leftmost prefix, then range, then sort.

*Source:* `README.md — SQL tuning`

### 14:50 · Replication topologies and what each buys

**Say this out loud:** Single-leader is simple and consistent-ish. Multi-leader accepts writes everywhere but must resolve conflicts. Leaderless with quorums trades latency against freshness.

*Source:* `README.md — master-slave replication, master-master replication`

### 15:22 · Replication lag produces user-visible anomalies

**Say this out loud:** Read your own write, then read a stale replica: the post you just published vanishes. Fix with sticky routing, session tokens, or reading from the leader after writes.

*Source:* `README.md — master-slave replication, consistency patterns`

### 15:52 · Sharding removes the leader, and adds a router

**Say this out loud:** Range sharding keeps scans local but creates hot ranges. Hash sharding spreads load evenly but destroys range queries. Directory sharding is flexible and adds a lookup hop.

*Source:* `README.md — sharding`

### 16:24 · Resharding: consistent hashing, virtual nodes

**Say this out loud:** Modulo hashing remaps almost every key when N changes. Consistent hashing moves only the keys between neighbouring points, and virtual nodes smooth the distribution.

*Source:* `README.md — sharding, federation`

### 16:54 · Federation: split by domain before you split by row

**Say this out loud:** Users, posts and payments rarely need joins with each other. Vertical splits reduce blast radius and let each service pick its own store, at the cost of cross-domain consistency.

*Source:* `README.md — federation, denormalization`

### 17:22 · The SQL tuning checklist that finds 90% of pain

**Say this out loud:** Measure first. Then: is it a missing index, an N+1 query, a bad plan, lock contention, or simply too much data in one table? Each has a different fix.

*Source:* `README.md — SQL tuning`

### 17:52 · Four NoSQL families, four access-pattern bets

**Say this out loud:** Key-value for opaque blobs, document for aggregates, wide-column for huge write volume with known queries, graph for traversal. Each optimises a shape of access.

*Source:* `README.md — NoSQL, key-value, document, wide column, graph`

### 18:26 · SQL or NoSQL is an access-pattern question

**Say this out loud:** Start relational unless you can name the constraint it violates. Then choose the store whose limitations you can live with for five years, not the one that demos best.

*Source:* `README.md — SQL or NoSQL`

### 18:54 · Schema change is a distributed-systems problem

**Say this out loud:** Expand, migrate, contract. Add nullable columns and dual-write before you backfill; never lock a hot table; and keep old and new code compatible during the roll.

*Source:* `README.md — database, SQL tuning`


## Chapter 05 — Caching  
*Layers, patterns, eviction and invalidation · starts 19:24*

### 19:24 · Caching: the cheapest ten milliseconds you will ever buy

**Say this out loud:** Caching is not a component, it is a promise about staleness. Choose the layer, the pattern, and the invalidation strategy before you choose the product.

*Source:* `README.md — cache`

### 19:48 · Six cache layers, one request

**Say this out loud:** Browser, CDN, reverse proxy, application, database query cache, and CPU. Each layer has a different invalidation cost — and the cheapest hit is the one closest to the user.

*Source:* `README.md — client, CDN, web server, database, application caching`

### 20:18 · Cache-aside is the default for a reason

**Say this out loud:** The application owns the cache: read miss, load from the store, populate, serve. Simple and resilient — if the cache dies, you merely get slower.

*Source:* `README.md — when to update the cache, cache-aside`

### 20:48 · Write-through, write-behind, refresh-ahead

**Say this out loud:** Write-through keeps cache and store in sync at write latency. Write-behind batches writes and risks loss. Refresh-ahead hides refresh latency for predictably hot keys.

*Source:* `README.md — write-through, write-behind, refresh-ahead`

### 21:18 · Eviction policies are workload assumptions

**Say this out loud:** LRU assumes recency predicts reuse. LFU assumes frequency does. TTL assumes freshness matters. Random is cheap and surprisingly robust under scan-heavy load.

*Source:* `README.md — cache, when to update the cache`

### 21:46 · Hit ratio is the only cache metric that matters

**Say this out loud:** Origin load equals misses. Going from 80% to 95% cuts origin traffic by 75%. Below roughly 70%, the cache mostly adds a network hop and an inconsistency surface.

*Source:* `README.md — application caching`

### 22:14 · Stampede, penetration, avalanche

**Say this out loud:** A hot key expires and 10,000 requests hit the database at once. A missing key is queried forever. A whole cache restarts and the origin sees the entire load.

*Source:* `README.md — cache, cache-aside, availability patterns`

### 22:46 · Hot keys break sharding and caching alike

**Say this out loud:** One celebrity post can exceed an entire shard. Detect per-key QPS, then split the key, add a local tier, or precompute the value at write time.

*Source:* `solutions/system_design/twitter/README.md`

### 23:16 · Invalidation: TTL, write-through, or events

**Say this out loud:** TTL is simple and bounded-stale. Write-through is precise but couples write paths. Event-driven invalidation is precise and decoupled, but needs a reliable bus.

*Source:* `README.md — when to update the cache`


## Chapter 06 — Asynchronism  
*Queues, back pressure, sagas and idempotency · starts 23:46*

### 23:46 · Asynchronism: make the slow work someone else’s problem

**Say this out loud:** Queues convert latency into throughput: acknowledge fast, process reliably, and design every consumer to be retried safely. This is where most production maturity lives.

*Source:* `README.md — asynchronism`

### 24:10 · A queue is a shock absorber

**Say this out loud:** Producers write at peak rate; consumers drain at sustainable rate. The queue survives traffic spikes, but it converts overload into latency — and unbounded queues hide outages.

*Source:* `README.md — message queues, task queues`

### 24:40 · At-most, at-least, and the exactly-once myth

**Say this out loud:** Exactly-once delivery is impossible across a network; exactly-once effect is achievable with idempotency keys and deduplication. Say it that way and interviewers relax.

*Source:* `README.md — message queues, task queues`

### 25:10 · Idempotency in twelve lines

**Say this out loud:** Store the key, the request hash and the response atomically. A retry returns the stored response instead of charging the card twice.

*Source:* `README.md — idempotency, message queues`

### 25:40 · Back pressure is a feature, not a failure

**Say this out loud:** When consumers fall behind you can queue, drop, sample, or refuse. Each is a product decision. What you cannot do is pretend the queue is infinite.

*Source:* `README.md — back pressure`

### 26:08 · The transactional outbox

**Say this out loud:** Writing to the database and publishing to a broker are two systems. The outbox pattern makes the event a row in the same transaction, then relays it — no lost events.

*Source:* `README.md — asynchronism, message queues`

### 26:40 · Sagas: distribute the transaction, not the lock

**Say this out loud:** A saga is a sequence of local transactions with compensating actions. It gives up isolation, so you must design for partially completed states being visible.

*Source:* `README.md — message queues, asynchronism`

### 27:12 · Ordering is per partition, and that is enough

**Say this out loud:** Kafka guarantees order within a partition. Key by entity id so all events for one user or order land together, and you get per-entity ordering for free.

*Source:* `README.md — message queues, task queues`

### 27:42 · Retries need a budget, a jitter and a ceiling

**Say this out loud:** Naive retries triple load exactly when a dependency is failing. Use exponential backoff with full jitter, cap attempts, and reserve retries for idempotent operations.

*Source:* `README.md — availability patterns, message queues`


## Chapter 07 — Protocols & APIs  
*TCP, HTTP, REST, gRPC and contracts · starts 28:10*

### 28:10 · Communication: protocols, APIs and contracts

**Say this out loud:** Interfaces outlive implementations. Know what each transport guarantees, how each API style shapes coupling, and how to evolve a contract without breaking clients.

*Source:* `README.md — communication`

### 28:34 · TCP versus UDP is a guarantee trade

**Say this out loud:** TCP gives ordered, reliable, congestion-controlled bytes at the cost of head-of-line blocking. UDP gives datagrams: cheap, lossy, and perfect for real-time media.

*Source:* `README.md — TCP, UDP`

### 29:04 · Three versions, one direction: fewer round trips

**Say this out loud:** HTTP/1.1 pipelines poorly and needs many connections. HTTP/2 multiplexes streams over one connection. HTTP/3 moves to QUIC to remove TCP head-of-line blocking.

*Source:* `README.md — HTTP, TCP`

### 29:32 · REST, gRPC, GraphQL: pick by coupling

**Say this out loud:** REST is a stable resource contract for public consumers. gRPC is a typed, streaming internal contract. GraphQL lets clients choose fields at the cost of query complexity control.

*Source:* `README.md — representational state transfer, remote procedure call`

### 30:06 · Real-time delivery: poll, long-poll, SSE, WebSocket

**Say this out loud:** Polling is simple and wasteful. Long-polling holds a request open. SSE is one-way server push over HTTP. WebSockets are bidirectional and stateful, so they need their own scaling story.

*Source:* `README.md — communication, asynchronism`

### 30:36 · An API contract is a five-year promise

**Say this out loud:** Design the resource, the identifiers, the error model and the pagination first. Then version by addition: new fields, new endpoints, never a breaking rename.

*Source:* `README.md — representational state transfer`

### 31:06 · Rate limiting: four algorithms and when to use them

**Say this out loud:** Fixed windows allow bursts at boundaries; sliding windows smooth them; token buckets allow controlled bursts; leaky buckets enforce a constant drain rate.

*Source:* `README.md — security, availability patterns`

### 31:36 · Pagination, filtering and the N+1 API

**Say this out loud:** Offset pagination duplicates and skips rows under concurrent writes. Cursor pagination is stable. And a list endpoint that fans out one call per item is an outage in slow motion.

*Source:* `README.md — REST, SQL tuning`


## Chapter 08 — The distributed core  
*Quorums, consensus, clocks and conflict · starts 32:04*

### 32:04 · Distributed systems: consensus, clocks, failure

**Say this out loud:** The network is not reliable, clocks lie, and processes pause. Every distributed design is a strategy for making decisions safely despite all three.

*Source:* `README.md — consistency patterns, availability patterns`

### 32:28 · The fallacies, restated for interviews

**Say this out loud:** The network is not reliable, latency is not zero, bandwidth is not infinite, topology changes, and the one-way delay you measured will double under load.

*Source:* `README.md — consistency patterns, availability patterns`

### 32:56 · Quorum math in one line

**Say this out loud:** With N replicas, a write acknowledged by W and a read contacting R is fresh when W + R > N. Majority quorums (N/2 + 1) tolerate N/2 failures.

*Source:* `README.md — consistency patterns, replication`

### 33:26 · Raft in four beats

**Say this out loud:** Followers wait for heartbeats. A timeout triggers an election with a higher term. A candidate with a majority becomes leader and appends entries to a replicated log.

*Source:* `README.md — consistency patterns`

### 34:00 · Split brain is the failure that eats data

**Say this out loud:** Two nodes both believe they are primary and both accept writes. Prevent with quorum leases and fencing tokens; recover with last-writer-wins only if you can lose updates.

*Source:* `README.md — availability patterns, fail-over`

### 34:30 · Clocks lie; use causality

**Say this out loud:** Lamport clocks order events without wall time; vector clocks detect concurrency; hybrid logical clocks stay near wall time while preserving causality.

*Source:* `README.md — consistency patterns`

### 34:58 · 2PC, sagas and when atomicity is worth it

**Say this out loud:** Two-phase commit blocks while the coordinator decides. It is correct and slow. Sagas are available and eventually consistent, but expose intermediate states.

*Source:* `README.md — message queues, asynchronism`

### 35:28 · Conflict resolution: LWW, CRDT, application merge

**Say this out loud:** Last-writer-wins is simple and loses data. CRDTs converge mathematically for counters, sets and text. Application merge keeps human intent but needs a UI for conflicts.

*Source:* `README.md — consistency patterns`

### 35:56 · What “exactly once” really means

**Say this out loud:** Brokers can deduplicate inside their own transaction boundary. The moment your side effect leaves that boundary — an email, a charge — you need your own idempotency.

*Source:* `README.md — message queues, task queues`

### 36:24 · Choosing a consistency model per feature

**Say this out loud:** Different features in one product need different guarantees. Balances and inventory need strong reads; a follower count can be eventual; a feed can be stale by seconds.

*Source:* `README.md — consistency patterns, CAP theorem`


## Chapter 09 — Storage & analytics  
*Blobs, search, lakehouse and CDC · starts 36:52*

### 36:52 · Storage, search and analytics pipelines

**Say this out loud:** Transactional systems answer “what is true now”. Analytics answers “what happened”. Search answers “what matches”. Each needs a different storage shape.

*Source:* `README.md — database, NoSQL`

### 37:16 · Never put a photo in your database

**Say this out loud:** Upload directly to object storage with a presigned URL, keep only metadata and the object key in your database, and serve reads through a CDN.

*Source:* `README.md — database, CDN`

### 37:48 · An inverted index is the whole trick

**Say this out loud:** Tokenize, normalise, then map each term to a posting list of document ids. Ranking by term frequency and rarity (BM25) is what makes results feel relevant.

*Source:* `README.md — database, NoSQL`

### 38:20 · OLTP and OLAP are different machines

**Say this out loud:** Transactional stores are row-oriented and serve point updates. Analytical stores are columnar and scan billions of rows. Keep them separate and move data by pipeline.

*Source:* `README.md — database, SQL tuning`

### 38:50 · Stream processing: windows, watermarks, state

**Say this out loud:** Unbounded data needs windows and a notion of when a window is complete. Event time plus watermarks handles late data; state must be checkpointed for recovery.

*Source:* `README.md — asynchronism, message queues`

### 39:22 · Change data capture keeps copies honest

**Say this out loud:** Read the database log instead of polling tables. CDC gives ordered, low-latency changes that feed search indexes, caches, warehouses and event consumers.

*Source:* `README.md — asynchronism, database`

### 39:52 · Batch or streaming? Usually both, with one source of truth

**Say this out loud:** Batch is cheap, reproducible and easy to backfill. Streaming is fresh but operationally heavier. The log is the source of truth; both are views of it.

*Source:* `README.md — asynchronism, database`

### 40:20 · Data has a lifecycle and a price

**Say this out loud:** Hot data lives in memory or SSD, warm in object storage, cold in archives. Retention policy is an architecture decision, not a compliance afterthought.

*Source:* `README.md — CDN, database`


## Chapter 10 — Reliability  
*SLOs, tracing, capacity and disaster recovery · starts 40:46*

### 40:46 · Reliability: SLOs, observability and graceful decay

**Say this out loud:** Production excellence is mostly boring discipline: define the objective, measure it, alert on burn rate, and rehearse failure before it rehearses you.

*Source:* `README.md — availability patterns`

### 41:10 · SLI, SLO, SLA and the error budget

**Say this out loud:** An SLI is a measurement, an SLO is a target, an SLA is a contract with consequences. The error budget is the gap — spend it on velocity, not on surprise outages.

*Source:* `README.md — availability patterns`

### 41:40 · Metrics, logs, traces: three questions

**Say this out loud:** Metrics say something is wrong and how big. Traces say where. Logs say why. Correlate them with one request id, and sample aggressively at high volume.

*Source:* `README.md — availability patterns`

### 42:08 · Reading a trace like an engineer

**Say this out loud:** A trace is a waterfall. Find the widest bar, then ask whether it is compute, a lock, a retry, or a queue. The fix is almost always at the widest bar, not the deepest.

*Source:* `README.md — availability patterns`

### 42:38 · Circuit breakers, bulkheads and timeouts

**Say this out loud:** A breaker stops calling a failing dependency. Bulkheads isolate pools so one tenant cannot starve the rest. Timeouts bound every wait, including the ones you forgot.

*Source:* `README.md — availability patterns, back pressure`

### 43:08 · Capacity planning: headroom is an architecture feature

**Say this out loud:** Size for peak, then add headroom for zone loss and deploys. Know your bottleneck resource, your scale-up time, and the load at which quality collapses.

*Source:* `README.md — latency vs throughput, availability`

### 43:36 · Four DR tiers and the RTO/RPO they buy

**Say this out loud:** Backup and restore is cheap and slow. Pilot light keeps data only. Warm standby keeps a scaled-down stack. Active-active is expensive and forces conflict resolution.

*Source:* `README.md — availability patterns, fail-over`

### 44:10 · Rehearse failure on purpose

**Say this out loud:** Chaos engineering validates assumptions: kill a node, add 200 ms of latency, expire a certificate. Start in staging with a hypothesis and a rollback.

*Source:* `README.md — availability patterns`

### 44:36 · The first ten minutes of an incident

**Say this out loud:** Declare, assign a commander, stop the bleeding, then investigate. Communicate in a fixed cadence and write the timeline as you go — memory is the first casualty.

*Source:* `README.md — availability patterns`


## Chapter 11 — Security & tenancy  
*Identity, encryption and isolation · starts 45:04*

### 45:04 · Security: identity, isolation and blast radius

**Say this out loud:** Every design gets asked “what if this is hostile?”. Assume breach, scope every credential, encrypt the paths, and keep tenants apart by construction.

*Source:* `README.md — security`

### 45:28 · Authentication proves who. Authorisation decides what.

**Say this out loud:** Authenticate once at the edge, then propagate a signed, short-lived token. Authorise at the resource, not just the route — and never trust a client-supplied tenant id.

*Source:* `README.md — security`

### 45:58 · OIDC authorisation code with PKCE

**Say this out loud:** The browser never sees a client secret. The app exchanges a short-lived code plus a PKCE verifier for tokens, validates the signature, and keeps refresh tokens server-side.

*Source:* `README.md — security`

### 46:30 · Encrypt the paths, rotate the keys, log the access

**Say this out loud:** TLS in transit, AES at rest, envelope encryption with a KMS, and field-level encryption for the most sensitive columns. Key rotation must not require a redeploy.

*Source:* `README.md — security`

### 46:58 · Secrets, least privilege and the supply chain

**Say this out loud:** No secrets in repos or images. Workload identity over static keys, scoped IAM roles, signed artifacts, and dependency scanning in CI.

*Source:* `README.md — security`

### 47:24 · Three tenancy models, three blast radii

**Say this out loud:** Shared tables are cheap and noisy. Schema-per-tenant balances isolation and operations. Database-per-tenant is strongest and most expensive — and sometimes legally required.

*Source:* `README.md — security, database`

### 47:54 · Defence in depth at the edge

**Say this out loud:** Anycast absorbs volumetric floods; WAF blocks patterns; rate limits stop credential stuffing; and per-tenant quotas stop one customer from spending your budget.

*Source:* `README.md — security, CDN`


## Chapter 12 — Worked designs I  
*Shortener, timeline, crawler, chat, feeds · starts 48:22*

### 48:22 · Worked designs I: the classic six

**Say this out loud:** Now the method earns its keep. Each design below is a reusable pattern: encode, fan out, crawl, reserve, notify, suggest.

*Source:* `solutions/system_design`

### 48:46 · Design Bitly: encode, store, redirect

**Say this out loud:** Reads outnumber writes 100:1. Map a base62-encoded id to a URL, cache the hot keys, and make the redirect the only latency-critical path.

*Source:* `solutions/system_design/pastebin/README.md`

### 49:20 · Collision-free short codes

**Say this out loud:** Base62 of an auto-increment id is collision-free and predictable. Hashing needs collision checks. Random keys need a uniqueness retry. Say the trade-off out loud.

*Source:* `solutions/system_design/pastebin/README.md`

### 49:52 · A distributed rate limiter with Redis

**Say this out loud:** A Lua script makes check-and-increment atomic. Keys expire on the window boundary. For multi-region, allow local buckets with a global sync, or accept approximate fairness.

*Source:* `README.md — security, availability patterns`

### 50:24 · Design Twitter: fan-out on write, read for celebrities

**Say this out loud:** Precompute each user’s timeline into a Redis list on write. For accounts with millions of followers, skip the fan-out and merge their tweets at read time.

*Source:* `solutions/system_design/twitter/README.md`

### 51:00 · Design a crawler: politeness is the hard part

**Say this out loud:** Frontier queue, DNS cache, fetch workers, dedupe by content hash, and a per-host politeness budget. Robots.txt and rate limits are correctness, not etiquette.

*Source:* `solutions/system_design/web_crawler/README.md`

### 51:34 · Design chat: connections, presence, delivery

**Say this out loud:** Sockets live at the edge; a registry maps user to connection; messages go through a per-conversation log so ordering and replay are free. Presence is ephemeral state.

*Source:* `solutions/object_oriented_design/online_chat`

### 52:08 · Design notifications: fan-out with preferences

**Say this out loud:** One event becomes many deliveries. A rules service resolves channel and quiet hours, a queue isolates providers, and a dedupe store prevents the 3 a.m. duplicate.

*Source:* `README.md — asynchronism, message queues`

### 52:40 · Design autocomplete in 30 ms

**Say this out loud:** Prefix lookups want a trie or a precomputed top-k table per prefix, cached at the edge. Recompute aggregates offline; never scan a document store per keystroke.

*Source:* `README.md — NoSQL, cache`


## Chapter 13 — Worked designs II  
*Video, sync, payments, geo and reservations · starts 53:10*

### 53:10 · Worked designs II: systems that cannot lose data

**Say this out loud:** Payments, video, sync, bookings and geo. These designs are defined by their invariants: never double-charge, never lose a file, never double-book a seat.

*Source:* `solutions/system_design`

### 53:34 · Design YouTube: ingest, transcode, stream

**Say this out loud:** Upload to object storage, transcode into a ladder of resolutions asynchronously, package into segments, then serve through a CDN with adaptive bitrate playback.

*Source:* `README.md — CDN, asynchronism`

### 54:08 · Design Google Drive: chunks, versions, conflicts

**Say this out loud:** Split files into content-addressed chunks, upload only changed chunks, keep a versioned metadata tree, and sync a change log to every device.

*Source:* `README.md — CDN, consistency patterns`

### 54:40 · Design a ledger that can never double-charge

**Say this out loud:** Double-entry bookkeeping, append-only entries, idempotency keys, and a reconciliation job against the provider. The database is the truth; the provider is a counterparty.

*Source:* `solutions/system_design/mint/README.md`

### 55:14 · Design ride matching with geospatial indexes

**Say this out loud:** Index drivers by geohash or S2 cell, query the neighbouring cells, then rank by ETA. Location updates are high-volume writes; matching is a short, stateful workflow.

*Source:* `README.md — NoSQL, cache`

### 55:46 · Design Ticketmaster: no double-booked seats

**Say this out loud:** Seats are scarce and contended. Use a short-lived reservation with a database constraint or atomic conditional write, then confirm or expire. Never hold a transaction open.

*Source:* `README.md — database, consistency patterns`

### 56:18 · Design trending topics with heavy hitters

**Say this out loud:** Exact counts over unbounded streams are expensive. Count-min sketch plus a heap gives approximate top-k in fixed memory; batch recomputation keeps it honest.

*Source:* `solutions/system_design/sales_rank/README.md`

### 56:48 · Design a distributed cache

**Say this out loud:** Consistent hashing places keys, replication survives a node loss, and a gossip membership view keeps clients current. The hard parts are rebalancing and hot keys.

*Source:* `README.md — cache, sharding`

### 57:18 · Design a distributed job scheduler

**Say this out loud:** A durable queue plus leases gives at-least-once execution. Workers renew leases, expired leases return to the queue, and idempotency makes retries safe.

*Source:* `README.md — task queues, asynchronism`

### 57:48 · Design proximity search

**Say this out loud:** Geohash prefixes bucket locations; query the cell plus eight neighbours, then filter by true distance. S2 and H3 give better shape control near poles and cities.

*Source:* `README.md — NoSQL, cache`

### 58:16 · Design a stock exchange matching engine

**Say this out loud:** Single-threaded per symbol, in-memory order book, price-time priority, and an append-only journal for recovery. Determinism beats parallelism here.

*Source:* `README.md — consistency patterns, message queues`


## Chapter 14 — Object-oriented design  
*The six classic OO interview designs · starts 58:48*

### 58:48 · Object-oriented design: model the nouns, then the rules

**Say this out loud:** OO interviews test structure, not trivia. Enumerate entities, define responsibilities and interfaces, then handle the state transitions and concurrency.

*Source:* `solutions/object_oriented_design`

### 59:12 · A five-step OO method

**Say this out loud:** Clarify scope, list nouns as classes, assign responsibilities, define interfaces and relationships, then walk a use case end to end and add concurrency.

*Source:* `README.md — object-oriented design interview questions`

### 59:42 · Parking lot: allocation is the interesting part

**Say this out loud:** Levels contain spots by size; an allocator finds the nearest compatible free spot atomically; a ticket binds vehicle to spot; payment releases it.

*Source:* `solutions/object_oriented_design/parking_lot`

### 60:14 · LRU cache: hash map plus doubly linked list

**Say this out loud:** O(1) lookups from the map, O(1) recency updates from the list. Move a hit to the head, evict from the tail, and guard mutations with a lock or shard the cache.

*Source:* `solutions/object_oriented_design/lru_cache`

### 60:46 · Call centre: dispatch, escalation, state

**Say this out loud:** Calls queue by topic, employees have roles and availability, and a dispatcher assigns the highest-priority call to the first free capable employee.

*Source:* `solutions/object_oriented_design/call_center`

### 61:16 · Deck of cards: immutable cards, shuffled deck

**Say this out loud:** A Card is a value object; a Deck owns the order and supports shuffle, deal and discard; a Hand scores itself; the Game enforces turn order and rules.

*Source:* `solutions/object_oriented_design/deck_of_cards`

### 61:44 · Hash map: buckets, load factor, resizing

**Say this out loud:** Hash to a bucket, resolve collisions by chaining or open addressing, and resize when the load factor passes ~0.7. Amortised O(1) is a consequence of resizing.

*Source:* `solutions/object_oriented_design/hash_table`


## Chapter 15 — Interview playbook  
*Choreography, drills and the cheat sheet · starts 62:14*

### 62:14 · Interview day: the playbook

**Say this out loud:** The last chapter is choreography: how to open, how to keep the interviewer with you, how to recover from a blank, and how to close with a summary that lands.

*Source:* `README.md — study guide`

### 62:36 · Forty-five minutes, mapped

**Say this out loud:** Open with scope, write the estimate down, sketch the spine, then go deep on the two components the interviewer cares about. Close with failure modes and next steps.

*Source:* `README.md — how to approach a system design interview question`

### 63:08 · Six sentences that buy you credibility

**Say this out loud:** Short, quantified, reversible. Each template signals that you know the cost of your own choice before the interviewer points it out.

*Source:* `README.md — everything is a trade-off`

### 63:38 · The five drills that actually move the needle

**Say this out loud:** Practise out loud, on a timer, with a whiteboard. Review recordings for filler, missing numbers, and skipped requirements. Then repeat the same problem a week later.

*Source:* `README.md — study guide`

### 64:06 · A six-week plan to interview readiness

**Say this out loud:** Two weeks of foundations, two of storage and scale, one of worked designs, one of mock interviews. Consistent 90-minute sessions beat weekend marathons.

*Source:* `README.md — study guide`

### 64:36 · The one-page cheat sheet

**Say this out loud:** If you remember nothing else, remember the spine, the ladder, the order of scaling, and the four failure modes. Everything else is a lookup.

*Source:* `README.md — index of system design topics`

### 65:10 · You now have the whole map

**Say this out loud:** Fifteen chapters, one method: make the constraints explicit, choose deliberately, price the trade-off, and design for the failure you can actually afford.

*Source:* `README.md — the system design primer`


---

## The ten-minute revision pass

1. Scope: users, three core actions, read/write ratio, consistency and latency targets, non-goals.
2. Estimate: QPS = DAU × actions ÷ 86,400 × peak; storage = rows × bytes × replication factor.
3. Draw the spine: client → edge → balancer → service → store, then scale each hop.
4. Name the bottleneck and the order of fixes: cache → replicas → queue → shard → multi-region.
5. Price every choice: what it buys, what it costs, at what scale you would reverse it.
6. End on failure: hot keys, stampedes, split brain, retry storms, queue backlog, and the SLO impact.
