# System Design: A Reasoning-First Masterclass

Adapted from Donne Martin, CC BY 4.0. Synthetic English narration.

## 00:00:00 — 01 / The design mindset: Design is a sequence of decisions

Source: `README.md`

Welcome to System Design: A Reasoning First Masterclass. This course adapts the System Design Primer into a practical method for discussing large scale systems. Our target is not a memorized collection of boxes. It is the ability to defend decisions when requirements change. We will cover the primer's core concepts, all eight worked system designs, and all six object oriented exercises. We will also add operational and correctness topics that the historical primer leaves brief or unfinished. No finite course can cover every possible system or guarantee every interview outcome. What transfers is a habit: state the requirement, identify the invariant, choose the simplest design, and explain what evidence would make you change it. Pause at each exercise and work before listening to the answer.

## 00:00:56 — 01 / The design mindset: The four-pass interview

Source: `README.md`

The primer suggests four steps: requirements, high level design, core components, and scaling. A forty five minute interview needs time management, so the timings on screen are a suggested adaptation, not a universal rule. Ask which two user journeys matter most. Identify the strongest correctness promise and the hardest scale dimension. Sketch a complete but minimal solution. Ask the interviewer which bottleneck to explore, while making your own recommendation. Narrate a request through every storage boundary. Reserve time for failure scenarios and summarize the trade offs you made. If the interviewer changes the requirement, update the design rather than defending your first answer. A good interview feels like collaborative engineering with visible reasoning.

## 00:01:49 — 01 / The design mindset: Turn vague goals into contracts

Source: `README.md`

Suppose the prompt is design a social network. That could mean a feed, a friend graph, a chat service, or all three. Narrow it. A functional requirement might be publishing a post and reading a home feed. A hard invariant might be that a blocked user's posts never appear after access is revoked. A service objective might be ninety nine percent of successful feed reads under three hundred milliseconds in a specified region and load range. Durability means acknowledged posts survive the failure model you name; availability is a different property. Ask about retention, geography, tenancy, and abuse. Write assumptions when answers are unavailable, but mark them as assumptions. Avoid promising strong consistency, low latency, and unlimited geographic availability without explaining the cost.

## 00:02:44 — 02 / Capacity and performance: Estimate in units, not guesses

Source: `README.md`

Let us make one estimate completely explicit. Ten million daily active users each read twenty times, giving two hundred million reads per day. Divide by eighty six thousand four hundred seconds for about two thousand three hundred fifteen reads per second. A five times peak factor gives about eleven thousand five hundred seventy five. If there are two million writes per day at one kilobyte each, that is roughly two decimal gigabytes of logical data per day. Three replicas give six gigabytes before indexes, logs, compression, and backups. These are illustrative assumptions, not measured capacity. User counts alone do not choose a database. Read amplification, hot keys, record size, and access patterns often matter more than averages.

## 00:03:38 — 02 / Capacity and performance: Latency is not throughput

Source: `README.md`

A fast service for one user can still collapse under load. Latency measures elapsed time per operation, while throughput measures operations completed per unit time. Little's law relates average in flight work, arrival rate, and average time in a stable system. Ten thousand requests per second at two tenths of a second means about two thousand requests in flight. This does not mean two thousand threads are required; asynchronous runtimes can multiplex waiting work. Near saturation, queueing delay can grow rapidly. Watch the ninety fifth and ninety ninth percentiles, not just the average. Fan out also magnifies tails: a request waiting for many downstream responses inherits the slowest required dependency. Bound concurrency, set deadlines, and measure the entire path.

## 00:04:33 — 02 / Capacity and performance: A budget for every scarce resource

Source: `README.md`

The primer's latency table is useful for orders of magnitude, but old benchmark numbers are not contemporary service guarantees. Measure on your hardware, storage configuration, and network. Separate capacity from throughput. A disk may have enough space but insufficient random input output operations. A cache may fit raw values but run out of memory after keys, pointers, allocator fragmentation, and replicas. Network estimates must include internal replication and response fan out, not just client ingress. Vertical scaling is simple but bounded. Horizontal scaling helps only when the work can actually be partitioned. A serial lock, single writer, or hot partition can remain the bottleneck after adding a hundred workers. State the measurement that justifies each new component.

## 00:05:29 — 03 / Consistency and availability: CAP: reason about a partition

Source: `README.md`

The primer introduces CAP with a choose two summary. A more precise interpretation matters in interviews. During a network partition, a distributed read write service cannot guarantee both linearizability and the formal availability property for all requests. Formal availability is not the same as an uptime percentage; returning an error does not satisfy it. A balance transfer may reject or wait rather than risk conflicting debits. A public feed may continue serving an older snapshot. Partition tolerance is not a feature you can discard when networks can fail. Outside partitions, latency and coordination trade offs still exist. Describe the operation and failure model before labeling an entire product C P or A P. A single product commonly contains both kinds of behavior.

## 00:06:23 — 03 / Consistency and availability: Consistency is a user-visible promise

Source: `README.md`

Weak, eventual, and strong consistency are the primer's starting categories. Eventual consistency does not tell us how stale a read may be, nor does it automatically solve conflicting updates. Define a convergence rule and an operational freshness target. Session guarantees can improve experience without making every read globally linearizable. After a user creates a post, route their next read to a sufficiently current replica or use a version token. Causal ordering prevents showing a reply before the post it answers when that guarantee is required. Strong consistency has different meanings across products, so ask whether the interviewer means linearizable single key operations, serializable transactions, or something else. Isolation between transactions and visibility across replicas are related but distinct dimensions.

## 00:07:20 — 03 / Consistency and availability: Replication is not backup

Source: `README.md`

Availability patterns include active passive failover, active active serving, and replication. Each needs health detection and a safe decision about who may write. A network split can make a healthy primary look dead, so automatic promotion without fencing can create two writers. Replication copies deletions and corruption as efficiently as good writes; it does not replace backup. Define recovery point and recovery time objectives. If five minutes of data loss is unacceptable, asynchronous replication alone may not meet the requirement. A backup is only useful if restoration works within the recovery window. Test failover, restore into an isolated environment, verify data, and document how traffic returns. Replication across availability zones and regions addresses different correlated failure risks.

## 00:08:18 — 03 / Consistency and availability: Availability arithmetic with caveats

Source: `README.md`

Three nines means a downtime allowance of roughly forty three point two minutes in a thirty day month if availability is measured by elapsed time. Real service level indicators may instead count successful valid requests. For independent dependencies required in series, multiply availability probabilities. For independent redundant components where either can succeed, multiply failure probabilities and subtract from one. These formulas are reasoning tools, not proofs of production reliability. Two regions can share a faulty release, expired certificate, global identity dependency, or control plane. Failover may also take time and itself fail. Define the denominator and excluded traffic for the availability metric. Use the error budget to decide when reliability work should take priority over new features.

## 00:09:15 — 04 / The request journey: DNS: the first routing decision

Source: `README.md`

A request begins before the load balancer. The client asks a resolver to resolve a name, often using cached answers. Authoritative servers publish records such as A for IPv4, A A A A for IPv6, and CNAME for aliases. DNS can distribute traffic by geography, weights, or health, but cached answers delay changes and resolvers do not always represent a user's exact location. A shorter time to live allows faster changes at the cost of more queries and dependence on resolver behavior. DNS failover is not instantaneous session migration. Plan for stale addresses and connection reuse. Protect registrar and DNS administration access, and monitor certificate and domain expiration. A highly redundant application still fails if its name cannot be resolved.

## 00:10:11 — 04 / The request journey: CDNs: move reusable bytes closer

Source: `README.md`

A content delivery network serves reusable content near users and reduces origin load. A pull CDN fetches content when an edge misses. A push workflow publishes assets ahead of demand, useful when publication is controlled and predictable. Use content hashed asset names so immutable versions can live a long time without ambiguous invalidation. Dynamic responses may also be cached, but authorization, cookies, locale, and query parameters influence the cache key. Never let one tenant's private response be reused for another tenant because a key omits identity. Protect the origin so attackers cannot simply bypass the edge. Consider cold starts, cache invalidation delays, large downloads, range requests, and geographic policy. Edge caching improves latency only for requests it can safely reuse.

## 00:11:10 — 04 / The request journey: Load balancing and reverse proxies

Source: `README.md`

A layer four balancer routes transport connections without understanding application paths. A layer seven balancer can route HTTP requests using paths, headers, and other application information. A reverse proxy terminates incoming connections and forwards requests; the same product can also balance load, terminate encryption, compress responses, and enforce limits. These roles overlap rather than form mutually exclusive categories. Health checks should distinguish readiness to serve from basic process liveness. During deployment, remove an instance from routing and drain ongoing requests before terminating it. Sticky sessions simplify local state but make balancing and failover harder. Prefer externalized session state where appropriate. Retries at the proxy, client, and service layers can multiply traffic during an outage, so budget retries across the whole request.

## 00:12:13 — 04 / The request journey: Application services and discovery

Source: `README.md`

Horizontal application scaling works best when any healthy instance can handle a request. Keep durable state outside a disposable process, but remember that externalizing it simply moves the scaling problem to storage. A monolith with clear modules is often the simplest first architecture. Microservices can enable independent deployment, ownership, and scaling, but they also add partial failure, version compatibility, observability, and operational overhead. Service discovery maps a logical service name to currently usable instances through a registry, DNS, or platform routing. Clients need stale endpoint handling, connection limits, and timeouts. Do not replace local calls with network calls just because an interview is called system design. Start with boundaries that reflect business capabilities and justify extra distribution with specific constraints.

## 00:13:14 — 05 / Transport and API contracts: HTTP, TCP, UDP and RPC

Source: `README.md`

The primer compares HTTP, TCP, UDP, RPC, and REST, but these are different layers. TCP provides a reliable ordered byte stream; it does not preserve your application message boundaries. UDP preserves datagrams but does not itself guarantee delivery, ordering, or congestion control. Applications using it must provide whatever reliability they need. HTTP three uses QUIC over UDP, so UDP does not imply an unreliable user experience. RPC describes calling remote operations, often with schemas and generated clients. REST emphasizes resource representations, stateless interactions, and a uniform interface over HTTP. Choose by interoperability, streaming, schema evolution, and operational needs. A crawler fetching normal websites cannot become faster by arbitrarily replacing HTTP with raw UDP; it must use the protocols the remote server supports.

## 00:14:20 — 05 / Transport and API contracts: APIs that survive retries and growth

Source: `README.md`

Draw at least one concrete API rather than saying there will be an API layer. A create operation needs request fields, authentication, an idempotency strategy, and the meaning of success. A list operation needs sorting, page size, and a continuation token. Offset pagination can skip or repeat records in a changing feed and becomes costly at large offsets. A cursor based on a stable ordering key is often preferable. Specify whether deletion is immediate, asynchronous, or eventually removed from search indexes. Return structured errors without leaking internal details. Rate limit expensive requests and constrain payload sizes. Versioning may be in paths, headers, or schemas; the important property is compatibility across old clients and rolling deployments. Design error semantics as deliberately as success semantics.

## 00:15:20 — 05 / Transport and API contracts: Idempotency is an application property

Source: `README.md`

Imagine a payment request times out after the database commits. A blind retry can charge twice. Idempotency means repeating the same logical operation has the same intended effect, not that the network delivers only once. Store a stable operation key with the authenticated scope and a fingerprint of the request. Claim the key and commit the business change atomically where possible, and return the stored result on a duplicate. A key reused with a different payload should not silently succeed. If the side effect is in another system, propagate a compatible idempotency key or use a recovery protocol. A process local map is insufficient across instances or restarts. Define how long deduplication records live and what happens when a retry arrives after that window.

## 00:16:13 — 06 / Data models and storage: Start from queries and invariants

Source: `README.md`

Storage selection begins with access patterns. For a feed, we might fetch posts by author ordered by creation time, and resolve a batch of post identifiers. For a wallet, we might require an append only ledger and an atomic balance invariant. Write those operations before selecting a database. A relational database offers constraints, joins, and transactions that often make the first design simpler. A specialized store may fit a particular workload better, but it moves responsibilities elsewhere. Separate metadata from large immutable blobs when their access and lifecycle differ. Document partition keys, ordering keys, uniqueness scope, deletion policy, and schema migration strategy. An index that serves one query may be expensive on every write, so discuss both the read benefit and the maintenance cost.

## 00:17:11 — 06 / Data models and storage: Relational scaling without magic

Source: `README.md`

Before sharding a relational database, inspect query plans, row counts, scans, lock contention, and connection pooling. Composite indexes depend on column order and the predicates your database can exploit. An index on user identifier and creation time can support a user's recent transactions better than two unrelated indexes in many workloads. Read replicas help only reads that tolerate their lag; they do not increase a primary's write capacity. Denormalization avoids joins by duplicating data, but updates now need propagation and repair. Federation separates databases by function, such as users versus billing. Sharding splits one dataset by a key. These are different operations. The primer's older SQL tuning tips are starting points, not rules that nulls or particular types are always slow.

## 00:18:10 — 06 / Data models and storage: The NoSQL families

Source: `README.md`

NoSQL is not one consistency model. Modern products in several nonrelational families support transactions and strong reads under particular configurations. Conversely, a relational replica can serve stale data. Check guarantees rather than inheriting the primer's historical generalizations. Key value stores fit direct lookups, counters, and caches. Document stores fit aggregate shaped data whose fields evolve together. Wide column systems often organize partition keys and clustered columns for predictable range scans and high ingest. Graph databases specialize in traversals and relationships, though a graph workload can also use adjacency lists in other stores. Some wide column products do not globally order all keys, so avoid treating every implementation like Bigtable. Query shape, operational maturity, transaction scope, and total cost decide the fit.

## 00:19:13 — 06 / Data models and storage: Sharding: choose the pain deliberately

Source: `README.md`

A hash partition distributes distinct keys but does not fix one exceptionally hot key. A range partition preserves locality and can make range scans efficient, but increasing timestamps can funnel all new writes to the last range. A directory allows controlled placement at the cost of managing lookup metadata. Once data is sharded, cross shard joins, transactions, global uniqueness, and secondary indexes become harder. Explain migration: copy a range, capture concurrent changes, verify the copy, change routing, then retire the old placement safely. Versioned routing helps clients detect stale ownership. Consistent hashing can reduce how many keys move when membership changes, and virtual nodes help distribution, but it is not automatic load balancing for unequal key popularity. Monitor per partition metrics, not just cluster averages.

## 00:20:16 — 06 / Data models and storage: Replication, quorum and conflicts

Source: `README.md`

Leader follower replication serializes writes through an authority, then copies a log to followers. Synchronous acknowledgment can reduce data loss at the cost of latency and availability; asynchronous acknowledgment can lose accepted writes after failover. Multi writer systems allow writes in more places, but must resolve concurrent changes without violating business invariants. Last writer wins is a policy, not a universal correctness solution, especially with clock skew. A read quorum plus a write quorum larger than the replica count creates an overlap in a fixed replica set. That fact alone does not prove linearizability: sloppy quorums, concurrent writes, version choice, membership changes, and incomplete writes complicate the story. Describe the actual protocol and recovery rules rather than using a formula as a substitute for correctness.

## 00:21:14 — 06 / Data models and storage: Transactions and distributed workflows

Source: `README.md`

A transaction groups changes atomically, but its isolation level determines what concurrent transactions can observe. Read committed does not prevent every anomaly; even snapshot isolation can allow write skew. If two reservations must not exceed one unit of inventory, enforce that rule with a conditional write, lock, constraint, or suitable serializable transaction. Distributed workflows add more complexity. The transactional outbox stores an event alongside the business change in one local transaction, then publishes it asynchronously. Delivery may repeat, so consumers remain idempotent. A saga coordinates multiple local commits with compensations. Compensation is not a magical rollback of the outside world: a sent email cannot be unsent, and a refund is another financial operation. Design recovery states that an operator can inspect and repair.

## 00:22:15 — 07 / Caching in depth: Where and what to cache

Source: `README.md`

The primer separates cache location from cache granularity. A browser cache reduces network traffic. A CDN or reverse proxy can avoid origin work. A database buffer pool reduces storage reads without changing application behavior. An application cache avoids repeated queries or computation. Query result caching is convenient but a single update may invalidate many overlapping results. Object caching gives more explicit identity and often easier invalidation, though assembling a response may require several objects. Estimate the hot set rather than trying to cache the entire database. Expected backend read rate is roughly total reads times one minus hit ratio only when each miss causes one backend operation; fan out, retries, and refresh traffic change that. Include cache memory overhead and tenant boundaries in the design.

## 00:23:15 — 07 / Caching in depth: Cache-aside and write-through

Source: `README.md`

With cache aside, the application checks the cache, reads the database on a miss, and fills the cache. A common write path updates the database and invalidates the cache. But a concurrent reader can fetch an old database value, then repopulate the cache after invalidation. Versions, carefully ordered updates, or a change stream can help depending on the required guarantee. A time to live limits how long an entry remains after insertion; it does not prove a hard staleness bound if old values can be repeatedly refilled. Write through centralizes the write path through a component that updates durable storage and cache. It still needs failure semantics because most external caches and databases do not share one atomic transaction. Avoid absolute claims that write through can never serve stale data.

## 00:24:11 — 07 / Caching in depth: Write-behind and refresh-ahead

Source: `README.md`

Write behind acknowledges an update before it is written to the final store. That improves apparent write latency but can lose data when the buffer fails unless another durable log protects it. Specify ordering, batching, retry, and shutdown behavior. Refresh ahead renews likely hot entries before expiration, reducing visible misses but potentially wasting backend work on cold entries. A cache stampede occurs when many requests recompute the same expired value at once. Coalesce concurrent fills for the same key, add expiration jitter, and consider stale while revalidate only when stale responses are acceptable. Negative caching can protect repeated missing keys, but its lifetime must not hide newly created data for too long. Cache outage handling needs a bounded fallback so the database is not overwhelmed.

## 00:25:08 — 07 / Caching in depth: Hot keys, eviction and cache failure

Source: `README.md`

Least recently used eviction removes the item not accessed for the longest time. It is not the same as expiration, which makes an item invalid after a time. LRU can be defeated by scans and may not be the best policy for every workload. One hot key can saturate a cache shard even when the cluster has free memory. Small local caches or replicated immutable snapshots can help, but now consistency and memory duplication must be considered. On a full cache outage, sending every request to storage is often a recipe for a larger outage. Shed load, serve safe stale data, or degrade functionality according to the product contract. A user deletion must propagate through all derived caches and indexes; waiting for random eviction is not a deletion policy.

## 00:26:01 — 08 / Asynchrony and messaging: Queues decouple time, not responsibility

Source: `README.md`

A queue lets the request path accept work without waiting for every slow task. The response should mean something concrete: perhaps the job is durably accepted, not that it has completed. A worker obtains a message under a lease or visibility timeout, processes it, and acknowledges it. If it crashes after the side effect but before acknowledgment, the message can be delivered again. Therefore durable queues usually still require idempotent processing. Exactly once claims are always scoped to a particular system boundary or transaction protocol. Poison messages need limited retries and a dead letter path, but a dead letter queue is not a solution unless someone owns diagnosis and safe replay. Monitor the oldest message age, processing latency, arrival rate, and failure rate as well as total depth.

## 00:26:58 — 08 / Asynchrony and messaging: Backpressure and overload

Source: `README.md`

Suppose a queue holds sixty thousand jobs. Workers can process two thousand per second while new jobs arrive at fifteen hundred per second. The spare capacity is five hundred per second, so draining the existing backlog takes roughly one hundred twenty seconds, not thirty. This assumes steady rates and no additional failures. If arrival rate exceeds sustainable completion rate, adding a queue does not solve the capacity deficit. It merely delays visible failure. Apply backpressure through bounded queues, reduced producer rates, concurrency limits, or explicit rejection. Prioritize important work and discard obsolete work when the product allows it. Retries need exponential backoff, jitter, a maximum attempt count, and a shared budget. Otherwise each failed request creates more work precisely when capacity is weakest.

## 00:27:56 — 08 / Asynchrony and messaging: Events, streams and batch computation

Source: `README.md`

A task queue distributes work; a durable event log records facts that multiple consumers may independently replay. Partitioning typically preserves order only inside one partition. Use a stable aggregate key when related changes require order. Event time is when the fact occurred; processing time is when your system handled it. Late arrivals and clock skew complicate time windows. Define allowed lateness, correction behavior, and what clients see while aggregates are incomplete. Batch MapReduce, featured in several primer examples, groups records by key and reduces them into aggregates. It remains a useful mental model even when implemented with contemporary batch or streaming frameworks. Retain enough source history to rebuild materialized views, and version consumer logic so a replay does not silently apply new code to incompatible historical data.

## 00:28:57 — 09 / Reliability and operations — extension: Timeouts, circuit breakers and bulkheads

Source: `README.md`

These operational topics extend the primer. Every network boundary can fail slowly, not just return an error. Set an end to end deadline and allocate portions to downstream calls; a chain of independent thirty second timeouts can outlive the user's request. A circuit breaker stops calls to a failing dependency for a period and later probes recovery. A bulkhead limits how much one failing dependency or tenant can consume from shared pools. Neither replaces capacity planning. Hedged requests can reduce tail latency by sending a duplicate after a delay, but they increase load and must be restricted to operations safe to execute twice. Fallbacks must preserve the business contract. Returning an old feed may be acceptable; returning a fabricated account balance is not.

## 00:29:51 — 09 / Reliability and operations — extension: Observe user outcomes and causes

Source: `README.md`

Instrument the behavior users care about, not merely machine uptime. A search endpoint returning HTTP success with empty results due to an indexing outage may still be functionally unavailable. Track correctness and freshness when they matter. Metrics show trends and trigger alerts; traces show where an individual request spent time across dependencies; structured logs provide contextual events. Propagate correlation identifiers without exposing secrets. Avoid unbounded metric labels such as arbitrary user identifiers because cardinality can overwhelm the monitoring system. Alerts should point to an actionable symptom and a runbook. Test that telemetry survives overload and does not become a source of excessive cost. An interview answer should name two or three concrete signals that reveal its proposed bottleneck and failure modes.

## 00:30:51 — 09 / Reliability and operations — extension: Deploy, migrate and restore safely

Source: `README.md`

Many outages are introduced by changes rather than random hardware failures. A canary exposes a small fraction of traffic to a release and compares meaningful outcome metrics before expansion. Schema changes should allow old and new application versions to overlap during rolling deployment. Expand the schema first, migrate data with resumable progress, switch readers and writers safely, and remove old fields only after compatibility is no longer needed. Backfills consume the same storage and network resources as production, so rate limit them and monitor impact. Rollback may be impossible after an irreversible data transformation; design roll forward recovery too. Keep serving data planes independent of unnecessary control plane availability. Practice backup restoration and regional failover rather than treating a document as evidence that recovery will work.

## 00:31:51 — 10 / Security and cost: Threat-model the data flow

Source: `README.md`

Security is brief in the primer, so we expand it into a checklist attached to the data flow. Authentication answers who is calling. Authorization answers whether that principal may act on this object now. Never trust a user identifier supplied in a request body as proof of ownership. Use parameterized database operations, input validation, output encoding, and resource limits. Encrypt traffic and stored sensitive data, while remembering that access to decryption keys determines practical confidentiality. Use short lived scoped credentials where possible, rotate secrets, and keep them out of logs. Separate administrative paths and audit privileged changes. A cache or search index must not bypass permissions enforced by the main database. Include abuse controls, account recovery, and data retention in the design rather than attaching a generic security box.

## 00:32:53 — 10 / Security and cost: Multi-tenancy, privacy and economics

Source: `README.md`

A multi tenant service shares resources across customers, so one tenant's traffic or key space must not leak into another's. Namespace cache keys, enforce authorization at storage boundaries, and define per tenant quotas and fair scheduling. Privacy obligations may require regional placement, purpose limits, and deletion workflows. Immutable backups complicate deletion; document retention and restoration procedures that prevent deleted data from silently reappearing. Cost is not just the price of a virtual machine. Include storage replicas, indexes, backups, network egress, cross region transfers, observability, and engineering operations. A microservice or specialized database that saves a little compute may add substantial on call cost. In interviews, state the dominant cost driver and one deliberate trade off instead of promising unlimited redundancy with no budget.

## 00:33:57 — 11 / Case study: Pastebin and short links: Pastebin: begin with the contract

Source: `solutions/system_design/pastebin/README.md`

The primer combines Pastebin and short URL design. They share identifier lookup, but a paste stores content while a URL shortener stores a redirect target. Scope which one you are building. For Pastebin, create returns a code only after content and metadata can be recovered according to the durability promise. Store large text bodies in object storage and metadata such as owner, object key, creation time, and expiration in a database. Public reads may be cached aggressively; private pastes require authorization and careful cache policy. A short code must not be treated as a sufficient secret for sensitive content. Rate limit creation, cap sizes, scan for abuse when appropriate, and define whether expiration stops reads immediately or only schedules eventual physical deletion.

## 00:34:54 — 11 / Case study: Pastebin and short links: Identifiers, collisions and partial writes

Source: `solutions/system_design/pastebin/README.md`

Seven base sixty two characters provide about three point five trillion possible codes. That does not make random collisions impossible, especially over hundreds of millions of allocations. A check followed by a separate insert races with concurrent writers. Use a unique constraint or conditional insert and retry collisions, or allocate globally unique identifiers and encode them. Sequential identifiers reveal volume and may need an obfuscation strategy, but obfuscation is not authorization. The primer demonstrates M D five; it is historical and should not be used as a security mechanism. Object storage and metadata do not usually share a transaction. Upload to a staged object key, commit metadata, and reconcile abandoned objects. Decide what happens if the response is lost after creation so client retries do not create unlimited duplicates.

## 00:35:55 — 11 / Case study: Pastebin and short links: Reads, expiry and viral traffic

Source: `solutions/system_design/pastebin/README.md`

A read first resolves metadata and enforces access and expiration policy before returning content. Background cleanup alone cannot enforce immediate expiration because jobs may be late. Cap cache lifetimes by the remaining paste lifetime and prevent a CDN from serving an expired private object. A viral paste can become a hot key; edge caching and request coalescing protect the origin. Store access events asynchronously if analytics do not need to be real time. Batch aggregation by period and short code is the primer's MapReduce example. Be explicit that caching changes where hits are observed: origin logs alone miss edge served requests. For cleanup, use an expiration index and bounded batches rather than repeatedly scanning the full table. Monitor read latency, creation failures, cache misses, and orphaned object growth.

## 00:36:55 — 12 / Case study: timelines and search: Feed: write path and data ownership

Source: `solutions/system_design/twitter/README.md`

For a Twitter style system, scope publishing, home timelines, user timelines, and keyword search. The durable post store owns content. The follow graph determines distribution. A home timeline is a derived view, often a bounded list of post identifiers rather than full copies of every post. A publish request validates the author, stores the post, and emits an event reliably, for example through an outbox. Workers distribute references to follower timelines. Media should not be pushed as large payloads through every timeline entry; use object storage and a content delivery network. Define deletion and privacy changes early because a post copied into many derived views is difficult to retract. A successful publish can mean durable acceptance while timeline and search visibility follow an explicit freshness objective.

## 00:37:54 — 12 / Case study: timelines and search: Fan-out on write versus on read

Source: `solutions/system_design/twitter/README.md`

Fan out on write pushes a post identifier into each follower's inbox when the post is published. Reads are fast, but an author with ten million followers creates ten million derived updates. Fan out on read stores author streams and merges followed authors when a user reads, reducing publish work but increasing read cost. A hybrid can precompute ordinary authors and merge high fan out authors at read time. The threshold should depend on follower counts, posting rate, active reader fraction, and freshness goals rather than a magic universal number. Inactive users need not always receive fully materialized inboxes. Bound timeline length, deduplicate entries, and preserve a stable cursor. If ranking replaces chronological order, pagination and consistency become a product decision, not merely a database query.

## 00:38:50 — 12 / Case study: timelines and search: Hydration, indexing and revocation

Source: `solutions/system_design/twitter/README.md`

A feed read obtains candidate post identifiers, batch fetches post and author information, applies policy, ranks or orders the result, and returns a cursor. Batch hydration avoids one network call per item, but response size and parallelism still need bounds. Keyword search uses an inverted index mapping terms to matching documents. Query parsing, shard searches, result merging, and ranking are distinct stages. Search index updates can lag publication, so name the freshness contract. Deletions and visibility changes cannot depend only on asynchronous index cleanup when privacy requires immediate revocation; enforce a current authorization or tombstone check on returned candidates. Monitor fan out lag, empty feeds, hydration failures, search freshness, and the latency contribution of the slowest required shard. A complete answer explains both the happy path and revocation path.

## 00:39:55 — 13 / Case study: web crawler: Crawler: frontier, fetching and politeness

Source: `solutions/system_design/web_crawler/README.md`

A web crawler discovers and refreshes pages for search. It needs a durable frontier, fetchers, content storage, parsers, deduplication, and indexing. A single global priority queue can overload one host, so schedule with per host politeness and global concurrency limits. Honor robots rules and site policies. Use timeouts, bounded redirects, maximum content sizes, and limits on decompression expansion. Fetching arbitrary user supplied addresses also creates server side request forgery risk: block private network destinations and validate redirects and resolved addresses. The primer assumes a billion pages with weekly refresh. That corresponds to roughly sixteen hundred fifty fetches per second before retries, with hundreds of gigabytes of payload per refresh hour depending on page size. Bandwidth and remote host limits often matter more than raw worker count.

## 00:40:58 — 13 / Case study: web crawler: Deduplication without deleting every copy

Source: `solutions/system_design/web_crawler/README.md`

The historical crawler example has an important teaching bug: its MapReduce reducer emits only URLs whose count is one. That removes all copies of a repeated URL, instead of keeping one representative. Correct deduplication emits each grouped URL once regardless of its count. URL normalization must respect semantics; deleting arbitrary query parameters can merge distinct pages. Use atomic claims or leases to avoid concurrent workers fetching the same frontier item unnecessarily. Content hashes detect identical bodies; near duplicate pages require similarity techniques such as shingles with Jaccard based methods or other fingerprints. A visited set prevents simple cycles, but infinite calendars and generated query spaces need crawl budgets and trap detection. Robots rules are not a substitute for controlling graph expansion or protecting your own fetch infrastructure.

## 00:42:03 — 13 / Case study: web crawler: Freshness and search serving

Source: `solutions/system_design/web_crawler/README.md`

Freshness is not one global schedule. A news home page and an archival document deserve different refresh rates. Estimate change frequency and importance, then allocate a finite crawl budget subject to per host limits. Conditional requests can avoid retransmitting unchanged content when supported. The search path parses a query, consults an inverted index, ranks candidate documents, and retrieves titles and snippets from a document service. It should not wait for live crawling. Track both page fetch age and index publication age because an up to date fetch can still be missing from an unhealthy index pipeline. Retaining source snapshots enables reindexing after parser changes. Correctness and safety include content handling, deletion requests, malicious pages, and prevention of accidental access to internal services.

## 00:43:02 — 14 / Case study: financial aggregation: Financial aggregation: a trust boundary

Source: `solutions/system_design/mint/README.md`

The Mint style example aggregates financial transactions and recommends budgets. Its historical schema stores an account password hash, but a one way hash cannot be used later to authenticate to a bank. Prefer delegated consent and connector tokens; when a recoverable secret is unavoidable, protect it with encryption, scoped access, rotation, and an audited key management process. Do not teach password collection as the modern default. Account linking should enqueue import work rather than hold an interactive request open through a slow external provider. Show progress, partial failure, and the last successful sync time. Rate limits and downtime belong to the external institution, so retries need backoff and per provider limits. Separate personal identity, access tokens, raw imports, normalized transactions, and derived budgets according to sensitivity and lifecycle.

## 00:44:05 — 14 / Case study: financial aggregation: Imports, money and corrections

Source: `solutions/system_design/mint/README.md`

An import may be replayed because of retries or overlapping sync windows. Use stable provider transaction identifiers scoped to the account where available, and define a reconciliation strategy when identifiers change. Financial amounts require exact representation with currency; binary floating point is unsuitable for exact accounting. Pending transactions may later settle with different amounts or identifiers, so blindly appending every observation overcounts spending. Model status changes and corrections. Categorization can begin with a seller dictionary, as in the primer, but user overrides should take precedence over global guesses. Keep provenance and categorizer versions so changed rules can be explained and reprocessed. A transaction import, budget aggregate update, and notification event need a recovery plan if one step fails. Never let a duplicate import send duplicate budget alerts.

## 00:45:10 — 14 / Case study: financial aggregation: Budgets and aggregate rebuilds

Source: `solutions/system_design/mint/README.md`

The primer suggests generic budget templates plus per user overrides, reducing the number of individually stored budget records. That is a useful storage optimization when product behavior permits it. Monthly spending can be computed by SQL aggregation, batch MapReduce, or incremental stream processing. The logical grouping key includes user, period, category, and currency or a documented conversion basis. A late transaction correction must update the relevant old period rather than only today's bucket. Retain enough source history to rebuild totals and compare them with the incremental view. Notification semantics require care: does a user receive one alert per month at eighty percent, another at one hundred percent, or every time the threshold is crossed after corrections? Define the policy and deduplication keys. Freshness and trustworthiness matter more than making every aggregation synchronous.

## 00:46:13 — 15 / Case study: social graph: Graph data: local algorithm, distributed cost

Source: `solutions/system_design/social_graph/README.md`

The social graph exercise asks for the shortest connection path between people. On an unweighted in memory graph, breadth first search finds a shortest path in vertices plus edges time. At scale, the graph spans person servers, and fetching every neighbor may require network calls. Store adjacency lists by person identifier and use a routing or lookup service to locate the shard. Batch requests by shard and cache stable placement metadata. Graph partitioning can improve locality but must contend with high degree nodes and changing communities. The shortest path may reveal private relationships, so apply authorization to traversal as well as the final response. Set depth, node visit, and time budgets. A theoretically correct unbounded search is not a safe public API over a billion edge graph.

## 00:47:09 — 15 / Case study: social graph: Bidirectional search and graph consistency

Source: `solutions/system_design/social_graph/README.md`

Bidirectional breadth first search can reduce the explored space by growing from both source and destination, often choosing the smaller frontier to expand. For a directed graph, the backward search needs reverse edges. Preserve complete frontier levels and a sound stopping condition rather than returning the first arbitrary asynchronous intersection. Keep visited state per request, not as a global mutable flag on shared person objects. Predecessor maps reconstruct the path without storing every full partial path. Concurrent edge changes raise consistency questions: is the result a best effort path, or must it correspond to a single graph snapshot? A snapshot can be much more expensive. State the contract. Monitor visited node counts, shard fan out, deadline misses, and how frequently searches hit their depth budget.

## 00:48:08 — 16 / Case study: distributed query cache: Search cache: the key defines equivalence

Source: `solutions/system_design/query_cache/README.md`

The query cache example fronts an inverted index and document service. Before choosing LRU, define when two queries are equivalent. Case folding or whitespace normalization may be safe for some languages but not all semantics. Include filters, sort order, locale, index generation, and authorization scope where required. A cache that mixes permission contexts can leak private results. On a hit, return the result and update recency. On a miss, coalesce identical concurrent work before asking the search backend, then fill with a documented lifetime. A distributed cache needs routing and a hot key strategy. Versioning keys by index generation can simplify invalidation after a rebuild at the cost of a cold cache. Monitor useful hit ratio, backend load avoided, stale results, and latency under cache failure.

## 00:49:08 — 16 / Case study: distributed query cache: LRU from a map and linked list

Source: `solutions/system_design/query_cache/README.md`

A classic LRU combines a hash map with a doubly linked list. The map gives expected constant time lookup of the exact node. The list supports constant time removal and insertion when node pointers are already known. The head is most recent and the tail least recent. A successful get moves the node to the head. An update changes the value and also moves the node. A new insertion may first evict the tail and remove the same key from the map. Store the key on the node so eviction can update both structures. The primer's LRU exercise has unfinished methods, so treat it as a sketch, not a tested library. Our companion TypeScript example uses Map insertion order for clarity and tests equivalent behavior; the linked list version is the interview deep dive.

## 00:50:02 — 17 / Case study: sales ranking: Sales ranking is a windowed aggregate

Source: `solutions/system_design/sales_rank/README.md`

The primer computes popular products by category over the past week. Clarify whether a sale means an order placed, paid, shipped, or completed, and how cancellations and returns affect counts. Map each sale into category and product keys, aggregate quantities over the window, then compute the ranking. If only the top hundred are needed, distributed top K may avoid sorting every product globally, but the aggregation and tie policy must remain correct. Publish a complete version of the result atomically, for example by switching a version pointer after validation. This prevents clients from observing a half rebuilt table. A product can belong to multiple categories; specify whether events contribute to all categories or a historical assignment. The read path should use the materialized ranking rather than recompute a week of sales per request.

## 00:51:02 — 17 / Case study: sales ranking: Sliding windows and ranking corrections

Source: `solutions/system_design/sales_rank/README.md`

A streaming design can update counts quickly, but a sliding week also needs old sales to age out. Time buckets make expiration manageable, trading temporal precision against update and storage cost. Late arrivals may alter an already published period, so define whether rankings are provisional and how corrections appear. Duplicate events require deduplication or transactional processing within the chosen boundary. An approximate heavy hitter algorithm can save memory, but only if the product accepts approximation and you can explain its error characteristics. Ties need a deterministic secondary key for stable pagination. Recompute periodically from retained events to detect drift in incremental counts. Observe ingest lag, window completeness, ranking age, correction rate, and the difference between batch and streaming totals. The correct architecture follows the freshness requirement, not fashion.

## 00:52:06 — 18 / Case study: scaling on AWS: Scale in measured stages

Source: `solutions/system_design/scaling_aws/README.md`

The AWS example illustrates evolutionary scaling rather than a single correct cloud diagram. Begin with a simple application and durable managed database. Separate static assets into object storage and a CDN. Add multiple stateless application instances behind a load balancer when traffic or availability justifies it. Introduce read replicas for eligible reads, caching for expensive repeated work, and queues for slow background tasks. Only shard data when evidence shows the simpler options cannot meet the workload. At every stage, name the bottleneck and the operational capability you must add. A cloud service does not remove design responsibility: you still choose keys, consistency, access policies, limits, and recovery objectives. The exact instance sizes and product names in the historical example are not contemporary capacity guarantees.

## 00:53:08 — 18 / Case study: scaling on AWS: Regions, zones and disaster recovery

Source: `solutions/system_design/scaling_aws/README.md`

Multiple availability zones can reduce exposure to a single facility failure, but shared regional control planes and application bugs remain. Multi region systems add distance, replication lag, conflict resolution, data residency concerns, and transfer cost. An active passive disaster recovery region is simpler than active active writes, but must have enough capacity and current data when promoted. Failback is another migration and needs explicit planning. Ensure global identity, DNS, secrets, and deployment infrastructure do not invalidate the assumed independence of regions. Test with realistic degraded dependencies, not merely by turning off one application instance. An interview answer should state what failures the design tolerates and what failures it does not. More regions are useful only when their complexity buys a requirement the product actually has.

## 00:54:08 — 19 / Object-oriented design: From architecture to object contracts

Source: `solutions/object_oriented_design`

The primer also contains six low level object oriented exercises. Their goal differs from distributed architecture: show clear responsibilities, extensibility, and data structure reasoning in code. Begin with the operations users need, then identify the objects that own state and enforce invariants. A list of nouns and inheritance arrows is not enough. Separate policies, such as pricing or dispatch priority, from mechanisms, such as storing reservations. Use interfaces for external collaborators so tests can provide deterministic substitutes. The original Python examples and notebooks contain unfinished methods and some defects, so we will discuss their intended design rather than call them complete implementations. Add concurrency only when the prompt requires it, but explain where concurrent callers would need atomicity. Ask whether runnable code or a design sketch is expected.

## 00:55:12 — 19 / Object-oriented design: Deck of cards and blackjack

Source: `solutions/object_oriented_design`

For a deck, define card identity, suit and rank, a collection of available cards, shuffle, and deal. A generic card should not contain every game's scoring rules. A blackjack hand evaluates aces as one or eleven while choosing the best non busting total, or the lowest bust total when necessary. Shuffle only the permitted cards and use a uniform algorithm such as Fisher Yates with a proper random source for the use case. Inject the random source so tests can reproduce order; security sensitive games may need stronger randomness and auditability than a toy simulation. Test an empty deck, dealing the final card, repeated shuffles, multiple aces, blackjack, and busts. Invariants include no duplicate deal and remaining count never below zero.

## 00:56:06 — 19 / Object-oriented design: Parking lot: contiguous allocation

Source: `solutions/object_oriented_design`

The parking lot sketch contains vehicles, levels, and parking spots. A motorcycle may fit any spot, a car may fit compact or large, and a bus requires five contiguous large spots in one row under the example's rules. The important operation is not finding one compatible spot; it is reserving the entire required set atomically. If allocation fails halfway, restore all prior changes. Keep one authoritative owner for available counts so freeing a vehicle cannot double increment capacity. In a concurrent implementation, protect the search and reservation together or use a transactional allocator. Ticketing, pricing, and payment can be separate policies rather than subclasses of a spot. Tests should cover row boundaries, fragmentation, already parked vehicles, double release, and concurrent attempts to take the last available block.

## 00:57:06 — 19 / Object-oriented design: Call center: dispatch and escalation

Source: `solutions/object_oriented_design`

A call center routes calls to operators, supervisors, or directors. A call owns its required rank and state. An employee owns at most one active call. The dispatcher chooses an eligible available employee or queues the call. Escalation must release the current employee, increase the required rank, and place the call into a consistent dispatch state. Completion must clear both sides of the association and make the employee available again. The original example leaves notifications unfinished and has constructor and field inconsistencies, so a robust implementation needs explicit transition methods and tests. Avoid scanning every employee for every call at large scale; maintain availability queues by rank. Discuss fairness, starvation, abandonment, and what happens if the call requires escalation beyond the highest supported rank.

## 00:58:05 — 19 / Object-oriented design: Hash table: collisions are normal

Source: `solutions/object_oriented_design`

The hash table exercise uses separate chaining: each bucket contains a list of key value entries. A hash selects a bucket, but equality on the original key decides whether an entry matches. On set, update an existing key or append a new entry. On remove, delete only that key. Expected constant time depends on a suitable hash distribution and controlled load factor. In the worst case, many collisions make operations linear in the number of entries. Resize by allocating a new bucket array and rehashing every entry; changing the capacity without rehashing breaks lookups. The primer's modulo hash assumes numeric keys and a positive size. State that limitation or provide a general hash interface. Test colliding keys, overwrite, missing lookup, delete from a chain, and resizing.

## 00:59:02 — 19 / Object-oriented design: LRU and online chat

Source: `solutions/object_oriented_design`

We already derived the LRU algorithm; in object oriented form, separate node manipulation from cache policy and keep map and list invariants synchronized. Online chat introduces users, private and group chats, messages, and friend requests. A friend request has a state transition model such as pending, approved, or rejected. Membership is not merely a list displayed in the interface; it authorizes sending and reading. A durable message identifier and per conversation sequence can support deduplication and ordering. The low level object model does not automatically solve distributed delivery, offline users, or unread counts. Keep those behind service interfaces. Test rejected requests, removed members, duplicate sends, and empty conversations. Avoid loading an unbounded message history into every Chat object; use paginated storage access.

## 01:00:06 — 20 / Missing topics — explicit extensions: Leader election, consensus and fencing

Source: `README.md`

The primer lists several topics under development; this chapter adds introductory treatments rather than pretending those source sections were complete. Consensus protocols help a set of nodes agree on an ordered sequence despite failures under a stated model. They are not equivalent to replicating bytes without a coordination rule. Leader election chooses an authority, but an old leader paused by a long runtime stall may resume after a new leader is elected. A fencing token is a monotonically increasing generation attached to writes; the protected resource rejects older generations. A lease alone cannot prevent a stale process from acting if the resource does not verify ownership. You do not need to implement Raft in a general interview, but explain why majority availability, log agreement, membership changes, and stale writers matter.

## 01:01:02 — 20 / Missing topics — explicit extensions: Scatter/gather, Bloom filters and HLL

Source: `README.md`

Scatter gather sends work to several partitions and merges results. Bound fan out, use deadlines, and define whether partial results are acceptable when one shard fails. A Bloom filter compactly tests set membership: a negative means definitely absent under its normal assumptions, while a positive may be false. It can avoid unnecessary storage lookups but cannot be an authoritative duplicate detector when false positives would drop required data. Standard Bloom filters also do not support arbitrary deletion safely; variants add different trade offs. HyperLogLog estimates distinct cardinality with compact mergeable state and a statistical error profile. It is useful for analytics, not exact billing. Approximate structures save resources only when the product can tolerate their specific errors and the team understands how to size and validate them.

## 01:02:03 — 20 / Missing topics — explicit extensions: Coordinates, unique IDs and logical time

Source: `README.md`

Geospatial indexes reduce a location search to nearby cells or tree regions, followed by exact filtering. Handle cell boundaries, changing locations, and uneven density rather than assuming every area has equal traffic. Distributed unique identifiers can combine time, worker identity, and a sequence, but need a plan for clock rollback, worker identifier reuse, and sequence exhaustion. Random identifiers avoid coordination for many workloads at the cost of ordering and index locality characteristics. A timestamp is not proof of causality because clocks drift and events arrive late. Logical clocks and version vectors answer different ordering and concurrency questions, with metadata trade offs. Treat these as tools selected for a requirement. A global total order is expensive and often unnecessary when only per account or per conversation ordering is needed.

## 01:03:05 — 21 / Transfer drills: unfamiliar prompts: Design a rate limiter

Source: `README.md`

Rate limiting is an extension exercise that tests whether you can transfer the method. Ask whether limits apply per user, tenant, address, endpoint, or cost unit. A fixed window counter is simple but permits a burst across adjacent window boundaries. A sliding window smooths that at a memory or approximation cost. A token bucket refills at a configured rate and allows bursts up to its capacity. A shared store can enforce atomic bucket updates across application instances, while local buckets reduce latency but weaken global precision unless capacity is allocated carefully. Define what happens when the limiter fails: fail open may preserve availability but expose abuse; fail closed may protect resources but block legitimate users. Return appropriate retry guidance and measure false rejections, store latency, and hot tenant contention.

## 01:04:05 — 21 / Transfer drills: unfamiliar prompts: Design chat and notifications at scale

Source: `README.md`

For chat, separate durable acceptance from online delivery. A WebSocket connection helps low latency communication but disappears on disconnect and does not replace storage. Partition messages by conversation when per conversation ordering is required, and assign a sequence with a clearly scoped authority. Reconnecting clients request messages after their last acknowledged position. Presence is usually approximate and should not decide whether a durable message exists. Notifications add channel providers, user preferences, quiet hours, retries, and suppression. A queue worker can crash after a provider accepts a message, so use provider idempotency where supported and define practical duplicate tolerance otherwise. This applies the same invariants and recovery patterns from the primer's queues, chat object model, and financial alerts without pretending every channel can guarantee exactly one visible notification.

## 01:05:10 — 21 / Transfer drills: unfamiliar prompts: Design uploads and video delivery

Source: `README.md`

A media platform demonstrates how to handle large bytes separately from small control requests. The API authenticates the user and issues a short lived upload capability restricted to an object and size policy. Clients upload directly to object storage rather than proxy every byte through application servers. Completion is verified; do not trust a client declaration that the upload is valid. A durable job triggers scanning, metadata extraction, and transcoding into several renditions. Publish playable metadata only when the required outputs are ready. Version outputs so retries cannot corrupt a rendition already being served. A CDN distributes manifests and segments, with signed access when content is private. Capacity estimates must include source files, every rendition, transient processing storage, retries, and egress. Prioritize processing fairly across tenants.

## 01:06:13 — 21 / Transfer drills: unfamiliar prompts: Design inventory and payments

Source: `README.md`

A commerce prompt tests correctness more strongly than a public feed. If stock must never go below zero, use a conditional decrement or a transaction that atomically verifies and reserves inventory. A cache check followed by a database write is not enough. Reservations need expiration, but a payment callback may arrive after expiry, so define a state machine for late success and refunds or alternate fulfillment. A payment provider is outside your local transaction. Use idempotency keys, an outbox or workflow record, and reconciliation rather than claiming a single database transaction covers the entire purchase. A financial ledger records durable facts, while balances and order summaries can be derived views. Name the user visible states: pending, confirmed, failed, expired, and compensating. Recovery is part of the primary design.

## 01:07:13 — 21 / Transfer drills: unfamiliar prompts: Design collaborative documents

Source: `README.md`

Collaboration is a deliberately unfamiliar prompt beyond the primer's worked solutions. Define offline editing, document size, concurrent users, conflict behavior, and permission revocation. Operational transformation and conflict free replicated data types are families of techniques, not magic keywords. They have different assumptions about operation delivery, ordering, metadata, and supported editing semantics. A durable operation log plus periodic snapshots supports recovery and compaction. Transient cursor positions and presence can use weaker guarantees than the document itself. Deduplicate operations and validate that an editor remains authorized when edits arrive after a long disconnection. Convergence says replicas eventually agree under the model; it does not automatically mean the merged result matches human intent. In an interview, narrow the editing model before choosing an algorithm and identify what you would prototype to validate it.

## 01:08:20 — 22 / Mock interview and study plan: A complete opening: short-link service

Source: `README.md`

Let us rehearse an interview opening. I will design link creation and redirection, with custom aliases and analytics out of scope unless you prefer otherwise. I assume ten million new links per day and a hundred reads per write, which is roughly one hundred sixteen creates and eleven thousand five hundred seventy four reads per second on average. We should separately choose a peak factor. A create is successful only after the mapping is durable under our chosen replica failure model. Redirects should be fast and can use caching, but deletions and abuse blocks need a clear propagation target. I propose a create API, an atomic unique mapping store, a redirect service, and cacheable public lookups. I would like to deep dive into identifier allocation and handling hot links. Are these priorities aligned with what you want to explore?

## 01:09:18 — 22 / Mock interview and study plan: Stress the design with adversarial questions

Source: `README.md`

Now challenge your own architecture. If creation commits but the response is lost, a stable idempotency key avoids duplicate logical creates. If one link receives thirty percent of traffic, adding database shards does not spread that single key; edge caching, local snapshots, or replicas may help. If a region fails, explain which acknowledged writes can be lost and how routing changes without creating two writers. If deletion must be immediate, long lived shared caches may violate the requirement, so use short freshness bounds, revocation checks, or a different product contract. Every mitigation has residual cost. Stronger coordination may reduce availability during a partition. More cache copies complicate revocation. Good answers make these tensions explicit instead of stacking components until the diagram looks impressive.

## 01:10:18 — 22 / Mock interview and study plan: Evaluate your answer with evidence

Source: `README.md`

Use a rubric after each practice interview. Did you clarify the core product? Did you state scale and correctness assumptions? Can another engineer trace a write and a read without guessing what a box does? Did you identify the hardest bottleneck, model a failure, and explain the trade off in your mitigation? Did you discuss authorization, privacy, operational signals, and cost where relevant? Give each dimension a small score and write one concrete improvement, not a vague judgment that the interview was good or bad. Record yourself if useful. Practice responding to changed requirements rather than reciting the same architecture. Interview expectations vary by seniority, specialty, and organization; a staff level discussion may emphasize organizational boundaries and migration strategy more than a junior interview. Adjust depth to the role.

## 01:11:17 — 22 / Mock interview and study plan: Study actively with the primer

Source: `README.md`

The primer provides short, medium, and long study timelines plus Anki decks. Use them actively. On a short timeline, learn the core vocabulary, practice the four pass method, and solve several representative prompts. With more time, work through every worked solution, then change one requirement and redesign. With a long timeline, implement small prototypes, inspect query plans, load test bottlenecks, and rehearse failure recovery. Flashcards support recall but do not replace open ended design practice. The real world architecture links and company engineering blogs are a bibliography for further exploration, not evidence that a company's architecture should be copied unchanged. Read them with questions: what workload, what constraints, what trade off, what migration? The source is historical, so verify changing product capabilities and benchmark claims against current documentation and measurements.

## 01:12:24 — 23 / Practice lab and closing: Five drills with model answer directions

Source: `README.md`

Pause now and answer five drills. First, your cache disappears at peak traffic. A strong answer bounds database fallback, coalesces fills, and chooses safe degradation. Second, a worker receives the same job twice. A strong answer ties deduplication to the side effect durably, not to a process local seen set. Third, adding shards does not improve latency. Investigate a hot key, skewed ranges, serial dependencies, and routing before buying more nodes. Fourth, a balance transfer spans regions during a partition. Decide where the invariant is enforced and which requests may wait or fail. Fifth, a delete succeeds but search still shows the item. Explain revocation enforcement and asynchronous index cleanup separately. These drills are intentionally variations on the same few principles. Transfer comes from recognizing the invariant beneath the product name.

## 01:13:27 — 23 / Practice lab and closing: Build, test, and challenge your models

Source: `README.md`

The companion TypeScript exercises implement small, testable versions of ideas from this course: an LRU cache, token bucket rate limiting, deduplication, exact integer aggregation, and base sixty two encoding. They are educational local components, not distributed production services. Tests cover boundaries and counterexamples, including the crawler reducer error. Use them as a starting point for experiments. Add a database transaction around an idempotency key. Make a cache miss race reproducible. Measure queue age under a burst. Inject a worker crash between a side effect and acknowledgment. An architecture becomes more credible when you know which assumptions were tested and which remain uncertain. Keep your design notes as hypotheses with evidence, not as a collection of unquestioned patterns.

## 01:14:25 — 23 / Practice lab and closing: The reusable system-design loop

Source: `README.md`

The core lesson is that large scale design is an iterative reasoning process. Scope the product, identify its invariants, estimate the workload, trace complete data flows, and challenge failure and growth assumptions. Choose consistency, caching, partitioning, and asynchronous work because they solve a named problem, not because they appear in a famous diagram. Keep security, cost, observability, migration, and recovery connected to the same flows. The System Design Primer supplies a broad map, and our extensions fill some gaps, but real engineering still requires current documentation, prototypes, review, and operations. This adaptation credits Donne Martin's primer under Creative Commons Attribution four point zero and uses OpenDesign's Apache licensed HyperFrames scaffold format with an offline exporter. Thank you for learning actively. Your next interview answer should be a defensible argument, not a memorized picture.
