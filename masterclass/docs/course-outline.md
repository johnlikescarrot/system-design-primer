# The System Design Primer · Masterclass — Course Outline

## Summary

| Part | Title | Scenes | Words | Narration | Video |
|------|-------|--------|-------|-----------|-------|
| 01 | Foundations & the Interview Method | 12 | 1034 | 7:38 | `output/part01-foundations-and-interview-method.mp4` |
| 02 | Scalability, Latency & Performance | 10 | 825 | 6:18 | `output/part02-scalability-latency-and-performance.mp4` |
| 03 | Availability, Consistency & the CAP Theorem | 10 | 918 | 7:22 | `output/part03-availability-consistency-and-cap.mp4` |
| 04 | DNS, CDNs, Load Balancers & the Edge | 9 | 933 | 7:20 | `output/part04-dns-cdns-load-balancers-and-edge.mp4` |
| 05 | Application Layer & Microservices | 8 | 567 | 4:46 | `output/part05-application-layer-and-microservices.mp4` |
| 06 | Databases: RDBMS, NoSQL & Scaling Data | 10 | 1019 | 8:18 | `output/part06-databases-rdbms-nosql-and-scaling-data.mp4` |
| 07 | Caching | 9 | 819 | 6:08 | `output/part07-caching.mp4` |
| 08 | Asynchronism | 8 | 708 | 5:34 | `output/part08-asynchronism.mp4` |
| 09 | Communication | 8 | 711 | 5:57 | `output/part09-communication.mp4` |
| 10 | Security | 8 | 674 | 5:17 | `output/part10-security.mp4` |
| 11 | Appendix: Latency Numbers & Estimation | 6 | 566 | 3:58 | `output/part11-appendix-latency-numbers-and-estimation.mp4` |
| 12 | Worked Designs I: Pastebin, Twitter, Crawler, Mint | 6 | 655 | 4:43 | `output/part12-worked-designs-i.mp4` |
| 13 | Worked Designs II: Social Graph, Query Cache, Sales Rank, AWS Scaling | 6 | 717 | 5:08 | `output/part13-worked-designs-ii.mp4` |
| 14 | Object-Oriented Design & The Study Guide | 9 | 963 | 7:05 | `output/part14-object-oriented-design-and-study-guide.mp4` |

**Total: 14 parts · 119 scenes · 11,109 words · 85:30 of narration**

A 14-part, fully narrated video course built from
[donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer).

## Part 01 · Foundations & the Interview Method · 7:38

> How to think about scale, estimate like an engineer, and structure any design interview.

Output: `output/part01-foundations-and-interview-method.mp4` · 12 scenes · 1034 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | System Design|Masterclass | cover | 0:00 | 0:24 |
| 02 | How this masterclass works | cards | 0:24 | 0:37 |
| 03 | Why system design matters | stats | 1:01 | 0:39 |
| 04 | Performance vs scalability | compare | 1:41 | 0:30 |
| 05 | Latency vs throughput | compare | 2:10 | 0:37 |
| 06 | Step 1: Outline use cases, constraints and assumptions | bullets | 2:48 | 0:36 |
| 07 | Step 2: Create a high level design | arch | 3:23 | 0:38 |
| 08 | Step 3: Design core components | split | 4:01 | 0:44 |
| 09 | Step 4: Scale the design | steps | 4:46 | 0:35 |
| 10 | Back-of-the-envelope calculations | formula | 5:21 | 0:42 |
| 11 | Latency numbers every programmer should know | bars | 6:03 | 0:48 |
| 12 | Powers of two, and how to practise | table | 6:50 | 0:48 |

**Key ideas:**

- How this masterclass works — Breadth first, depth where it matters — and always explain the trade-off.
- Why system design matters — A system is not scalable in the abstract — it is fit for a workload.
- Performance vs scalability — Performance is a single-user property. Scalability is a load property.
- Step 1: Outline use cases, constraints and assumptions — State assumptions, invite correction, then proceed.
- Step 4: Scale the design — Do not jump to the final design — evolve it under evidence.
- Latency numbers every programmer should know — Memory is fast, disk is slow, and the network is slower than you think.
- Powers of two, and how to practise — Next: availability, consistency, and the CAP theorem.

## Part 02 · Scalability, Latency & Performance · 6:18

> What actually limits a system, and how to reason about growth before adding hardware.

Output: `output/part02-scalability-latency-and-performance.mp4` · 10 scenes · 825 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Scalability, Latency & Performance | chapter | 0:00 | 0:20 |
| 02 | Scale is a workload, not a slogan | table | 0:20 | 0:33 |
| 03 | Vertical vs horizontal scaling | compare | 0:53 | 0:48 |
| 04 | Stateless services: the key to scale-out | split | 1:41 | 0:41 |
| 05 | Capacity is bounded by the bottleneck | steps | 2:23 | 0:39 |
| 06 | Tail latency is the user experience | formula | 3:02 | 0:42 |
| 07 | Batching and pipelining | compare | 3:44 | 0:41 |
| 08 | Capacity planning and headroom | stats | 4:26 | 0:39 |
| 09 | Estimation drills you can do in your head | formula | 5:05 | 0:41 |
| 10 | Recap: how to talk about scale | bullets | 5:45 | 0:33 |

**Key ideas:**

- Scale is a workload, not a slogan — Name the property you are optimizing — and the one you are trading away.
- Tail latency is the user experience — Measure end to end, then break latency into network, compute, storage and queue time.
- Recap: how to talk about scale — Next: availability, consistency, and the CAP theorem.

## Part 03 · Availability, Consistency & the CAP Theorem · 7:22

> Why networks partition, what you give up when they do, and how availability is measured in nines.

Output: `output/part03-availability-consistency-and-cap.mp4` · 10 scenes · 918 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Availability, Consistency & CAP | chapter | 0:00 | 0:17 |
| 02 | The CAP theorem | graph | 0:17 | 0:46 |
| 03 | CP vs AP in practice | compare | 1:03 | 0:49 |
| 04 | Consistency patterns | cards | 1:52 | 0:56 |
| 05 | Fail-over: active-passive and active-active | compare | 2:48 | 0:49 |
| 06 | Replication for availability | arch | 3:37 | 0:54 |
| 07 | Availability in numbers | table | 4:31 | 0:39 |
| 08 | Availability in sequence vs in parallel | formula | 5:10 | 0:53 |
| 09 | Design for partial failure | cards | 6:03 | 0:39 |
| 10 | Recap: reliability is a product decision | bullets | 6:42 | 0:40 |

**Key ideas:**

- The CAP theorem — CAP describes behavior during a partition — it is not a database ranking.
- Availability in sequence vs in parallel — A healthy component does not guarantee a healthy user journey.
- Recap: reliability is a product decision — Next: DNS, CDNs, load balancers and reverse proxies.

## Part 04 · DNS, CDNs, Load Balancers & the Edge · 7:20

> How requests find their way to your system — and how you keep them fast from the first hop.

Output: `output/part04-dns-cdns-load-balancers-and-edge.mp4` · 9 scenes · 933 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | DNS, CDNs, Load Balancers & Proxies | chapter | 0:00 | 0:21 |
| 02 | Domain name system | split | 0:21 | 0:51 |
| 03 | DNS as traffic routing | cards | 1:12 | 0:45 |
| 04 | Content delivery network | table | 1:57 | 1:04 |
| 05 | Load balancer | split | 3:01 | 0:48 |
| 06 | Layer 4 vs layer 7 load balancing | compare | 3:49 | 1:02 |
| 07 | Reverse proxy (web server) | compare | 4:51 | 0:57 |
| 08 | Putting the edge together | arch | 5:48 | 0:48 |
| 09 | Recap: the edge is a latency budget | cards | 6:36 | 0:43 |

**Key ideas:**

- Recap: the edge is a latency budget — Next: the application layer and the database.

## Part 05 · Application Layer & Microservices · 4:46

> Separating web from application servers, decomposing services, and letting them find each other.

Output: `output/part05-application-layer-and-microservices.mp4` · 8 scenes · 567 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Application Layer & Microservices | chapter | 0:00 | 0:19 |
| 02 | Separate the web layer from the application layer | arch | 0:19 | 0:40 |
| 03 | Microservices | cards | 0:59 | 0:37 |
| 04 | Microservices: the honest trade-off | compare | 1:36 | 0:41 |
| 05 | Service discovery | split | 2:17 | 0:40 |
| 06 | The API gateway pattern | flow | 2:57 | 0:37 |
| 07 | Design for operation: measure the system | cards | 3:34 | 0:36 |
| 08 | Recap: the application layer | bullets | 4:09 | 0:36 |

**Key ideas:**

- Recap: the application layer — Next: databases, replication, sharding, and SQL tuning.

## Part 06 · Databases: RDBMS, NoSQL & Scaling Data · 8:18

> Replication, federation, sharding, denormalization and SQL tuning — plus when to choose NoSQL.

Output: `output/part06-databases-rdbms-nosql-and-scaling-data.mp4` · 10 scenes · 1019 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Databases: RDBMS, NoSQL & Scaling Data | chapter | 0:00 | 0:16 |
| 02 | Relational databases and ACID | cards | 0:16 | 0:49 |
| 03 | Master-slave and master-master replication | arch | 1:05 | 0:55 |
| 04 | Federation (functional partitioning) | split | 2:00 | 0:50 |
| 05 | Sharding | split | 2:50 | 0:60 |
| 06 | Denormalization | compare | 3:50 | 0:59 |
| 07 | SQL tuning | cards | 4:49 | 0:52 |
| 08 | NoSQL: four families | cards | 5:40 | 1:02 |
| 09 | SQL or NoSQL? | compare | 6:43 | 0:55 |
| 10 | Recap: how to scale data | table | 7:38 | 0:40 |

**Key ideas:**

- Sharding — Sharding splits one big table into independent databases — pick the key that matches your hottest query.
- Recap: how to scale data — Next: caching — the fastest request is the one you never make.

## Part 07 · Caching · 6:08

> Client, CDN, web, application and database caches — and the four update strategies.

Output: `output/part07-caching.mp4` · 9 scenes · 819 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Caching | chapter | 0:00 | 0:18 |
| 02 | Where caches live | arch | 0:18 | 0:41 |
| 03 | Client and CDN caching | split | 0:59 | 0:46 |
| 04 | Web server, application and database caches | cards | 1:45 | 0:52 |
| 05 | Cache a query string, or cache an object? | compare | 2:37 | 0:46 |
| 06 | Four cache update strategies | cards | 3:23 | 0:46 |
| 07 | TTL, eviction, and invalidation | table | 4:09 | 0:48 |
| 08 | Caching: the four questions | split | 4:57 | 0:32 |
| 09 | Recap: caching | cards | 5:29 | 0:39 |

**Key ideas:**

- Recap: caching — Next: asynchronism.

## Part 08 · Asynchronism · 5:34

> Queues, task queues, back pressure and exponential backoff — how to do work later, safely.

Output: `output/part08-asynchronism.mp4` · 8 scenes · 708 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Asynchronism | chapter | 0:00 | 0:19 |
| 02 | Why asynchronous processing? | split | 0:19 | 0:47 |
| 03 | Message queues | cards | 1:05 | 0:52 |
| 04 | Task queues | flow | 1:58 | 0:45 |
| 05 | Back pressure | compare | 2:43 | 0:43 |
| 06 | Retries and exponential backoff | bars | 3:26 | 0:44 |
| 07 | Choosing a queue: throughput, ordering, retention | compare | 4:10 | 0:42 |
| 08 | Recap: asynchronism | bullets | 4:52 | 0:41 |

**Key ideas:**

- Recap: asynchronism — Next: communication protocols.

## Part 09 · Communication · 5:57

> HTTP, TCP and UDP, RPC, REST — and how to choose the right contract between services.

Output: `output/part09-communication.mp4` · 8 scenes · 711 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Communication | chapter | 0:00 | 0:19 |
| 02 | Hypertext transfer protocol (HTTP) | split | 0:19 | 0:51 |
| 03 | TCP vs UDP | compare | 1:10 | 0:49 |
| 04 | Remote procedure call (RPC) | cards | 1:59 | 0:52 |
| 05 | Representational state transfer (REST) | cards | 2:51 | 0:58 |
| 06 | RPC vs REST: choose the contract | compare | 3:49 | 0:49 |
| 07 | Designing an API that survives change | steps | 4:38 | 0:42 |
| 08 | Recap: communication | table | 5:20 | 0:37 |

**Key ideas:**

- Recap: communication — Next: security.

## Part 10 · Security · 5:17

> Encryption in transit and at rest, XSS, injection, and the principle of least privilege.

Output: `output/part10-security.mp4` · 8 scenes · 674 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Security | chapter | 0:00 | 0:19 |
| 02 | Encryption in transit | cards | 0:19 | 0:48 |
| 03 | Encryption at rest | split | 1:07 | 0:43 |
| 04 | Cross-site scripting (XSS) | cards | 1:50 | 0:44 |
| 05 | SQL injection and parameterized queries | compare | 2:34 | 0:44 |
| 06 | Principle of least privilege | arch | 3:18 | 0:42 |
| 07 | Abuse, rate limits, and denial of service | cards | 3:60 | 0:45 |
| 08 | Recap: security | bullets | 4:45 | 0:32 |

**Key ideas:**

- Recap: security — Next: latency numbers and estimation.

## Part 11 · Appendix: Latency Numbers & Estimation · 3:58

> Every engineer should know these numbers — and how to turn assumptions into a capacity plan.

Output: `output/part11-appendix-latency-numbers-and-estimation.mp4` · 6 scenes · 566 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Latency Numbers & Estimation | chapter | 0:00 | 0:21 |
| 02 | Latency numbers every programmer should know | bars | 0:21 | 0:43 |
| 03 | Powers of two, with approximate English names | table | 1:04 | 0:39 |
| 04 | Worked example: back of the envelope | formula | 1:43 | 0:55 |
| 05 | Estimation heuristics that always work | cards | 2:39 | 0:42 |
| 06 | Recap: latency and estimation | stats | 3:21 | 0:37 |

**Key ideas:**

- Recap: latency and estimation — Next: eight worked system designs.

## Part 12 · Worked Designs I: Pastebin, Twitter, Crawler, Mint · 4:43

> Four complete designs, from requirements to capacity math to the box diagram.

Output: `output/part12-worked-designs-i.mp4` · 6 scenes · 655 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Worked Designs I | chapter | 0:00 | 0:17 |
| 02 | Design Pastebin.com | split | 0:17 | 0:55 |
| 03 | Design Twitter | split | 1:13 | 0:56 |
| 04 | Design a web crawler | split | 2:09 | 0:54 |
| 05 | Design Mint.com | split | 3:03 | 0:59 |
| 06 | Recap: four designs, one method | cards | 4:01 | 0:42 |

**Key ideas:**

- Design Twitter — Fan-out is a trade: pay on write to make reads a single lookup.
- Recap: four designs, one method — Next: four more worked designs.

## Part 13 · Worked Designs II: Social Graph, Query Cache, Sales Rank, AWS Scaling · 5:08

> Four more complete designs — and what each one teaches about scale.

Output: `output/part13-worked-designs-ii.mp4` · 6 scenes · 717 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Worked Designs II | chapter | 0:00 | 0:21 |
| 02 | Design a social graph | split | 0:21 | 0:56 |
| 03 | Design a query cache | split | 1:17 | 1:00 |
| 04 | Design a sales rank | split | 2:17 | 0:54 |
| 05 | Scale a web app on AWS to millions of users | steps | 3:11 | 1:09 |
| 06 | Recap: four more designs | table | 4:19 | 0:49 |

**Key ideas:**

- Recap: four more designs — Next: object-oriented design and the study guide.

## Part 14 · Object-Oriented Design & The Study Guide · 7:05

> Six OOD problems, the flash-card drill, and how to run your interview prep.

Output: `output/part14-object-oriented-design-and-study-guide.mp4` · 9 scenes · 963 words

| # | Scene | Visual | Start | Duration |
|---|-------|--------|-------|----------|
| 01 | Object-Oriented Design & Study Guide | chapter | 0:00 | 0:24 |
| 02 | How to run an OOD interview | steps | 0:24 | 0:47 |
| 03 | Six classic OOD problems | cards | 1:11 | 0:52 |
| 04 | Deep dive: an LRU cache in fifty lines | split | 2:02 | 0:48 |
| 05 | Concurrency in an OOD answer | bullets | 2:51 | 0:39 |
| 06 | The study guide | cards | 3:29 | 0:48 |
| 07 | How to run a system design interview | steps | 4:17 | 0:46 |
| 08 | Flash-card drill | table | 5:03 | 1:05 |
| 09 | You now have the complete method | cards | 6:08 | 0:57 |

**Key ideas:**

- You now have the complete method — Draw one system a day until the method is automatic.


## Provenance & licenses

- Content adapted from the System Design Primer (CC BY 4.0, Donne Martin).
- Narration synthesized locally with Kokoro-82M (Apache-2.0) via `src/tts/kokoro.ts`.
- Design system and motion guidance adapted from nexu-io/open-design (Apache-2.0).
- Fonts: Fraunces, Space Grotesk, JetBrains Mono (SIL Open Font License).
