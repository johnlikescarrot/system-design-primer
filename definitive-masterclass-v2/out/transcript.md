# System Design Masterclass — Definitive Edition: Transcript

Synthetic English narration (eSpeak NG), generated from the same scene source as the picture and captions. Adapted from the System Design Primer (Donne Martin and contributors), CC BY 4.0.

## 00:00:00.000 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · Interview Mastery & Core Concepts

Part 01: Interview Mastery & Core Concepts. How to use this course. The study guide: short, medium, long. The 4-step interview method. Back-of-the-envelope calculations. Powers of two & latency numbers. Performance vs scalability. Latency vs throughput. Availability vs consistency — CAP. Consistency patterns.

## 00:00:25.900 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · Learn how to design large-scale systems. Prep for the system design interview.

Learn how to design large-scale systems. Prep for the system design interview. The System Design Primer — the guide this entire course is built on.

## 00:00:36.900 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · One course. Every topic in the primer.

One course. Every topic in the primer. Built from the complete System Design Primer: README + full solutions library. Part 01–02: interview method, trade-offs, availability, infrastructure. Part 03–05: databases, caching, asynchronism, networking & APIs. Part 06: 8 full case studies + OOD + the question bank. Everything is a trade-off — every screen shows the costs too. Interviewers grade judgment, not memorized diagrams

## 00:01:12.033 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · Plan by your interview timeline

Plan by your interview timeline. Short timeline: Aim for breadth. Review the topics, solve SOME interview questions. Medium timeline: Breadth + some depth. Work through MANY interview questions. Long timeline: Breadth + more depth. Work through MOST interview questions. All timelines: Read company engineering blogs and real-world architectures for your target companies.

## 00:01:38.800 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · What actually determines what you are asked

What actually determines what you are asked. Your experience level, technical background, and target role. Which companies you are interviewing with. Start broad, then go deep in a few areas. No — you do NOT need to know everything here to pass. The guide adapts to your timeline; depth comes after breadth

## 00:01:59.500 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · How to approach a system design interview question

How to approach a system design interview question. The steps are. Outline use cases, constraints & assumptions. Create a high-level design. Design the core components. Scale the design. The interview is an open-ended conversation — YOU are expected to lead it with these four steps.

## 00:02:19.500 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · Outline use cases, constraints, and assumptions

Outline use cases, constraints, and assumptions. Ask questions to clarify use cases and constraints — then discuss assumptions. Define what the system does. Quantify the workload. Write the constraints on the board before designing anything. Scope creep is the #1 time-killer in interviews

## 00:02:40.667 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · High-level design → core components → scale

High-level design → core components → scale. Step 2: sketch the main components and connections — justify each idea. Step 3: dive into each core component. Step 3 cont.: translate the hashed URL back — database lookup. Step 4: identify bottlenecks and scale. Load balancer · horizontal scaling · caching · database sharding — with trade-offs

## 00:03:06.567 · PART 01 · INTERVIEW MASTERY & CORE CONCEPTS · Powers of two — memorize these

Powers of two — memorize these. 2^10: 1,024 ≈ 1 thousand = 1 KB. 2^20: 1,048,576 ≈ 1 million = 1 MB. 2^30: 1,073,741,824 ≈ 1 billion = 1 GB. 2^40: 1,099,511,627,776 ≈ 1 trillion = 1 TB. Also: 2^7 = 128, 2^8 = 256, 2^16 = 65,536 (64 KB), 2^32 ≈ 4.3 billion (4 GB).

## 00:04:00.067 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Interview Mastery & Core Concepts — continued

Part 01B: Interview Mastery & Core Concepts — continued. Latency numbers every programmer should know. Handy throughput metrics. Performance vs scalability. Latency vs throughput. CAP theorem: you can only pick two. CP vs AP — what to choose.

## 00:04:20.000 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Latency numbers every programmer should know

Latency numbers every programmer should know. Compress 1 KB with Zippy: 10 µs · Send 1 KB over 1 Gbps network: 10 µs · Read 1 MB sequentially from memory: 250 µs. L1 cache reference, 0.5 ns. Main memory reference, 100 ns, 20× L2, 200× L1. Read 4 KB randomly from SSD, 150 µs, ~1 GB/sec SSD. Round trip within same datacenter, 500 µs, 2,000 RTTs per second. HDD seek, 10 ms, 20× datacenter roundtrip. Send packet CA → Netherlands → CA, 150 ms, 6–7 worldwide RTTs per second.

## 00:05:10.167 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Handy throughput metrics

Handy throughput metrics. Sequential reads: HDD 30 MB/s · Ethernet 100 MB/s · SSD 1 GB/s · memory 4 GB/s. 2,000 round trips per second within a data center. 6–7 worldwide round trips per second. Use these to sanity-check any capacity estimate out loud. "100 thumbnails/sec × 100 KB each ≈ 10 MB/s — a single disk can do that"

## 00:05:40.200 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Performance vs scalability

Performance vs scalability. Performance: A performance problem: your system is slow for a SINGLE user. Optimizes latency for one request. Caching an individual query, faster algorithms. Scalability: A scalability problem: fast for one user, SLOW under heavy load. Serving more units of work as resources are added. Proportional gains from added hardware. A service is scalable if adding resources increases performance proportionally.

## 00:06:10.633 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Latency vs throughput

Latency vs throughput. Latency: Time to perform ONE action / produce one result. Measured in ms per request. Optimize when users wait interactively. Throughput: Number of actions per unit of time. Requests/sec, jobs/sec, bytes/sec. Optimize for batch and background work. Aim for MAXIMAL throughput with ACCEPTABLE latency.

## 00:06:36.333 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · CAP theorem: you can only pick two

CAP theorem: you can only pick two. Consistency Every read = most recent write. Availability Every request gets a response. Partition tolerance Survives network failures. CP. AP. Networks are not reliable — partition tolerance is mandatory. The real choice is consistency vs availability.

## 00:06:58.667 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · CP vs AP — what to choose

CP vs AP — what to choose. CP — consistency + partition tolerance: Waiting on a partitioned node may time out. Good when business needs require atomic reads and writes. Banking ledgers, inventory reservations. AP — availability + partition tolerance: Responses return the most readily available version — maybe not the latest. Writes propagate after the partition resolves. Good for eventual consistency or systems that must keep working.

## 00:07:29.867 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Three ways to synchronize replicas

Three ways to synchronize replicas. Weak consistency — reads may or may not see a write (best effort). Eventual consistency — reads eventually see the write, typically within milliseconds. Strong consistency — after a write, reads WILL see it (synchronous replication). The CAP definition of consistency: every read receives the most recent write or an error.

## 00:07:54.167 · PART 02 · INTERVIEW MASTERY & CORE CONCEPTS (CONTINUED) · Everything is a trade-off.

Everything is a trade-off. The motto of the entire primer — say it out loud in every interview.

## 00:08:03.167 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · High Availability & Core Infrastructure

Part 02: High Availability & Core Infrastructure. Failover: active-passive & active-active. Replication as availability. Availability in numbers — the 9s. Availability in sequence vs parallel. DNS: records, caching, routing. CDNs: push vs pull. Load balancing: L4 vs L7. Reverse proxies. Application layer & microservices. Service discovery.

## 00:08:32.567 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Active-passive failover with heartbeats

Active-passive failover with heartbeats. Clients. Virtual IP. Active server handles all traffic. Passive server hot or cold standby. heartbeat. Heartbeat interrupted → passive takes over the active IP. Downtime depends on hot vs cold standby.

## 00:08:52.567 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Active-active: both servers serve traffic

Active-active: both servers serve traffic. Clients. DNS / app logic knows both IPs. Server A. Server B. Public-facing: DNS must know both IPs. Internal-facing: application logic routes to both. Also called master-master.

## 00:09:11.500 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Failover costs and replication

Failover costs and replication. Failover adds hardware and complexity. Replication comes in two flavors: master-slave and master-master. Only the active server handles traffic in active-passive — simpler, but idle capacity. Active-active spreads load but needs smarter routing.

## 00:09:32.133 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · What the 9s actually cost you

What the 9s actually cost you. A service with 99.99% availability is described as having four 9s. Budget your error rate before writing code. Per year, 8 h 45 min 57 s, 52 min 35.7 s. Per month, 43 min 49.7 s, 4 min 23 s. Per week, 10 min 4.8 s, 1 min 5 s. Per day, 1 min 26.4 s, 8.6 s.

## 00:10:02.667 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Sequence vs parallel changes everything

Sequence vs parallel changes everything. 99.8%: Two 99.9% components IN SEQUENCE: 0.999 × 0.999. 99.9999%: Two 99.9% components IN PARALLEL: 1 − (0.001 × 0.001). ×: Serial reliability multiplies down. 1−: Parallel redundancy subtracts failures. Overall availability decreases in sequence, increases in parallel — design redundant paths, not longer chains.

## 00:10:42.567 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Domain Name System: name → IP, hierarchically

Domain Name System: name → IP, hierarchically. Browser / OS cache. ISP / router DNS caches with TTL. Root servers..com TLD. Authoritative NS. 93.184.216.34. Lower-level servers cache mappings — results can be stale until TTL expiry (DNS propagation delay).

## 00:11:07.533 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Records, routing, and risks

Records, routing, and risks. NS record → name servers · MX → mail servers · A → IP address. Managed DNS (CloudFlare, Route 53) can route by policy. Costs: slight lookup delay (mitigated by caching), complex management. DNS is a high-value DDoS target — Dyn attack took down major sites in 2016

## 00:11:31.800 · PART 03 · HIGH AVAILABILITY & CORE INFRASTRUCTURE · Push CDNs vs pull CDNs

Push CDNs vs pull CDNs. Push CDN: You upload content when it changes, rewrite URLs. Configure expiry and updates yourself. Low traffic or rarely-updated content. Minimizes traffic — maximizes storage. Pull CDN: CDN fetches from your server on FIRST request. TTL decides how long content stays cached. Heavy traffic sites — evenly spread load. Minimizes storage — may re-pull unchanged files. Serving from the CDN: users hit nearby data centers AND your servers do less work.

## 00:12:09.633 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · High Availability & Core Infrastructure — continued

Part 02B: High Availability & Core Infrastructure — continued. When a CDN is (and is not) worth it. The load balancer in front of everything. Benefits, routing metrics, and costs. Layer 4 vs Layer 7 load balancing. Vertical vs horizontal scaling. One unified face for your internal services.

## 00:12:32.867 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · When a CDN is (and is not) worth it

When a CDN is (and is not) worth it. Static files first: HTML, CSS, JS, photos, videos. Costs can be significant — weigh against serving everything yourself. Content can be STALE if updated before the TTL expires. Requires rewriting static URLs to point at the CDN.

## 00:12:54.933 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · The load balancer in front of everything

The load balancer in front of everything. Clients. Load balancer HAProxy / NGINX / ELB. Web / app 1. Web / app 2. Web / app 3. Routes away from unhealthy servers, prevents overload, eliminates a single point of failure. Hardware (expensive) or software (HAProxy).

## 00:13:18.267 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · Benefits, routing metrics, and costs

Benefits, routing metrics, and costs. SSL termination — decrypt once, spare every backend server. Session persistence — pin a client to one instance via cookies. Routing: random · least loaded · session/cookies · round robin · weighted RR · L4 · L7. Costs: a misconfigured LB becomes the bottleneck; HA pairs add complexity. Run multiple LBs in active-passive or active-active for protection

## 00:13:47.467 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · Layer 4 vs Layer 7 load balancing

Layer 4 vs Layer 7 load balancing. Layer 4 — transport: Reads source/destination IP + ports only. Forwards packets with NAT — blind to content. Less CPU, lower latency, fewer features. Layer 7 — application: Reads headers, message body, cookies. Terminates traffic, decides, opens a new connection. Route video to video servers, billing to hardened servers. L4 = speed. L7 = intelligence. Modern commodity hardware makes the perf gap small.

## 00:14:23.900 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · Vertical vs horizontal scaling

Vertical vs horizontal scaling. Vertical — scale up: Bigger single machine. Expensive specialized hardware. Harder to hire for, single point of failure. Horizontal — scale out: More commodity machines behind the LB. Cost efficient, higher availability. Requires STATELESS servers. Stateless: no sessions or profile pics on the box — store sessions in SQL/NoSQL or Redis/Memcached. Downstream caches and DBs must handle more connections as you scale out.

## 00:14:58.067 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · One unified face for your internal services

One unified face for your internal services. Security: hide backend IPs, blacklist, limit connections per client. SSL termination, compression, caching of responses. Useful even with ONE server — unlike a load balancer, which needs several. Cost: another moving part, another possible single point of failure.

## 00:15:21.333 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · Separate the web tier from the application tier

Separate the web tier from the application tier. Clients. Reverse proxy. Web tier HTTP, static. App tier business logic. Workers async jobs. Scale and configure each layer independently. Workers enable asynchronism. Small autonomous services = single responsibility principle.

## 00:15:43.500 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · Independently deployable, small, modular services

Independently deployable, small, modular services. Each service runs a unique process over a lightweight mechanism. Small teams with small services plan aggressively for rapid growth. Service discovery: Consul, Etcd, Zookeeper track names, addresses, ports. Cost: different architectural, operational, and process thinking vs a monolith. Deployments and operations get harder — not free speed

## 00:16:11.900 · PART 04 · HIGH AVAILABILITY & CORE INFRASTRUCTURE (CONTINUED) · The single responsibility principle advocates for small and autonomous services that work together.

The single responsibility principle advocates for small and autonomous services that work together. Application layer — Intro to architecting systems for scale.

## 00:16:23.733 · PART 05 · DATABASES AT SCALE · Databases at Scale

Part 03: Databases at Scale. RDBMS and ACID transactions. Master-slave & master-master replication. Federation (functional partitioning). Sharding & consistent hashing. Denormalization. SQL tuning & indexing. NoSQL: BASE, key-value, document, wide-column, graph. SQL or NoSQL — deciding deliberately.

## 00:16:48.600 · PART 05 · DATABASES AT SCALE · Relational databases and ACID

Relational databases and ACID. Atomicity — each transaction is all or nothing. Consistency — any transaction moves the DB from one valid state to another. Isolation — concurrent transactions behave as if run serially. Durability — once committed, a transaction remains. Six ways to scale: replication · federation · sharding · denormalization · SQL tuning. We cover each in this part — with their costs

## 00:17:17.167 · PART 05 · DATABASES AT SCALE · Master-slave: one writer, many readers

Master-slave: one writer, many readers. Application. Master reads + writes. Slave — reads. Slave — reads. Slave (tree). Master offline → read-only mode until a slave is promoted. Extra logic needed for promotion.

## 00:17:37.167 · PART 05 · DATABASES AT SCALE · Master-master: both nodes take reads and writes

Master-master: both nodes take reads and writes. Application / LB. Master A reads + writes. Master B reads + writes. Sync both ways. Either node can fail and the system keeps serving reads AND writes — but routing and conflicts get harder.

## 00:17:56.567 · PART 05 · DATABASES AT SCALE · The shared costs of replication

The shared costs of replication. Data loss window: master fails before new writes replicate. Write replay can bog down replicas — fewer reads while catching up. More read slaves = more replication = greater replication lag. Masters may write in parallel threads; replicas often apply sequentially. More hardware, more complexity — always.

## 00:18:21.200 · PART 05 · DATABASES AT SCALE · Functional partitioning: split by function, not by row

Functional partitioning: split by function, not by row. Application. Forums DB. Users DB. Products DB. Hot data fits in memory. Less traffic per DB → less lag, better cache locality, parallel writes. Cross-DB joins need server links — app must know which DB to hit.

## 00:18:43.400 · PART 05 · DATABASES AT SCALE · Sharding: each DB owns a subset of the rows

Sharding: each DB owns a subset of the rows. Application. Sharding function hash / geography / range. Shard A users a–f. Shard B users g–m. Shard C users n–z. Add shards as users grow: less traffic, less replication, smaller indexes, parallel writes — one shard dying does not stop the others.

## 00:19:05.967 · PART 05 · DATABASES AT SCALE · Sharding pitfalls

Sharding pitfalls. Application logic must understand shards — complex SQL results. Lopsided data: power users overload one shard → rebalancing. Cross-shard joins are painful. Replicate shards too, or a lost shard = lost data.

## 00:19:24.433 · PART 06 · DATABASES AT SCALE (CONTINUED) · Databases at Scale — continued

Part 03B: Databases at Scale — continued. Trade writes for reads — on purpose. Benchmark and profile first — then tighten the schema. Indexes: the double-edged sword. BASE — the NoSQL counterpart to ACID. Key-value store & document store. Wide-column store & graph database.

## 00:19:46.400 · PART 06 · DATABASES AT SCALE (CONTINUED) · Trade writes for reads — on purpose

Trade writes for reads — on purpose. Redundant copies in multiple tables avoid expensive joins. Reads often outnumber writes 100:1 — even 1000:1. After federation/sharding, cross-DC joins get worse — denormalize around them. Cost: duplicated data, sync constraints, heavy-write workloads may suffer.

## 00:20:11.033 · PART 06 · DATABASES AT SCALE (CONTINUED) · Benchmark and profile first — then tighten the schema

Benchmark and profile first — then tighten the schema. Benchmark with ab · profile with the slow query log. CHAR over VARCHAR for fixed length · TEXT for large blocks · INT up to 2^32. VARCHAR(255) fits a byte-length count in 8-bit systems · add NOT NULL where applicable. Partition tables: move hot spots to their own table to keep it in memory.

## 00:20:36.367 · PART 06 · DATABASES AT SCALE (CONTINUED) · Indexes: the double-edged sword

Indexes: the double-edged sword. Index the columns you SELECT, GROUP BY, ORDER BY, JOIN on. Indexes keep data in memory — more space, better reads. Writes slow down: every index must be updated too. Bulk loading: disable indexes → load → rebuild. And watch the query cache — it can cause performance issues

## 00:21:00.167 · PART 06 · DATABASES AT SCALE (CONTINUED) · BASE — the NoSQL counterpart to ACID

BASE — the NoSQL counterpart to ACID. Basically Available guarantees availability. Soft State state may change over time. Eventual Consistency consistent given no new input. In CAP terms, BASE chooses availability over consistency. Data is denormalized; joins happen in application code.

## 00:21:21.300 · PART 06 · DATABASES AT SCALE (CONTINUED) · Key-value store & document store

Key-value store & document store. Key-value store: Abstraction: hash table. O(1) reads/writes, memory or SSD backed. Lexicographic key order → fast key ranges. Redis, Memcached — the in-memory cache layer. Document store: Abstraction: KV store with documents as values. JSON/XML/binary documents in collections. Query by internal structure; SQL-like languages. MongoDB, CouchDB, DynamoDB. KV is the basis for document stores (and sometimes graph DBs). Documents: high flexibility for changing data.

## 00:22:03.267 · PART 06 · DATABASES AT SCALE (CONTINUED) · Wide-column store & graph database

Wide-column store & graph database. Wide column: Nested map: ColumnFamily<RowKey, Columns<ColKey, Value, Timestamp>>. Column = basic unit; column families ≈ SQL tables. Timestamps for versioning and conflict resolution. Bigtable → HBase, Cassandra — keys in lex order. Graph database: Abstraction: graph — nodes are records, arcs are relationships. Optimized for many foreign keys / many-to-many. Great for social networks; high performance on complex relations. Neo4j, FlockDB — newer, fewer tools, often REST-only. Wide column: very large datasets, high availability. Graph: relationship-heavy models.

## 00:22:51.700 · PART 06 · DATABASES AT SCALE (CONTINUED) · SQL or NoSQL?

SQL or NoSQL? Choose SQL when: Structured data, strict schema, relations. Complex joins and transactions matter. Clear patterns for scaling; mature tools. Fast index lookups. Choose NoSQL when: Semi-structured, flexible schema, non-relational. No complex joins; many TB–PB of data. Data-intensive workloads. Very high IOPS throughput. Sample NoSQL wins: clickstream ingest, leaderboards, shopping carts, hot tables, metadata lookups.

## 00:23:27.400 · PART 06 · DATABASES AT SCALE (CONTINUED) · A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency.

A relational database like SQL is a collection of data items organized in tables. NoSQL favors availability over consistency. Database section — know BOTH sides before the interview.

## 00:23:40.233 · PART 07 · CACHING & ASYNCHRONISM · Caching & Asynchronism

Part 04: Caching & Asynchronism. Why caching wins (and when it lies). Cache layers: client to database. Query-level vs object-level caching. Cache-aside, write-through, write-behind. Refresh-ahead & invalidation. Message queues & task queues. Back pressure & retries.

## 00:24:02.367 · PART 07 · CACHING & ASYNCHRONISM · Faster pages, lighter databases

Faster pages, lighter databases. Dispatcher checks for a previous result BEFORE executing the work. Absorbs uneven load: popular items skew partitions and cause bottlenecks. Improve page load times AND reduce load on servers and databases. Databases like uniform read/write distribution across partitions — caches keep hot keys off that hot path.

## 00:24:27.700 · PART 07 · CACHING & ASYNCHRONISM · Where you can put a cache

Where you can put a cache. The steps are. Client (OS / browser). CDN (static edge). Web server (reverse proxy). Application (Redis / Memcached). Database (built-in). Each layer trades freshness, cost, and invalidation complexity. Avoid file-based caching — it breaks cloning and autoscaling.

## 00:24:50.867 · PART 07 · CACHING & ASYNCHRONISM · In-memory stores between app and data

In-memory stores between app and data. Memcached and Redis hold data in RAM — far faster than disk databases. RAM is scarce: LRU invalidation evicts cold entries, keeps hot data. Redis extras: persistence option + built-in sorted sets, lists. What to cache: user sessions · fully rendered pages · activity streams · user graph data.

## 00:25:15.900 · PART 07 · CACHING & ASYNCHRONISM · Caching at the query level vs the object level

Caching at the query level vs the object level. Query level: Hash the query → store the result. Hard to delete one cached result for complex queries. One cell changes → purge every query that touches it. Object level: Treat data as objects your app already builds. Invalidate the object when underlying data changes. Workers can assemble objects from the latest cached object. Object level survives schema churn better — but requires app cooperation on every write path.

## 00:25:48.667 · PART 07 · CACHING & ASYNCHRONISM · Cache-aside (lazy loading)

Cache-aside (lazy loading). Application. Cache 1. get → MISS. Database 2. load entry. 3. add to cache → 4. return. The app owns storage reads/writes; the cache never talks to the DB. Memcached works this way. Also called lazy loading.

## 00:26:09.667 · PART 07 · CACHING & ASYNCHRONISM · Cache-aside in code

Cache-aside in code. Only requested data is cached. Costs: every miss = 3 trips; staleness until TTL or write-through; a new node starts EMPTY (cold start). Follow the highlighted line as it sweeps through the code.

## 00:26:29.667 · PART 07 · CACHING & ASYNCHRONISM · Write-through: the cache is the source of truth

Write-through: the cache is the source of truth. Application add / update entry. Cache main data store. Database SYNCHRONOUS write. Slow overall (every write hits disk) but reads of fresh data are instant and never stale. Users tolerate write latency more than read latency.

## 00:26:48.967 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Caching & Asynchronism — continued

Part 04B: Caching & Asynchronism — continued. Write-through vs write-behind. Refresh-ahead & the invalidation problem. Message queue workflow. Pick your broker carefully. Back pressure keeps queues honest. When NOT to go async.

## 00:27:06.967 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Write-through vs write-behind

Write-through vs write-behind. Write-through: Cache synchronously writes to the store. Never stale; predictable. New node caches nothing until updates arrive. Much of what is written may never be read (use TTL). Write-behind (write-back): Cache ASYNCHRONOUSLY flushes to the store. Fast writes — improved write performance. Data loss risk if cache dies before flush. Harder to implement than cache-aside / write-through.

## 00:27:35.567 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Refresh-ahead & the invalidation problem

Refresh-ahead & the invalidation problem. Refresh-ahead: auto-refresh recently accessed entries before expiry. Bad predictions make performance WORSE than no refresh-ahead. Cache invalidation is a difficult problem — know when to update the cache. You must maintain consistency between cache and the source of truth. Adding Redis/memcached means application changes everywhere

## 00:28:01.033 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Message queue workflow

Message queue workflow. The steps are. User posts a tweet. App publishes job to queue. User sees instant confirmation. Worker pulls job, processes. Result delivered to followers. The user is not blocked; the job runs in the background. Queues defer expensive work done in-line.

## 00:28:21.900 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Pick your broker carefully

Pick your broker carefully. Message brokers: Redis — simple broker, messages CAN be lost. RabbitMQ — popular, but AMQP protocol + self-managed nodes. Amazon SQS — hosted, higher latency, at-least-once delivery. Task queues: Receive tasks + data, run them, deliver results. Support scheduling. Computationally intensive background jobs. Celery — scheduling support, mostly Python.

## 00:28:52.100 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Back pressure keeps queues honest

Back pressure keeps queues honest. Queues larger than memory → cache misses, disk reads, slower everything. Limit queue size to protect throughput and response times for queued jobs. Full queue → server busy / HTTP 503 — client retries later. Retry with exponential backoff — never hammer a saturated system.

## 00:29:15.167 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · When NOT to go async

When NOT to go async. Inexpensive calculations — queueing costs more than doing it. Realtime workflows — queues add unacceptable delay. Introducing queues adds delays AND complexity. Design the happy path synchronously, THEN move the expensive tail async.

## 00:29:33.867 · PART 08 · CACHING & ASYNCHRONISM (CONTINUED) · Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up.

Cache invalidation is one of the hard problems — and it is the interviewer’s favorite follow-up. Caching section — prepare TTL, invalidation, and cold-start answers.

## 00:29:46.433 · PART 09 · NETWORKING, APIS & SECURITY · Networking, APIs & Security

Part 05: Networking, APIs & Security. HTTP: verbs, idempotency, cacheability. TCP: guarantees and their price. UDP: speed over certainty. RPC: procedures as a service. REST: resources as a service. RPC vs REST, side by side. Security fundamentals. Capstone: one request, end to end.

## 00:30:14.000 · PART 09 · NETWORKING, APIS & SECURITY · Request/response, self-contained, hop-by-hop

Request/response, self-contained, hop-by-hop. Clients issue requests; servers return content + completion status. A basic request = a verb (method) + a resource (endpoint). HTTP sits on top of TCP (and UDP) — application layer only. Idempotent = calling it many times has the same outcome.

## 00:30:38.867 · PART 09 · NETWORKING, APIS & SECURITY · The five verbs you must know cold

The five verbs you must know cold. GET, Reads a resource, Yes, Yes, Yes. POST, Creates a resource / triggers a process, No, No, If freshness info. PUT, Creates or replaces a resource, Yes, No, No. PATCH, Partially updates a resource, No, No, If freshness info. DELETE, Deletes a resource, Yes, No, No.

## 00:31:04.667 · PART 09 · NETWORKING, APIS & SECURITY · Connection-oriented, guaranteed delivery

Connection-oriented, guaranteed delivery. Connection established and terminated with a handshake. Sequence numbers + checksums keep packets ordered and intact. Flow control and congestion control prevent overwhelming receivers/networks. Cost: delays, less efficient than UDP. Use for: web servers, databases, SMTP, FTP, SSH — reliability over timeliness.

## 00:31:32.333 · PART 09 · NETWORKING, APIS & SECURITY · Connectionless: fast, unordered, lossy

Connectionless: fast, unordered, lossy. Datagrams guaranteed only at the datagram level — may arrive late, out of order, or never. No congestion control → generally more efficient. Can BROADCAST to the whole subnet — DHCP needs it before an IP exists. Use for: VoIP, video chat, streaming, realtime multiplayer — lowest latency wins. Late data is worse than loss · you implement your own error correction.

## 00:32:01.133 · PART 09 · NETWORKING, APIS & SECURITY · The reliability trade-off

The reliability trade-off. Use TCP when: You need ALL data to arrive intact. You want automatic throughput estimation. Correctness beats milliseconds. Use UDP when: You need the lowest latency. Late data is worse than lost data. You will write your own error correction. Scaling memcached at Facebook showed: at massive scale, even "reliable" protocols sometimes move to UDP.

## 00:32:27.700 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · Networking, APIs & Security — continued

Part 05B: Networking, APIs & Security — continued. Remote procedure call: a local call, remotely. Representational state transfer: resources, not procedures. Same operations, two styles. Costs of each style. The security basics every candidate should say. One request, end to end.

## 00:32:51.633 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · Remote procedure call: a local call, remotely

Remote procedure call: a local call, remotely. Client program calls the stub. Client stub marshals args + proc id. Network (client ↔ server modules). Server stub unmarshals, dispatches. Server procedure executes. Frameworks: Protobuf, Thrift, Avro. RPC exposes BEHAVIORS — often internal, hand-crafted for performance.

## 00:33:18.300 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · Representational state transfer: resources, not procedures

Representational state transfer: resources, not procedures. Client/server model — the server manages a set of resources. All communication must be STATELESS and CACHEABLE. Identify resources with URIs — same URI for every operation. Change representations with verbs/headers/body · self-descriptive errors (status codes). HATEOAS: the web service fully accessible in a browser. REST exposes DATA — minimal coupling, great for public APIs, horizontal scaling, partitioning

## 00:33:53.133 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · Same operations, two styles

Same operations, two styles. RPC = verbs over endpoints (behaviors). REST = CRUD over nouns (data). Public APIs usually prefer REST. Signup, POST /signup, POST /persons. Resign, POST /resign {personid}, DELETE /persons/1234. Read a person, GET /readPerson?personid=1234, GET /persons/1234. Update an item, POST /modifyItem {itemid, key}, PUT /persons/1234/items. Delete an item, POST /removeItem {itemid}, DELETE /persons/1234/items.

## 00:34:42.700 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · Costs of each style

Costs of each style. RPC drawbacks: Clients tightly coupled to the service. A new API per operation/use case. Hard to debug. Caching needs extra effort (Squid etc.). REST drawbacks: Awkward for non-hierarchical resources (e.g. "all updates in the past hour"). Five verbs may not fit (archive expired docs?). Nested data = multiple round trips per view. API growth over-fetches fields for old clients.

## 00:35:13.900 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · The security basics every candidate should say

The security basics every candidate should say. Encrypt in transit AND at rest. Sanitize all user inputs and exposed parameters. Use parameterized queries to prevent SQL injection. Apply the principle of least privilege. Go deeper with: API security checklist · OWASP top ten · security guide for developers.

## 00:35:36.600 · PART 10 · NETWORKING, APIS & SECURITY (CONTINUED) · One request, end to end

One request, end to end. The steps are. DNS resolves domain → IP. CDN serves static if cached. Load balancer routes to web tier. Reverse proxy / app server. Cache lookup → DB only on miss. Every part of this course lives on this path. Interviewers love candidates who can narrate a request across ALL of it.

## 00:36:00.500 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Interview Playbook: Case Studies & OOD

Part 06: Interview Playbook: Case Studies & OOD. 8 system design case studies. Pastebin & Twitter, deep dives. Web crawler, Mint, social graph. Query cache, sales rank, AWS scaling. Object-oriented design questions. The 24-question practice bank. Real-world architectures & blogs. Your 4-week study plan.

## 00:36:27.500 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design Pastebin.com (or Bit.ly)

Design Pastebin.com (or Bit.ly). Use cases: paste text → get random link · open link → view contents. Core: generate & store a hash of the full URL — MD5 + Base62. Lookup path: hash → database fetch → return original. Scale: cache hot pastes, expire async via queue, shard by key. Talk track extras: caching · async workers · communications · security · latency numbers.

## 00:36:57.700 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Pastebin high-level design

Pastebin high-level design. Client. Load balancer. Web servers. Hash service MD5 → Base62. Cache hot pastes. SQL / NoSQL store + index. Queue → workers analytics, expiry. Follow the 4 steps out loud: requirements → sketch → hash/schema deep dive → bottlenecks & sharding.

## 00:37:21.600 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design the Twitter timeline and search

Design the Twitter timeline and search. User posts tweet. Fanout service push to followers. Timeline service home / user timeline. Timeline cache (Redis). Search index keywords → tweets. Search queries. Fanout on write for timelines, cache the hot head of the list, index separately for search — discuss read:write ratio.

## 00:37:45.467 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design a web crawler

Design a web crawler. Crawl from a list of URLs: fetch → parse → extract links → enqueue. Handling duplicates: hash table of seen URLs. Determining when to update: priority by page rank / TTL per site. Search use case: input term → list of pages with titles and snippets. Scale: frontier queue, distributed fetchers, storage by domain

## 00:38:11.700 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design Mint.com

Design Mint.com. Connect a financial account → aggregate transactions. Service extracts transactions, then recommends a budget. Three use-case flows map directly onto 3 microservices. Scale: caching hot accounts, latency numbers for bank APIs, eventual consistency.

## 00:38:32.967 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design the data structures for a social network

Design the data structures for a social network. Core use case: search for a person → shortest path between users. Store: adjacency lists in SQL (friends table) or a graph DB. SQL scaling patterns: index user_id, cache hot profiles, shard by user. Trade-offs: SQL + app-side BFS vs Neo4j traversals — justify either.

## 00:38:58.200 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design a key-value cache for recent queries

Design a key-value cache for recent queries. Cache hit → return immediately; miss → run query, store result. Memory-bound: LRU eviction, bounded entry size, TTL. Expanding to many machines: consistent hashing, replication per node. Track: hit rate, eviction rate — tune cache size vs cost.

## 00:39:21.300 · PART 11 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD · Design Amazon's sales rank by category

Design Amazon's sales rank by category. Batch: compute the past week’s most popular products per category. Scheduled workers → denormalized ranking table per category. Serve reads from the precomputed table — cache aggressively. Scale: partition order stream, incremental updates, expire old weeks.

## 00:39:43.067 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Interview Playbook: Case Studies & OOD — continued

Part 06B: Interview Playbook: Case Studies & OOD — continued. Scale to millions of users on AWS. OOD questions — with full solutions in the repo. LRU cache: hash map + doubly linked list. Additional system design interview questions. Real-world architectures to study. Company architectures & engineering blogs.

## 00:40:07.933 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Scale to millions of users on AWS

Scale to millions of users on AWS. The steps are. Users+ LB + web/app tiers. Users++ RDS primary + replicas. Users+++ ElastiCache layer. Users++++ S3 + CloudFront CDN. Users+++++ SQS workers + sharding. Each step answers a bottleneck: more app servers → read replicas → cache → static offload → decouple with queues.

## 00:40:36.633 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · OOD questions — with full solutions in the repo

OOD questions — with full solutions in the repo. Design a hash map · Design an LRU cache. Design a call center · Design a deck of cards. Design a parking lot · Design a chat server. Follow the same structure: requirements → core objects → behavior → trade-offs.

## 00:40:57.633 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · LRU cache: hash map + doubly linked list

LRU cache: hash map + doubly linked list. Hash map key → node. HEAD. recent. older. TAIL. Get/promote to head in O(1); evict from tail in O(1). The interview classic that combines BOTH data structures.

## 00:41:18.633 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Additional system design interview questions

Additional system design interview questions. Full table with 24+ questions lives in the primer README — solve them in order of your target company’s domain. File sync service like Dropbox, youtube.com — Dropbox scaling talk. Search engine like Google, queue.acm.org · Stanford InfoLab. Google Docs, mobwrite · neil.fraser.name sync. Key-value store like Redis, Dynamo paper (Amazon). WhatsApp-style chat app, highscalability.com. Instagram-style photo sharing, highscalability.com. API rate limiter, stripe.com/blog/rate-limiters. Stock exchange (NASDAQ / Binance), Jane Street · limit-order-engine posts.

## 00:42:05.133 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Real-world architectures to study

Real-world architectures to study. Don’t chase details: identify shared principles, what problem each component solves, where it works and where it fails. Data processing, MapReduce · Spark · Storm, Distributed batch & streaming. Data store, Bigtable · HBase · Cassandra, Column-oriented at scale. Data store, DynamoDB · MongoDB · Spanner, Document & globally-distributed. File system, GFS · HDFS, Commodity-disk storage. Misc, Kafka · Zookeeper · Chubby · Dapper, Queues, coordination, tracing.

## 00:42:41.800 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Company architectures & engineering blogs

Company architectures & engineering blogs. Architectures: Twitter · Uber · WhatsApp · YouTube · Netflix · Facebook · Google. Blogs: Netflix Tech Blog · Uber Engineering · Stripe · High Scalability. Study articles for SHARED principles and patterns — not nitty-gritty details. Lessons learned > component checklists.

## 00:43:03.500 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Your 4-week interview sprint

Your 4-week interview sprint. Week 1: Parts 01–02: method, trade-offs, infrastructure. Flashcard the latency numbers. Week 2: Parts 03–05: databases, caching, async, networking. Sketch one architecture daily. Week 3: Part 06: solve 8 case studies on paper, timed, out loud (45 min each). Week 4: Question bank + company blogs. Mock interviews. Review only your weak spots.

## 00:43:37.633 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · The five moves of every strong answer

The five moves of every strong answer. 1: Clarify use cases, constraints, assumptions. 2: Sketch the high-level design, justify it. 3: Deep-dive core components. 4: Scale: LB, caches, sharding — with trade-offs. Then back it up with numbers: latency table, powers of two, and your 9s budget.

## 00:44:02.500 · PART 12 · INTERVIEW PLAYBOOK: CASE STUDIES & OOD (CONTINUED) · Learn from the open source community — then go design something great.

Learn from the open source community — then go design something great. github.com/johnlikescarrot/system-design-primer · Everything is a trade-off.

## 00:44:13.500 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Estimates, tails, and abuse resistance

Part thirteen: production depth. We drill estimation arithmetic, tail latency mathematics, overload protection, and then security, privacy, and abuse resistance as first-class design axes, not afterthoughts.

## 00:44:29.467 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Little's law sizes your concurrency

Little's law: concurrency equals throughput times latency. A thousand requests per second at two hundred milliseconds means two hundred requests in flight, so size your connection pools from that arithmetic, and always state whether you sized for average or peak.

## 00:44:47.267 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Spend the budget where users feel it

Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data. A budget with owners beats a hope.

## 00:45:00.833 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Fan-out multiplies your worst case

Fan-out multiplies tails. With a hundred parallel calls and one percent slow, there is a sixty-three percent chance at least one is slow, so your users live at the tail. Defend with deadlines, cancellation, and hedged requests.

## 00:45:17.267 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Retry storms and load shedding

Under overload, retries amplify the failure. Bound the queues, time out fast, retry with jitter and a strict attempt budget, open circuit breakers per dependency, and shed low-priority work early while protecting the core path.

## 00:45:33.233 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · A circuit breaker has three states

A circuit breaker cycles through three states. Closed means calls flow. Too many errors opens it, and calls fail fast without touching the struggling dependency. After a cooldown, a single probe call tests recovery.

## 00:45:48.700 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Backpressure is a contract, end to end

Backpressure is a contract. Every queue needs a bound, a policy, and a metric. Producers must feel pressure through rate signals and retry hints, admission control at the edge beats collapse at the core, and you should autoscale on queue age.

## 00:46:05.333 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Authentication happens once, authorization everywhere

Authenticate once at the edge, but authorize everywhere. The gateway terminates TLS and verifies tokens, while every service re-checks tenant and object-level permissions before touching data, because a single missing check leaks across tenants.

## 00:46:22.200 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Opaque sessions vs bearer tokens

Opaque sessions give instant revocation at the cost of a lookup per request. Signed bearer tokens avoid the lookup but are hard to revoke before expiry, so keep lifetimes short with a refresh flow. Choose by revocation needs.

## 00:46:37.967 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Design for the hostile client

Design for the hostile client. Rate-limit per user, per IP, per tenant, and per endpoint. Defend credential stuffing with slow failures and anomaly signals, and give every public write an abuse case with a cost cap.

## 00:46:53.167 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Name the threat, the control, the cost

Present threats as a table: the threat, the primary control, and what it costs. Account takeover wants multi-factor and anomaly checks. Tenant leaks want authorization in the data layer. Every control has a price; name it.

## 00:47:09.700 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Privacy by design is an architecture input

Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features. Remember that logs and traces are data stores too, and must redact personal data.

## 00:47:26.067 · PART 13 · PRODUCTION DEPTH I: ESTIMATES, TAILS, SECURITY & ABUSE · Hope is not a capacity plan.

Hope is not a capacity plan. Estimate with arithmetic, budget latency per layer, shed load deliberately, and measure everything. That discipline is what scale actually means.

## 00:47:38.600 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Evolve safely, stay correct, pay knowingly

Part fourteen: evolution and correctness. Zero-downtime migrations, reliable side effects with the outbox pattern, consensus and quorums, multi-region strategies, and cost engineering.

## 00:47:52.533 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Expand, migrate, contract — in that order

Zero-downtime migration follows expand, migrate, contract. Add the new schema alongside the old, dual-write and backfill with checkpoints, cut reads over, and only then contract by dropping the old shape. Every step before contract is reversible.

## 00:48:10.533 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Backfills are production jobs, safely

Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget. Verify with counts, checksums, and shadow reads before cutover, and write the rollback trigger down in advance.

## 00:48:27.100 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · The outbox makes database + message atomic

The outbox pattern writes the business state and the event in one database transaction. A relay publishes marked rows to the queue, and consumers stay idempotent, because delivery is at-least-once. This removes the dual-write window entirely.

## 00:48:43.300 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Exactly-once is a property you build, not buy

Exactly-once delivery across a network is not a product feature, it is a property you build. Clients retry with an idempotency key per logical operation, you store the key with its result, and at-least-once delivery plus idempotent handling gives you effectively once.

## 00:49:01.167 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · 2PC vs sagas: block everyone, or compensate

Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world. Sagas instead run local transactions with compensating actions like refunds, which fits across services.

## 00:49:17.933 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Choreographed saga: order, pay, reserve, notify

In a choreographed saga, each service reacts to events and publishes the next. The interview move is drawing the compensations before the happy path: if reservation fails, refund the payment; if payment fails, cancel the order.

## 00:49:34.067 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Quorum arithmetic guards every decision

Quorum arithmetic: two f plus one nodes tolerate f failures. Three nodes survive one loss, five survive two. And whenever reads plus writes exceed the replica count, the quorums overlap at a node that remembers the latest write.

## 00:49:50.267 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Terms, leaders, and why wall clocks lie

Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect. Wall clocks skew across machines, so ordering must follow causality with logical or hybrid logical clocks.

## 00:50:06.633 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Active-active vs active-passive

Active-passive keeps one writer region and simple failover. Active-active serves local latency everywhere but forces you to solve conflicts, usually by geo-partitioning ownership or merging with conflict-free replicated data types.

## 00:50:22.733 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Cost engineering is design, not accounting

Cost engineering is design. Quote unit economics, like cost per thousand requests. Tier storage by lifecycle with deletion dates. Watch egress, which often dominates at scale, and shift flexible work to batch and spot capacity.

## 00:50:40.033 · PART 14 · PRODUCTION DEPTH II: EVOLUTION, CORRECTNESS, REGIONS & COST · Migrations are a product feature.

Migrations are a product feature. Ship reversible steps, explicit compensations, and known costs, and your system can evolve for years without a heroic rewrite.

## 00:50:52.133 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Chat, media, payments, and search

Part fifteen: extended case studies. Chat with per-conversation sequencing, notifications with manners, media upload pipelines, payment ledgers with idempotency, and search indexes.

## 00:51:06.067 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Messages need order inside the conversation

Design chat around per-conversation sequence numbers from a single writer. Presence is ephemeral and lossy by design. Read state is a per-user cursor. And fan-out choices follow the familiar hybrid rule from timelines.

## 00:51:21.133 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Chat path: socket, sequencer, store, push

The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push. Persist before pushing, because the store is the truth that clients resync from.

## 00:51:35.667 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Notifications: fan-out with manners

Notifications need manners. Each channel multiplies volume and cost, so budget them. Preferences, quiet hours, and digests are core logic. Throttle and coalesce bursts, and make every send idempotent with a reconciled ledger.

## 00:51:52.367 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Upload once, derive many renditions

Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload. Workers then derive renditions and thumbnails asynchronously, and the CDN serves adaptive streaming.

## 00:52:07.967 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Payments: invariants before features

Payments design starts with invariants. A double-entry ledger where every cent has a debit and a credit. An idempotency key per charge. An explicit money state machine. And webhooks treated as signals to reconcile, never as truth.

## 00:52:24.867 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Hold generously, capture carefully

Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits. Reservations reuse this shape: a time-to-live hold on seats or stock that converts or expires.

## 00:52:41.000 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Search is an inverted index plus ranking

Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals. Analyzer consistency between indexing and querying is critical, and zero-result logs drive the improvements.

## 00:52:57.200 · PART 15 · EXTENDED CASES I: CHAT, MEDIA, PAYMENTS & SEARCH · Scale the pattern, not the special case.

Scale the pattern, not the special case. Sequencing, fan-out, idempotency, holds, and indexes recur across every extended case study in this course.

## 00:53:09.233 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Recommendations to the mock interview

Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.

## 00:53:23.667 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Recommend: candidates, rank, feedback

Recommendation systems have three stages. Generate candidates cheaply from collaborative and content signals, rank dozens carefully with explainable blends, and close the feedback loop with logged impressions, guarding position bias and reserving exploration slots.

## 00:53:41.733 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Collaborative editing: order the operations

Collaborative editing means ordering concurrent operations. Operational transformation transforms them against a server sequence. Conflict-free replicated data types merge commutatively without a center. Either way, presence rides a separate channel and snapshots bound the log.

## 00:54:01.033 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Location and dispatch: index space, match markets

Location systems grid the earth into cells so two-dimensional search becomes key ranges. Dispatch is matching under time pressure, balancing ETA and supply. Location streams are lossy by design, and cold-start markets need liquidity before algorithms.

## 00:54:18.533 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Ads and experiments: auctions meet statistics

Ad systems rank by bid times quality, so junk winners do not degrade the user experience. Frequency capping and pacing smooth budgets. And experiments need sample-size math plus predeclared guardrail metrics that veto harmful wins.

## 00:54:35.400 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Your 45 minutes, minute by minute

Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs. The clock is a design tool; use it out loud.

## 00:54:52.933 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Follow-ups the interviewer is really asking

Decode the follow-ups. What fails first probes measurement versus guessing. A celebrity breaking the system probes hot partitions and fan-out. How consistent probes whether you can walk the spectrum per data type. Cost probes seniority.

## 00:55:09.967 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · LRU cache: hash map plus doubly linked list

For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order. Gets and puts move the node to the head; eviction removes the tail.

## 00:55:24.333 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Model behavior first, data second

In object-oriented design, model behavior first and data second. Enumerate parking spot states, chain call-center escalation by rank, compose decks from cards, and specify hash-map resizing and collision policy as observable behavior.

## 00:55:41.900 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Pick your runway and rehearse accordingly

Pick your runway. Two weeks is a breadth sprint with one mock. Four weeks adds daily timed deep-dives. Eight weeks specializes into production depth and weekly mocks. Either way, rehearse estimation and failure drills daily, out loud.

## 00:55:58.700 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Your 60-second close, every time

Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.

## 00:56:14.000 · PART 16 · EXTENDED CASES II & THE INTERVIEW LAB · Design is a conversation with constraints.

Design is a conversation with constraints. Lead it, quantify it, and close it. You now have the complete method, the numbers, the patterns, and the rehearsal plan. Go build, and good luck in the room.
