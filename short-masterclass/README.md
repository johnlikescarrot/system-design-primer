# The System Design Masterclass — production & study guide

**Deliverable:** [`system-design-masterclass.mp4`](system-design-masterclass.mp4)<br>
**Length:** 13:14 · **Canvas:** 1920×1080 (16:9) · **Frame rate:** 24 fps · **Container:** H.264/AAC MP4<br>
**Accessibility:** burned-in readable cards plus an embedded English subtitle track and [`system-design-masterclass.srt`](system-design-masterclass.srt).<br>
**Format:** caption-led lesson with an original, quiet synthetic ambient bed; **there is no spoken voice-over**. The on-screen sentences are the transcript; the guide below provides the fuller explanations and practice map.

This is a broad tutorial and interview-prep resource, not a literal guarantee of coverage for every company's interview, product domain, or technology. Interview expectations differ; use the interviewer’s constraints and go deeper where the workload demands it.

## How it was made

- The 44-scene storyboard, diagrams, SVG artwork, timing, caption file, and OpenDesign-compatible HTML composition are authored/generated in TypeScript in [`src/`](src/).
- [`open-design-hyperframes/`](open-design-hyperframes/) is an editable HyperFrames project layout: one root composition, one composition per scene, local GSAP, and a local audio bed. It avoids CDN dependencies and is provided for opening/editing in OpenDesign's HyperFrames video workflow.
- The MP4 in this checkout was encoded with FFmpeg from the same TypeScript-rendered SVG scene artwork. This sandbox did not have the OpenDesign app/daemon or a supported browser renderer installed, so the final MP4 was **not** dispatched through the OpenDesign daemon. The composition source is available for that workflow; this distinction is intentional and transparent.
- The downloadable MP4 is about 20 MiB. Intermediate frames and the temporary WAV are created in the OS temp directory and removed after rendering.

### Rebuild the MP4 (Linux x64)

```bash
cd short-masterclass
npm ci
npm run typecheck
npm run render
```

The renderer writes the MP4, SRT, transcript, and `open-design-hyperframes/` project. FFmpeg's Linux binary is provided by the pinned npm package; on another platform, adapt `src/render.ts` to a locally installed FFmpeg binary. The project is source-first; `node_modules/` is intentionally not committed.

To edit, update `src/storyboard.ts`, then render again. The stable TypeScript storyboard is the content source of truth; the MP4, captions, and HyperFrames scenes are generated outputs.

## Chapters & learning goals

1. **Mindset** — workload-first design; why no single architecture fits every system.
2. **Interview** — clarify scope and quality attributes; make assumptions explicit.
3. **Size the work** — estimate average and peak traffic, storage growth, and latency budgets.
4. **First design** — establish a simple source of truth and walk read/write paths.
5. **Traffic & compute** — DNS/CDN, load balancing, stateless horizontal scaling, queues, and backpressure.
6. **Data & consistency** — relational and NoSQL models, indexes, replication, partitioning, CAP, and freshness.
7. **Cache & hot paths** — cache strategies, failure behavior, invalidation, and hot keys.
8. **Network & API** — HTTP, TCP/UDP, RPC/REST, idempotency, timeouts, and retries.
9. **Reliability & security** — availability math, failure paths, security boundaries, and observability.
10. **Worked designs** — URL shortener, feed, crawler, search, finance app, rankings, graph search, and query cache.
11. **Growth & object design** — staged scaling plus object-oriented design prompts.
12. **Interview practice** — a flexible 45-minute rhythm, deep dives, and a broad practice portfolio.
13. **Close & attribution** — the core loop and source credit.

The MP4 has 44 scenes. The complete timed text is embedded as selectable subtitles and in the SRT file.

## The reusable interview method

The Primer frames a system-design interview as an open-ended conversation the candidate leads. Use this loop, adapting to interviewer signals:

1. **Clarify and scope.** Who uses it? What are the key user journeys? What is explicitly out of scope? Clarify read/write ratio, freshness, geography, retention, privacy, latency, availability, consistency, and expected growth. Separate functional requirements from measurable non-functional goals.
2. **State assumptions and estimate.** Convert totals into average load, then discuss peaks, skew, retries, and headroom. Estimate stored bytes, indexes, replication, retention, and bandwidth. Show the arithmetic and invite correction.
3. **Draw a minimum viable architecture.** Label the client, edge, API, durable source of truth, and any required worker or object store. Trace at least one read and one write end to end. Name API and data boundaries.
4. **Deep-dive on the real risk.** Choose a critical path or likely bottleneck. Describe schema/indexes, partition key, cache policy, queue semantics, or fan-out algorithm with enough detail to test it.
5. **Scale and fail gracefully.** Add a component only when a constraint motivates it. Consider overload, stale data, duplicate work, partial failure, failover, recovery, security, and operations.
6. **Compare alternatives and close.** Explain the benefit, cost, failure mode, and conditions for changing your choice. Summarize the current design, unresolved risks, and the next measurement or test.

### A flexible 45-minute pacing example

| Time | Focus |
|---|---|
| 0–5 min | Clarify scope and requirements |
| 5–10 min | Workload and capacity estimates |
| 10–18 min | High-level design and request flows |
| 18–33 min | One or two core components / data model |
| 33–40 min | Bottlenecks, failure modes, reliability, security |
| 40–45 min | Trade-offs, recap, and open questions |

This is a pacing aid, not a script. If the interviewer redirects, follow the signal.

## Estimation crib sheet

Use round numbers, show assumptions, and keep units visible. The Primer uses about **2.5 million seconds per 30-day month** as a mental-math shortcut; exact 30-day time is 2.592 million seconds.

- `average requests/s ≈ monthly requests ÷ 2.5 million`.
- Example: `10 billion / 2.5 million ≈ 4,000 requests/s` average. Peak is not the average: estimate a peak factor or ask for a target.
- `raw monthly ingest ≈ writes × average payload`. Add metadata, indexes, replicas, compaction/overhead, and retention separately.
- `retained raw bytes ≈ monthly ingest × retention months` (adjust for deletes, compression, updates, and growth).
- `bandwidth ≈ requests/s × bytes/request`; distinguish request and response payloads.
- `Little’s Law: concurrent work ≈ throughput × time in system` (use compatible units).
- Latency along a serial path adds. Parallel branches are dominated by the slowest required branch. Track percentiles, especially p95/p99, not only the average.
- `sequential availability ≈ A × B`; for independent redundant paths, `parallel availability ≈ 1 − (1−A)(1−B)`. Independence and failover assumptions matter.
- At 99.9% availability, the theoretical budget is about 8 h 46 min/year; at 99.99%, about 52 min 36 s/year. A real SLO must define its window, exclusions, and user-visible measurement.

The Primer’s powers-of-two and latency tables are useful intuition, not universal constants. Hardware, network distance, workload, and software change these figures; benchmark the actual path.

## Design decision notes

### Scaling and traffic

- **Vertical scaling** is operationally simple until the machine/resource ceiling or cost curve becomes unacceptable. **Horizontal scaling** needs statelessness, shared state, health-aware routing, and downstream capacity.
- **DNS** resolves names and can steer traffic; TTL and resolver caches mean changes do not take effect everywhere at once. **CDNs** move cacheable content to the edge; push and pull caching have different update/storage trade-offs.
- A **reverse proxy** provides a unified entry point, TLS termination, static serving, compression, and sometimes caching. A **load balancer** distributes work across equivalent backends. One product may do both; avoid creating an unprotected single point of failure.
- A separate **application/service layer** enables independent scaling and service boundaries. Microservices and service discovery add deployment, network, debugging, and operational costs; they are not an automatic scaling upgrade.

### Storage and data placement

- **SQL/RDBMS** is a strong default for structured relationships, constraints, joins, and transactions (ACID). Tune schema and queries, profile/index carefully, then consider read replicas, federation, denormalization, or sharding as evidence warrants.
- **NoSQL** is a family, not one consistency model: key-value, document, wide-column, and graph stores optimize different access patterns. Some modern systems support transactions and stronger consistency. Choose by query shape, invariants, scale, and operations—not the label.
- Replicas improve read scale or availability but introduce lag, promotion, conflict, and recovery concerns. A replica is not a backup. Test restoration from independent backups.
- Federation partitions by function; sharding partitions rows by a key. A good shard key supports dominant queries and distributes load. Plan for hot keys, resharding, cross-shard operations, and migrations before the dataset forces a rushed change.
- A graph model helps relationship-heavy queries; a social graph shortest-path problem still needs an algorithmic bound. Breadth-first search is correct for unweighted shortest paths, but its network and fan-out costs matter at large scale.

### Caches and asynchronous work

- Cache at client, CDN, proxy, application, or database boundaries. **Cache-aside** lazily loads on misses; **write-through** updates cache and store synchronously; **write-behind** can lose acknowledged data without a durable queue; **refresh-ahead** only helps when prediction is accurate.
- Define TTL, invalidation/versioning, eviction, stampede prevention, cold-cache behavior, and what users see when the cache is unavailable. Monitor hit rate and hot-key skew.
- A queue decouples slow work from the request path, but forces decisions about durability, delivery semantics, ordering, retries, idempotency, backpressure, dead letters, and progress reporting. “At least once” delivery means consumers should expect duplicates.

### Communication, API, reliability, security

- **HTTP** is an application request/response protocol. **TCP** provides ordered/reliable byte delivery with connection, flow, and congestion mechanisms; **UDP** is lower-overhead datagrams without those delivery guarantees. Use reliability requirements—not “fast versus slow”—to decide.
- **RPC** often exposes operations and typed contracts; **REST** organizes public interfaces around resources and standard HTTP semantics. Either can be well or poorly designed. Remote calls are slower and fail independently of local calls.
- Bound timeouts, concurrency, fan-out, and payload sizes. Retries require budgets, backoff/jitter, and idempotency keys or another deduplication strategy for writes.
- Availability is end-to-end. Health checks, redundant capacity, failover, backups, and tested restores protect different things. Replication lag, cascading failures, and recovery time belong in the discussion.
- Security fundamentals: authenticate; authorize least privilege; encrypt in transit/at rest; isolate tenants; validate inputs; parameterize SQL; manage secrets; log/audit sensitive access; rate-limit abuse; threat-model data flows. Use OWASP and domain-specific guidance for production.
- Observe user-visible latency and errors along with traffic/saturation, queue age, cache behavior, replica lag, and business outcomes. Load-test, profile, change one bottleneck, and repeat.

## Worked-design map (the eight Primer solutions)

All examples in the Primer follow the same requirements → high-level design → core components → scaling structure. The figures below are the Primer’s sample assumptions, **not requirements for a real product**.

| Primer exercise | Main design tension | Covered here |
|---|---|---|
| [Pastebin / URL shortener](../solutions/system_design/pastebin/README.md) | Unique key generation, collision strategy, durable mapping, redirect latency, expiry and analytics | Create/redirect flow and hot-key cache |
| [Twitter timeline and search](../solutions/system_design/twitter/README.md) | Write ingest, timeline read model, fan-out, search index, celebrity skew | Hybrid fan-out-on-write / on-read |
| [Web crawler](../solutions/system_design/web_crawler/README.md) | Frontier priority, politeness, URL/content deduplication, freshness, indexing pipeline | Frontier, fetch, dedup, async indexes |
| [Mint.com](../solutions/system_design/mint/README.md) | External account connections, transaction ingest, categorization, budget recommendations, sensitive data | Idempotent ingest, audit, privacy and freshness |
| [Social graph](../solutions/system_design/social_graph/README.md) | Graph placement and shortest-path search across a very large graph | BFS, shard locality, bounded fan-out |
| [Search query cache](../solutions/system_design/query_cache/README.md) | Hot query distribution, cache capacity, eviction and index protection | Normalized keys, bounded cache, stampede control |
| [Sales ranking](../solutions/system_design/sales_rank/README.md) | Time-window aggregation and ranking versus fast reads | Event aggregation, top-K snapshot, late events |
| [Scale to millions on AWS](../solutions/system_design/scaling_aws/README.md) | Evolving a single deployment as users, reads, writes, and data grow | CDN, database separation/replicas, caching, workers, measured partitioning |

The source repository also has an object-oriented design section with [hash map, LRU cache, call center, deck of cards, parking lot, and online chat exercises](../README.md#object-oriented-design-interview-questions-with-solutions); it marks the section as under development. A circular-array prompt is listed for contribution.

## Broader interview-practice bank

The Primer’s [additional question list](../README.md#additional-system-design-interview-questions) spans: file sync; web search and crawling; collaborative documents; key-value and cache services; recommendation; URL shortening; chat and social feeds/timelines; photo sharing; CDN; trending topics; unique ID generation; top-K requests; multi-region serving; multiplayer games; garbage collection; rate limiting; and a stock exchange. Add adjacent drills such as notification delivery, payments/ledger, media processing, and job scheduling—but always derive the design from the prompt’s stated requirements.

For real-world architectures and company engineering blogs, the Primer advises looking for recurring principles, the problem each component solves, its limits, and lessons learned—not memorizing a company’s box diagram. See [real-world architectures](../README.md#real-world-architectures), [company architectures](../README.md#company-architectures), and [engineering blogs](../README.md#company-engineering-blogs).

## Study plans

### Short timeline: breadth first

Read the Primer’s topic index, rehearse the six-step interview loop, and do 2–3 different prompts out loud. Learn to estimate and to explain trade-offs. Use flashcards for vocabulary, not as a substitute for drawing.

### Medium timeline: breadth plus targeted depth

Work through all eight solved system designs. For each, independently write requirements and estimates before reading the solution. Choose 2–3 areas tied to target roles (for example storage, streaming, networking, or reliability), then read relevant company engineering posts.

### Long timeline: deliberate practice

Practice most prompts in the question bank, alternate system and object design, and do timed mock interviews. After each mock, record what you assumed, where the bottleneck was, which failure case you missed, and how you would test the next iteration. Review architecture write-ups for transferable ideas, not product trivia.

## Source and attribution

This tutorial synthesizes concepts and example structures from **The System Design Primer**, credited in that repository to Donne Martin (2017), under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. Source: [johnlikescarrot/system-design-primer](https://github.com/johnlikescarrot/system-design-primer). The last MP4 scene carries the attribution; all diagrams and ambient audio in this deliverable were generated for this project.

OpenDesign/HyperFrames source is provided for editing. The MP4 rendering fallback used TypeScript, Resvg, and FFmpeg because the OpenDesign daemon/browser renderer was not available in this sandbox; it is not represented as an OpenDesign-daemon render. The source repo’s linked third-party articles, historical architecture posts, and references are a reading list, not material reproduced in this video.
