# Source coverage and editorial decisions

Base: `ae9bbd7b02d90b9866215de185217d33f39ab733`. Inventoried **139 checked-in files**, with hashes and text structure in [source-inventory.json](source-inventory.json). This is a scope/accountability report, not a claim that every external link, translation, binary authoring file or flashcard was exhaustively studied or narrated.

## Main source map

| README section | Course treatment |
|---|---|
| Motivation | 01, 22 — course orientation; realistic interview expectations |
| Anki flashcards | 22 — retrieval practice; decks inventoried, not read aloud in full |
| Contributing | Companion README and attribution; project process, not technical lecture |
| Index of system design topics | All technical topics consolidated below |
| Study guide | 22 — timelines, practice and self-assessment |
| How to approach a system design interview question | 01, 02, 22 — four passes and mock interview |
| System design interview questions with solutions | 11–18 — all eight worked case studies |
| Object-oriented design interview questions with solutions | 19 — all six exercises; 16, 23 — LRU and tested examples |
| System design topics: start here | 01 — orientation; linked external lecture/article remain further reading |
| Performance vs scalability | 02 — bottlenecks and scale dimensions |
| Latency vs throughput | 02 — queueing, Little’s law and tail latency |
| Availability vs consistency | 03 — precise CAP discussion and operation-specific choices |
| Consistency patterns | 03, 06 — weak/eventual/strong and session guarantees |
| Availability patterns | 03, 18 — failover, replication, recovery and arithmetic |
| Domain name system | 04 — records, caching, routing and DNS limitations |
| Content delivery network | 04, 21 — push/pull, key safety, origin and video delivery |
| Load balancer | 04 — L4/L7, algorithms, draining and horizontal scale |
| Reverse proxy (web server) | 04 — overlapping proxy and load-balancer roles |
| Application layer | 04 — statelessness, microservices and service discovery |
| Database | 06 — relational tuning, replication, federation, sharding, denormalization; four NoSQL families |
| Cache | 07, 16 — locations, query/object granularity, aside/through/behind/ahead, failure and LRU |
| Asynchronism | 08 — message/task queues, backpressure, ordering, batch and streams |
| Communication | 05 — HTTP, TCP, UDP/QUIC, RPC, REST and API failure contracts |
| Security | 10, 21 — threat model, auth, encryption, tenancy, abuse and cost |
| Appendix | 02, 20–22 — estimation, additional prompt families and bibliography guidance; not every external architecture reproduced |
| Under development | 06, 08, 20 — consistent hashing, MapReduce, scatter/gather explicitly supplemented |
| Credits | Closing narration and THIRD_PARTY_NOTICES.md |
| Contact info | Source project metadata; intentionally not narrated as course contact details |
| License | Opening/closing, README and THIRD_PARTY_NOTICES.md — CC BY 4.0 attribution |

## Worked designs

- Chapter 11: [pastebin](../solutions/system_design/pastebin/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 12: [twitter](../solutions/system_design/twitter/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 13: [web_crawler](../solutions/system_design/web_crawler/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 14: [mint](../solutions/system_design/mint/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 15: [social_graph](../solutions/system_design/social_graph/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 16: [query_cache](../solutions/system_design/query_cache/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 17: [sales_rank](../solutions/system_design/sales_rank/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.
- Chapter 18: [scaling_aws](../solutions/system_design/scaling_aws/README.md). Requirements, data flow, bottleneck, failure and operational implications are consolidated rather than reading every line of the source.

## Low-level exercises

Chapter 19 covers deck of cards, parking lot, call center, hash table, LRU cache and online chat. Notebook cells and Python definitions are indexed in the inventory. Incomplete source methods are discussed as sketches, not silently represented as runnable complete implementations.

## Deliberate corrections

- CAP: operation-specific behavior during partitions; formal availability is not an uptime SLA.
- NoSQL: avoid the historical blanket claim that the category lacks transactions or strong consistency.
- Cache: write-through is not an automatic cross-system transaction; TTL alone is not a universal staleness proof.
- Crawler reducer: emitting only count=1 drops all repeated URLs. Emit each unique key once.
- Crawler transport: HTTP fetchers cannot arbitrarily switch remote websites to raw UDP.
- Financial credentials: one-way password hashes cannot authenticate to an external bank. Prefer consent tokens; recoverable secrets require encryption and access controls.
- Historical hardware latencies and service sizes are examples, not current benchmark guarantees.
- Random short identifiers still require atomic uniqueness enforcement; MD5 is not a security mechanism.

## External bibliography and non-lecture material

The primary README contains 327 distinct HTTP(S) references (simple source extraction). Those include company engineering blogs, real-world architectures, books, videos and attribution links. They remain source bibliography, **not verified current resources and not all fetched**. Translated README and worked-example variants are parallel text, not extra English chapters. Images and Graffle files are illustration references; original teaching diagrams replace them in the course. Contribution/translation instructions, contact metadata, EPUB tooling and GitHub templates are repository support, not system-design lessons. Anki decks are companion revision aids rather than an additional claim of fully narrated content.

## Explicit extensions beyond this historical checkout

Session/causal guarantees, idempotency, outbox/sagas, operational SLOs, deployment and schema migration, rate limiting, modern upload/video delivery, payment workflows, consensus/fencing, approximate structures, geospatial/ID considerations and collaborative editing are original introductory extensions. They are not attributed to nonexistent completed source sections. Their depth is introductory; they do not replace specialist protocol literature.

## Publication limitations

The result is a broad roughly hour-long course, not a defensible claim to be the most comprehensive tutorial ever produced. Narration is offline synthetic speech. Captions use proportional word timing, not speech alignment. MP4 rendering is an offline SVG/FFmpeg export of the same scene assets; OpenDesign daemon export is **not** claimed to have run.
