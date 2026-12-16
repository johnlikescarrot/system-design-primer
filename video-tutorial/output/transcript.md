# System Design Primer — Masterclass

Full transcript (34 slides, ~19:06).

## 01 — System Design Primer [00:00]

Welcome to the complete System Design Primer masterclass. This is the most comprehensive tutorial ever produced on this subject. In this video you will learn how to design any large-scale system and prepare for every system design interview. We will cover the entire Primer: foundations, building blocks, eight full system designs, object-oriented design, and the interview playbook. Let's begin.

**Takeaway:** Goal: design ANY system at scale + ace ALL system design interviews.

## 02 — Why System Design? [00:24]

Why system design? Two reasons. First, learning to design scalable systems makes you a better engineer. Second, system design is a required part of the technical interview at many tech companies. This Primer is an organized, open-source collection of resources that were scattered across the web. You will practice common interview questions and compare your answers with sample solutions, code, and diagrams.

**Takeaway:** Two goals: build at scale + pass the interview. Both need trade-off thinking.

## 03 — Study Guide [00:52]

How to study depends on your timeline. Short timeline: aim for breadth and solve some questions. Medium: breadth plus some depth, solve many. Long: breadth plus more depth, solve most. Everyone should read the system design topics, a few real-world architectures, and how to approach an interview question. You do not need to know everything. Start broad, then go deeper in a few areas based on your experience and target companies.

**Takeaway:** Breadth first. Depth where it matters for your role and companies.

## 04 — How to Approach ANY Question [01:22]

Here is the framework for any system design interview. Step one: outline use cases, constraints, and assumptions. Ask who uses it, how many users, how much data, requests per second, read to write ratio. Step two: create a high-level design. Sketch main components and justify your ideas. Step three: design core components in detail, like hashing, schema, and API. Step four: scale the design. Identify bottlenecks and address them with load balancers, caching, and sharding. Everything is a trade-off.

**Takeaway:** Use cases → high-level → core → scale. Always justify with trade-offs.

## 05 — Back-of-Envelope + Latency Numbers [01:58]

You will be asked to estimate by hand. Memorize powers of two: two to the ten is about one thousand, two to twenty about one million, two to thirty about one billion. Memorize latency numbers: L1 cache about one nanosecond, RAM about one hundred nanoseconds, SSD about one hundred microseconds, disk seek about ten milliseconds, network round trip about one hundred milliseconds. Use these to size storage, queries per second, bandwidth, and cache before you draw anything.

**Takeaway:** Estimate first. Numbers kill hand-waving and guide every later choice.

## 06 — Performance vs Scalability [02:30]

Performance versus scalability. Performance is the speed of one system. Scalability is the ability to handle growth. A system can be fast but not scalable, or scalable but slow. You need both. Optimize the hot path for performance, and plan for horizontal growth for scalability. The Primer starts here because every later decision is one of these two.

**Takeaway:** Performance = speed now. Scalability = growth later. Design for both.

## 07 — Latency vs Throughput [02:58]

Latency versus throughput. Latency is the time for one request. Throughput is how many requests per second the system sustains. Low latency does not mean high throughput. Batching trades one for the other. In every interview, ask for the latency budget, peak requests per second, and read to write ratio. Those three numbers drive the whole design.

**Takeaway:** Latency = how fast. Throughput = how much. Ask both, every time.

## 08 — Availability vs Consistency + CAP [03:26]

Availability versus consistency, and the CAP theorem. Consistency means all nodes see the same data. Availability means every request gets a response. The CAP theorem says when the network partitions, you must choose consistency or availability, never both. CP systems choose consistency, like a bank ledger. AP systems choose availability, like DNS or a shopping cart. Partition tolerance is mandatory in distributed systems, so the real choice is CP or AP.

**Takeaway:** Partitions are inevitable. Choose CP for correctness, AP for uptime.

## 09 — Consistency Patterns [04:02]

Consistency patterns. Weak consistency gives no guarantees. Eventual consistency means writes propagate and all replicas converge, given no new writes. Strong consistency means reads see the latest write, at the highest cost. Social feeds can be eventual. Money movement needs strong. Most real systems are mixed, and you must say which you choose for each data type and why.

**Takeaway:** Consistency is a spectrum. Match it to the cost of being wrong.

## 10 — Availability Patterns [04:32]

Availability patterns. Fail-over can be active-passive with a standby, or active-active where both serve. Replication can be master-slave or master-master, synchronous or asynchronous. Learn the numbers: ninety-nine point nine percent is forty-three minutes down per month. Ninety-nine point nine nine is four point three minutes. Ninety-nine point nine nine nine is twenty-six seconds. Layers in series multiply downtime. Parallel layers help.

**Takeaway:** Availability is math: series hurts, parallel helps. Quote the numbers.

## 11 — Domain Name System (DNS) [05:04]

Domain Name System. DNS resolves domain names to IP addresses through a hierarchy: root, top-level domain, authoritative server. Caching at every level with TTLs makes it fast, but stale answers are both a feature and a risk. Round-robin DNS is a poor man's load balancer with no health checks. GeoDNS routes users to the nearest or healthiest region. DNS is the first hop of every request, so mention it in every design.

**Takeaway:** DNS = global, cached, hierarchical routing. Mention TTL + GeoDNS.

## 12 — Content Delivery Network (CDN) [05:32]

Content Delivery Network. CDNs move bytes closer to users. Push CDNs push content to the edge on publish. They are fast but churn on updates. Pull CDNs pull on first miss. They are simpler but pay first-hit latency. Cache static assets with long TTLs and versioned URLs. A CDN offloads origin bandwidth and cuts latency by ten to one hundred times. Always put a CDN in front of static content.

**Takeaway:** Push = publish-time. Pull = first-miss. Static assets belong on CDN.

## 13 — Load Balancer [06:02]

Load balancer. Layer four routes by IP and port. It is fast but blind. Layer seven routes by path, cookies, and headers. It is smart but needs TLS termination. Active-passive keeps a standby idle. Active-active makes all servers serve, but needs globally consistent data. Horizontal scaling means adding identical servers behind the load balancer, with health checks and sticky sessions where needed. The load balancer is your first scaling lever.

**Takeaway:** L4 = fast/blind. L7 = smart/HTTP-aware. Scale horizontally behind LB.

## 14 — Reverse Proxy (Web Server) [06:36]

Reverse proxy versus load balancer. A reverse proxy sits in front of servers. It hides topology, terminates TLS, and caches. A load balancer distributes across a pool with health checks and algorithms like least connections and round robin. In practice they combine: load balancer to reverse proxy like nginx to app servers. Reverse proxies also do rate limiting, compression, static serving, and sanitization.

**Takeaway:** Proxy = front door + TLS + cache. LB = pool distribution. Use both.

## 15 — Application Layer: Microservices [07:04]

Application layer and microservices. Microservices are small services with their own data and deploys. They give scale and team autonomy, but cost network hops, distributed transactions, and observability burden. Service discovery uses a registry like Consul or ZooKeeper with client-side or server-side load balancing. Split on bounded contexts, not on every function. Start with a monolith unless scale or team boundaries force a split.

**Takeaway:** Microservices trade simplicity for autonomy. Split on boundaries.

## 16 — Database: RDBMS [07:34]

Database, relational systems. Master-slave replication sends writes to the master and reads to replicas, with eventual consistency on replicas. Master-master lets both accept writes but needs conflict resolution. Federation splits by function, like users database and orders database. Sharding splits by key, like user ID hash. Sharding is the last resort because resharding is painful. Denormalize and tune SQL with indexes and explain plans before you shard.

**Takeaway:** Replicate → federate → denormalize → tune → shard (in that order).

## 17 — Database: NoSQL + SQL or NoSQL? [08:12]

NoSQL. Key-value stores like Redis and DynamoDB give O-one lookup for sessions, cache, and leaderboards. Document stores like MongoDB hold JSON blobs for flexible catalogs. Wide-column stores like Cassandra handle massive write scale for time series and counters. Graph databases like Neo4j model relationships for social graphs, fraud, and recommendations. Choose SQL when joins and transactions matter. Choose NoSQL when scale and access pattern demand it. The access pattern decides.

**Takeaway:** Access pattern decides: KV / document / wide-column / graph / SQL.

## 18 — Cache [08:48]

Cache. Caching exists at every layer: client, CDN, web server, application, database query, and object. Cache-aside is most common: the app checks cache, loads from the database on miss, then fills cache. Write-through writes cache and database together. Write-behind flushes asynchronously. Refresh-ahead refreshes before expiry for hot keys. Always define TTL and invalidation strategy. Cache is the cheapest scale lever you have.

**Takeaway:** Cache-aside + TTL + invalidation. Cheapest scale lever — use it first.

## 19 — Asynchronism [09:24]

Asynchronism. Message queues like SQS and Kafka decouple producers and consumers and buffer spikes. Task queues like Celery and Sidekiq run background jobs like email, image resize, and billing. Back pressure is how a slow consumer signals the producer to pause, drop, or shed load. Asynchronous design buys availability and burst absorption at the cost of eventual consistency. Use queues wherever latency can be traded for reliability.

**Takeaway:** Queues decouple + absorb bursts. Back pressure prevents cascades.

## 20 — Communication: TCP · UDP · RPC · REST [09:54]

Communication. TCP is reliable, ordered, with congestion control. Use it for web, APIs, and database traffic. UDP is fast but unreliable and unordered. Use it for video, gaming, DNS, and metrics. RPC like gRPC and Thrift is typed, binary, and streaming for service-to-service calls. REST is stateless HTTP with JSON for public APIs. It is browser-friendly and cacheable. Pick per channel: reliability for correctness, speed for real-time.

**Takeaway:** TCP = reliable. UDP = fast. RPC = typed internal. REST = public HTTP.

## 21 — Security Essentials [10:24]

Security essentials. Threat-model every design. Authentication and authorization with OAuth two and OIDC plus JWT, with least privilege and scoped tokens. Encryption with TLS everywhere, encrypt at rest, and rotate keys with a KMS. Abuse protection with rate limits, CAPTCHA, input validation, and SQL injection and XSS guards. Audit logs and an incident plan. Assume breach and design for blast radius. Security is not a feature you add at the end.

**Takeaway:** Auth + TLS + least privilege + rate limits. Threat-model first.

## 22 — Design Pastebin / Bit.ly (URL Shortener) [10:52]

First system design: Pastebin or Bitly, the URL shortener. API: post a long URL, get a short code. Get the short code, redirect to the long URL. Hashing with MD5 plus Base sixty-two gives about three point five trillion combinations with seven characters. Or use a database auto-increment plus Base sixty-two. Collisions are handled with check-then-insert or pre-allocated ID blocks. Schema: short URL hash as primary key, long URL, created time, hit count. Scale with load balancer, cache hot redirects in Redis, and read replicas. One hundred million URLs is about one hundred gigabytes.

**Takeaway:** Shortener = hashing + schema + cache hot redirects. Start here in interviews.

## 23 — Design Twitter Timeline + Search [11:36]

Second design: Twitter timeline and search. Write a tweet, store it, and fan out to followers home timelines. Fan-out on write precomputes timelines. Reads are fast but writes are heavy, and celebrities hurt. Fan-out on read merges at read time. Writes are light but reads are slow. The hybrid wins: precompute for normal users, merge on read for celebrities. Search uses an inverted index from term to document IDs, sharded, with autocomplete via trie. Scale with cached home timelines in Redis, sharding by user ID, and CDN for media.

**Takeaway:** Timeline = fan-out trade-off. Hybrid (write for most, read for celebs) wins.

## 24 — Design a Web Crawler [12:24]

Third design: web crawler. A frontier queue holds URLs to crawl, prioritized by PageRank and freshness. Politeness means per-host rate limits and respecting robots text. Do not hammer sites. Deduplication uses URL normalization and content hash like SimHash. Store raw HTML in a blob store and parsed links in a graph or key-value store. Use MapReduce for distributed parsing and indexing, with incremental recrawl on change. The crawler is a pipeline: fetch, parse, dedup, store, index.

**Takeaway:** Crawler = frontier + politeness + dedup + MapReduce pipeline.

## 25 — Design Mint.com (Aggregation) [13:04]

Fourth design: Mint dot com, financial aggregation. Ingest bank APIs or scraping into raw transactions with idempotent IDs. Categorize with rules plus a machine learning classifier from merchant to category. Deduplicate by transaction ID, amount, and date so replays do not double count. Use MapReduce for daily aggregation by user and category, precomputing balances. Privacy is critical: encrypt PII, tokenize credentials, strict access logs. Aggregation is ingest, dedup, categorize, aggregate.

**Takeaway:** Mint = idempotent ingest + categorize + MapReduce aggregates.

## 26 — Design Social Graph Data Structures [13:44]

Fifth design: social graph data structures. Model with adjacency lists: user to friends, plus reverse index. Edges are follows. Store in a graph database for traversals and key-value for lookups, hybrid. Shard by user ID, with hot users like celebrities on dedicated partitions. Traversal uses breadth-first search with depth limit and cache. Avoid N-plus-one queries. Privacy needs edge-level access controls. Friends of friends is not public by default. Relationships are data, so design for traversal cost.

**Takeaway:** Social graph = adjacency + hybrid store + bounded BFS + edge ACLs.

## 27 — Design Query Cache (Search KV Store) [14:22]

Sixth design: query cache, a key-value store for search. Key is normalized query hash, value is top-K results precomputed. Write path: index updates invalidate or refresh affected query keys. Read path: cache hit in Redis returns immediately. Miss goes to the search cluster, then fills cache. TTL by query popularity: hot queries long TTL, tail queries short. Consistency can be eventual. Stale search beats slow search. Cache the answer, not just the page.

**Takeaway:** Query cache = hash(query) → top-K. Invalidate on index update.

## 28 — Design Sales Rank (Amazon) [15:00]

Seventh design: sales rank, like Amazon best sellers. Signal is units sold per time window, weighted by recency with decay. MapReduce maps product and sale, then reduces to product score hourly or daily. Store ranked lists per category in key-value, paginate with cursor. Cold start: new products get category priors, not zero rank. Abuse: filter refunds and fraud before ranking. Garbage in, garbage rank. Ranking is aggregation plus decay plus abuse filtering.

**Takeaway:** Sales rank = velocity + decay + MapReduce + abuse filter.

## 29 — Scaling on AWS (Step by Step) [15:38]

Eighth design: scaling on AWS, step by step. Start with a single server. Then load balancer plus two app servers. Then CDN for static. Then cache with ElastiCache. Then read replicas. Then shard or NoSQL. Then queues for async with SQS. Then multi-AZ. Then multi-region with Route fifty-three. At each step, measure the bottleneck first, add one lever, then re-measure. Never add everything at once. Incremental scaling is the professional way.

**Takeaway:** Scale incrementally: measure → one lever → re-measure. Never big-bang.

## 30 — OOD Interview Questions (with Solutions) [16:18]

Object-oriented design interview questions with solutions. Hash table: chaining versus open addressing, load factor, resize. LRU cache: hash map plus doubly-linked list for O-one get and put. Deck of cards, parking lot, call center: enums, state, strategy patterns. Online chat: presence, routing, offline queue, polling versus push. All solutions are in Python with notebooks in the solutions folder. OOD interviews test modeling, not algorithms. Name the patterns as you code.

**Takeaway:** OOD = model the domain. Name patterns (strategy, state, observer).

## 31 — Real-World Architectures + Company Blogs [16:58]

Real-world architectures and company blogs. Learn from production: Google, Amazon, Facebook, and Twitter engineering blogs. Study failure stories and outages. They teach more than success stories. Map blog patterns back to Primer blocks: CDN, cache, sharding, queues. In interviews, cite a real system and its trade-off to sound senior. The best candidates connect theory to production reality.

**Takeaway:** Read production blogs. Cite real trade-offs in interviews.

## 32 — Interview Day Playbook [17:28]

Interview day playbook. Open by restating use cases, constraints, and assumptions in two minutes. Draw the high-level diagram first, with labels and arrows, no code yet. Deep-dive one core component to schema and API level. Scale by naming bottleneck, lever, trade-off, and number: requests per second, gigabytes, milliseconds. Close by recapping trade-offs, what you would build first as an MVP, and risks. That structure sounds senior even when the system is new.

**Takeaway:** Restate → draw → deep-dive → scale with numbers → recap trade-offs.

## 33 — Appendix + Resources + Next Steps [18:04]

Appendix and resources. Use the Anki flashcard decks for spaced repetition: system design, exercises, and OO design. Review the appendix: powers of two, latency numbers, additional questions. Further reading: High Scalability, company blogs, and the scalability video lecture. Next steps: solve all eight system designs and six OOD problems in the solutions folder, then re-watch this video. Retention comes from practice, not just watching.

**Takeaway:** Anki + solve all solutions + re-watch. Practice beats re-reading.

## 34 — You Can Design ANY System [18:34]

You can design any system. Recap the entire Primer in sixty seconds. Framework: use cases, high-level, core, scale, with numbers. Blocks: DNS, CDN, load balancer, proxy, database, cache, queues, RPC and REST. Trade-offs: CAP, consistency, availability. Everything is a trade-off. Designs: shortener, Twitter, crawler, Mint, graph, cache, rank, AWS. Now pause, sketch one design from memory, and compare with the solutions folder. That is how you master this field. Good luck in your interviews.

**Takeaway:** Framework + blocks + trade-offs + 8 designs. Now go sketch one.

