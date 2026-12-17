# System Design Masterclass — Definitive Edition: Study Guide

Built for active recall. Watch a part once with the sound on (the soundtrack runs throughout; narration is synthetic).
Then re-watch muted and say each scene's answer out loud before the narration does. Check boxes only when you can teach it back.

## How to use this course

- **Breadth first, then depth.** Parts 01–06 are the complete Primer spine; Parts 07–09 close production and interview-lab gaps.
- **Say the trade-off out loud.** Every scene ends with a cost; interviewers grade judgment, not diagrams.
- **Numbers by heart:** powers of two, the latency table (Part 01), and the estimation drills (Part 07).
- **Timed practice:** Part 09 scenes give minute-by-minute scripts; rehearse one per day with a timer.

## Part undefined · Interview Mastery & Core Concepts

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Interview Mastery & Core Concepts (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · High Availability & Core Infrastructure

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · High Availability & Core Infrastructure (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Databases at Scale

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Databases at Scale (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Caching & Asynchronism

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Caching & Asynchronism (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Networking, APIs & Security

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Networking, APIs & Security (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Interview Playbook: Case Studies & OOD

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Interview Playbook: Case Studies & OOD (continued)

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Production Depth I: Estimates, Tails, Security & Abuse

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Production Depth II: Evolution, Correctness, Regions & Cost

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Extended Cases I: Chat, Media, Payments & Search

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

## Part undefined · Extended Cases II & The Interview Lab

- [ ] **00:00:00 — Interview Mastery & Core Concepts** (chapter)
  Part 01: Interview Mastery & Core Concepts.
- [ ] **00:00:25 — Learn how to design large-scale systems. Prep for the system design interview.** (quote)
  Learn how to design large-scale systems.
- [ ] **00:00:36 — One course. Every topic in the primer.** (bullets)
  One course.
- [ ] **00:01:12 — Plan by your interview timeline** (timeline)
  Plan by your interview timeline.
- [ ] **00:01:38 — What actually determines what you are asked** (bullets)
  What actually determines what you are asked.
- [ ] **00:01:59 — How to approach a system design interview question** (flow)
  How to approach a system design interview question.
- [ ] **00:02:19 — Outline use cases, constraints, and assumptions** (bullets)
  Outline use cases, constraints, and assumptions.
- [ ] **00:02:40 — High-level design → core components → scale** (bullets)
  High-level design → core components → scale.
- [ ] **00:03:06 — Powers of two — memorize these** (stats)
  Powers of two — memorize these.
- [ ] **00:04:00 — Interview Mastery & Core Concepts — continued** (chapter)
  Part 01B: Interview Mastery & Core Concepts — continued.
- [ ] **00:04:20 — Latency numbers every programmer should know** (table)
  Latency numbers every programmer should know.
- [ ] **00:05:10 — Handy throughput metrics** (bullets)
  Handy throughput metrics.
- [ ] **00:05:40 — Performance vs scalability** (compare)
  Performance vs scalability.
- [ ] **00:06:10 — Latency vs throughput** (compare)
  Latency vs throughput.
- [ ] **00:06:36 — CAP theorem: you can only pick two** (diagram)
  CAP theorem: you can only pick two.
- [ ] **00:06:58 — CP vs AP — what to choose** (compare)
  CP vs AP — what to choose.
- [ ] **00:07:29 — Three ways to synchronize replicas** (bullets)
  Three ways to synchronize replicas.
- [ ] **00:07:54 — Everything is a trade-off.** (quote)
  Everything is a trade-off.
- [ ] **00:08:03 — High Availability & Core Infrastructure** (chapter)
  Part 02: High Availability & Core Infrastructure.
- [ ] **00:08:32 — Active-passive failover with heartbeats** (diagram)
  Active-passive failover with heartbeats.
- [ ] **00:08:52 — Active-active: both servers serve traffic** (diagram)
  Active-active: both servers serve traffic.
- [ ] **00:09:11 — Failover costs and replication** (bullets)
  Failover costs and replication.
- [ ] **00:09:32 — What the 9s actually cost you** (table)
  What the 9s actually cost you.
- [ ] **00:10:02 — Sequence vs parallel changes everything** (stats)
  Sequence vs parallel changes everything.
- [ ] **00:10:42 — Domain Name System: name → IP, hierarchically** (diagram)
  Domain Name System: name → IP, hierarchically.
- [ ] **00:11:07 — Records, routing, and risks** (bullets)
  Records, routing, and risks.
- [ ] **00:11:31 — Push CDNs vs pull CDNs** (compare)
  Push CDNs vs pull CDNs.
- [ ] **00:12:09 — High Availability & Core Infrastructure — continued** (chapter)
  Part 02B: High Availability & Core Infrastructure — continued.
- [ ] **00:12:32 — When a CDN is (and is not) worth it** (bullets)
  When a CDN is (and is not) worth it.
- [ ] **00:12:54 — The load balancer in front of everything** (diagram)
  The load balancer in front of everything.
- [ ] **00:13:18 — Benefits, routing metrics, and costs** (bullets)
  Benefits, routing metrics, and costs.
- [ ] **00:13:47 — Layer 4 vs Layer 7 load balancing** (compare)
  Layer 4 vs Layer 7 load balancing.
- [ ] **00:14:23 — Vertical vs horizontal scaling** (compare)
  Vertical vs horizontal scaling.
- [ ] **00:14:58 — One unified face for your internal services** (bullets)
  One unified face for your internal services.
- [ ] **00:15:21 — Separate the web tier from the application tier** (diagram)
  Separate the web tier from the application tier.
- [ ] **00:15:43 — Independently deployable, small, modular services** (bullets)
  Independently deployable, small, modular services.
- [ ] **00:16:11 — The single responsibility principle advocates for small and autonomous services that work together.** (quote)
  The single responsibility principle advocates for small and autonomous services that work together.
- [ ] **00:16:23 — Databases at Scale** (chapter)
  Part 03: Databases at Scale.
- [ ] **00:16:48 — Relational databases and ACID** (bullets)
  Relational databases and ACID.
- [ ] **00:17:17 — Master-slave: one writer, many readers** (diagram)
  Master-slave: one writer, many readers.
- [ ] **00:17:37 — Master-master: both nodes take reads and writes** (diagram)
  Master-master: both nodes take reads and writes.
- [ ] **00:17:56 — The shared costs of replication** (bullets)
  The shared costs of replication.
- [ ] **00:18:21 — Functional partitioning: split by function, not by row** (diagram)
  Functional partitioning: split by function, not by row.
- [ ] **00:18:43 — Sharding: each DB owns a subset of the rows** (diagram)
  Sharding: each DB owns a subset of the rows.
- [ ] **00:19:05 — Sharding pitfalls** (bullets)
  Sharding pitfalls.
- [ ] **00:19:24 — Databases at Scale — continued** (chapter)
  Part 03B: Databases at Scale — continued.
- [ ] **00:19:46 — Trade writes for reads — on purpose** (bullets)
  Trade writes for reads — on purpose.
- [ ] **00:20:11 — Benchmark and profile first — then tighten the schema** (bullets)
  Benchmark and profile first — then tighten the schema.
- [ ] **00:20:36 — Indexes: the double-edged sword** (bullets)
  Indexes: the double-edged sword.
- [ ] **00:21:00 — BASE — the NoSQL counterpart to ACID** (diagram)
  BASE — the NoSQL counterpart to ACID.
- [ ] **00:21:21 — Key-value store & document store** (compare)
  Key-value store & document store.
- [ ] **00:22:03 — Wide-column store & graph database** (compare)
  Wide-column store & graph database.
- [ ] **00:22:51 — SQL or NoSQL?** (compare)
  SQL or NoSQL?
- [ ] **00:23:27 — A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.** (quote)
  A relational database like SQL is a collection of data items organized in tables.
- [ ] **00:23:40 — Caching & Asynchronism** (chapter)
  Part 04: Caching & Asynchronism.
- [ ] **00:24:02 — Faster pages, lighter databases** (bullets)
  Faster pages, lighter databases.
- [ ] **00:24:27 — Where you can put a cache** (flow)
  Where you can put a cache.
- [ ] **00:24:50 — In-memory stores between app and data** (bullets)
  In-memory stores between app and data.
- [ ] **00:25:15 — Caching at the query level vs the object level** (compare)
  Caching at the query level vs the object level.
- [ ] **00:25:48 — Cache-aside (lazy loading)** (diagram)
  Cache-aside (lazy loading).
- [ ] **00:26:09 — Cache-aside in code** (code)
  Cache-aside in code.
- [ ] **00:26:29 — Write-through: the cache is the source of truth** (diagram)
  Write-through: the cache is the source of truth.
- [ ] **00:26:48 — Caching & Asynchronism — continued** (chapter)
  Part 04B: Caching & Asynchronism — continued.
- [ ] **00:27:06 — Write-through vs write-behind** (compare)
  Write-through vs write-behind.
- [ ] **00:27:35 — Refresh-ahead & the invalidation problem** (bullets)
  Refresh-ahead & the invalidation problem.
- [ ] **00:28:01 — Message queue workflow** (flow)
  Message queue workflow.
- [ ] **00:28:21 — Pick your broker carefully** (compare)
  Pick your broker carefully.
- [ ] **00:28:52 — Back pressure keeps queues honest** (bullets)
  Back pressure keeps queues honest.
- [ ] **00:29:15 — When NOT to go async** (bullets)
  When NOT to go async.
- [ ] **00:29:33 — Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.** (quote)
  Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.
- [ ] **00:29:46 — Networking, APIs & Security** (chapter)
  Part 05: Networking, APIs & Security.
- [ ] **00:30:14 — Request/response, self-contained, hop-by-hop** (bullets)
  Request/response, self-contained, hop-by-hop.
- [ ] **00:30:38 — The five verbs you must know cold** (table)
  The five verbs you must know cold.
- [ ] **00:31:04 — Connection-oriented, guaranteed delivery** (bullets)
  Connection-oriented, guaranteed delivery.
- [ ] **00:31:32 — Connectionless: fast, unordered, lossy** (bullets)
  Connectionless: fast, unordered, lossy.
- [ ] **00:32:01 — The reliability trade-off** (compare)
  The reliability trade-off.
- [ ] **00:32:27 — Networking, APIs & Security — continued** (chapter)
  Part 05B: Networking, APIs & Security — continued.
- [ ] **00:32:51 — Remote procedure call: a local call, remotely** (diagram)
  Remote procedure call: a local call, remotely.
- [ ] **00:33:18 — Representational state transfer: resources, not procedures** (bullets)
  Representational state transfer: resources, not procedures.
- [ ] **00:33:53 — Same operations, two styles** (table)
  Same operations, two styles.
- [ ] **00:34:42 — Costs of each style** (compare)
  Costs of each style.
- [ ] **00:35:13 — The security basics every candidate should say** (bullets)
  The security basics every candidate should say.
- [ ] **00:35:36 — One request, end to end** (flow)
  One request, end to end.
- [ ] **00:36:00 — Interview Playbook: Case Studies & OOD** (chapter)
  Part 06: Interview Playbook: Case Studies & OOD.
- [ ] **00:36:27 — Design Pastebin.com (or Bit.ly)** (bullets)
  Design Pastebin.com (or Bit.ly).
- [ ] **00:36:57 — Pastebin high-level design** (diagram)
  Pastebin high-level design.
- [ ] **00:37:21 — Design the Twitter timeline and search** (diagram)
  Design the Twitter timeline and search.
- [ ] **00:37:45 — Design a web crawler** (bullets)
  Design a web crawler.
- [ ] **00:38:11 — Design Mint.com** (bullets)
  Design Mint.com.
- [ ] **00:38:32 — Design the data structures for a social network** (bullets)
  Design the data structures for a social network.
- [ ] **00:38:58 — Design a key-value cache for recent queries** (bullets)
  Design a key-value cache for recent queries.
- [ ] **00:39:21 — Design Amazon's sales rank by category** (bullets)
  Design Amazon's sales rank by category.
- [ ] **00:39:43 — Interview Playbook: Case Studies & OOD — continued** (chapter)
  Part 06B: Interview Playbook: Case Studies & OOD — continued.
- [ ] **00:40:07 — Scale to millions of users on AWS** (flow)
  Scale to millions of users on AWS.
- [ ] **00:40:36 — OOD questions — with full solutions in the repo** (bullets)
  OOD questions — with full solutions in the repo.
- [ ] **00:40:57 — LRU cache: hash map + doubly linked list** (diagram)
  LRU cache: hash map + doubly linked list.
- [ ] **00:41:18 — Additional system design interview questions** (table)
  Additional system design interview questions.
- [ ] **00:42:05 — Real-world architectures to study** (table)
  Real-world architectures to study.
- [ ] **00:42:41 — Company architectures & engineering blogs** (bullets)
  Company architectures & engineering blogs.
- [ ] **00:43:03 — Your 4-week interview sprint** (timeline)
  Your 4-week interview sprint.
- [ ] **00:43:37 — The five moves of every strong answer** (stats)
  The five moves of every strong answer.
- [ ] **00:44:02 — Learn from the open source community — then go design something great.** (quote)
  Learn from the open source community — then go design something great.
- [ ] **00:44:13 — Estimates, tails, and abuse resistance** (chapter)
  Part thirteen: production depth.
- [ ] **00:44:29 — Little's law sizes your concurrency** (bullets)
  Little's law: concurrency equals throughput times latency.
- [ ] **00:44:47 — Spend the budget where users feel it** (stats)
  Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data.
- [ ] **00:45:00 — Fan-out multiplies your worst case** (bullets)
  Fan-out multiplies tails.
- [ ] **00:45:17 — Retry storms and load shedding** (flow)
  Under overload, retries amplify the failure.
- [ ] **00:45:33 — A circuit breaker has three states** (diagram)
  A circuit breaker cycles through three states.
- [ ] **00:45:48 — Backpressure is a contract, end to end** (bullets)
  Backpressure is a contract.
- [ ] **00:46:05 — Authentication happens once, authorization everywhere** (diagram)
  Authenticate once at the edge, but authorize everywhere.
- [ ] **00:46:22 — Opaque sessions vs bearer tokens** (compare)
  Opaque sessions give instant revocation at the cost of a lookup per request.
- [ ] **00:46:37 — Design for the hostile client** (bullets)
  Design for the hostile client.
- [ ] **00:46:53 — Name the threat, the control, the cost** (table)
  Present threats as a table: the threat, the primary control, and what it costs.
- [ ] **00:47:09 — Privacy by design is an architecture input** (bullets)
  Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features.
- [ ] **00:47:26 — Hope is not a capacity plan.** (quote)
  Hope is not a capacity plan.
- [ ] **00:47:38 — Evolve safely, stay correct, pay knowingly** (chapter)
  Part fourteen: evolution and correctness.
- [ ] **00:47:52 — Expand, migrate, contract — in that order** (flow)
  Zero-downtime migration follows expand, migrate, contract.
- [ ] **00:48:10 — Backfills are production jobs, safely** (bullets)
  Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget.
- [ ] **00:48:27 — The outbox makes database + message atomic** (diagram)
  The outbox pattern writes the business state and the event in one database transaction.
- [ ] **00:48:43 — Exactly-once is a property you build, not buy** (bullets)
  Exactly-once delivery across a network is not a product feature, it is a property you build.
- [ ] **00:49:01 — 2PC vs sagas: block everyone, or compensate** (compare)
  Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world.
- [ ] **00:49:17 — Choreographed saga: order, pay, reserve, notify** (diagram)
  In a choreographed saga, each service reacts to events and publishes the next.
- [ ] **00:49:34 — Quorum arithmetic guards every decision** (stats)
  Quorum arithmetic: two f plus one nodes tolerate f failures.
- [ ] **00:49:50 — Terms, leaders, and why wall clocks lie** (bullets)
  Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect.
- [ ] **00:50:06 — Active-active vs active-passive** (compare)
  Active-passive keeps one writer region and simple failover.
- [ ] **00:50:22 — Cost engineering is design, not accounting** (bullets)
  Cost engineering is design.
- [ ] **00:50:40 — Migrations are a product feature.** (quote)
  Migrations are a product feature.
- [ ] **00:50:52 — Chat, media, payments, and search** (chapter)
  Part fifteen: extended case studies.
- [ ] **00:51:06 — Messages need order inside the conversation** (bullets)
  Design chat around per-conversation sequence numbers from a single writer.
- [ ] **00:51:21 — Chat path: socket, sequencer, store, push** (diagram)
  The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push.
- [ ] **00:51:35 — Notifications: fan-out with manners** (bullets)
  Notifications need manners.
- [ ] **00:51:52 — Upload once, derive many renditions** (diagram)
  Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload.
- [ ] **00:52:07 — Payments: invariants before features** (bullets)
  Payments design starts with invariants.
- [ ] **00:52:24 — Hold generously, capture carefully** (flow)
  Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits.
- [ ] **00:52:41 — Search is an inverted index plus ranking** (bullets)
  Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals.
- [ ] **00:52:57 — Scale the pattern, not the special case.** (quote)
  Scale the pattern, not the special case.
- [ ] **00:53:09 — Recommendations to the mock interview** (chapter)
  Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.
- [ ] **00:53:23 — Recommend: candidates, rank, feedback** (bullets)
  Recommendation systems have three stages.
- [ ] **00:53:41 — Collaborative editing: order the operations** (bullets)
  Collaborative editing means ordering concurrent operations.
- [ ] **00:54:01 — Location and dispatch: index space, match markets** (bullets)
  Location systems grid the earth into cells so two-dimensional search becomes key ranges.
- [ ] **00:54:18 — Ads and experiments: auctions meet statistics** (bullets)
  Ad systems rank by bid times quality, so junk winners do not degrade the user experience.
- [ ] **00:54:35 — Your 45 minutes, minute by minute** (timeline)
  Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs.
- [ ] **00:54:52 — Follow-ups the interviewer is really asking** (bullets)
  Decode the follow-ups.
- [ ] **00:55:09 — LRU cache: hash map plus doubly linked list** (code)
  For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order.
- [ ] **00:55:24 — Model behavior first, data second** (bullets)
  In object-oriented design, model behavior first and data second.
- [ ] **00:55:41 — Pick your runway and rehearse accordingly** (timeline)
  Pick your runway.
- [ ] **00:55:58 — Your 60-second close, every time** (bullets)
  Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.
- [ ] **00:56:14 — Design is a conversation with constraints.** (quote)
  Design is a conversation with constraints.

---

_Generated from the render manifests; timestamps match the MP4 chapters exactly._
