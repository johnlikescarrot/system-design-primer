# Study guide and interview workbook

Use each final lesson as an active-recall drill. Pause before hearing the solution. Do not treat any architecture as a universal template.

## 01 · Think in guarantees

Watch from 00:00:00 (measured).

- **System design, without magic** — Requirements → guarantees → mechanisms; Measure the bottleneck before adding machinery; Every optimization spends a different resource.
- **The architecture is an argument** — State what must never happen; Connect each component to a requirement; Name the cost and the failure behavior.
- **Four lenses for every decision** — Correctness and consistency; Latency, throughput, and cost; Availability, operations, and human complexity.
- **How to use this course** — Learn the primitives, then work the cases; Pause for a decision before hearing the answer; Rebuild a design under changed constraints.
- **Source literacy is an engineering skill** — Historic numbers are assumptions, not benchmarks; Educational skeletons are not production libraries; Translations and flashcards support review.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#motivation`, `README.md#study-guide`, `README.md#credits`, `LICENSE.txt`, `TRANSLATIONS.md`

## 02 · Turn ambiguity into a contract

Watch from 00:03:34 (measured).

- **Clarify the product before the database** — Who acts, and what do they do?; Which workflows are in scope?; What is explicitly out of scope?.
- **Make nonfunctional goals testable** — Write an SLO and the measurement boundary; Specify freshness, durability, and retention; Separate average traffic from burst traffic.
- **Write invariants before schemas** — A seat is sold at most once; A transfer balances debits and credits; Authorization applies to every returned object.
- **Use the four-step design loop** — 1 · Requirements and assumptions; 2 · Small high-level design; 3 · Core deep dive, then 4 · scale and failure.
- **Budget a forty-five-minute interview** — 0–5: scope and invariants; 5–25: baseline, APIs, and the critical deep dive; 25–45: scale, failure, trade-offs, and summary.
- **Exercise: resolve conflicting promises** — Global writes in 20 ms; Always available during partitions; One-copy linearizable account balance.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#how-to-approach-a-system-design-interview-question`, `README.md#study-guide`

## 03 · Capacity estimates that guide decisions

Watch from 00:08:03 (measured).

- **Convert demand into rates** — Daily events ÷ 86,400 = average events/s; Peak rate is an explicit assumption; Count internal work, not just incoming requests.
- **Storage is more than payload size** — Events × encoded bytes × retention; Add indexes, replicas, and operational headroom; Distinguish logical, physical, and billable storage.
- **Estimate bandwidth and concurrency** — Bytes/s × 8 = bits/s; Concurrent work ≈ arrival rate × time; Connections consume memory even when idle.
- **Cache sizing follows the working set** — Distinct hot keys × real entry footprint; Measure hit rate and miss amplification; Reserve capacity for node loss and rebalancing.
- **Precision should match uncertainty** — Use decimal GB; label binary GiB explicitly; The Primer approximates months as 2.5 million seconds; Show the assumptions, then round honestly.
- **Exercise: defend the headroom** — Peak = 12,000 RPS; safe node load = 2,000 RPS; Lose one node and keep load below the safe limit; Minimum seven nodes, before extra safety factors.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#back-of-the-envelope-calculations`, `README.md#powers-of-two-table`, `README.md#latency-numbers-every-programmer-should-know`

## 04 · Performance, tails, and queues

Watch from 00:12:28 (measured).

- **Performance is not scalability** — Performance: cost or time for a workload; Scalability: behavior as work and resources grow; Horizontal scaling cannot fix every serial section.
- **Averages conceal user pain** — Track p50, p95, p99, and errors; Count rejected and timed-out work; Beware coordinated omission in load tests.
- **Fanout amplifies the tail** — One page may depend on many services; If all must finish, the slowest controls completion; Set deadlines and a policy for partial results.
- **Queues move delay; they do not erase it** — Arrival rate must stay below service capacity; Longer queues often mean older work, not more throughput; Admission control protects completed work.
- **Measure before changing the architecture** — CPU, memory, network, disk, locks, and connections; Profile the critical path under realistic load; Optimize the dominant term, then measure again.
- **Exercise: a cache made the outage worse** — Hit rate fell from 99% to 90%; Origin traffic rose from 1% to 10%; The database sees ten times more reads.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#performance-vs-scalability`, `README.md#latency-vs-throughput`, `README.md#back-pressure`, `README.md#latency-numbers-every-programmer-should-know`

## 05 · Consistency, CAP, and time

Watch from 00:16:51 (measured).

- **Consistency is a contract, not a brand** — Linearizability respects real-time operation order; Eventual convergence alone says little about delay; Choose a guarantee for each workflow.
- **CAP applies during a partition** — A partition prevents required communication; Choose between linearizable results and availability; Not a universal “pick any two” menu.
- **Read-your-writes is often the real need** — Route a user to a sufficiently fresh replica; Carry a version or commit token; Avoid a fixed sleep as a correctness mechanism.
- **Transactions have isolation levels** — ACID consistency means invariant preservation; Serializable isolation is stronger than common defaults; Write skew can survive snapshot isolation.
- **Quorums need more than arithmetic** — R + W > N creates read/write overlap; Overlap alone does not prove linearizability; Specify versioning, membership, and conflict rules.
- **Clocks are not a global source of truth** — Wall clocks can jump or disagree; Use monotonic time for elapsed durations; Use logical order, versions, and fencing where needed.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#availability-vs-consistency`, `README.md#cap-theorem`, `README.md#consistency-patterns`

## 06 · Availability and recovery

Watch from 00:21:26 (measured).

- **Translate nines into a budget** — 99.9% over 30 days allows 43.2 minutes; 99.99% over 30 days allows 4.32 minutes; Define success from the user’s perspective.
- **Redundancy only helps independent failures** — Series dependencies multiply availability under assumptions; Parallel replicas can still share one failure domain; Model power, network, region, software, and operators.
- **Failover is a protocol, not a checkbox** — Detect failure without confusing slowness for death; Elect or promote safely; fence the former leader; Move traffic and verify the new writer.
- **RPO and RTO express different losses** — RPO: maximum acceptable lost history; RTO: target restoration time; Backups are not the same as live replicas.
- **Graceful degradation protects the core** — Identify essential and optional features; Use explicit stale, partial, pending, or read-only states; Do not degrade authorization or financial correctness.
- **Exercise: survive a regional loss** — Can another region accept the entire peak?; Where is the most recent acknowledged data?; How do you avoid two writers on recovery?.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#availability-patterns`, `README.md#availability-in-numbers`, `README.md#fail-over`

## 07 · Follow a request from the edge

Watch from 00:25:53 (measured).

- **DNS is cached routing information** — Recursive lookup reaches authoritative data; A / AAAA map names to addresses; CNAME aliases names; TTL affects change propagation, not live connections.
- **A CDN is a distributed cache** — Pull: fill on an edge miss; Push: publish content proactively; Version immutable assets; protect private cache keys.
- **L4 and L7 solve different routing problems** — L4 uses connection-level information; L7 can inspect application requests; Balance latency, features, visibility, and encryption.
- **A reverse proxy centralizes the boundary** — TLS termination and request limits; Compression, static content, and caching; Propagate deadlines and identity safely.
- **Stateless servers still depend on state** — Move authoritative sessions out of local process memory; Use shared ownership or signed verifiable tokens; Account for downstream connection multiplication.
- **Health and overload are not the same** — Liveness: should the process restart?; Readiness: should it receive more work?; Drain before shutdown; avoid cascading health failures.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#domain-name-system`, `README.md#content-delivery-network`, `README.md#load-balancer`, `README.md#reverse-proxy-web-server`

## 08 · APIs, protocols, and service boundaries

Watch from 00:30:30 (measured).

- **Design the API around the workflow** — Specify resources, identifiers, and error states; Bound payloads, pagination, and expensive filters; Version behavior and schemas deliberately.
- **HTTP idempotency is about effects** — GET should be safe; PUT and DELETE are idempotent by semantics; POST can be made idempotent by an application contract; PATCH is not inherently idempotent.
- **TCP provides a reliable ordered byte stream** — Framing still belongs to the application; Failure and timeout remain possible; Use bounded connection pools and deadlines.
- **UDP trades built-in guarantees for control** — Datagrams may be lost, duplicated, or reordered; Real-time applications may prefer freshness to retransmission; QUIC adds reliability and congestion control over UDP.
- **REST and RPC are interface styles** — REST emphasizes resources and uniform semantics; RPC emphasizes named operations and typed contracts; Both need deadlines, compatibility, and authorization.
- **Start with boundaries, not microservices** — A modular monolith is a legitimate baseline; Split around ownership and independent change; Service discovery and tracing become required operations.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#application-layer`, `README.md#communication`, `README.md#hypertext-transfer-protocol-http`, `README.md#transmission-control-protocol-tcp`, `README.md#user-datagram-protocol-udp`, `README.md#remote-procedure-call-rpc`, `README.md#representational-state-transfer-rest`

## 09 · Relational data and transaction design

Watch from 00:35:18 (measured).

- **Schema follows access patterns and invariants** — Model entities, ownership, and lifecycle; Use constraints for rules the database can enforce; Separate large objects from transactional metadata.
- **An index is an additional maintained data structure** — Match predicates and ordering; Composite key order changes useful access paths; Writes and storage pay for every extra index.
- **Protect an invariant atomically** — Do not check availability and update separately; Use a constraint, lock, or conditional update; Keep transactions short and retry serialization conflicts.
- **Replication scales reads, not every write** — A primary orders writes in a single-leader design; Asynchronous replicas may serve stale data; Failover must respect durability and fencing.
- **Denormalization buys reads with write complexity** — Store a materialized answer for a known query; Choose synchronous or asynchronous maintenance; Provide reconciliation and rebuild paths.
- **Tune from evidence, not historic folklore** — Inspect plans and measure realistic workload; Engine versions change storage and query behavior; Do not blindly repeat old CHAR, NULL, or query-cache rules.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#relational-database-management-system-rdbms`, `README.md#sql-tuning`, `README.md#denormalization`

## 10 · Partitioning and choosing storage

Watch from 00:39:55 (measured).

- **Partition by function or by data** — Federation splits domains such as users and products; Sharding splits records within a domain; Both move joins and transactions across boundaries.
- **Range, hash, and directory partitioning** — Range preserves locality but can create hot ranges; Hash spreads keys but weakens ordered scans; A directory supports placement control and adds metadata.
- **Rebalancing is a live migration** — Copy a snapshot, then catch up changes; Transfer ownership with an explicit epoch; Verify, cut over, and keep a rollback window.
- **Choose storage by operations, not fashion** — Key-value: direct access by key; Document: aggregate-oriented records and indexes; Wide-column: partition-and-clustering-key access.
- **Graph, search, object, and analytical stores** — Graph storage optimizes relationship traversal; Search indexes map terms to documents; Object and analytical stores serve different workload shapes.
- **Exercise: pick a tenant partition key** — One tenant owns 40% of all traffic; Hashing tenant_id does not split that tenant; Use subpartitions while preserving required locality.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#federation`, `README.md#sharding`, `README.md#nosql`, `README.md#sql-or-nosql`

## 11 · Caching without losing correctness

Watch from 00:44:32 (measured).

- **Choose where and what to cache** — Browser, CDN, proxy, database, or application; Cache objects, query results, or rendered responses; Key by every input that changes the answer.
- **Cache-aside is lazy population** — Read cache; on miss read the source; Fill with a bounded lifetime; A fill can race with an update.
- **Write-through and write-behind make different promises** — Write-through coordinates the cache and durable write; Write-behind acknowledges before later persistence; Refresh-ahead trades extra work for lower miss latency.
- **Prevent stampedes and cache avalanches** — Coalesce concurrent loads for the same key; Jitter expirations; refresh hot entries; Bound origin concurrency and allow safe stale data.
- **Eviction, expiration, and invalidation differ** — Eviction manages space; Expiration manages an age policy; Invalidation reacts to a known change.
- **Exercise: decide whether stale is safe** — Product description: bounded stale may be fine; Permission revocation: stale can expose private data; Balance display is not debit authorization.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#cache`, `README.md#when-to-update-the-cache`, `README.md#cache-aside`, `README.md#write-through`, `README.md#write-behind-write-back`, `README.md#refresh-ahead`

## 12 · Queues, logs, and reliable side effects

Watch from 00:48:59 (measured).

- **Separate acceptance from completion** — Return a durable job identifier; Expose pending, running, failed, and completed states; Keep the user’s critical path short.
- **Delivery semantics are not business semantics** — At-most-once can lose work; At-least-once can duplicate work; Exactly-once claims need a carefully bounded scope.
- **The transactional outbox closes a common gap** — Commit business state and an outbox event together; A relay publishes the event and may retry; Consumers still deduplicate.
- **Retries need a budget and a deadline** — Use exponential backoff with jitter; Retry transient, safe operations only; Limit attempts, total time, and concurrency.
- **Order only what must be ordered** — Partition by the entity requiring order; One partition is an ordering and throughput boundary; Use versions to reject stale updates.
- **Exercise: an invoice email was sent twice** — The worker sent, then crashed before acknowledgement; Redelivery is expected, not a broker defect; Persist the delivery intent and use provider idempotency.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#asynchronism`, `README.md#message-queues`, `README.md#task-queues`, `README.md#back-pressure`

## 13 · Distributed primitives and data processing

Watch from 00:53:32 (measured).

- **Consistent hashing reduces movement** — Hash keys and virtual nodes into an ownership space; Adding a node moves a fraction of keys; Replication and hot-key protection are separate choices.
- **A replicated log makes decisions durable** — A leader proposes an ordered sequence; A quorum commits under the protocol’s assumptions; Membership and recovery belong to the safety story.
- **Scatter-gather is parallel work plus a merge** — Send a bounded query to relevant partitions; Merge by a stable global comparator; Define deadlines and partial-result semantics.
- **Map, shuffle, reduce: separate the stages** — Map emits typed keys and values; Shuffle groups equal keys across workers; Reduce aggregates with an explicit operator.
- **Streaming adds time and late data** — Event time differs from processing time; Windows need a lateness and correction policy; Checkpoints bind progress to recoverable state.
- **Exercise: deduplicate, do not discard duplicates** — Input: A, A, B; Unique output should be A, B; Emitting only frequency-one keys incorrectly returns B.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#under-development`, `README.md#real-world-architectures`, `solutions/system_design/sales_rank/sales_rank_mapreduce.py`, `solutions/system_design/web_crawler/web_crawler_mapreduce.py`

## 14 · Security, privacy, and abuse resistance

Watch from 00:58:15 (measured).

- **Threat-model the request path** — Identify assets and trust boundaries; Authenticate identity; authorize the operation; Recheck object- and tenant-level permissions.
- **Encryption needs a key lifecycle** — Encrypt in transit and at rest; Scope, rotate, revoke, and audit keys; Keep secrets out of source, URLs, and application logs.
- **Validate at the right boundary** — Parameterized queries prevent SQL injection; Context-aware output encoding prevents XSS; Untrusted fetch URLs create SSRF risk.
- **Privacy is a data-lifecycle requirement** — Collect the minimum and define retention; Propagate deletion to projections and caches; Backups need an explicit deletion and restoration policy.
- **Rate limiting is a product and safety policy** — Token bucket controls bursts and sustained rate; Choose identity and key scope carefully; Global precision costs coordination.
- **Exercise: a bank password hash cannot log in** — One-way hashing verifies a supplied password; It cannot recover a password for a third-party login; Prefer delegated access with scoped revocable tokens.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#security`, `solutions/system_design/mint/README.md#use-case-user-connects-to-a-financial-account`

## 15 · Operate, observe, and evolve the system

Watch from 01:03:11 (measured).

- **Observe user outcomes and resource saturation** — SLIs: success, latency, and freshness; Metrics reveal trends; traces reveal paths; Structured logs explain events without leaking secrets.
- **Alert on actionable risk** — Use error-budget burn and symptom-based alerts; Choose an owner and a response; Test the runbook during a controlled exercise.
- **Deployments and schema changes are distributed events** — Use canaries, health gates, and rollback criteria; Expand, migrate, then contract schemas; Old and new code coexist during rollout.
- **Autoscaling cannot outrun every burst** — Scale on the actual bottleneck signal; Include startup, warm-up, and quota delays; Keep a safe minimum and provider limits in view.
- **Cost is part of the architecture** — Compute, storage, requests, egress, and operations; Measure unit cost per useful action; Compare managed-service cost with total ownership.
- **Exercise: design the safe migration** — Copy with a consistent boundary; Capture changes and verify parity; Cut over by cohort, observe, and preserve rollback.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#sql-tuning`, `solutions/system_design/scaling_aws/README.md#add-autoscaling`, `README.md#company-engineering-blogs`

## 16 · Case study · Pastebin and short links

Watch from 01:07:48 (measured).

- **Define creation, reads, expiration, and analytics** — Anonymous text pastes with optional expiration; 10 million writes and 100 million reads per month; Analytics can be asynchronous; reads must be fast.
- **Separate the mapping from the content** — Metadata: id, object key, created_at, expires_at; Object storage holds large paste bodies; A small deployment may store small text inline.
- **Choose an identifier strategy deliberately** — Sequence + Base62: compact but enumerable; Random identifier + unique constraint + retry; Hash truncation has a collision probability.
- **Make creation recoverable across two stores** — Validate and reserve the operation identity; Write content, then publish committed metadata; Clean orphaned content and deduplicate client retries.
- **Enforce expiration on the read path** — Lookup must check expires_at, even before cleanup; Cache TTL cannot exceed remaining lifetime; Deletion policy includes CDN and object versions.
- **Scale the observed bottleneck** — Cache popular mappings and immutable content; Queue analytics outside the read transaction; Partition only when capacity or operations require it.
- **Interview drill: a viral malicious paste** — Preserve service under a single hot key; Apply abuse review and a fast revocation path; Explain cache purge and auditability.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/pastebin/README.md`, `solutions/system_design/pastebin/pastebin.py`

## 17 · Case study · Timeline, fanout, and search

Watch from 01:13:13 (measured).

- **Separate the author timeline from the home feed** — Author timeline: posts by one user; Home feed: posts from followed accounts; Search is another projection with its own freshness.
- **Commit the post before deriving everything else** — Authoritative post store + outbox; Object storage and CDN for media; Independent consumers build feeds, search, and notifications.
- **Fanout-on-write buys fast reads** — Maintain bounded inboxes of post identifiers; Write cost grows with recipient count; Cold or inactive users may be rebuilt lazily.
- **Use a hybrid for celebrity accounts** — Push ordinary authors into recipient inboxes; Pull high-fanout authors at read time; Merge and rank with a stable cursor.
- **Hydration and search have separate bottlenecks** — Batch post and author lookups; Search uses an inverted index and scatter-gather; Bound fanout, result size, and freshness lag.
- **Privacy changes every projection** — A follow graph is not sufficient authorization; Filter blocked, deleted, and private content at serving; Propagate tombstones and rebuild safely.
- **Interview drill: the fanout backlog spikes** — One celebrity post should not starve ordinary traffic; Chunk work and isolate queues or tenants; Serve a bounded fallback; expose freshness honestly.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/twitter/README.md`

## 18 · Case study · A responsible web crawler

Watch from 01:18:30 (measured).

- **Separate crawling from query serving** — Frontier → fetch → parse → store → index; Search reads an index, not the live web; Freshness and politeness constrain throughput.
- **The frontier is a scheduler, not just a list** — Partition by host for politeness; Track priority, next_fetch_at, and lease state; Recover leased work after worker failure.
- **Deduplicate URLs and content separately** — Normalize URLs without destroying semantics; Emit every distinct URL once, even if seen many times; Use signatures or similarity for duplicate content.
- **Fetch safely and store a reproducible record** — Resolve and validate destinations across redirects; Isolate the fetcher from private networks; Store fetch status, time, content hash, and object reference.
- **Build the index asynchronously** — Parse title, text, and outgoing links; Emit term → document postings; Publish versioned document and index updates.
- **Estimate bandwidth before adding workers** — 4 billion × 500 KB / 30 days ≈ 772 MB/s; That is about 6.2 Gbit/s of payload; Recrawl rates should follow change and value.
- **Interview drill: escape the infinite calendar** — Bound depth, patterns, redirects, and per-host work; Detect duplicate or low-value expansions; Keep fairness and recrawl freshness intact.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/web_crawler/README.md`, `solutions/system_design/web_crawler/web_crawler_snippets.py`, `solutions/system_design/web_crawler/web_crawler_mapreduce.py`

## 19 · Case study · Financial aggregation

Watch from 01:24:04 (estimated).

- **Scope aggregation, not money movement** — Link accounts; import and categorize transactions; Compute monthly spending and budget notifications; Provider data is delayed and can change.
- **Link accounts through delegated authorization** — Use a supported bank or aggregation-provider flow; Encrypt scoped, revocable access tokens; Never confuse password hashing with recoverable credentials.
- **Schedule imports with provider limits in mind** — Jitter periodic refreshes and prioritize active accounts; Use per-provider concurrency and rate budgets; Track cursor, last_success, and retry state.
- **Import idempotently and reconcile changes** — Key by provider account and stable transaction identity; Version pending, posted, corrected, and removed records; Use exact decimal or integer minor units with currency.
- **Keep user overrides distinct from defaults** — Default merchant category is a suggestion; Manual override belongs to the user and transaction; A refresh must not silently erase an override.
- **Materialize spending and deduplicate alerts** — Aggregate by user, month, category, and currency; Support replay, corrections, and month boundaries; Persist notification intent for each threshold crossing.
- **Interview drill: the imported balance is wrong** — Separate provider truth from derived summaries; Trace provenance and replay deterministic imports; Tell users when data is stale or under reconciliation.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/mint/README.md`, `solutions/system_design/mint/mint_mapreduce.py`, `solutions/system_design/mint/mint_snippets.py`

## 20 · Case study · The social graph

Watch from 01:29:14 (estimated).

- **Model adjacency, not an unexplained edge count** — 100 million users × 50 neighbors = 5 billion adjacency entries; An undirected friendship is normally stored twice; Shortest-path correctness depends on graph semantics.
- **Breadth-first search gives shortest unweighted paths** — Visit level by level; Keep a per-query visited set and predecessor map; Reconstruct the result from destination to source.
- **Shard people and batch frontier lookups** — Route user_id to an adjacency owner; Group each BFS frontier by shard; Retrieve neighbor lists in bounded batches.
- **Bidirectional search can reduce exploration** — Search from both endpoints when graph semantics permit; Expand the smaller frontier with level discipline; Join predecessor trees at a valid meeting point.
- **Bound work and protect relationship privacy** — Limit hops, nodes, bytes, and wall-clock time; Distinguish not found from budget exhausted; Authorize every relationship exposed by a path.
- **Interview drill: one user is a giant hub** — Average degree hides worst-case fanout; Use degree-aware storage and query budgets; Preserve shortest-path semantics when approximating.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/social_graph/README.md`, `solutions/system_design/social_graph/social_graph_snippets.py`

## 21 · Case study · A distributed query cache

Watch from 01:33:31 (estimated).

- **Cache the expensive repeated query** — 10 billion queries per month ≈ 3,858 queries/s; Working-set size matters more than total query history; A miss must not overwhelm search.
- **LRU combines a map with a linked list** — Map: key → node lookup; Doubly linked list: recency order; Get and set move the node to the front.
- **Expiration is independent of recency** — LRU controls memory pressure; TTL controls a freshness bound; Version changes can invalidate a whole query family.
- **Choose cluster placement consciously** — Independent local caches duplicate popular data; Full replication wastes aggregate capacity; Sharding plus selective replication balances both.
- **Coalesce fills and define failure behavior** — One in-flight origin request per key and scope; Time-bound fills; never poison the cache with errors; Choose stale, bypass, or reject according to the contract.
- **Interview drill: normalize without leaking results** — Two users type the same query; Their access scopes differ; A shared query-only key is a confidentiality bug.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/query_cache/README.md`, `solutions/system_design/query_cache/query_cache_snippets.py`, `solutions/object_oriented_design/lru_cache/lru_cache.ipynb`

## 22 · Case study · Sales rank and rolling top-k

Watch from 01:37:45 (estimated).

- **Define what “popular” actually means** — Rank products per category over the past week; Source example refreshes hourly; Quantity, revenue, refunds, and ties need definitions.
- **Capture durable sales facts** — Use stable sale identities and numeric quantities; Keep the authoritative transaction history; Publish events without an unsafe dual write.
- **Batch pipeline: aggregate, then rank** — Map (category, product) → quantity; Reduce numeric totals for the window; Sort descending with a deterministic tie breaker.
- **Incremental windows need expiry and correction** — Seven days can be represented by 168 hourly buckets; Add new contributions and remove expired ones; Late events can revise an already published result.
- **Publish one coherent ranking generation** — Build a new version off the serving path; Atomically switch the category’s active pointer; Cache immutable versioned pages.
- **Local top-k is not always globally sufficient** — Aggregate each product’s full score first; A product can be second on every raw-data shard; Merge only summaries that preserve the needed information.
- **Interview drill: an hourly refresh is incomplete** — Do not mix generations or silently zero missing shards; Serve the previous valid result with freshness metadata; Repair and replay without double-counting.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/sales_rank/README.md`, `solutions/system_design/sales_rank/sales_rank_mapreduce.py`

## 23 · Case study · Scale from one user to millions

Watch from 01:42:36 (estimated).

- **Start with a small observable system** — One application and one relational database can be right; Measure demand rather than user-count milestones; Use managed services when they reduce total risk.
- **Separate independently constrained resources** — Move media and static assets to object storage; Separate application and database capacity; Keep the database off the public request boundary.
- **Remove the application single point of failure** — Load-balance multiple stateless replicas; Spread across appropriate failure domains; Drain requests and preserve session semantics.
- **Relieve reads before distributing every write** — Tune indexes and database caching first; Cache repeated reads with a freshness contract; Use replicas for reads that tolerate their consistency.
- **Add asynchronous and specialized workloads** — Queues isolate thumbnails, emails, and reports; Separate transactional and analytical access; Use bounded autoscaling with end-to-end limits.
- **Partition when a clear limit demands it** — Pick ownership and migration before adding shards; Design hot-key and cross-shard operation behavior; Multi-region writes require another explicit contract.
- **Interview drill: remove unnecessary boxes** — What requirement does each component satisfy?; What breaks if it is removed?; What new failure did adding it create?.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/system_design/scaling_aws/README.md`

## 24 · Extension · Messaging and notifications

Watch from 01:47:28 (estimated).

- **A chat system has multiple promises** — Accept a message durably; Deliver to online and offline devices; Define order, receipts, and retention separately.
- **Persist before acknowledging acceptance** — Client-generated request identity prevents duplicates; Server assigns a conversation sequence; Reconnect with a durable cursor.
- **Presence is a lease, not an eternal fact** — Heartbeats renew an expiring session record; Disconnect detection is delayed and approximate; Large reconnect waves need admission control.
- **Group fanout changes with group size** — Small groups can fan out to device inboxes; Large groups may pull from a shared conversation log; Membership and encryption keys have lifecycle rules.
- **Notifications are a preference-aware pipeline** — Persist intent, then select channels; Apply consent, quiet hours, suppression, and priority; Provider acceptance is not user receipt.
- **Drill: recover a missed-message report** — Check acceptance, durable storage, routing, and device cursor; Replay from the log, not the connection process; Repair order without duplicate display.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`, `solutions/object_oriented_design/online_chat/online_chat.ipynb`

## 25 · Extension · File sync, photos, and video

Watch from 01:51:30 (estimated).

- **Separate metadata from large-object transfer** — Control plane: ownership, versions, and permissions; Data plane: resumable object transfer; Publish only validated completed objects.
- **File sync is version reconciliation** — Track a change log and per-client cursor; Use conditional writes against a known version; Concurrent edits require a conflict policy.
- **Chunking trades reuse against complexity** — Fixed or content-defined chunks enable partial transfer; Hash content for integrity and deduplication; Scope deduplication to avoid information leakage.
- **Media processing is an asynchronous DAG** — Validate → scan → transcode → package → publish; Use immutable rendition identifiers; Retry each stage idempotently and quarantine failures.
- **Video delivery is a bandwidth problem too** — Store an encoding ladder for supported clients; Deliver segments through a CDN; Estimate watch time × bitrate, not only upload volume.
- **Drill: delete a shared private file** — Revoke future access and invalidate visible metadata; Handle shared references and retained versions; Explain signed-URL and offline-copy limitations.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`, `README.md#content-delivery-network`

## 26 · Extension · Payments, reservations, and exchanges

Watch from 01:55:45 (estimated).

- **Separate the ledger from a payment workflow** — A ledger records authoritative balanced facts; A workflow coordinates external uncertain outcomes; Use explicit pending, settled, and failed states.
- **Idempotency keys need a durable contract** — Scope key to caller and operation; Bind it to a request fingerprint and stored result; Reject mismatched reuse; retain through the retry window.
- **A transfer must preserve the accounting invariant** — Represent money exactly and include currency; Commit balanced entries atomically; Do not independently update two cached balances.
- **Reservations separate a hold from a purchase** — Allocate a scarce resource with an atomic condition; Holds have a version, owner, and expiry policy; Payment and hold expiry can race.
- **Sagas coordinate long-running business state** — Each step commits locally and records progress; Compensation is a new business operation; Timeouts require reconciliation, not blind reversal.
- **An exchange prioritizes deterministic ordering** — Partition matching by instrument when semantics allow; One sequenced order stream drives a state machine; Journal and replay before optimizing microseconds.
- **Drill: the provider timed out after capture** — Do not label uncertainty as failure; Query or reconcile using the stable operation identity; Keep users informed with a durable pending state.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`, `README.md#consistency-patterns`

## 27 · Extension · Search, recommendations, and trends

Watch from 02:00:40 (estimated).

- **Search is ingestion plus query execution** — Documents → parsing → inverted index; Query → candidates → rank → hydrate; Relevance and freshness are separate objectives.
- **Autocomplete optimizes prefix retrieval** — Trie, finite-state structure, or prefix-indexed candidates; Bound top suggestions per prefix; Apply safety, locale, and update policies.
- **Recommendations split candidate generation and ranking** — Generate a broad but bounded candidate set; Rank with current features and policy constraints; Evaluate offline quality and online outcomes.
- **Trends measure change, not just cumulative popularity** — Choose a window and a baseline; Deduplicate events and handle bots; Publish approximate results with known error.
- **A durable key-value engine has internal trade-offs** — WAL protects accepted writes; LSM structures trade write efficiency for compaction; Bloom filters can skip some absent-key lookups.
- **Drill: the new model is fast but harmful** — Measure relevance, safety, and business outcomes; Version features and models together; Canary, observe, and support rollback.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`, `README.md#real-world-architectures`

## 28 · Extension · Collaborative documents

Watch from 02:04:52 (estimated).

- **Define collaboration semantics first** — Concurrent edits and offline work are different requirements; Convergence is not the same as preserving intent; Specify rich text, comments, permissions, and history.
- **A sequencer provides one ordered history** — Authorize and validate operations; Assign document-local sequence numbers; Persist operations and periodic snapshots.
- **Operational transformation needs rigorous rules** — Transform an operation against concurrent accepted edits; Preserve a documented convergence property; Test many interleavings, not just one demo.
- **CRDTs encode mergeable concurrent state** — Use stable identifiers and deterministic merge rules; Convergence depends on the data type and assumptions; Metadata growth and garbage collection still matter.
- **Snapshots and compaction must respect offline clients** — Retain a replayable boundary; Map old operation identities or require resynchronization; Do not compact away information still needed for merge.
- **Drill: revoke an offline collaborator** — Reject unauthorized future operations; Do not trust an old cached permission; Explain already downloaded content and local edits.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`

## 29 · Extension · Location, games, and memory reclamation

Watch from 02:09:09 (estimated).

- **Nearby search starts with a spatial index** — Partition space using cells or a hierarchical index; Query neighboring cells, then filter exact distance; Cell boundaries and dense hotspots need care.
- **Assignment is a reservation problem** — Discovery can be approximate and stale; Accepting an assignment needs atomic ownership; Expire offers and reject stale acceptance versions.
- **Real-time games distinguish inputs from state** — An authoritative server validates important actions; Client prediction improves responsiveness; Snapshots and interpolation hide some network delay.
- **An asynchronous card game needs less machinery** — Persist turns and validate the game state machine; Use deterministic randomness controls appropriate to risk; Reconnect by replaying a durable versioned state.
- **Garbage collection is a reachability problem** — Trace live objects from roots or count references; Cycles complicate pure reference counting; Distributed reclamation adds partitions and stale knowledge.
- **Drill: apply the same framework to an unfamiliar domain** — Find the invariant and ownership boundary; Separate stale discovery from authoritative decisions; Choose a repair path for uncertainty.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#additional-system-design-interview-questions`, `README.md#communication`

## 30 · Object design · Data structures that survive edge cases

Watch from 02:13:24 (estimated).

- **A hash map needs a collision policy** — Bucket by a stable hash; Chaining or probing resolves collisions; Expected O(1) assumes controlled load and hashing.
- **Complete the LRU invariants** — Every map entry appears once in the list; Head is newest; tail is oldest; Size never exceeds nonnegative capacity.
- **A local token bucket is a small state machine** — Refill = elapsed time × rate, capped at capacity; Spend atomically within the ownership boundary; Use a monotonic clock and reject invalid inputs.
- **Identifiers encode assumptions** — Base62 is reversible encoding, not encryption; Time-based IDs need clock and worker rules; Random IDs still need collision handling.
- **Keep algorithm state local to the request** — BFS visited and predecessor maps are per search; Inject clocks and dependencies for testability; Separate pure decisions from external effects.
- **Test properties and failure boundaries** — Examples prove cases; properties explore families; Compare optimized code with a simple oracle; Test retries, missing keys, zero capacity, and reordering.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/object_oriented_design/hash_table/hash_map.ipynb`, `solutions/object_oriented_design/lru_cache/lru_cache.ipynb`, `solutions/object_oriented_design/hash_table/hash_map.py`, `solutions/object_oriented_design/lru_cache/lru_cache.py`

## 31 · Object design · Model behavior and lifecycle

Watch from 02:17:39 (estimated).

- **Call center: route capability and state** — Call: queued → assigned → completed or escalated; Employee has capability and at most one active call; Completion releases ownership and dispatches queued work.
- **Deck of cards: separate rank from game score** — A card has stable identity, suit, and rank; A hand’s score depends on game rules; Shuffle and dealing preserve uniqueness and count.
- **Parking lot: allocate a compatible contiguous set** — Motorcycle, car, and bus have different fit rules; A bus needs five consecutive large spots in one row; Reservation and release must be atomic as a set.
- **Online chat: enforce membership and request transitions** — Friend request: pending → accepted or rejected; Conversation membership controls posting and history; Identity belongs to the message as well as its display text.
- **Circular array: define the abstraction first** — Logical index maps to physical index with an offset; Validate length and normalize rotation; Mutation and iteration must use the same mapping.
- **Drill: design around a change request** — Add a scoring rule, routing policy, or vehicle type; Change one responsibility without rewriting all clients; Show invariants and tests, not only class names.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `solutions/object_oriented_design/call_center/call_center.ipynb`, `solutions/object_oriented_design/deck_of_cards/deck_of_cards.ipynb`, `solutions/object_oriented_design/parking_lot/parking_lot.ipynb`, `solutions/object_oriented_design/online_chat/online_chat.ipynb`, `README.md#object-oriented-design-interview-questions-with-solutions`

## 32 · Mock interview · A high-demand ticket sale

Watch from 02:21:54 (estimated).

- **Minute 0–5: establish the contract** — Browse an event, hold a seat, pay, and confirm; Never sell one seat twice; Queueing is acceptable; a paid-but-unconfirmed state needs recovery.
- **Minute 5–10: estimate and isolate the hot path** — Assume 100,000 browse RPS and 2,000 purchase attempts/s; Cache event pages separately from seat authority; One event may dominate the entire load.
- **Minute 10–20: draw the baseline and APIs** — GET event and seat-map projection; POST hold with idempotency identity; POST checkout; GET order status.
- **Minute 20–30: prove the critical transition** — Validate hold owner, version, and current state; Commit seat confirmation and order state atomically; Coordinate payment through durable idempotent events.
- **Minute 30–40: overload and failure decisions** — Admit only sustainable allocation traffic; Protect database and provider concurrency; A degraded browse path must not bypass purchase correctness.
- **Minute 40–45: summarize the argument** — Invariant: one confirmation per seat; Trade-off: queueing and pending states buy correctness; Next steps: load test, failover drill, and reconciliation audit.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#how-to-approach-a-system-design-interview-question`, `README.md#additional-system-design-interview-questions`

## 33 · A practice system that keeps improving

Watch from 02:26:14 (estimated).

- **Use breadth first, then deliberate depth** — Short timeline: method and core trade-offs; Medium timeline: eight cases and targeted deep dives; Long timeline: implementation, failure drills, and primary sources.
- **Practice active recall, not passive familiarity** — Explain a mechanism without looking; Draw a design before comparing solutions; Use the 56 source flashcards and your own counterexamples.
- **Score the reasoning, not the box count** — Scope and invariants; Evidence, access paths, and trade-offs; Failure recovery, security, and communication.
- **Learn from real architectures carefully** — Look for the constraint that caused the mechanism; Read the date, assumptions, and failure history; Do not treat one company’s design as a universal template.
- **The reusable design checklist** — Contract → estimates → baseline → deep dive; Scale → failure → security → operations; Summarize guarantees, costs, and open questions.

**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.

**Sources:** `README.md#study-guide`, `README.md#anki-flashcards`, `README.md#company-architectures`, `README.md#company-engineering-blogs`, `CONTRIBUTING.md`, `TRANSLATIONS.md`, `LICENSE.txt`
