# The System Design Masterclass — caption transcript

13:14 · 44 scenes · English captions. This music-backed video has no spoken voice-over.

## 01 · THE MINDSET · Scale is a sequence of decisions.

The hard part is not naming technologies.
It is finding the bottleneck, stating the trade-off,
and evolving the smallest design that meets the goal.

**Key takeaway:** DESIGN THE PRESSURE, NOT THE HYPE

## 01 · THE MINDSET · There is no universal architecture.

A paste service, social feed, crawler, and ledger
have different access patterns and failure costs.
Start with the workload. Let it choose the design.

**Key takeaway:** REQUIREMENTS → SHAPE → COMPONENTS

## 02 · THE INTERVIEW · Lead the conversation; don't guess.

Clarify users, actions, scope, constraints, and success.
State assumptions out loud. Prioritize what matters.
An interview is a collaborative design discussion.

**Key takeaway:** ASK · ALIGN · DRAW · TEST

## 02 · THE INTERVIEW · Separate features from quality goals.

Functional: create a link, publish a post, find a page.
Non-functional: latency, availability, durability,
privacy, consistency, throughput, cost, and operability.

**Key takeaway:** MAKE QUALITY TARGETS MEASURABLE

## 02 · THE INTERVIEW · Define the boundary before the boxes.

Name the actors, API, inputs, outputs, and exclusions.
Choose read/write mix, data lifetime, geography,
peakiness, and what 'fresh' means to the user.

**Key takeaway:** SCOPE IS A DESIGN DECISION

## 03 · SIZE THE WORK · Turn monthly totals into load.

Average RPS ≈ monthly requests ÷ 2.5 million seconds.
10 billion requests a month is about 4,000 per second.
Then estimate peak, retries, and growth separately.

**Key takeaway:** AVERAGE ≠ PEAK

## 03 · SIZE THE WORK · Estimate bytes before picking storage.

Writes × payload size gives raw ingest; add indexes,
replicas, metadata, retention, and compaction overhead.
10M × 1 KB is about 10 GB before those multipliers.

**Key takeaway:** DATA GROWS; RETENTION IS A REQUIREMENT

## 03 · SIZE THE WORK · Budget the critical path.

A request is a chain of network, queue, cache, and DB work.
Set a latency budget per hop; track p50, p95, and p99.
Parallel calls take the slowest branch, not the average.

**Key takeaway:** LATENCY ADDS ALONG THE PATH

## 04 · THE FIRST DESIGN · Draw the simplest honest system.

Client → DNS / edge → load balancer → stateless API
→ durable database → response. Add object storage
for large blobs; keep one source of truth at first.

**Key takeaway:** A CLEAR BASELINE BEATS PREMATURE COMPLEXITY

## 04 · THE FIRST DESIGN · Separate the read path from the write path.

Writes validate, authorize, persist, then acknowledge.
Reads fetch, shape, and cache where safe.
Their load, consistency needs, and scaling limits differ.

**Key takeaway:** MODEL EACH IMPORTANT USER JOURNEY

## 05 · TRAFFIC & COMPUTE · Move work closer to the user.

DNS maps names and can steer traffic; TTL means
answers may be cached. CDNs serve edge-cached content.
Pull warms on demand; push publishes objects ahead.

**Key takeaway:** LOWER LATENCY · LESS ORIGIN LOAD

## 05 · TRAFFIC & COMPUTE · Balance traffic; keep application nodes replaceable.

Health-aware load balancers route at L4 or L7.
Stateless app replicas scale horizontally; externalize
sessions and files. Redundancy helps, but adds failure modes.

**Key takeaway:** SCALE OUT ONLY WHEN A METRIC JUSTIFIES IT

## 05 · TRAFFIC & COMPUTE · Use async work to protect response time.

Persist intent, enqueue a job, return a job ID, and let
workers process it. Define delivery, ordering, retries,
deduplication, dead letters, and user-visible status.

**Key takeaway:** FAST ACKNOWLEDGEMENT ≠ COMPLETED WORK

## 05 · TRAFFIC & COMPUTE · Queues need backpressure, not wishful thinking.

Bound queue growth; shed or defer low-priority work.
Use timeouts, exponential backoff with jitter, and caps.
A retry storm can turn one outage into a bigger outage.

**Key takeaway:** CONTROL THE RATE OF WORK

## 06 · DATA & CONSISTENCY · Choose a data model for access patterns.

Relational SQL fits relationships, constraints, and
transactions. NoSQL spans key-value, document, wide-column,
and graph models. Neither label guarantees scale.

**Key takeaway:** QUERY SHAPE FIRST · DATABASE BRAND LAST

## 06 · DATA & CONSISTENCY · Indexes speed reads; they tax writes and space.

Normalize for integrity. Denormalize when measured
read paths justify duplicated data and repair logic.
Profile queries; index predicates and ordering deliberately.

**Key takeaway:** BENCHMARK BEFORE TUNING

## 06 · DATA & CONSISTENCY · Replication helps reads and recovery.

Primary/replica can lag; failover needs promotion and
reconciliation. Multi-writer designs face conflicts.
Replication is not a backup against deletion or corruption.

**Key takeaway:** PLAN FOR LAG, LOSS, AND RESTORE

## 06 · DATA & CONSISTENCY · Partition only when a single node is the limit.

Federate by function; shard by key. Pick a key that
distributes load and matches queries. Hot keys, rebalancing,
cross-shard joins, and migrations are real costs.

**Key takeaway:** PARTITION KEY IS AN API FOR YOUR DATA

## 06 · DATA & CONSISTENCY · CAP is about a partition—not a menu of three.

When nodes cannot communicate, a distributed system
must trade off a consistent response against an available
one. Choose per operation; networks cannot be wished away.

**Key takeaway:** STATE THE FAILURE CASE AND USER COST

## 06 · DATA & CONSISTENCY · Make freshness a product promise.

Strong reads reflect completed writes; eventual reads
converge later; weak guarantees may lose recent updates.
Choose by action: balance, feed, counter, or chat presence.

**Key takeaway:** CONSISTENCY IS A VISIBLE USER BEHAVIOR

## 07 · CACHE & HOT PATHS · Cache the repeatable work—not the truth.

Client, CDN, reverse proxy, application, and DB caches
trade freshness for speed. Cache-aside loads on miss;
write-through updates both; write-behind risks data loss.

**Key takeaway:** TTL IS NOT A COMPLETE INVALIDATION PLAN

## 07 · CACHE & HOT PATHS · Design for cache failure and hot keys.

Set TTLs with jitter, protect stampedes, bound memory,
choose eviction, and monitor hit rate. On a cold cache,
degrade gracefully instead of stampeding the database.

**Key takeaway:** THE FALLBACK PATH IS PART OF THE DESIGN

## 08 · NETWORK & API · Know what each protocol guarantees.

HTTP is request/response. TCP orders and retransmits;
UDP favors low overhead when loss is acceptable.
RPC exposes operations; REST models resources. Choose by need.

**Key takeaway:** REMOTE CALLS FAIL AND TAKE TIME

## 08 · NETWORK & API · Make APIs safe to retry and evolve.

Use stable identifiers, pagination, limits, clear errors,
versioning, and idempotency keys for retryable writes.
Timeout every dependency; cap fan-out and payload size.

**Key takeaway:** IDEMPOTENCY TURNS RETRIES INTO A TOOL

## 09 · RELIABILITY & SECURITY · Availability is an end-to-end property.

Sequential dependencies multiply availability; independent
parallel paths improve it. A 99.9% target still permits
about 8h 46m of annual downtime—before exclusions.

**Key takeaway:** DEFINE SLO, ERROR BUDGET, AND MEASUREMENT

## 09 · RELIABILITY & SECURITY · Design the failure paths explicitly.

Health checks, timeouts, circuit breakers, failover,
replicas, backups, and tested restores solve different problems.
Practice partial failure; avoid one hidden point of failure.

**Key takeaway:** REDUNDANCY WITHOUT RECOVERY TESTS IS A GUESS

## 09 · RELIABILITY & SECURITY · Security belongs in every box.

Authenticate; authorize least privilege; isolate tenants.
Encrypt transit and stored data; protect secrets; validate
inputs; audit access; threat-model abuse and data exposure.

**Key takeaway:** SECURITY IS A SYSTEM REQUIREMENT

## 09 · RELIABILITY & SECURITY · Observe user outcomes, not just server health.

Track latency percentiles, traffic, errors, saturation,
queue age, cache misses, replication lag, and business flows.
Logs, metrics, traces, alerts, and runbooks close the loop.

**Key takeaway:** MEASURE THE BOTTLENECK YOU CLAIM TO FIX

## 10 · WORKED DESIGNS · URL shortener: optimize the redirect path.

Create: validate long URL → generate unique key → persist.
Read: key lookup → redirect. Cache hot keys; expire safely.
Estimate key space, collision handling, abuse, and analytics.

**Key takeaway:** SMALL WRITE VOLUME · VERY HOT READ PATH

## 10 · WORKED DESIGNS · Social feed: choose where fan-out happens.

Fan-out-on-write makes reads cheap but punishes celebrities.
Fan-out-on-read flips the cost. A hybrid merges precomputed
timelines with live high-follower posts; tolerate feed lag.

**Key takeaway:** READ / WRITE RATIO DRIVES THE TRADE-OFF

## 10 · WORKED DESIGNS · Crawler: control politeness and duplication.

Prioritized frontier → fetchers → URL normalization and
dedupe → content store → index queues. Respect robots,
per-host limits, retries, freshness, and crawl budgets.

**Key takeaway:** THE FRONTIER IS A SCHEDULER, NOT A LIST

## 10 · WORKED DESIGNS · Search: separate ingest from query serving.

Crawl or ingest documents, build inverted indexes
asynchronously, then serve queries through a cache and
sharded index. Keep index lag and ranking in the contract.

**Key takeaway:** WRITE PIPELINE · INDEX · QUERY API

## 10 · WORKED DESIGNS · Finance app: privacy and correctness lead.

Connect accounts safely; ingest transactions idempotently;
categorize asynchronously; store an auditable ledger.
Protect credentials, reconcile providers, expose freshness.

**Key takeaway:** SENSITIVE DATA CHANGES THE RISK MODEL

## 10 · WORKED DESIGNS · Rankings: aggregate events, serve snapshots.

Log sales, process a time window, aggregate by product
and category, rank top K, publish a versioned result.
Separate late events and recomputation from read traffic.

**Key takeaway:** STREAM / BATCH WORK CAN FEED A FAST READ MODEL

## 10 · WORKED DESIGNS · Social graph: queries change the storage choice.

A shortest-path search uses breadth-first exploration
in an unweighted graph; at scale, shard adjacency data,
cache hot neighborhoods, and bound search depth and fan-out.

**Key takeaway:** ALGORITHM + DATA PLACEMENT + SEARCH BUDGET

## 10 · WORKED DESIGNS · A query cache: protect the expensive index.

Normalize query keys; use bounded LRU or TTL storage.
Cache popular results, not every unique query. Invalidate
by version or expiration; watch memory and stampedes.

**Key takeaway:** HOT WORKLOADS ARE NOT UNIFORM

## 11 · GROWTH & OBJECT DESIGN · Scale in stages; keep the evidence visible.

One service → static assets at CDN → database separation
→ replicas → cache → async workers → partitioning.
At each step: load-test, profile, change one bottleneck, repeat.

**Key takeaway:** GROW INTO COMPLEXITY

## 11 · GROWTH & OBJECT DESIGN · Object design is a different zoom level.

Clarify responsibilities, invariants, state, interfaces,
and collaborations. Use focused types and testable behavior.
Hash map, LRU cache, call center, parking lot, chat, cards.

**Key takeaway:** SYSTEM BOUNDARIES ↔ OBJECT BOUNDARIES

## 12 · INTERVIEW PRACTICE · A dependable 45-minute rhythm.

0–5 scope; 5–10 estimate; 10–18 draw; 18–33 deep dive;
33–40 scale and failure; 40–45 recap trade-offs and gaps.
Adapt to interviewer signals—don't race a rigid script.

**Key takeaway:** NARRATE YOUR REASONING

## 12 · INTERVIEW PRACTICE · Deep dives should follow bottlenecks.

Name the hot path. Give a concrete schema or API.
Walk one request, one write, and one failure end to end.
Compare at least two options against stated requirements.

**Key takeaway:** WHY THIS? WHY NOT THE ALTERNATIVE?

## 12 · INTERVIEW PRACTICE · Practice a portfolio, not one memorized answer.

Shortener, feed, chat, crawler, search, file sync,
payments, rate limiter, leaderboard, graph, and media.
Reuse principles; redraw each design from its workload.

**Key takeaway:** PATTERNS TRANSFER · ARCHITECTURES DON'T

## 12 · INTERVIEW PRACTICE · A one-page review card.

Requirements · peak QPS · storage · read/write path ·
SLO · API · schema · cache · async · consistency · shards ·
security · observability · failure · trade-offs · next test.

**Key takeaway:** END WITH RISKS, NOT JUST BOXES

## 13 · CLOSE · A system is a set of explicit trade-offs.

Start simple. Measure the real constraint. Protect the
critical path. Make failure, freshness, and security visible.
Then evolve—one justified step at a time.

**Key takeaway:** DESIGN · MEASURE · LEARN · REPEAT

## 13 · ATTRIBUTION · Adapted from The System Design Primer.

Donne Martin · CC BY 4.0
Source: github.com/johnlikescarrot/system-design-primer
Transcript, study plans, and editable source accompany this MP4.

**Key takeaway:** CONTENT ADAPTED UNDER CC BY 4.0
