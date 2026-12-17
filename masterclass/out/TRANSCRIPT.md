# System Design Masterclass — transcript and study companion

Generated from the same timeline that renders the film. Timestamps match the MP4 exactly.

Runtime 14m 58s · 119 beats · 13 acts · 1920×1080 @ 30 fps

## ACT 00 · COLD OPEN

_00:00 · 4 beats · musical key D minor_

### 00:00 — Design systems that survive success.

`00 · COLD OPEN`

A definitive field guide to large-scale system design — and to the interview that asks for it.


### 00:07 — One film, the whole discipline

`WHAT THIS FILM INSTALLS`

- A repeatable loop: clarify → estimate → sketch → stress → close
- The primitives: load balancing, caching, replication, sharding, queues
- The trade-offs: consistency, availability, latency, durability, cost
- Ten worked designs, the object-design round, and the interview playbook

> **Takeaway** — Reason from requirements; memorize only the numbers that change decisions.

### 00:15 — The loop behind every design in this film

`00 · COLD OPEN`

Six steps. Use them whether the prompt is a URL shortener or a global payments ledger.

- **Clarify**: Users, journeys, invariants, out of scope.
- **Estimate**: QPS, bytes, growth, latency budget.
- **Sketch**: One end-to-end read and write path.
- **Deep dive**: The riskiest component, in detail.
- **Stress**: Failure, skew, hot keys, region loss.
- **Close**: Trade-offs, evidence, next step at 10×.

> **Takeaway** — A design is a chain of justified decisions, not a diagram of products.

### 00:24 — What “large-scale” actually measures

`DIMENSIONS OF SCALE`

- **QPS** — Arrival rate (average × burst factor)
- **TB/day** — Data growth (writes × bytes × retention)
- **p99** — Tail latency (what users actually feel)
- **RPO** — Tolerated loss (the durability contract)

> **Takeaway** — Scale is four numbers, not one. Interviewers want to see you separate them.

## ACT 01 · THE INTERVIEW

_00:31 · 10 beats · musical key D minor_

### 00:31 — An interview is a design review, not a quiz

`01 · THE INTERVIEW`

- The interviewer is testing how you reason with incomplete information
- Narrate assumptions, expose alternatives, invite correction early
- A polished diagram is evidence — the reasoning behind it is the answer
- Optimize for a coherent chain of decisions under a fixed clock

> **Takeaway** — Make your thinking observable; never silently invent a giant solution.

### 00:39 — The 45-minute clock

`TIME MANAGEMENT`

- **0–5**: Scope, users, invariants, SLOs.
- **5–10**: Estimate QPS, storage, latency.
- **10–18**: API, data model, sketch.
- **18–33**: Two deep dives on the risk.
- **33–40**: Failure, scale, security.
- **40–45**: Trade-offs and recap.

> **Takeaway** — Protect the last fifteen minutes: that is where seniority is visible.

### 00:47 — Define the product before the platform

`01 · THE INTERVIEW`

- Name two or three user journeys and one core success metric
- Separate must-have behavior from explicit out-of-scope features
- Ask about read/write ratio, fanout, freshness, retention, geography
- Turn vague words — fast, global, reliable — into measurable targets

> **Takeaway** — A design without a workload is just a collection of technologies.

### 00:54 — Functional scope vs quality attributes

`REQUIREMENTS`

- **Functional**: Create, read, update, search, delete; Who can see what; Notifications and side effects; The two journeys that matter most
- **Quality attributes**: p99 latency and throughput; Availability and durability; Freshness and consistency; Retention, privacy, cost
- **Constraints**: Budget and team size; Regions and data residency; Compliance and audit; Legacy systems and launch date

> **Takeaway** — Use cases set behavior; quality attributes decide the architecture.

### 01:02 — Five questions that change the architecture

`01 · THE INTERVIEW`

- What is the largest fanout — a celebrity, a tenant, a file?
- Is the workload read-heavy, write-heavy, or bursty?
- How stale may a read be, and for how long?
- Which numbers must never be wrong — money, inventory, permissions?
- What must survive a zone loss, and what is the error budget?

> **Takeaway** — Ask about skew and failure, not only the average.

### 01:10 — Trace one request end to end

`THE FIRST SKETCH`

Client → edge → load balancer → stateless API → cache → durable store, with async work off the critical path.


> **Takeaway** — Draw the simplest path that satisfies the requirements, then evolve it.

### 01:19 — Pick the deep dive from your riskiest assumption

`01 · THE INTERVIEW`

- Hot partition? Explain key choice, distribution, and rebalancing
- Tail latency? Explain fanout, deadlines, caching, and concurrency
- Write contention? Explain quorums, transactions, or partitioning
- Huge payloads? Explain chunking, signed URLs, and resumability
- Global correctness? Explain ownership, lag, and conflict resolution

> **Takeaway** — A deep dive earns trust when it follows directly from the workload.

### 01:27 — Put the decision log on the board

`COMMUNICATION`


```design log
REQUIREMENT  p99 read < 200 ms · 99.95% availability

CHOICE       cache-aside + read replicas
TRADE-OFF    staleness up to 2 s during replication lag
RISK         cache stampede on key expiry
MITIGATION   request coalescing + TTL jitter
EVIDENCE     p99 dashboard · hit ratio · replica lag alarm
```

> **Takeaway** — Written trade-offs are how you survive follow-up questions.

### 01:35 — What interviewers actually score

`01 · THE INTERVIEW`


| Dimension | Strong signal | Weak signal |
| --- | --- | --- |
| Requirements | Quantified, prioritized | Skipped entirely |
| Structure | Clear, staged reasoning | Random box drawing |
| Depth | One component opened up | Buzzwords everywhere |
| Trade-offs | Alternatives with costs | One true way |
| Operations | Metrics, alerts, rollback | Design ends at deploy |

> **Takeaway** — Every dimension rewards the same habit: justify, then check.

### 01:43 — Close like an engineer

`01 · THE INTERVIEW`

- Restate the target and the architecture in one minute
- Name the main trade-off and the most likely bottleneck
- Describe the first dashboard, load test, and failure drill
- Offer the next step when traffic grows by 10×

> **Takeaway** — A design is not complete until you can explain how you know it works.

## ACT 02 · ESTIMATION

_01:50 · 10 beats · musical key A minor_

### 01:50 — Estimate to make decisions

`02 · ESTIMATION`

- Estimates choose components: cache, replica, shard, queue
- Round to one significant digit; precision hides assumptions
- Say the numbers out loud so the interviewer can correct them
- If an estimate sits near a limit, say you would benchmark

> **Takeaway** — Order-of-magnitude arithmetic beats false precision every time.

### 01:56 — Four constants carry most estimates

`MEMORIZE THESE`

- **86,400** — Seconds per day (daily ÷ 86.4k = rps)
- **31.5M** — Seconds per year (retention math)
- **2²⁰** — ≈ 1 million (2³⁰ ≈ 1 billion)
- **~150 ms** — Cross-continent RTT (same-DC ≈ 0.5 ms)

> **Takeaway** — Memorize the ratios; verify the digits on the hardware you will run.

### 02:04 — A napkin that drives decisions

`BACK OF THE ENVELOPE`


```capacity
DAU              10,000,000
actions/day      × 20          → 200M reads/day
reads/s          200M ÷ 86,400 → 2,315 rps
peak (×5)                       → ~11,575 rps
payload          2 KB          → ~185 Mbps egress at peak
storage          2M writes × 1 KB × 3 replicas ≈ 6 GB/day
year one         ≈ 2.2 TB logical, before indexes
```

> **Takeaway** — If an estimate does not change a design choice, it was decoration.

### 02:12 — URL shortener: what the numbers say

`WORKED EXAMPLE`


> **Takeaway** — Read-heavy traffic plus 85% cacheability makes the cache the design.

### 02:20 — Latency numbers are ratios

`02 · ESTIMATION`

- L1 cache ~1 ns; main memory ~100 ns; SSD read ~100 µs
- Same-datacenter round trip ~0.5 ms; cross-continent ~150 ms
- Disk seeks and cross-region calls dominate most budgets
- The ratio survives hardware changes; the digits do not

> **Takeaway** — Spend latency where users feel it; batch everywhere else.

### 02:27 — Little's law and the tail

`02 · ESTIMATION`

- L = λ × W: in-flight work = arrival rate × time in system
- 10,000 rps at 200 ms means about 2,000 requests in flight
- Fanout multiplies tails: one slow dependency slows the request
- Bound concurrency, set deadlines, and hedge only where it pays

> **Takeaway** — Throughput collapses near saturation; queueing delay is non-linear.

### 02:34 — Scale the constraint, not every box

`FIND THE BOTTLENECK`


> **Takeaway** — Adding app servers to a database bottleneck only increases the queue.

### 02:42 — Vertical vs horizontal scaling

`02 · ESTIMATION`

- **Vertical (scale up)**: Simplest: bigger machine; No code change; Hard ceiling and price cliff; Single point of failure
- **Horizontal (scale out)**: Partition the workload; Fault isolation improves; Needs statelessness or sharding; Coordination and skew appear

> **Takeaway** — Start vertical, plan horizontal: statelessness and partition keys early.

### 02:49 — Headroom is a feature

`02 · ESTIMATION`

- Run steady-state near 50–60% so bursts and failover have room
- Size for N+1: one zone or one node must be expendable
- Load test at 2× peak and at peak with a dependency degraded
- Cost per request belongs in the design review

> **Takeaway** — Capacity plans that assume no failures are capacity plans that fail.

### 02:56 — Rough is fine. Unexplained is not.

`02 · ESTIMATION`

Say the assumption, show the arithmetic, then name the decision it unlocks.


## ACT 03 · SCALING & EDGE

_03:01 · 11 beats · musical key B♭ major_

### 03:01 — Scale is a property of shape, not size.

`03 · SCALING & EDGE`

The same throughput can be centralized, partitioned, or fan-out — and each shape fails differently.


### 03:07 — Any server can serve any request

`THE STATELESS TIER`

Push session state into a shared store so the load balancer can route anywhere, including away from a failing node.


> **Takeaway** — Statelessness is what turns servers into replaceable capacity.

### 03:15 — L4 vs L7 load balancing

`03 · SCALING & EDGE`

- **Layer 4**: Routes TCP/UDP flows; Fast, protocol-agnostic; No path or header insight; Great for raw throughput
- **Layer 7**: Routes by path, header, cookie; Retries, canaries, auth offload; More CPU per request; Great for product routing

> **Takeaway** — Terminate TLS and route by path at L7; keep bulk transport at L4.

### 03:22 — Spend a cache before you spend a query

`THE READ PATH`

Each layer removes work: edge, service cache, then the database. Each layer also adds a staleness contract.


> **Takeaway** — Caching is a latency strategy and a staleness negotiation.

### 03:30 — Cache patterns and their failure modes

`03 · SCALING & EDGE`

- Cache-aside: simple, app-managed, prone to stampedes
- Write-through: consistent writes, slower write path
- Write-behind: fast writes, risk of lost buffered data
- Refresh-ahead: hides expiry latency, wastes work on cold keys
- Always add TTL jitter, request coalescing, and a bypass switch

> **Takeaway** — Every cache is a bet about reuse; size the bet and cap the damage.

### 03:38 — CDN pull vs push

`CONTENT DELIVERY`

- **Pull**: First request fills the edge; Origin sees cold-start traffic; Simple for long-tail content; Tune TTLs and revalidation
- **Push**: Pre-warm known releases; Predictable launch latency; Storage and invalidation cost; Great for media and bundles

> **Takeaway** — Pull for the long tail, push for launches, purge for correctness.

### 03:44 — DNS and global traffic management

`03 · SCALING & EDGE`

- Geo and latency routing steer users to the nearest healthy region
- TTL is a trade-off between agility and query volume
- Anycast absorbs floods and shortens paths
- DNS failover is coarse: pair it with health checks and drains

> **Takeaway** — DNS decides where a user goes before your code ever runs.

### 03:51 — Queues turn a crowd into a schedule

`ABSORB THE SPIKE`


> **Takeaway** — Queue to decouple arrival from capacity, never to hide overload.

### 03:59 — Autoscaling has a cold-start tax

`03 · SCALING & EDGE`

- CPU metrics lag demand by minutes; scale on queue depth and RPS too
- Pre-warm pools and keep a floor large enough for failover
- Scale-in slowly; aggressive removal causes oscillation
- Budget for the startup path: JIT, connections, caches

> **Takeaway** — Elasticity helps only if a new node is useful within the spike.

### 04:06 — Session state: pick your poison

`03 · SCALING & EDGE`

- Sticky sessions: cheap, fragile during failure and deploys
- Shared session store: consistent, adds a dependency on every request
- Signed tokens: stateless and fast, painful to revoke
- Choose by revocation needs, not by fashion

> **Takeaway** — Session strategy is a revocation and failure question.

### 04:12 — Edge compute: move code, not data

`03 · SCALING & EDGE`

- Run stateless logic close to users; keep durable state in regions
- Edge caches are per-pop, so invalidation is approximate
- Cold starts and runtime limits shape what belongs there
- Great for auth, personalization, rewrites, and A/B splits

> **Takeaway** — Push computation to the edge; never push the source of truth there.

## ACT 04 · DATA AT SCALE

_04:19 · 13 beats · musical key E minor_

### 04:19 — Data outlives every service you write.

`04 · DATA AT SCALE`

Schemas, partition keys, and replication choices are the decisions that are expensive to reverse.


### 04:25 — Start from the access pattern

`04 · DATA AT SCALE`

- List entities, relationships, and who owns each record
- Name the uniqueness rules and the transaction boundaries
- Write the hottest queries with filters and sort order
- Estimate record size, read amplification, and write rate

> **Takeaway** — The query shapes the schema; the schema shapes the scale limit.

### 04:32 — SQL vs NoSQL by workload

`STORAGE FAMILIES`


| Workload | Default | Reason |
| --- | --- | --- |
| Money, inventory, identity | Relational + ACID | Constraints and multi-row atomicity |
| Session, counters, hot lookups | Key-value + TTL | Predictable single-key latency |
| Evolving documents | Document store | Aggregate-shaped reads and writes |
| Time-series, huge ingest | Wide-column / TSDB | Partition + range scans, compaction |
| Relationships and traversal | Graph or adjacency table | Join explosion avoided |
| Search and ranking | Inverted index | Relevance and faceting |

> **Takeaway** — Polyglot persistence is fine; polyglot transactions are not.

### 04:41 — ACID and isolation, precisely

`04 · DATA AT SCALE`

- Atomicity is all-or-nothing; durability is survive-the-crash
- Read committed still allows non-repeatable reads
- Snapshot isolation allows write skew — enforce invariants explicitly
- Serializable costs retries; measure conflict rate before choosing

> **Takeaway** — Name the anomaly you must prevent, then pick the weakest isolation that does.

### 04:49 — One writer, many readers

`REPLICATION`

A single primary gives writes a total order. Replicas scale reads and survive failure — but they lag.


> **Takeaway** — Read replicas scale reads; they never scale writes.

### 04:57 — Replication lag is a product decision

`04 · DATA AT SCALE`

- Read-your-writes: route a user to the primary after their write
- Monotonic reads: pin each session to one replica
- Lag alarms on p99, not average; lag spikes during compaction
- Synchronous commit costs latency but bounds data loss

> **Takeaway** — Decide what a user may see stale, and for how long.

### 05:04 — R + W > N guarantees overlap

`QUORUMS`

With five replicas, writing to three and reading from three always share at least one node — if the protocol is honest.


> **Takeaway** — Quorum arithmetic is necessary, not sufficient, for linearizability.

### 05:12 — Sharding: hash, range, directory

`PARTITIONING`


> **Takeaway** — The partition key determines the failure mode; choose it with the queries.

### 05:21 — Hot keys survive every hash

`THE HOT KEY PROBLEM`

Uniform hashing balances distinct keys, not popularity. One celebrity or one tenant can still melt a single shard.


> **Takeaway** — Design for the head of the distribution, not the mean.

### 05:28 — Resharding without an outage

`04 · DATA AT SCALE`

- Version the routing map so every client can detect an owner change
- Dual-write or capture a change log while copying a range
- Verify counts and checksums before switching reads
- Keep the old location readable until rollback is no longer needed

> **Takeaway** — A shard move is a migration project, not a config change.

### 05:35 — Denormalization is a cache with obligations

`04 · DATA AT SCALE`

- Duplicating data removes joins and adds propagation work
- Store immutable facts; derive the rest where possible
- Give each copy an owner, a freshness target, and a repair job
- Reconcile drift with periodic audits, not hope

> **Takeaway** — If you copy data, you now own a consistency protocol.

### 05:42 — Transactions across services

`04 · DATA AT SCALE`

- Keep invariants inside one database whenever you can
- Transactional outbox: commit the change and the event together
- Saga: explicit steps, compensations, and a recovery state machine
- Consumers must be idempotent because delivery repeats

> **Takeaway** — Distributed transactions are workflows with visible failure states.

### 05:49 — Choosing the datastore

`DECISION TABLE`


| If the requirement is… | Reach for | Watch out for |
| --- | --- | --- |
| Multi-row invariants | Relational, serializable | Retries and lock contention |
| Millions of writes/s | Partitioned log or wide-column | Hot partitions, compaction |
| Sub-ms key lookups | In-memory KV | Memory cost, eviction, cold start |
| Full-text relevance | Search index | Index lag, reindex cost |
| Recursive relationships | Graph or adjacency lists | Deep traversals, supernodes |
| Cheap immutable blobs | Object storage + CDN | Metadata consistency, lifecycle |

> **Takeaway** — Choose the simplest store that satisfies the strongest invariant.

## ACT 05 · CORRECTNESS

_05:58 · 9 beats · musical key C minor_

### 05:58 — Correctness is a promise, not a setting.

`05 · CORRECTNESS`

Every consistency choice is a statement about what a user can observe after a write.


### 06:04 — Choose the weakest promise that is safe

`CONSISTENCY`

Weak is not wrong; unexplained is wrong. Name the model and the staleness bound.


> **Takeaway** — Different operations in one product may need different models.

### 06:12 — CAP without the folklore

`05 · CORRECTNESS`

- Partitions happen; you cannot opt out of P
- During a partition, choose consistency or availability per operation
- Formal availability means every request gets a non-error response
- Returning “try again” is a consistency-preserving availability loss

> **Takeaway** — CAP is a per-operation partition policy, not a product label.

### 06:19 — PACELC: the other half

`05 · CORRECTNESS`

- If Partition: trade Availability vs Consistency
- Else: trade Latency vs Consistency — every single day
- Cross-region synchronous writes pay in milliseconds
- Most real choices are latency decisions, not partition decisions

> **Takeaway** — The steady-state cost of consistency is latency; budget for it.

### 06:26 — Idempotency makes retries safe

`05 · CORRECTNESS`

- Client sends a stable operation key with a request fingerprint
- Atomically claim the key and commit the business change
- Return the stored result for duplicates; reject key reuse
- Keep dedupe records longer than any retry window

> **Takeaway** — A timeout tells you nothing about whether the work happened.

### 06:33 — Versioning and conflict resolution

`05 · CORRECTNESS`

- Vector clocks and version vectors detect concurrency, not clocks
- Last-write-wins is a policy that silently discards data
- CRDTs merge automatically when the data type fits
- For money and inventory, serialize through an owner

> **Takeaway** — Pick a conflict policy before the conflict, not during an incident.

### 06:40 — Exactly-once is a myth; effects are not

`05 · CORRECTNESS`

- At-least-once delivery plus idempotent effects equals once
- At-most-once avoids duplicates by risking loss
- Deduplicate on a business key, not a message id alone
- Test the retry path with duplicated and reordered events

> **Takeaway** — Delivery semantics are a property of the consumer, not the broker.

### 06:47 — Follow the write to its promise

`DURABILITY`


> **Takeaway** — Define RPO/RTO, then prove them with restore drills.

### 06:55 — Test correctness, not just endpoints

`05 · CORRECTNESS`

- Encode invariants as executable checks that run under load
- Inject duplicate, delayed, and reordered messages
- Run failure drills: kill the primary, partition a zone, expire credentials
- Verify convergence: replicas must agree after writes stop

> **Takeaway** — If you cannot test the invariant, you do not have one.

## ACT 06 · ASYNC SYSTEMS

_07:02 · 9 beats · musical key F major_

### 07:02 — Decouple the user from the work.

`06 · ASYNC SYSTEMS`

Acknowledge quickly, do the expensive thing durably, and make every consumer safe to repeat.


### 07:08 — Queue vs log

`MESSAGING PRIMITIVES`

- **Queue**: One consumer per message; Per-message ack and retry; Good for tasks and jobs; Ordering is limited
- **Log**: Many consumers, one order; Replay by resetting an offset; Good for events and streams; Retention and partition count

> **Takeaway** — Queues distribute work; logs distribute facts.

### 07:15 — One durable fact, many derived views

`EVENT-DRIVEN ORDER FLOW`


> **Takeaway** — The log is the contract between the write model and every derived view.

### 07:24 — Delivery semantics and the outbox

`06 · ASYNC SYSTEMS`

- Publish after commit risks a lost event; publish before commit risks a ghost
- Write the event in the same transaction as the state change
- A relay publishes committed events; consumers deduplicate
- Retention decides whether you can replay after a bad deploy

> **Takeaway** — Atomic state plus event is the outbox pattern, and it is table stakes.

### 07:31 — Backpressure, not buffering

`06 · ASYNC SYSTEMS`

- Bound every queue; unbounded buffers convert overload into outages
- Use load shedding and admission control at the edge
- Apply client-side rate limits and fair queueing per tenant
- Alert on age of oldest message, not just depth

> **Takeaway** — A queue that never fills is a queue that never tells you to scale.

### 07:38 — Idempotent consumers and dedupe keys

`06 · ASYNC SYSTEMS`

- Deduplicate on business identity: order id plus transition
- Store processed keys with the same transaction as the effect
- Make external side effects idempotent: upserts, not inserts
- Design a replay path; rebuild views instead of patching them

> **Takeaway** — Retries are guaranteed; make the second one boring.

### 07:45 — Event sourcing and CQRS — when

`06 · ASYNC SYSTEMS`

- Event sourcing gives audit, replay, and temporal queries
- It costs schema evolution discipline and read-model rebuilds
- CQRS separates write invariants from read optimization
- Skip both when a CRUD table plus indexes meets the SLO

> **Takeaway** — Use derived read models when read shapes diverge; not before.

### 07:52 — Retries, schedules, dead letters

`06 · ASYNC SYSTEMS`

- Exponential backoff with jitter prevents synchronized retry storms
- Cap attempts, then park messages for inspection
- Schedules need a durable trigger store and leader election
- Every retry policy needs a max age and a poison-message path

> **Takeaway** — Unbounded retries are an outage with extra steps.

### 07:59 — Stream processing: windows and watermarks

`06 · ASYNC SYSTEMS`

- Tumbling, sliding, and session windows answer different questions
- Event time needs watermarks and late-data policy
- Stateful operators require checkpointing and recovery
- Approximate results are acceptable when the error bound is stated

> **Takeaway** — For streams, define lateness and state before choosing a framework.

## ACT 07 · RELIABILITY

_08:05 · 11 beats · musical key G major_

### 08:05 — Reliability is engineered, not wished for.

`07 · RELIABILITY`

Assume components fail, decide what users still get, and rehearse the failure before it happens.


### 08:11 — The nines ladder

`AVAILABILITY`

Each additional nine multiplies cost, coordination, and operational discipline.


> **Takeaway** — Availability is a target with a price, not a moral position.

### 08:20 — Failure domains and blast radius

`07 · RELIABILITY`

- Rack, zone, region, cell, tenant: failure is nested and independent
- Deploy new code to one cell first; cap the blast radius
- Cell-based architecture contains the noisy neighbor
- Correlated failure hides in shared DNS, auth, and config

> **Takeaway** — The question is not whether it fails, but how much fails with it.

### 08:27 — Timeouts, retries, backoff, jitter

`07 · RELIABILITY`

- Set timeouts below the caller deadline, and pass the remaining budget down
- Retry only idempotent or keyed operations, with capped attempts
- Backoff with full jitter prevents synchronized retry storms
- Retry budgets stop client and server from amplifying each other

> **Takeaway** — Unbounded retries turn a blip into a cascade.

### 08:34 — Circuit breakers and bulkheads

`07 · RELIABILITY`

- Open the breaker on error rate, not on a single failure
- Half-open probes test recovery with a trickle of traffic
- Bulkheads isolate pools per dependency or tenant
- Bound queue depth and thread pools so failure is local

> **Takeaway** — Fail fast and fail small; slow failure consumes everything.

### 08:41 — Graceful degradation and load shedding

`07 · RELIABILITY`

- Decide in advance which features can be dropped under stress
- Serve stale cache with an explicit freshness header
- Shed lowest-value traffic first; protect the paying path
- Return 429 with a retry hint instead of timing out

> **Takeaway** — A degraded product that answers beats a perfect one that hangs.

### 08:48 — Active-passive vs active-active

`MULTI-REGION`


> **Takeaway** — Global routing is easy; globally correct mutable state is not.

### 08:56 — Backups restore; replicas fail over

`07 · RELIABILITY`

- A replica is not a backup: it replicates deletes and corruption
- Test restores on a schedule and record the real RTO
- Keep point-in-time recovery for logical mistakes
- Encrypt backups and manage keys separately from data

> **Takeaway** — An untested backup is a rumour about durability.

### 09:03 — Chaos engineering and game days

`07 · RELIABILITY`

- Inject realistic faults in staging first, then in production with a blast-radius cap
- Kill a node, add 300 ms of latency, expire a credential, partition a zone
- Require a hypothesis, an abort switch, and a rollback plan
- Turn every incident into an automated drill

> **Takeaway** — You learn the failure modes you practise, not the ones you document.

### 09:10 — Observability: the three signals

`07 · RELIABILITY`

- Metrics for rates and trends; alert on symptoms users feel
- Structured logs with request and tenant identifiers
- Distributed traces to expose fanout and tail latency
- Exemplars and sampling keep cost proportional to value

> **Takeaway** — Dashboards answer known questions; traces answer new ones.

### 09:17 — SLI, SLO, error budget

`07 · RELIABILITY`

- SLI is a measured ratio: successes ÷ valid requests
- SLO is the target over a window, e.g. 99.9% over 30 days
- The error budget funds launches, migrations, and risk
- Freeze releases when the budget is exhausted; review, do not argue

> **Takeaway** — Alert on burn rate, not on every spike.

## ACT 08 · NETWORK · API · SECURITY

_09:24 · 9 beats · musical key A major_

### 09:24 — The network is hostile and slow.

`08 · NETWORK · API · SECURITY`

Every boundary is a place to authenticate, validate, limit, and observe.


### 09:29 — DNS → TLS → HTTP/2/3

`08 · NETWORK · API · SECURITY`

- DNS resolution is often the slowest first-request step; cache and preconnect
- TLS handshakes add round trips; session resumption and 0-RTT help
- HTTP/2 multiplexes streams; HTTP/3 removes head-of-line blocking over QUIC
- Keep connections warm between services; pool and reuse

> **Takeaway** — Latency budgets are spent on handshakes before the first byte of work.

### 09:37 — REST vs gRPC vs GraphQL

`API STYLES`

- **REST**: Resource-oriented, cacheable; Broad interoperability; Over/under-fetching; Best public default
- **gRPC**: Typed contracts, streaming; Efficient binary transport; Weaker browser support; Best internal services
- **GraphQL**: Client-shaped queries; One endpoint, many views; Complex caching and cost limits; Best product aggregation

> **Takeaway** — Choose by contract, caching, and streaming needs — not by trend.

### 09:45 — An API contract includes failure

`08 · NETWORK · API · SECURITY`

- Define success, error codes, retries, and idempotency up front
- Validate size, schema, identity, and ownership at the boundary
- Version compatibly: add fields, never silently change meaning
- Document limits and pagination; clients depend on them

> **Takeaway** — Error semantics are part of the interface, not an afterthought.

### 09:52 — Pagination and idempotent writes

`08 · NETWORK · API · SECURITY`

- Offset pagination skips and repeats under concurrent writes
- Cursor pagination uses a stable sort key plus a tiebreaker
- Cap page size and query cost to protect the backend
- Idempotency keys turn an unsafe retry into a safe one

> **Takeaway** — Every list endpoint needs a stable order and a bounded cost.

### 09:59 — Rate limiting algorithms

`08 · NETWORK · API · SECURITY`

- Token bucket allows bursts; leaky bucket smooths output
- Fixed windows are cheap but allow boundary spikes
- Sliding window counters approximate fair limits
- Enforce at the edge per key, tenant, and endpoint; return Retry-After

> **Takeaway** — Decide the fairness unit and the failure behaviour before the algorithm.

### 10:06 — Authentication and authorization, in order

`IDENTITY`


> **Takeaway** — Identity is verified at the edge; permission is verified at the resource.

### 10:15 — Data protection

`08 · NETWORK · API · SECURITY`

- Encrypt in transit with TLS and at rest with managed keys
- Rotate secrets; never bake them into images or client code
- Tokenize or hash sensitive fields; minimize what you store
- Tenant isolation must be enforced in code and tested with adversarial queries

> **Takeaway** — Collect less, encrypt more, and prove isolation with tests.

### 10:22 — DDoS, abuse, and trust boundaries

`08 · NETWORK · API · SECURITY`

- Absorb volume at anycast and CDN before it reaches origin
- Validate payload size, content type, and rate per identity
- Detect abuse patterns: scraping, enumeration, credential stuffing
- Treat every input, including internal services, as untrusted

> **Takeaway** — Availability attacks are a product risk, not only an infrastructure one.

## ACT 09 · WORKED DESIGNS I

_10:28 · 9 beats · musical key E minor_

### 10:28 — URL shortener

`CASE 01`

Read-heavy, tiny records, one durable mapping. The design is decided by the read path and ID strategy.

- 10M new links/day, 100M redirects/day, 8× peak
- Target: p99 redirect under 50 ms
- Writes must be durable before returning the short URL

> **Takeaway** — Read-heavy plus immutable mappings equals cache aggressively, write simply.

### 10:38 — URL shortener · generating unique codes

`09 · WORKED DESIGNS I`

- Random Base62 with collision check: simple, needs a retry path
- Allocated ranges or a Snowflake-style ID: no collisions, no coordination per write
- Hash the URL for dedupe; store the canonical mapping separately
- Never expose sequential IDs if enumeration is a privacy risk

> **Takeaway** — Pick an ID strategy that matches the write rate and privacy promise.

### 10:45 — URL shortener · scale and abuse

`09 · WORKED DESIGNS I`

- Shard by code; a small cache holds the entire hot set
- Async analytics events; never count clicks on the redirect path
- Rate-limit creation per account; scan targets for malware
- Cold links expire or tier to cheaper storage; keep deletes explicit

> **Takeaway** — Keep the redirect path pure: one lookup, one response, no side effects.

### 10:53 — Distributed rate limiter

`CASE 02`

A tiny service on the critical path of every other service. Correctness and latency both matter.

- Enforce per API key, tenant, and endpoint
- Local token buckets plus a shared counter for global fairness
- Fail open for low-risk paths, fail closed for abuse

> **Takeaway** — Rate limiting is a distributed counter problem with a UX contract.

### 11:01 — Rate limiter · the distributed details

`09 · WORKED DESIGNS I`

- Use atomic Lua scripts or compare-and-set to avoid double counting
- Batch token grants per window to cut round trips
- Clock skew across nodes breaks window boundaries; use the server clock
- Return limit, remaining, reset, and Retry-After so clients can behave

> **Takeaway** — Roughly fair and fast beats exactly fair and slow.

### 11:09 — Notification platform

`CASE 03`

One event, many channels, hard preferences and hard rate limits. Delivery is a pipeline, not a call.

- Email, push, SMS, in-app with per-user preferences
- Deduplicate, batch, respect quiet hours, retry with backoff
- Provider failover and delivery receipts

> **Takeaway** — Notifications are a fanout pipeline with consent and dedupe at the core.

### 11:17 — Typeahead search

`CASE 04`

Sub-100 ms suggestions over a corpus that changes every minute. Ranking and freshness fight each other.

- Prefix index in memory, rebuilt from a stream
- Personalize at the edge, not in the index
- Serve stale suggestions rather than timing out

> **Takeaway** — Typeahead is a bounded-cost cache problem, not a search problem.

### 11:26 — Typeahead · structure and freshness

`09 · WORKED DESIGNS I`

- Trie or finite-state transducer gives prefix lookup in bounded time
- Keep top-K per prefix; update from aggregated counts, not raw events
- Shard by prefix hash and replicate for read volume
- Filter unsafe suggestions before ranking, never after

> **Takeaway** — Precompute the answer; the user types faster than you can rank.

### 11:33 — The recurring shape: a stateless read path over derived data.

`09 · WORKED DESIGNS I`

Shortener, limiter, notifications, typeahead — all cache plus a durable source plus async derivation.


## ACT 10 · WORKED DESIGNS II

_11:39 · 11 beats · musical key D minor_

### 11:39 — Home timeline (Twitter-style)

`CASE 05`

The fanout decision: pay at write time for fast reads, or pay at read time for cheap writes.

- 500M posts/day, average 200 followers, celebrity outliers
- Target: first page under 200 ms at p99
- Deletes and privacy changes must propagate

> **Takeaway** — Fanout-on-write for the many, fanout-on-read for the few.

### 11:49 — Timeline · the write path

`10 · WORKED DESIGNS II`

- Persist the post, then publish an event from an outbox
- Fan out asynchronously; deduplicate and bound worker concurrency
- Cap the materialized window; older history is fetched on demand
- High-degree accounts merge at read time instead of fanning out

> **Takeaway** — A materialized feed is derived state: rebuild it, never trust it blindly.

### 11:56 — Timeline · the read path

`10 · WORKED DESIGNS II`

- Read recent ids, hydrate in batches, filter blocks, then rank
- Cache timelines and post objects separately with different TTLs
- Cursor on a stable ordering key; never offset into a live feed
- Delete and privacy events invalidate both layers explicitly

> **Takeaway** — Optimize time-to-first-page; do not eagerly materialize infinity.

### 12:04 — Chat and presence

`CASE 06`

Durable message history plus ephemeral presence, with an explicit owner for each session.

- WebSocket gateway with reconnect tokens
- Per-conversation ordering, per-user delivery state
- Presence is best-effort and expires

> **Takeaway** — Separate durable messages from ephemeral presence and connection state.

### 12:12 — Chat · ordering and delivery

`10 · WORKED DESIGNS II`

- Sequence numbers per conversation give a stable order
- Client-generated ids make retries idempotent
- Delivery states: sent, stored, delivered, read — per recipient
- Offline devices get push plus a sync cursor on reconnect

> **Takeaway** — One conversation is one ordering domain; keep it small.

### 12:20 — Web crawler

`CASE 07`

A politeness-constrained pipeline: schedule, fetch, deduplicate, parse, index, refresh.

- Frontier with per-host rate limits and robots.txt
- URL normalization and content fingerprints for dedupe
- Refresh policy by change rate, not by uniform TTL

> **Takeaway** — Crawling is an ingestion pipeline where politeness is a correctness rule.

### 12:28 — Video platform

`CASE 08`

Upload once, transcode many, stream from the edge. The control plane and the data plane are separate systems.

- Resumable multipart upload to object storage
- Transcode ladder + manifest; immutable, content-addressed segments
- CDN serves segments; playback selects the bitrate

> **Takeaway** — Never proxy video bytes through application servers.

### 12:37 — Payments and ledger

`CASE 09`

Correctness beats latency. Every number is append-only, idempotent, and auditable.

- Double-entry ledger; balances are derived, never overwritten
- Idempotency keys on every mutating call
- Reconciliation with the provider is a first-class job

> **Takeaway** — Model money as facts with compensating entries, not as mutable balances.

### 12:46 — Ticket sales and contention

`CASE 10`

Everyone wants the same seat at the same instant. Contention is the whole problem.

- Short-lived reservations with expiry, not long locks
- Serializable claim per seat row or per event partition
- Queue or virtual waiting room to shape arrival

> **Takeaway** — Handle contention with reservations and admission control, not with retries.

### 12:54 — File sync and sharing

`CASE 11`

Metadata is the product; bytes belong in object storage. Conflict handling is the user-visible design.

- Chunked, resumable uploads with checksums
- Version history and tombstones per file
- Delta sync: manifests plus change cursors per device

> **Takeaway** — Sync is a change-log problem with checksums and idempotent chunk uploads.

### 13:03 — Eleven designs, one decision pattern

`PATTERN RECOGNITION`


| Shape you meet | Answer that usually wins | The number that decides |
| --- | --- | --- |
| Read-heavy lookups | Cache + replicas | Cache hit ratio, p99 |
| One-to-many fanout | Async fanout + hybrid | Follower distribution |
| Huge immutable bytes | Object store + CDN | Bytes/sec, egress cost |
| Ordering per entity | Partitioned log | Partitions, consumer lag |
| Contention on a row | Reservation + conditional write | Conflict rate |
| Global latency | Edge read, regional write | RTT, replication lag |
| Correctness critical | Ledger + idempotency | RPO, reconciliation gaps |
| Traffic bursts | Queue + admission control | Burst factor, queue age |

> **Takeaway** — Recognize the shape, name the deciding number, then reuse the pattern.

## ACT 11 · OBJECT DESIGN

_13:12 · 6 beats · musical key B minor_

### 13:12 — Object design is about boundaries.

`11 · OBJECT DESIGN`

Small, testable classes with explicit responsibilities — and an interface you can explain in one breath.


### 13:18 — How to answer an object-design prompt

`THE METHOD`

- **Clarify**: Use cases, scale, concurrency.
- **Entities**: Nouns, ownership, invariants.
- **Interfaces**: The three methods that matter.
- **Model**: State and lifecycle transitions.
- **Extend**: New behaviour, new type.

> **Takeaway** — Design the interface first; the data structure serves the interface.

### 13:26 — O(1) reads and evictions

`CLASSIC · LRU CACHE`


```typescript
class LRUCache<K, V> {
  private map = new Map<K, Node<K, V>>();
  private head: Node<K, V>; tail: Node<K, V>;

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) return undefined;
    this.detach(node); this.attachFront(node);
    return node.value;
  }

  put(key: K, value: V): void {
    /* update · insert · evict tail when size > capacity */
  }
}
```

> **Takeaway** — Name the invariant (recency order) and the two structures that preserve it.

### 13:35 — The five classics and what each tests

`11 · OBJECT DESIGN`


| Prompt | Core structure | What they probe |
| --- | --- | --- |
| LRU cache | Map + linked list | Invariants under mutation |
| Parking lot | Spaces, vehicles, tickets | State machines and pricing |
| Deck of cards | Deck, hand, shuffle | Randomness and fairness |
| Call center | Queue, agents, escalation | Concurrency and routing |
| Hash map | Buckets + probing | Hashing and resizing |
| Elevator bank | Scheduler, requests | Greedy vs optimal policies |

> **Takeaway** — Object design rewards explicit state transitions over cleverness.

### 13:44 — Entities with honest responsibilities

`WORKED · PARKING LOT`


```typescript
interface Spot { id: string; size: Size; occupiedBy?: TicketId }

class ParkingLot {
  private free = new Map<Size, Spot[]>();
  enter(vehicle: Vehicle): Ticket { /* claim spot, start clock */ }
  pay(ticket: Ticket): Payment { /* price by duration and size */ }
  exit(ticket: Ticket): void { /* verify paid, release spot */ }
}

class Billing { price(ticket: Ticket): Money { /* policy object */ } }
```

> **Takeaway** — Separate allocation, pricing, and payment; each is independently testable.

### 13:52 — From classes to contracts

`11 · OBJECT DESIGN`

- Single responsibility, open for extension, small interfaces
- Favour composition; expose behaviour, not data
- Constructor injection makes concurrency and storage testable
- Mention thread safety, idempotency, and failure at the class level

> **Takeaway** — The design is done when each class has one reason to change.

## ACT 12 · PLAYBOOK

_13:59 · 7 beats · musical key G major_

### 13:59 — The 45-minute answer, end to end

`REHEARSAL`

- **Scope**: Users, journeys, SLOs, out of scope.
- **Estimate**: QPS, storage, latency budget.
- **Contract**: Two APIs and the data model.
- **Sketch**: Read and write paths.
- **Deep dive**: The riskiest component.
- **Stress**: Failure and 10× growth.

> **Takeaway** — Practise the clock until the structure is automatic.

### 14:08 — Requirement → pattern, in one table

`CHEAT SHEET`


| If you hear… | Reach for | Then prove |
| --- | --- | --- |
| “Handle 10× traffic” | Stateless tier + cache + shards | Bottleneck moves, not disappears |
| “Must never lose data” | Quorum writes, WAL, backups | RPO/RTO by restore drill |
| “Show the update instantly” | Read-your-writes, primary read | Lag bounded and alarmed |
| “Global users” | CDN + regional writes | Data residency and conflicts |
| “Spiky campaigns” | Queue + admission control | Queue age, not depth |
| “Search everything” | Inverted index + stream | Index lag and relevance |
| “Money moves” | Ledger + idempotency keys | Reconciliation and audit |

> **Takeaway** — Patterns are answers; requirements are the questions that license them.

### 14:17 — Twelve ways candidates fail

`12 · PLAYBOOK`

- Skipping requirements and drawing immediately
- Choosing technologies before naming constraints
- Pretending there is no single point of failure
- Ignoring hot keys, skew, and the largest tenant
- Forgetting timeouts, retries, and idempotency
- Treating caches as free consistency
- No plan for failover, restore, or rollback
- No numbers: no QPS, no storage, no latency budget
- Over-engineering a product that needs one database
- Silent assumptions that contradict the interviewer
- Running out of time before trade-offs
- Refusing to change the design when requirements change

> **Takeaway** — Most failures are process failures, not knowledge gaps.

### 14:26 — A four-week preparation plan

`12 · PLAYBOOK`

- Week 1: primitives, estimation drills, one design per day
- Week 2: data and correctness — replication, sharding, transactions
- Week 3: reliability, security, and operations deep dives
- Week 4: timed mocks, recorded, reviewed against the rubric

> **Takeaway** — Volume of designs matters less than feedback on each one.

### 14:34 — The one question that keeps you honest

`12 · PLAYBOOK`

“What breaks first — and what does the user experience when it does?”


### 14:40 — When you do not know

`12 · PLAYBOOK`

- Say what you would measure before choosing
- Offer two options with the cost of each
- State the assumption that makes your choice valid
- Name the experiment that would change your mind

> **Takeaway** — Calibrated honesty reads as seniority; confident guessing does not.

### 14:47 — Design deliberately. Prove it works. Then simplify.

`FINALE`

Requirements → estimates → sketch → deep dive → failure → evidence. That loop is the whole discipline.

- System Design Primer · CC BY 4.0 · Donne Martin
- Rendered with TypeScript, OpenDesign HyperFrames motion, and a continuous original score
- Every second animated · 1080p · chaptered, captioned, and reproducible

---

Based on *The System Design Primer* by Donne Martin (CC BY 4.0). This film is an original educational adaptation:
every diagram, score, and caption is produced by the TypeScript pipeline in this directory.
