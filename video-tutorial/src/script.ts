/**
 * Full tutorial script — covers the ENTIRE System Design Primer.
 * Source: README.md (all sections) + solutions/system_design/* + solutions/object_oriented_design/*
 * Each slide: bullets (burned-in), diagram kind, duration, narration (transcript + TTS).
 */

export type DiagramKind =
  | "none"
  | "roadmap"
  | "framework"
  | "envelope"
  | "perfscale"
  | "latency"
  | "cap"
  | "consistency"
  | "availability"
  | "dns"
  | "cdn"
  | "loadbalancer"
  | "proxy"
  | "microservices"
  | "database"
  | "nosql"
  | "cache"
  | "async"
  | "communication"
  | "security"
  | "pastebin"
  | "twitter"
  | "crawler"
  | "mint"
  | "socialgraph"
  | "querycache"
  | "salesrank"
  | "aws"
  | "ood"
  | "interview";

export interface Slide {
  id: string;
  chapter: string;
  title: string;
  subtitle: string;
  bullets: string[];
  diagram: DiagramKind;
  durationSec: number;
  narration: string;
  takeaway: string;
}

export const SLIDES: Slide[] = [
  {
    id: "01-title",
    chapter: "00 · Welcome",
    title: "System Design Primer",
    subtitle: "The Complete Masterclass — Design ANY Large-Scale System",
    bullets: [
      "One video. Every topic in the Primer. Every interview question.",
      "Foundations → Building blocks → 8 system designs → OOD → Interview playbook",
      "Learn the trade-offs. Pass the interview. Ship at scale.",
    ],
    diagram: "roadmap",
    durationSec: 24,
    narration:
      "Welcome to the complete System Design Primer masterclass. This is the most comprehensive tutorial ever produced on this subject. In this video you will learn how to design any large-scale system and prepare for every system design interview. We will cover the entire Primer: foundations, building blocks, eight full system designs, object-oriented design, and the interview playbook. Let's begin.",
    takeaway: "Goal: design ANY system at scale + ace ALL system design interviews.",
  },
  {
    id: "02-motivation",
    chapter: "00 · Welcome",
    title: "Why System Design?",
    subtitle: "Motivation — from the Primer",
    bullets: [
      "Learn to design scalable systems → become a better engineer",
      "System design is a required interview round at top tech companies",
      "This repo = organized collection of scattered resources, open source",
      "Practice common questions + compare with sample solutions & diagrams",
    ],
    diagram: "none",
    durationSec: 28,
    narration:
      "Why system design? Two reasons. First, learning to design scalable systems makes you a better engineer. Second, system design is a required part of the technical interview at many tech companies. This Primer is an organized, open-source collection of resources that were scattered across the web. You will practice common interview questions and compare your answers with sample solutions, code, and diagrams.",
    takeaway: "Two goals: build at scale + pass the interview. Both need trade-off thinking.",
  },
  {
    id: "03-study-guide",
    chapter: "00 · Welcome",
    title: "Study Guide",
    subtitle: "Short / Medium / Long timelines — breadth first, then depth",
    bullets: [
      "Short: breadth across topics + solve SOME questions",
      "Medium: breadth + some depth + solve MANY questions",
      "Long: breadth + more depth + solve MOST questions",
      "Everyone: read topics, real-world architectures, interview approach",
      "You do NOT need to know everything — start broad, go deep in a few areas",
    ],
    diagram: "roadmap",
    durationSec: 30,
    narration:
      "How to study depends on your timeline. Short timeline: aim for breadth and solve some questions. Medium: breadth plus some depth, solve many. Long: breadth plus more depth, solve most. Everyone should read the system design topics, a few real-world architectures, and how to approach an interview question. You do not need to know everything. Start broad, then go deeper in a few areas based on your experience and target companies.",
    takeaway: "Breadth first. Depth where it matters for your role and companies.",
  },
  {
    id: "04-framework",
    chapter: "01 · Interview Framework",
    title: "How to Approach ANY Question",
    subtitle: "The 4-step framework — you lead the open-ended conversation",
    bullets: [
      "Step 1: Outline use cases, constraints, assumptions — who, how many, RPS, read/write ratio",
      "Step 2: High-level design — sketch components, justify every choice",
      "Step 3: Core components — dive into the hardest 1–2 pieces (schema, API, hashing)",
      "Step 4: Scale — find bottlenecks, add LB / cache / sharding, discuss trade-offs",
      "Back-of-envelope: powers of two + latency numbers (Appendix)",
    ],
    diagram: "framework",
    durationSec: 36,
    narration:
      "Here is the framework for any system design interview. Step one: outline use cases, constraints, and assumptions. Ask who uses it, how many users, how much data, requests per second, read to write ratio. Step two: create a high-level design. Sketch main components and justify your ideas. Step three: design core components in detail, like hashing, schema, and API. Step four: scale the design. Identify bottlenecks and address them with load balancers, caching, and sharding. Everything is a trade-off.",
    takeaway: "Use cases → high-level → core → scale. Always justify with trade-offs.",
  },
  {
    id: "05-envelope",
    chapter: "01 · Interview Framework",
    title: "Back-of-Envelope + Latency Numbers",
    subtitle: "Estimate by hand — powers of two & latency every programmer should know",
    bullets: [
      "2^10 ≈ 1K · 2^20 ≈ 1M · 2^30 ≈ 1B · 2^32 ≈ 4B",
      "Memory: 1 KB → 1 MB → 1 GB → 1 TB (×1024 each step)",
      "Latency: L1 cache ~1ns · RAM ~100ns · SSD ~100µs · Disk seek ~10ms · Network RTT ~100ms",
      "Use estimates to size storage, QPS, bandwidth, and cache before you draw",
    ],
    diagram: "envelope",
    durationSec: 32,
    narration:
      "You will be asked to estimate by hand. Memorize powers of two: two to the ten is about one thousand, two to twenty about one million, two to thirty about one billion. Memorize latency numbers: L1 cache about one nanosecond, RAM about one hundred nanoseconds, SSD about one hundred microseconds, disk seek about ten milliseconds, network round trip about one hundred milliseconds. Use these to size storage, queries per second, bandwidth, and cache before you draw anything.",
    takeaway: "Estimate first. Numbers kill hand-waving and guide every later choice.",
  },
  {
    id: "06-perfscale",
    chapter: "02 · Foundations",
    title: "Performance vs Scalability",
    subtitle: "Start here — the two words everyone confuses",
    bullets: [
      "Performance = speed of ONE system (latency, throughput for a fixed size)",
      "Scalability = ability to handle GROWTH (more users, data, load)",
      "A system can be fast but not scalable — and scalable but slow",
      "Design for both: optimize hot paths AND plan horizontal growth",
    ],
    diagram: "perfscale",
    durationSec: 28,
    narration:
      "Performance versus scalability. Performance is the speed of one system. Scalability is the ability to handle growth. A system can be fast but not scalable, or scalable but slow. You need both. Optimize the hot path for performance, and plan for horizontal growth for scalability. The Primer starts here because every later decision is one of these two.",
    takeaway: "Performance = speed now. Scalability = growth later. Design for both.",
  },
  {
    id: "07-latency",
    chapter: "02 · Foundations",
    title: "Latency vs Throughput",
    subtitle: "How fast vs how much — you need both numbers",
    bullets: [
      "Latency = time for ONE request (ms) — p50 / p99 matter",
      "Throughput = requests per second (RPS / QPS) the system sustains",
      "Low latency ≠ high throughput: batching trades one for the other",
      "Always ask: latency budget? Peak RPS? Read:write ratio?",
    ],
    diagram: "latency",
    durationSec: 28,
    narration:
      "Latency versus throughput. Latency is the time for one request. Throughput is how many requests per second the system sustains. Low latency does not mean high throughput. Batching trades one for the other. In every interview, ask for the latency budget, peak requests per second, and read to write ratio. Those three numbers drive the whole design.",
    takeaway: "Latency = how fast. Throughput = how much. Ask both, every time.",
  },
  {
    id: "08-cap",
    chapter: "02 · Foundations",
    title: "Availability vs Consistency + CAP",
    subtitle: "CAP theorem — when networks partition, you must choose",
    bullets: [
      "Consistency = all nodes see the same data at the same time",
      "Availability = every request gets a (non-error) response",
      "CAP: under a network PARTITION you can have C or A — never both",
      "CP = consistency + partition tolerance (e.g. bank ledger)",
      "AP = availability + partition tolerance (e.g. DNS, shopping cart)",
    ],
    diagram: "cap",
    durationSec: 36,
    narration:
      "Availability versus consistency, and the CAP theorem. Consistency means all nodes see the same data. Availability means every request gets a response. The CAP theorem says when the network partitions, you must choose consistency or availability, never both. CP systems choose consistency, like a bank ledger. AP systems choose availability, like DNS or a shopping cart. Partition tolerance is mandatory in distributed systems, so the real choice is CP or AP.",
    takeaway: "Partitions are inevitable. Choose CP for correctness, AP for uptime.",
  },
  {
    id: "09-consistency",
    chapter: "02 · Foundations",
    title: "Consistency Patterns",
    subtitle: "Weak · Eventual · Strong — pick per use case, not per religion",
    bullets: [
      "Weak: writes may not be visible immediately; no guarantees",
      "Eventual: writes propagate; all replicas converge GIVEN no new writes",
      "Strong: reads see the latest write (linearizable); highest cost",
      "Social feeds → eventual. Money movement → strong. Most apps → mixed",
    ],
    diagram: "consistency",
    durationSec: 30,
    narration:
      "Consistency patterns. Weak consistency gives no guarantees. Eventual consistency means writes propagate and all replicas converge, given no new writes. Strong consistency means reads see the latest write, at the highest cost. Social feeds can be eventual. Money movement needs strong. Most real systems are mixed, and you must say which you choose for each data type and why.",
    takeaway: "Consistency is a spectrum. Match it to the cost of being wrong.",
  },
  {
    id: "10-availability",
    chapter: "02 · Foundations",
    title: "Availability Patterns",
    subtitle: "Fail-over · Replication · Availability in numbers",
    bullets: [
      "Fail-over: active-passive (standby) vs active-active (both serve)",
      "Replication: master-slave vs master-master; sync vs async",
      "Numbers: 99.9% = 43min/mo down · 99.99% = 4.3min · 99.999% = 26s",
      "Two 99.9% layers in series ≈ 99.8% — series hurts, parallel helps",
    ],
    diagram: "availability",
    durationSec: 32,
    narration:
      "Availability patterns. Fail-over can be active-passive with a standby, or active-active where both serve. Replication can be master-slave or master-master, synchronous or asynchronous. Learn the numbers: ninety-nine point nine percent is forty-three minutes down per month. Ninety-nine point nine nine is four point three minutes. Ninety-nine point nine nine nine is twenty-six seconds. Layers in series multiply downtime. Parallel layers help.",
    takeaway: "Availability is math: series hurts, parallel helps. Quote the numbers.",
  },
  {
    id: "11-dns",
    chapter: "03 · Building Blocks",
    title: "Domain Name System (DNS)",
    subtitle: "How names become IPs — the first hop of every request",
    bullets: [
      "Resolves domain → IP; hierarchical: root → TLD → authoritative",
      "Caching at every level (TTL) — stale answers are a feature + a risk",
      "Round-robin DNS = poor-man's load balancing (no health checks)",
      "GeoDNS routes users to the nearest / healthiest region",
    ],
    diagram: "dns",
    durationSec: 28,
    narration:
      "Domain Name System. DNS resolves domain names to IP addresses through a hierarchy: root, top-level domain, authoritative server. Caching at every level with TTLs makes it fast, but stale answers are both a feature and a risk. Round-robin DNS is a poor man's load balancer with no health checks. GeoDNS routes users to the nearest or healthiest region. DNS is the first hop of every request, so mention it in every design.",
    takeaway: "DNS = global, cached, hierarchical routing. Mention TTL + GeoDNS.",
  },
  {
    id: "12-cdn",
    chapter: "03 · Building Blocks",
    title: "Content Delivery Network (CDN)",
    subtitle: "Push vs Pull — move bytes closer to users",
    bullets: [
      "Push CDN: content pushed to edge on publish — fast, but edge churn on updates",
      "Pull CDN: edge pulls on first miss — simpler, first-hit latency",
      "Cache static assets (images, JS, video) with long TTL + versioned URLs",
      "CDN offloads origin bandwidth AND cuts latency by 10–100×",
    ],
    diagram: "cdn",
    durationSec: 30,
    narration:
      "Content Delivery Network. CDNs move bytes closer to users. Push CDNs push content to the edge on publish. They are fast but churn on updates. Pull CDNs pull on first miss. They are simpler but pay first-hit latency. Cache static assets with long TTLs and versioned URLs. A CDN offloads origin bandwidth and cuts latency by ten to one hundred times. Always put a CDN in front of static content.",
    takeaway: "Push = publish-time. Pull = first-miss. Static assets belong on CDN.",
  },
  {
    id: "13-lb",
    chapter: "03 · Building Blocks",
    title: "Load Balancer",
    subtitle: "L4 vs L7 · Active-passive vs Active-active · Horizontal scaling",
    bullets: [
      "L4 (TCP): fast, blind — routes by IP/port, no HTTP awareness",
      "L7 (HTTP): smart — routes by path, cookies, headers; needs TLS termination",
      "Active-passive: standby idle. Active-active: all serve, needs global data",
      "Horizontal scaling: add identical servers behind LB; health checks + sticky sessions",
    ],
    diagram: "loadbalancer",
    durationSec: 34,
    narration:
      "Load balancer. Layer four routes by IP and port. It is fast but blind. Layer seven routes by path, cookies, and headers. It is smart but needs TLS termination. Active-passive keeps a standby idle. Active-active makes all servers serve, but needs globally consistent data. Horizontal scaling means adding identical servers behind the load balancer, with health checks and sticky sessions where needed. The load balancer is your first scaling lever.",
    takeaway: "L4 = fast/blind. L7 = smart/HTTP-aware. Scale horizontally behind LB.",
  },
  {
    id: "14-proxy",
    chapter: "03 · Building Blocks",
    title: "Reverse Proxy (Web Server)",
    subtitle: "Load balancer vs reverse proxy — same family, different job",
    bullets: [
      "Reverse proxy sits in FRONT of servers: hides topology, terminates TLS, caches",
      "Load balancer distributes across a POOL: health checks, least-conn, round-robin",
      "Often combined: LB → reverse proxy (nginx) → app servers",
      "Also: rate limiting, compression, static serving, request sanitization",
    ],
    diagram: "proxy",
    durationSec: 28,
    narration:
      "Reverse proxy versus load balancer. A reverse proxy sits in front of servers. It hides topology, terminates TLS, and caches. A load balancer distributes across a pool with health checks and algorithms like least connections and round robin. In practice they combine: load balancer to reverse proxy like nginx to app servers. Reverse proxies also do rate limiting, compression, static serving, and sanitization.",
    takeaway: "Proxy = front door + TLS + cache. LB = pool distribution. Use both.",
  },
  {
    id: "15-micro",
    chapter: "03 · Building Blocks",
    title: "Application Layer: Microservices",
    subtitle: "Service discovery — split the monolith, find the pieces",
    bullets: [
      "Microservices: small services, own data, own deploy — scale & team autonomy",
      "Cost: network hops, distributed transactions, observability burden",
      "Service discovery: registry (Consul/ZooKeeper) + client vs server-side LB",
      "Rule: split on bounded contexts, not on every function",
    ],
    diagram: "microservices",
    durationSec: 30,
    narration:
      "Application layer and microservices. Microservices are small services with their own data and deploys. They give scale and team autonomy, but cost network hops, distributed transactions, and observability burden. Service discovery uses a registry like Consul or ZooKeeper with client-side or server-side load balancing. Split on bounded contexts, not on every function. Start with a monolith unless scale or team boundaries force a split.",
    takeaway: "Microservices trade simplicity for autonomy. Split on boundaries.",
  },
  {
    id: "16-rdbms",
    chapter: "03 · Building Blocks",
    title: "Database: RDBMS",
    subtitle: "Master-slave · Master-master · Federation · Sharding · Denormalization",
    bullets: [
      "Master-slave: writes → master, reads → replicas (eventual on replicas)",
      "Master-master: both accept writes — conflict resolution required",
      "Federation: split by FUNCTION (users DB, orders DB) — first step",
      "Sharding: split by KEY (user_id hash) — last resort, resharding pain",
      "Denormalize + tune SQL (indexes, EXPLAIN) before you shard",
    ],
    diagram: "database",
    durationSec: 38,
    narration:
      "Database, relational systems. Master-slave replication sends writes to the master and reads to replicas, with eventual consistency on replicas. Master-master lets both accept writes but needs conflict resolution. Federation splits by function, like users database and orders database. Sharding splits by key, like user ID hash. Sharding is the last resort because resharding is painful. Denormalize and tune SQL with indexes and explain plans before you shard.",
    takeaway: "Replicate → federate → denormalize → tune → shard (in that order).",
  },
  {
    id: "17-nosql",
    chapter: "03 · Building Blocks",
    title: "Database: NoSQL + SQL or NoSQL?",
    subtitle: "Key-value · Document · Wide-column · Graph — choose by access pattern",
    bullets: [
      "Key-value (Redis/DynamoDB): O(1) lookup, sessions, cache, leaderboards",
      "Document (Mongo/CouchDB): JSON blobs, flexible schema, catalogs",
      "Wide-column (Cassandra/HBase): massive write scale, time-series, counters",
      "Graph (Neo4j): relationships — social graph, fraud, recommendations",
      "SQL when joins/transactions matter. NoSQL when scale/access pattern demands",
    ],
    diagram: "nosql",
    durationSec: 36,
    narration:
      "NoSQL. Key-value stores like Redis and DynamoDB give O-one lookup for sessions, cache, and leaderboards. Document stores like MongoDB hold JSON blobs for flexible catalogs. Wide-column stores like Cassandra handle massive write scale for time series and counters. Graph databases like Neo4j model relationships for social graphs, fraud, and recommendations. Choose SQL when joins and transactions matter. Choose NoSQL when scale and access pattern demand it. The access pattern decides.",
    takeaway: "Access pattern decides: KV / document / wide-column / graph / SQL.",
  },
  {
    id: "18-cache",
    chapter: "03 · Building Blocks",
    title: "Cache",
    subtitle: "Client · CDN · Web · DB · App — and when to update it",
    bullets: [
      "Layers: client → CDN → web server → app → DB query → object",
      "Cache-aside: app checks cache, loads DB on miss, fills cache (most common)",
      "Write-through: write cache + DB together. Write-behind: async flush",
      "Refresh-ahead: refresh before expiry (hot keys). TTL + invalidation strategy required",
    ],
    diagram: "cache",
    durationSec: 36,
    narration:
      "Cache. Caching exists at every layer: client, CDN, web server, application, database query, and object. Cache-aside is most common: the app checks cache, loads from the database on miss, then fills cache. Write-through writes cache and database together. Write-behind flushes asynchronously. Refresh-ahead refreshes before expiry for hot keys. Always define TTL and invalidation strategy. Cache is the cheapest scale lever you have.",
    takeaway: "Cache-aside + TTL + invalidation. Cheapest scale lever — use it first.",
  },
  {
    id: "19-async",
    chapter: "03 · Building Blocks",
    title: "Asynchronism",
    subtitle: "Message queues · Task queues · Back pressure",
    bullets: [
      "Message queues (SQS/Kafka): decouple producer/consumer, buffer spikes",
      "Task queues (Celery/Sidekiq): background jobs — email, resize, billing",
      "Back pressure: slow consumer signals producer (pause, drop, shed load)",
      "Async = availability + burst absorption, at the cost of eventual consistency",
    ],
    diagram: "async",
    durationSec: 30,
    narration:
      "Asynchronism. Message queues like SQS and Kafka decouple producers and consumers and buffer spikes. Task queues like Celery and Sidekiq run background jobs like email, image resize, and billing. Back pressure is how a slow consumer signals the producer to pause, drop, or shed load. Asynchronous design buys availability and burst absorption at the cost of eventual consistency. Use queues wherever latency can be traded for reliability.",
    takeaway: "Queues decouple + absorb bursts. Back pressure prevents cascades.",
  },
  {
    id: "20-comm",
    chapter: "03 · Building Blocks",
    title: "Communication: TCP · UDP · RPC · REST",
    subtitle: "Reliable vs fast, sync vs async — pick per channel",
    bullets: [
      "TCP: reliable, ordered, congestion control — web, APIs, DB traffic",
      "UDP: fast, unreliable, unordered — video, gaming, DNS, metrics",
      "RPC (gRPC/Thrift): typed, binary, streaming — service-to-service",
      "REST: stateless HTTP, JSON — public APIs, browser-friendly, cacheable",
    ],
    diagram: "communication",
    durationSec: 30,
    narration:
      "Communication. TCP is reliable, ordered, with congestion control. Use it for web, APIs, and database traffic. UDP is fast but unreliable and unordered. Use it for video, gaming, DNS, and metrics. RPC like gRPC and Thrift is typed, binary, and streaming for service-to-service calls. REST is stateless HTTP with JSON for public APIs. It is browser-friendly and cacheable. Pick per channel: reliability for correctness, speed for real-time.",
    takeaway: "TCP = reliable. UDP = fast. RPC = typed internal. REST = public HTTP.",
  },
  {
    id: "21-security",
    chapter: "03 · Building Blocks",
    title: "Security Essentials",
    subtitle: "Threat-model every design — auth, encryption, and abuse",
    bullets: [
      "AuthN/AuthZ: OAuth2/OIDC + JWT, least privilege, scoped tokens",
      "Encryption: TLS everywhere, encrypt at rest, rotate keys (KMS)",
      "Abuse: rate limits, CAPTCHA, input validation, SQLi/XSS guards",
      "Audit logs + incident plan — assume breach, design for blast radius",
    ],
    diagram: "security",
    durationSec: 28,
    narration:
      "Security essentials. Threat-model every design. Authentication and authorization with OAuth two and OIDC plus JWT, with least privilege and scoped tokens. Encryption with TLS everywhere, encrypt at rest, and rotate keys with a KMS. Abuse protection with rate limits, CAPTCHA, input validation, and SQL injection and XSS guards. Audit logs and an incident plan. Assume breach and design for blast radius. Security is not a feature you add at the end.",
    takeaway: "Auth + TLS + least privilege + rate limits. Threat-model first.",
  },
  {
    id: "22-pastebin",
    chapter: "04 · System Designs",
    title: "Design Pastebin / Bit.ly (URL Shortener)",
    subtitle: "Hashing · Collisions · Schema · Scale — the classic warm-up",
    bullets: [
      "API: POST /shorten {url} → {short}; GET /{hash} → 301 redirect",
      "Hash: MD5 + Base62 (62^7 ≈ 3.5T URLs) — or DB auto-increment + Base62",
      "Collisions: check-then-insert, or pre-allocated ID blocks (no collision)",
      "Schema: short_url(hash PK, long_url, created_at, hits) — SQL or KV",
      "Scale: LB + cache hot redirects (Redis) + read replicas; 100M URLs ≈ 100GB",
    ],
    diagram: "pastebin",
    durationSec: 44,
    narration:
      "First system design: Pastebin or Bitly, the URL shortener. API: post a long URL, get a short code. Get the short code, redirect to the long URL. Hashing with MD5 plus Base sixty-two gives about three point five trillion combinations with seven characters. Or use a database auto-increment plus Base sixty-two. Collisions are handled with check-then-insert or pre-allocated ID blocks. Schema: short URL hash as primary key, long URL, created time, hit count. Scale with load balancer, cache hot redirects in Redis, and read replicas. One hundred million URLs is about one hundred gigabytes.",
    takeaway: "Shortener = hashing + schema + cache hot redirects. Start here in interviews.",
  },
  {
    id: "23-twitter",
    chapter: "04 · System Designs",
    title: "Design Twitter Timeline + Search",
    subtitle: "Fan-out · Home vs user timeline · Inverted index — the fan-out problem",
    bullets: [
      "Write: POST tweet → store + fan-out to followers' home timelines",
      "Fan-out on write (precompute): fast reads, heavy writes — celebrities hurt",
      "Fan-out on read (merge at read): light writes, slow reads — hybrid wins",
      "Search: inverted index (term → doc IDs), sharded; autocomplete via trie",
      "Scale: cache home timelines (Redis), shard by user_id, CDN for media",
    ],
    diagram: "twitter",
    durationSec: 48,
    narration:
      "Second design: Twitter timeline and search. Write a tweet, store it, and fan out to followers home timelines. Fan-out on write precomputes timelines. Reads are fast but writes are heavy, and celebrities hurt. Fan-out on read merges at read time. Writes are light but reads are slow. The hybrid wins: precompute for normal users, merge on read for celebrities. Search uses an inverted index from term to document IDs, sharded, with autocomplete via trie. Scale with cached home timelines in Redis, sharding by user ID, and CDN for media.",
    takeaway: "Timeline = fan-out trade-off. Hybrid (write for most, read for celebs) wins.",
  },
  {
    id: "24-crawler",
    chapter: "04 · System Designs",
    title: "Design a Web Crawler",
    subtitle: "Frontier · Politeness · Dedup · MapReduce — crawl the web politely",
    bullets: [
      "Frontier queue: URLs to crawl, prioritized by PageRank / freshness",
      "Politeness: per-host rate limits + robots.txt — do not hammer sites",
      "Dedup: URL normalization + content hash (SimHash) — skip dupes",
      "Store: raw HTML in blob store, parsed links → graph DB / KV",
      "MapReduce: distributed parse + index; incremental recrawl on change",
    ],
    diagram: "crawler",
    durationSec: 40,
    narration:
      "Third design: web crawler. A frontier queue holds URLs to crawl, prioritized by PageRank and freshness. Politeness means per-host rate limits and respecting robots text. Do not hammer sites. Deduplication uses URL normalization and content hash like SimHash. Store raw HTML in a blob store and parsed links in a graph or key-value store. Use MapReduce for distributed parsing and indexing, with incremental recrawl on change. The crawler is a pipeline: fetch, parse, dedup, store, index.",
    takeaway: "Crawler = frontier + politeness + dedup + MapReduce pipeline.",
  },
  {
    id: "25-mint",
    chapter: "04 · System Designs",
    title: "Design Mint.com (Aggregation)",
    subtitle: "Categorize · Deduplicate · MapReduce — money in, insight out",
    bullets: [
      "Ingest: bank APIs / scraping → raw transactions (idempotent IDs)",
      "Categorize: rules + ML classifier (merchant → category)",
      "Dedup: transaction_id + amount + date — replays must not double-count",
      "MapReduce: daily aggregation by user/category; precompute balances",
      "Privacy: encrypt PII, tokenize credentials, strict access logs",
    ],
    diagram: "mint",
    durationSec: 40,
    narration:
      "Fourth design: Mint dot com, financial aggregation. Ingest bank APIs or scraping into raw transactions with idempotent IDs. Categorize with rules plus a machine learning classifier from merchant to category. Deduplicate by transaction ID, amount, and date so replays do not double count. Use MapReduce for daily aggregation by user and category, precomputing balances. Privacy is critical: encrypt PII, tokenize credentials, strict access logs. Aggregation is ingest, dedup, categorize, aggregate.",
    takeaway: "Mint = idempotent ingest + categorize + MapReduce aggregates.",
  },
  {
    id: "26-social",
    chapter: "04 · System Designs",
    title: "Design Social Graph Data Structures",
    subtitle: "Adjacency · Sharding · Traversal — relationships are data",
    bullets: [
      "Model: adjacency list (user → friends) + reverse index; edge = follow",
      "Store: graph DB for traversals, KV for lookups — hybrid",
      "Shard by user_id; hot users (celebs) get dedicated partitions",
      "Traversal: BFS with depth limit + cache; avoid N+1 queries",
      "Privacy: edge-level ACLs — friends-of-friends is not public by default",
    ],
    diagram: "socialgraph",
    durationSec: 38,
    narration:
      "Fifth design: social graph data structures. Model with adjacency lists: user to friends, plus reverse index. Edges are follows. Store in a graph database for traversals and key-value for lookups, hybrid. Shard by user ID, with hot users like celebrities on dedicated partitions. Traversal uses breadth-first search with depth limit and cache. Avoid N-plus-one queries. Privacy needs edge-level access controls. Friends of friends is not public by default. Relationships are data, so design for traversal cost.",
    takeaway: "Social graph = adjacency + hybrid store + bounded BFS + edge ACLs.",
  },
  {
    id: "27-querycache",
    chapter: "04 · System Designs",
    title: "Design Query Cache (Search KV Store)",
    subtitle: "Key-value for search — cache the answer, not just the page",
    bullets: [
      "Key: normalized query hash → value: top-K results (precomputed)",
      "Write path: index updates → invalidate / refresh affected query keys",
      "Read path: cache hit (Redis) → return; miss → search cluster → fill",
      "TTL by query popularity: hot queries long TTL, tail queries short",
      "Consistency: eventual is fine — stale search beats slow search",
    ],
    diagram: "querycache",
    durationSec: 38,
    narration:
      "Sixth design: query cache, a key-value store for search. Key is normalized query hash, value is top-K results precomputed. Write path: index updates invalidate or refresh affected query keys. Read path: cache hit in Redis returns immediately. Miss goes to the search cluster, then fills cache. TTL by query popularity: hot queries long TTL, tail queries short. Consistency can be eventual. Stale search beats slow search. Cache the answer, not just the page.",
    takeaway: "Query cache = hash(query) → top-K. Invalidate on index update.",
  },
  {
    id: "28-salesrank",
    chapter: "04 · System Designs",
    title: "Design Sales Rank (Amazon)",
    subtitle: "Rank by sales velocity — MapReduce + time decay",
    bullets: [
      "Signal: units sold per time window, weighted by recency (decay)",
      "MapReduce: map (product, sale) → reduce (product, score) hourly/daily",
      "Store: ranked lists per category in KV; paginate with cursor",
      "Cold start: new products get category priors, not zero rank",
      "Abuse: filter refunds/fraud before ranking — garbage in, garbage rank",
    ],
    diagram: "salesrank",
    durationSec: 38,
    narration:
      "Seventh design: sales rank, like Amazon best sellers. Signal is units sold per time window, weighted by recency with decay. MapReduce maps product and sale, then reduces to product score hourly or daily. Store ranked lists per category in key-value, paginate with cursor. Cold start: new products get category priors, not zero rank. Abuse: filter refunds and fraud before ranking. Garbage in, garbage rank. Ranking is aggregation plus decay plus abuse filtering.",
    takeaway: "Sales rank = velocity + decay + MapReduce + abuse filter.",
  },
  {
    id: "29-aws",
    chapter: "04 · System Designs",
    title: "Scaling on AWS (Step by Step)",
    subtitle: "From single server to global — add one lever at a time",
    bullets: [
      "1. Single server → 2. LB + 2 app servers → 3. CDN for static",
      "4. Cache (ElastiCache) → 5. Read replicas → 6. Shard / NoSQL",
      "7. Queues for async (SQS) → 8. Multi-AZ → 9. Multi-region (Route53)",
      "Each step: measure bottleneck first, add ONE lever, re-measure",
    ],
    diagram: "aws",
    durationSec: 40,
    narration:
      "Eighth design: scaling on AWS, step by step. Start with a single server. Then load balancer plus two app servers. Then CDN for static. Then cache with ElastiCache. Then read replicas. Then shard or NoSQL. Then queues for async with SQS. Then multi-AZ. Then multi-region with Route fifty-three. At each step, measure the bottleneck first, add one lever, then re-measure. Never add everything at once. Incremental scaling is the professional way.",
    takeaway: "Scale incrementally: measure → one lever → re-measure. Never big-bang.",
  },
  {
    id: "30-ood",
    chapter: "05 · Object-Oriented Design",
    title: "OOD Interview Questions (with Solutions)",
    subtitle: "Hash table · LRU · Deck · Parking · Call center · Chat — design in code",
    bullets: [
      "Hash table: chaining vs open addressing, load factor, resize",
      "LRU cache: hash map + doubly-linked list — O(1) get/put",
      "Deck of cards / Parking lot / Call center: enums, state, strategy",
      "Online chat: presence, routing, offline queue, polling vs push",
      "All solutions: Python + notebooks in solutions/object_oriented_design/",
    ],
    diagram: "ood",
    durationSec: 40,
    narration:
      "Object-oriented design interview questions with solutions. Hash table: chaining versus open addressing, load factor, resize. LRU cache: hash map plus doubly-linked list for O-one get and put. Deck of cards, parking lot, call center: enums, state, strategy patterns. Online chat: presence, routing, offline queue, polling versus push. All solutions are in Python with notebooks in the solutions folder. OOD interviews test modeling, not algorithms. Name the patterns as you code.",
    takeaway: "OOD = model the domain. Name patterns (strategy, state, observer).",
  },
  {
    id: "31-realworld",
    chapter: "06 · Real World + Playbook",
    title: "Real-World Architectures + Company Blogs",
    subtitle: "Learn from production — read how giants actually scale",
    bullets: [
      "Real-world: Google, Amazon, Facebook, Twitter engineering blogs",
      "Study: failure stories (outages) teach more than success stories",
      "Map blog patterns → Primer blocks (CDN, cache, sharding, queues)",
      "In interviews: cite a real system + its trade-off to sound senior",
    ],
    diagram: "none",
    durationSec: 30,
    narration:
      "Real-world architectures and company blogs. Learn from production: Google, Amazon, Facebook, and Twitter engineering blogs. Study failure stories and outages. They teach more than success stories. Map blog patterns back to Primer blocks: CDN, cache, sharding, queues. In interviews, cite a real system and its trade-off to sound senior. The best candidates connect theory to production reality.",
    takeaway: "Read production blogs. Cite real trade-offs in interviews.",
  },
  {
    id: "32-playbook",
    chapter: "06 · Real World + Playbook",
    title: "Interview Day Playbook",
    subtitle: "Templates, trade-offs, and closing — how to sound senior",
    bullets: [
      "Open: restate use cases + constraints + assumptions (2 min)",
      "Draw: high-level diagram first, labels + arrows, no code yet",
      "Deep-dive: ONE core component to schema/API level",
      "Scale: bottleneck → lever → trade-off → number (RPS, GB, ms)",
      "Close: recap trade-offs, what you would build first (MVP), risks",
    ],
    diagram: "interview",
    durationSec: 36,
    narration:
      "Interview day playbook. Open by restating use cases, constraints, and assumptions in two minutes. Draw the high-level diagram first, with labels and arrows, no code yet. Deep-dive one core component to schema and API level. Scale by naming bottleneck, lever, trade-off, and number: requests per second, gigabytes, milliseconds. Close by recapping trade-offs, what you would build first as an MVP, and risks. That structure sounds senior even when the system is new.",
    takeaway: "Restate → draw → deep-dive → scale with numbers → recap trade-offs.",
  },
  {
    id: "33-resources",
    chapter: "06 · Real World + Playbook",
    title: "Appendix + Resources + Next Steps",
    subtitle: "Anki · Flash cards · Further reading — keep going after this video",
    bullets: [
      "Anki decks: System Design + Exercises + OO Design (spaced repetition)",
      "Appendix: powers of two, latency numbers, additional questions",
      "Further: High Scalability, company blogs, scalability video lecture",
      "Next: solve ALL 8 designs + 6 OOD problems in solutions/ — then re-watch",
    ],
    diagram: "none",
    durationSec: 30,
    narration:
      "Appendix and resources. Use the Anki flashcard decks for spaced repetition: system design, exercises, and OO design. Review the appendix: powers of two, latency numbers, additional questions. Further reading: High Scalability, company blogs, and the scalability video lecture. Next steps: solve all eight system designs and six OOD problems in the solutions folder, then re-watch this video. Retention comes from practice, not just watching.",
    takeaway: "Anki + solve all solutions + re-watch. Practice beats re-reading.",
  },
  {
    id: "34-closing",
    chapter: "06 · Real World + Playbook",
    title: "You Can Design ANY System",
    subtitle: "Recap — the entire Primer in 60 seconds",
    bullets: [
      "Framework: use cases → high-level → core → scale (with numbers)",
      "Blocks: DNS · CDN · LB · proxy · DB · cache · queues · RPC/REST",
      "Trade-offs: CAP · consistency · availability — everything is a trade-off",
      "Designs: shortener · Twitter · crawler · Mint · graph · cache · rank · AWS",
      "Now: pause, sketch one design from memory, compare with solutions/",
    ],
    diagram: "roadmap",
    durationSec: 32,
    narration:
      "You can design any system. Recap the entire Primer in sixty seconds. Framework: use cases, high-level, core, scale, with numbers. Blocks: DNS, CDN, load balancer, proxy, database, cache, queues, RPC and REST. Trade-offs: CAP, consistency, availability. Everything is a trade-off. Designs: shortener, Twitter, crawler, Mint, graph, cache, rank, AWS. Now pause, sketch one design from memory, and compare with the solutions folder. That is how you master this field. Good luck in your interviews.",
    takeaway: "Framework + blocks + trade-offs + 8 designs. Now go sketch one.",
  },
];

export const TOTAL_DURATION_SEC = SLIDES.reduce((a, s) => a + s.durationSec, 0);
