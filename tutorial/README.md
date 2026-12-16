# System Design, End to End

A visual field guide and production source for a system-design interview tutorial, built as TypeScript-driven slides and an OpenDesign HyperFrames composition. The included MP4 is a concise visual overview; the companion script is the detailed lesson plan, not a claim that one short video can cover every possible system or interview variant.

## Render

Requirements: Node.js 20+, `sharp`, `@ffmpeg-installer/linux-x64` (or set `FFMPEG` to a local ffmpeg executable). Run `npm install sharp @ffmpeg-installer/linux-x64`, then `npx tsx tutorial/src/render.ts`. Output is `tutorial/system-design-masterclass.mp4`. Scene text is generated from `src/chapters.ts`; the resulting video is silent and uses animated card transitions. `src/index.html` is the matching OpenDesign HyperFrames HTML composition source.

## Tutorial lesson plan

### 1. The interview is a constrained design exercise
Start with the user and the job to be done, not a shopping list of technologies. Make assumptions explicit; interviewers evaluate problem framing, tradeoffs, and communication as much as architecture. Keep a visible parking lot for unresolved questions.

### 2. Clarify requirements
Separate functional requirements (what users can do) from non-functional requirements (latency, availability, durability, privacy, consistency, cost, and operability). Rank the top three quality attributes; they conflict. Define the success metric and out-of-scope features. Identify actors, read/write paths, hot keys, geography, retention, and abuse cases.

### 3. Estimate before drawing
Estimate users, DAU, peak requests/sec, read/write ratio, payload, storage growth, bandwidth, and fan-out. State assumptions and round aggressively. Convert seconds to milliseconds and bytes to GB/TB; distinguish average from peak and logical from replicated storage. Numbers are order-of-magnitude checks, not fake precision. Size queues, caches, partitions, and replicas from the resulting bottlenecks.

### 4. Define the API and data model
Show representative requests and responses, pagination, idempotency keys, auth context, error behavior, and versioning. Model entities and access patterns before selecting storage. Use relational constraints and transactions where invariants matter; use key-value, document, wide-column, or graph models when their access patterns justify them. Explain indexes, partition key, hot partitions, retention, and migration strategy.

### 5. Draw the smallest correct architecture
Client → DNS/CDN → edge/load balancer → stateless application → cache / durable database; add a queue and workers only for asynchronous work. Mark trust boundaries, synchronous calls, ownership, and failure domains. Explain one end-to-end write and read before scaling. Prefer a modular monolith when it is enough; services add deployment and coordination costs.

### 6. Scale deliberately
Scale vertically first when simple; scale horizontally with stateless replicas behind health-aware load balancing. Add CDN for cacheable global content. Replicate reads, then partition data when capacity or throughput demands it. Choose partition keys by workload and cardinality; mitigate hot keys with salting, adaptive sharding, or caching. Denormalize only for measured read paths and define repair/reconciliation.

### 7. Caching without correctness surprises
Place caches at client, CDN, application, and database layers according to the data. Explain cache-aside, write-through, write-behind, or refresh-ahead; TTL, invalidation, stampedes, stale reads, negative caching, eviction, and bypass behavior. Use request coalescing, jittered expiries, and bounded stale-while-revalidate where appropriate. A cache is not the source of truth.

### 8. Consistency and availability
State the invariant and required read-after-write behavior. Strong consistency, eventual consistency, and bounded staleness serve different needs. During network partitions, distributed systems trade consistency against availability for affected operations; CAP is not a permanent product-wide binary. Replication can be synchronous or asynchronous, with lag and conflict implications. Use quorum and consensus vocabulary precisely.

### 9. Queues and asynchronous workflows
Queues absorb bursts and decouple producers from consumers, not magically remove work. Define at-least-once delivery, idempotent handlers, retries with exponential backoff and jitter, dead-letter queues, ordering scope, visibility timeout, deduplication, and backpressure. Use an outbox or equivalent to atomically record state changes and publish events. Design sagas/compensation for cross-service workflows.

### 10. Reliability and fault tolerance
Set availability and latency SLOs; distinguish SLIs, SLOs, and contractual SLAs. Use redundancy across independent failure domains, timeouts, bounded retries, circuit breakers, bulkheads, health checks, graceful degradation, and load shedding. Avoid retry storms and correlated failure. Explain failover, recovery objectives (RTO/RPO), backup restore tests, and disaster-recovery drills.

### 11. Observability, security, and operations
Instrument golden signals: latency, traffic, errors, saturation. Add structured logs, metrics, traces, correlation IDs, dashboards, alert ownership, and runbooks. Threat-model authentication, authorization, tenant isolation, secrets, encryption in transit/at rest, input validation, rate limits, abuse, audit, and data minimization. Include deploy/rollback, schema evolution, feature flags, capacity planning, and incident response.

### 12. Communication protocol for the interview
Spend the first fifth clarifying and estimating. Present a high-level design early, invite challenge, and deep-dive on the dominant risk. For every decision state: requirement → option → tradeoff → failure mode → mitigation. Revisit assumptions after interviewer signals. Reserve time to summarize bottlenecks, evolution stages, and open questions. Never present an unexplained diagram or claim a design is infinitely scalable.

## Worked example: activity feed
Requirements: publish posts and render a personalized feed with low latency; explicitly choose freshness and fan-out constraints. Write path stores the post durably and emits an outbox-backed event. For ordinary accounts, workers fan out post IDs to follower inboxes; for very high-fanout accounts, use a hybrid pull-at-read strategy. Read path merges inbox candidates with high-fanout sources, filters privacy/deletions, ranks, and hydrates cached post objects. Cursor pagination uses stable ordering. Partition inboxes by user and time; prevent celebrity hotspots with asynchronous fan-out controls. Cache first pages with bounded staleness; invalidate or filter deleted/private posts at read time. Monitor publish-to-visible lag, feed p99, queue age, dropped/duplicate events, and cache hit rate. Idempotent workers and reconciliation repair missed fan-out. This is a choice, not a universal feed architecture.

## Primer coverage map
This lesson plan synthesizes the repository's interview method and topic index: performance vs scalability; latency vs throughput; CAP and consistency patterns; failover, replication, availability arithmetic; DNS, CDN, load balancers, reverse proxies, application/service discovery; relational and NoSQL models; replication, federation, sharding, denormalization, SQL tuning; cache placement and policies; asynchronous messaging and backpressure; HTTP/TCP/UDP, RPC and REST; security; powers-of-two and latency estimation; and the question/architecture study resources. The original README and translated editions remain the authoritative extended reading. This production is an educational companion, not a replacement for reading the full reference.
