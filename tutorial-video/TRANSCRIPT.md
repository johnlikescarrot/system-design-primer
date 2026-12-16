# Designing Systems That Stay Up — transcript

Generated from the renderer’s own caption data (`npx tsx src/transcript.ts`), so it matches
`dist/tutorial.mp4` exactly. Timestamps are mm:ss from the start of the film. All narration
appears on screen as captions; the film is silent so it can be read at your own pace.

Adapted from Donne Martin’s System Design Primer (CC BY 4.0).

## Opening

*Opening · Why systems stay up (title, agenda, the 4-step method, estimation)*

### 00:00 — Designing Systems That Stay Up

- **00:00** The System Design Primer — an open-source guide to learning how to design large-scale systems and to prepare for the system design interview. Every idea in this film is adapted from it.
- **00:12** Everything is a trade-off. Let us begin.

### 00:16 — What this film covers

- **00:17** The film follows the Primer in order: first principles, then the building blocks, then how to run the interview itself, then eight complete worked designs.
- **00:26** Every chapter is self-contained and marked in the progress bar. Pause anywhere — the on-screen text matches the written guide.
- **00:34** Treat the numbers in worked examples as stated assumptions, not universal truths.

### 00:41 — How to use this film

- **00:41** Three ways to watch. Short on time: take the breadth pass — principles and the interview method. Interview tomorrow: add the playbook and two worked designs.
- **00:51** Studying deeply: work every design, then pause and solve the exercises yourself before watching the answer.

### 00:59 — Everything is a trade-off

- **01:00** The Primer states its core idea early: every system design decision is a trade-off. There is no free lunch in distributed systems.
- **01:08** When you name a pattern, also name what it costs. Performance versus scalability. Latency versus throughput. Availability versus consistency.

### 01:19 — How to approach a system design interview

- **01:19** The system design interview is an open-ended conversation, and you are expected to lead it. The Primer gives a four-step structure.
- **01:27** Step one: outline use cases, constraints, and assumptions. Ask who uses it, how many users, how much data, how many requests per second, and the read-to-write ratio.
- **01:38** Step two: create a high-level design with all important components, and justify each one.
- **01:43** Step three: go deep on the core components. Step four: scale the design, naming bottlenecks and trade-offs at each step.

### 01:53 — Step 1 — scope the problem

- **01:53** Gather requirements and scope the problem before drawing anything. These are the questions the Primer suggests asking.
- **02:01** Convert those answers into numbers you can reason about: users, requests per second, storage per month and over three years, and the read-to-write ratio.
- **02:11** State your assumptions out loud. An interviewer can correct a stated assumption; they cannot correct a hidden one.

### 02:20 — Steps 2–4 — sketch, deepen, scale

- **02:21** Step two is the high-level design: sketch the important components and their connections, and justify your ideas.
- **02:28** Step three dives into the core components — for a URL shortener, that means generating and storing a hash, translating it back, and the API around it.
- **02:37** Step four scales the design. Identify bottlenecks, then add the patterns from the rest of this film: load balancers, horizontal scaling, caching, sharding.

### 02:49 — Back-of-the-envelope calculations

- **02:49** You will be asked to estimate by hand. Two references do most of the work: the powers-of-two table, and the latency numbers every programmer should know.
- **02:59** Estimate out loud, round aggressively, and sanity-check the answer against something you already know — like 2.5 million seconds in a month.
- **03:08** The same estimates reappear in every worked design later in the film.

### 03:14 — Latency numbers every programmer should know

- **03:15** These are the numbers the Primer calls out for back-of-the-envelope reasoning. They span nine orders of magnitude, so the chart is logarithmic.
- **03:24** Today’s hardware is faster than these 2012-era figures, but the ratios still teach the right lesson: memory is cheap, disk seeks are not, and cross-ocean round trips dominate everything.
- **03:35** If you remember one line: prefer memory over SSD, SSD over spinning disk, and same-datacenter over cross-region.

### 03:45 — The roadmap ahead

- **03:45** Next: the principles. Performance versus scalability, latency versus throughput, availability versus consistency, and the CAP theorem.
- **03:54** Then the building blocks — DNS, CDNs, load balancers, reverse proxies, databases, caches, queues, protocols, and security.
- **04:01** Then the playbook — a repeatable method for any design question — and eight complete worked designs.

## Principles

*Principles · Performance, latency, CAP, consistency, availability*

### 04:09 — Performance vs scalability

- **04:10** A service is scalable if it produces increased performance in a manner proportional to the resources added.
- **04:18** The Primer gives a simpler test. If you have a performance problem, your system is slow for a single user.
- **04:24** If you have a scalability problem, your system is fast for a single user — but slow under heavy load.

### 04:33 — Latency vs throughput

- **04:33** Latency is the time to perform some action or produce some result. Throughput is the number of such actions per unit of time.
- **04:41** Generally you should aim for maximal throughput with acceptable latency — a wide pipe, not just a short trip.

### 04:50 — CAP theorem

- **04:50** In a distributed system you can only support two of three guarantees: consistency, availability, and partition tolerance.
- **04:58** Consistency means every read receives the most recent write, or an error. Availability means every request gets a response — not necessarily the latest data.
- **05:08** Networks are not reliable, so you must support partition tolerance. That leaves a software trade-off between consistency and availability.
- **05:16** CP suits atomic reads and writes. AP suits business needs that can tolerate eventual consistency.

### 05:24 — Consistency patterns

- **05:25** With multiple copies of the same data, we must choose how to synchronize them so clients get a consistent view.
- **05:32** Weak consistency: after a write, reads may or may not see it. Think VoIP or realtime games — a dropped frame is simply gone.
- **05:39** Eventual consistency: after a write, reads will eventually see it — usually within milliseconds. DNS and email work this way, and it suits highly available systems.
- **05:50** Strong consistency: after a write, reads will see it. Data is replicated synchronously. File systems and relational databases work this way.

### 06:00 — Fail-over: active-passive and active-active

- **06:00** Two complementary patterns support high availability: fail-over and replication.
- **06:07** Active-passive: heartbeats run between an active and a standby server. If the heartbeat stops, the passive takes over the active’s IP and resumes service.
- **06:16** Active-active: both servers handle traffic and share the load. Fail-over adds hardware and complexity — and risks losing data written just before a failure.

### 06:29 — Availability in numbers

- **06:29** Availability is measured in nines. Three nines allows about 8 hours 45 minutes of downtime a year. Four nines allows about 52 minutes.
- **06:37** Components combine differently in sequence and in parallel. In sequence, overall availability is the product of the two.
- **06:45** In parallel, overall availability is one minus the product of the failures. Two 99.9% components in parallel reach 99.9999%.

## Networking

*Networking · DNS, CDN, load balancers, reverse proxy, app layer*

### 06:54 — Domain name system (DNS)

- **06:55** DNS translates a domain name like www.example.com into an IP address. It is hierarchical, with authoritative servers at the top.
- **07:03** Your router or ISP tells you which resolver to ask. Lower-level DNS servers cache mappings, which can go stale due to propagation delays — and so can your browser or OS, for the duration of the time to live.
- **07:15** Records: NS for name servers, MX for mail, A for address, and CNAME for an alias.
- **07:21** Managed DNS can route traffic by weight, latency, or geolocation — that makes DNS part of your load-balancing toolkit.

### 07:30 — Content delivery network (CDN)

- **07:30** A CDN is a globally distributed network of proxy servers that serve content from locations closer to the user. Most commonly it carries static files: HTML, CSS, JS, photos, and video.
- **07:42** Push CDNs receive new content whenever it changes on your server. You upload directly to the CDN and rewrite URLs — good for low traffic or rarely changing content.
- **07:52** Pull CDNs grab new content the first time a user requests it, cache it for the TTL, and expire it. Good for heavy traffic; the first request is slower.

### 08:03 — Load balancer

- **08:04** Load balancers distribute incoming requests across computing resources, and return each response to the right client.
- **08:11** They prevent requests from reaching unhealthy servers, prevent overloading, and eliminate single points of failure. They can also terminate SSL and persist sessions.
- **08:21** Common routing metrics: random, least loaded, session or cookie, round robin and weighted round robin, layer 4, and layer 7.
- **08:29** Layer 4 looks at the transport layer; layer 7 reads the application message — headers, cookies, content.

### 08:38 — Layer 4 vs layer 7 · horizontal scaling

- **08:38** A layer 4 load balancer decides using transport-layer information: source and destination IP addresses and ports — but not the contents of the packet.
- **08:48** A layer 7 load balancer terminates the connection, reads the message, decides, and opens a new connection to the chosen server — so it can route video to video servers and billing to security-hardened ones.
- **09:01** Horizontal scaling adds commodity machines behind a load balancer. It is more cost-efficient and more available than scaling up — but servers must be stateless.
- **09:11** Keep sessions in a database or a persistent cache such as Redis or Memcached.

### 09:18 — Reverse proxy (web server)

- **09:18** A reverse proxy centralizes internal services and provides a unified interface to the public. Clients only ever see the reverse proxy.
- **09:26** It adds security, scalability and flexibility, SSL termination, compression, caching, and static content serving — even with just one backend server.
- **09:36** Load balancer or reverse proxy? Use a load balancer when you have multiple servers doing the same job. A reverse proxy is useful even with one server.

### 09:47 — Application layer · microservices · service discovery

- **09:48** Separating the web layer from the application layer lets you scale and configure both independently. Add an API and you add application servers without necessarily adding web servers.
- **09:59** The single responsibility principle favors small, autonomous services that work together — microservices. Pinterest, for example, could have services for profiles, followers, feed, search, and photo upload.
- **10:12** Service discovery tools like Consul, Etcd, and Zookeeper track registered names, addresses, and ports, and health-check services through HTTP endpoints.

## Data

*Data · ACID, replication, federation, sharding, SQL tuning, NoSQL*

### 10:24 — Relational databases and ACID

- **10:24** A relational database like SQL is a collection of data items organized in tables.
- **10:29** ACID is the set of properties of relational transactions. Atomicity: all or nothing.
- **10:35** Consistency: any transaction moves the database from one valid state to another. Isolation: concurrent transactions behave as if run serially. Durability: once committed, it stays committed.
- **10:46** To scale a relational database we have six levers: replication, federation, sharding, denormalization and SQL tuning — and choosing the right storage engine.

### 10:58 — Master–slave vs master–master replication

- **10:59** In master–slave replication, the master serves reads and writes and replicates writes to slaves, which serve only reads.
- **11:06** Slaves can replicate to further slaves in a tree. If the master goes offline, the system can keep serving reads until a slave is promoted.
- **11:15** In master–master, both masters serve reads and writes and coordinate on writes. If either goes down, the system continues to read and write.
- **11:24** Trade-offs: writes are replayed on replicas; more slaves means more lag; and both patterns add hardware and complexity — plus the risk of losing writes not yet replicated.

### 11:36 — Federation (functional partitioning)

- **11:36** Federation splits databases by function — instead of one monolithic database, separate ones for users, forums, and products.
- **11:44** Each database sees less read and write traffic, so replication lag drops. Smaller databases fit more data in memory, which improves cache locality and hit rates. With no central master, writes run in parallel.
- **11:57** But federation fails when your schema needs huge tables, you must change application logic to pick a database, and joins across databases get harder.

### 12:09 — Sharding

- **12:09** Sharding distributes data across different databases so each one manages only a subset. As users grow, you add shards to the cluster.
- **12:17** Like federation, each shard sees less traffic and less replication, and cache hits improve. Indexes shrink, so queries get faster. If one shard fails, the others keep working — though you will want replication to avoid data loss.
- **12:32** The costs: application logic must work with shards, data can become lopsided, and joins across shards get complex. A sharding function based on consistent hashing reduces data movement.
- **12:43** Common shard keys for users: last-name initial, or geographic location.

### 12:49 — Denormalization and SQL tuning

- **12:50** Denormalization improves read performance at the expense of write performance. Redundant copies avoid expensive joins — and reads can outnumber writes one hundred or a thousand to one.
- **13:01** SQL tuning starts with benchmarking and profiling. Then: tighten the schema, add good indices, avoid expensive joins, partition tables, and tune the query cache.
- **13:11** Use CHAR for fixed-length fields, INT for larger numbers, DECIMAL for currency, TEXT for large blocks, and avoid storing large BLOBs — store where to find them instead.
- **13:22** Indices make SELECT, GROUP BY, ORDER BY and JOIN faster — at the cost of space and slower writes.

### 13:30 — NoSQL: four families

- **13:30** NoSQL is a collection of data items represented in a key-value store, document store, wide column store, or graph database. Data is denormalized, and joins happen in application code.
- **13:42** Most NoSQL stores lack true ACID transactions and favor eventual consistency. BASE describes them: basically available, soft state, eventual consistency.
- **13:51** Key-value stores are like hash tables with O(1) reads and writes. Document stores hold documents as values. Wide column stores are nested maps with timestamps. Graph databases are built for complex relationships.

### 14:06 — SQL or NoSQL?

- **14:07** Reasons for SQL: structured data, strict schema, relational data, complex joins, transactions, clear scaling patterns, and a mature ecosystem. Index lookups are very fast.
- **14:17** Reasons for NoSQL: semi-structured or flexible data, no complex joins, terabytes to petabytes, very high throughput for IOPS.
- **14:25** NoSQL fits clickstream and log ingestion, leaderboards, temporary data like a shopping cart, hot tables, and metadata or lookup tables.

## Caching

*Caching · Cache levels, cache-aside, write-through, write-behind, refresh-ahead*

### 14:36 — Where caches live

- **14:36** Caching improves page load times and reduces load on servers and databases. Databases like an even distribution of reads; a cache in front absorbs uneven loads and spikes.
- **14:47** Caches can live on the client, in a CDN, in the web server or reverse proxy, inside the database, or in the application as in-memory stores like Memcached and Redis.
- **14:57** Cache at the object level rather than by database query: complex queries are hard to invalidate, and one changed cell can invalidate many cached queries.
- **15:07** Avoid file-based caching — it makes cloning and auto-scaling harder.

### 15:14 — Cache-aside (lazy loading)

- **15:14** In cache-aside, the application reads and writes storage itself; the cache never talks to the database directly.
- **15:21** Look for the entry in cache. On a miss: load from the database, add the entry to the cache, return it. Subsequent reads are fast.
- **15:29** It is also called lazy loading — only requested data is cached, so the cache never fills with data nobody asked for.
- **15:36** Costs: each miss makes three trips, data can go stale, and a failed node is replaced by an empty one, raising latency.

### 15:45 — Write-through and write-behind

- **15:46** Write-through: the application uses the cache as its main data store, and the cache synchronously writes every change to the database.
- **15:54** Writes are slower, but reads of just-written data are fast — and the cache is never stale. Most written data might never be read, so a TTL limits waste.
- **16:03** Write-behind: the application updates the cache and the cache writes to the database asynchronously, improving write performance.
- **16:11** Its risk is data loss if the cache fails before its contents reach the database — and it is more complex to implement.

### 16:21 — Refresh-ahead, eviction, and invalidation

- **16:21** Refresh-ahead automatically refreshes recently accessed entries before they expire. It cuts latency when the cache can predict what will be needed next.
- **16:31** Predict wrongly and performance drops below having no refresh-ahead at all.
- **16:35** Memory is limited, so caches evict: least recently used is the standard default, with TTLs to bound staleness.
- **16:42** The hard part is not the cache — it is cache invalidation. Every cache layer must stay consistent with the source of truth.

## Async & comms

*Async & comms · Queues, HTTP, TCP/UDP, RPC, REST*

### 16:52 — Message queues and task queues

- **16:53** Asynchronous workflows cut request time for expensive operations that would otherwise run in-line. The user is not blocked while the work happens in the background.
- **17:03** Workflow: the application publishes a job to a queue and tells the user it is accepted; a worker picks it up, processes it, and signals completion.
- **17:12** Message queues: Redis is a simple broker but can lose messages; RabbitMQ is popular but needs AMQP; SQS is hosted but has high latency and possible duplicates.
- **17:22** Task queues like Celery schedule and run compute-heavy jobs. And when queues grow, apply back pressure: limit queue size.

### 17:32 — Hypertext transfer protocol (HTTP)

- **17:32** HTTP encodes and transports data between a client and a server. It is a request/response protocol; each message is self-contained, so it can flow through proxies, caches, and load balancers.
- **17:44** A request combines a verb with a resource. GET reads and is safe and cacheable. POST creates or triggers, and is neither idempotent nor safe. PUT creates or replaces and is idempotent. PATCH partially updates. DELETE removes.
- **17:58** HTTP is an application-layer protocol that runs over TCP or UDP.

### 18:05 — TCP vs UDP

- **18:05** TCP is connection-oriented. It guarantees packets arrive in order and uncorrupted, using sequence numbers, checksums, acknowledgements, and retransmission.
- **18:15** Those guarantees cost delay — and many open connections cost memory, so use connection pooling. Choose TCP when you need every byte intact: web servers, databases, SMTP, FTP, SSH.
- **18:26** UDP is connectionless. Datagrams may arrive out of order or not at all, but it is more efficient and supports broadcast — ideal for VoIP, video chat, streaming, and realtime games where late data is worse than lost data.

### 18:41 — Remote procedure call (RPC)

- **18:42** In an RPC, a client causes a procedure to execute in another address space — usually a remote server — as if it were a local call.
- **18:50** The client stub marshals the procedure id and its arguments into a request message. The server stub unmarshals them, calls the matching procedure, and the response travels back in reverse.
- **19:01** RPC is focused on exposing behaviors. It suits performance-critical internal communication. But clients become tightly coupled, every new operation needs a new API, and debugging is harder.

### 19:15 — Representational state transfer (REST)

- **19:15** REST is an architectural style: a client acts on a set of resources managed by a server, with stateless, cacheable communication.
- **19:23** Four qualities: identify resources with URIs; change them with HTTP verbs, headers and a body; describe errors with status codes; and HATEOAS — the service should be fully accessible in a browser.
- **19:35** REST focuses on exposing data, minimizing coupling — ideal for public APIs. But resources that do not fit a clean hierarchy, or operations that are not CRUD verbs, map awkwardly. And fetching nested resources can take multiple round trips.

## Playbook & close

*Security, estimation method, interview clock, playbook, exercises, study guide, credits*

### 19:52 — Security: the four basics

- **19:53** You will not be expected to design a security architecture unless the role demands it — but every candidate should know the basics.
- **20:01** Encrypt in transit and at rest. Sanitize every user input or exposed parameter to prevent cross-site scripting and SQL injection. Use parameterized queries. And apply the principle of least privilege.
- **20:13** Fold security into your design answers explicitly: it is a first-class requirement, not an afterthought.

### 20:22 — A repeatable estimation method

- **20:22** Four moves handle almost every estimation question: state assumptions, convert to QPS and storage, anchor on powers of two, then sanity-check the magnitude.
- **20:32** Work the numbers on the whiteboard. Round aggressively. An answer within a factor of ten is usually fine if the method is clear.
- **20:40** Remember: 2.5 million seconds per month; one request per second is about 2.5 million requests per month.

### 20:48 — Managing the 45-minute clock

- **20:49** System design interviews are typically 45 minutes. Budget the time before you start drawing.
- **20:55** Spend the first five minutes scoping. Ten minutes on the high-level design. Fifteen on core components. Ten on scaling. Reserve five to summarize.
- **21:04** The biggest failure mode is spending thirty minutes in the weeds of one component and never reaching scale.

### 21:12 — The complete design playbook

- **21:12** Here is the whole film in one checklist. Use it for every design question you ever get.
- **21:18** One: restate the problem and scope. Two: state assumptions and estimate. Three: define the API. Four: define the data model.
- **21:26** Five: draw the high-level design. Six: pick storage per data shape. Seven: design the read path and the write path separately.
- **21:34** Eight: add caching, queues, and CDNs where each buys something. Nine: find the bottleneck and scale it, naming trade-offs. Ten: summarize the risks and the next steps.

### 21:46 — The exercise bank

- **21:46** These are the additional questions the Primer lists. Pick one, set a 45-minute timer, and design it from a blank page before reading any solution.
- **21:55** File sync like Dropbox. Search engine like Google. Scalable crawler. Google Docs. A key-value store like Redis. A cache like Memcached.
- **22:04** A recommendation system. TinyURL. Chat like WhatsApp. Photo sharing like Instagram. News feed. Timeline. Chat. Graph search. A CDN like Cloudflare. Trending topics. ID generation like Snowflake. Top-k requests.
- **22:17** Rate limiter. Stock exchange. Data across multiple data centers. Online multiplayer card game. Garbage collection.

### 22:26 — A study plan for any timeline

- **22:27** You do not need to know everything here to prepare for the interview. What you are asked depends on your experience, your role, the company, and luck.
- **22:36** Short timeline: aim for breadth and solve some questions. Medium: breadth plus some depth, solve many questions. Long: breadth plus more depth, solve most questions.
- **22:46** Also read the engineering blogs of the companies you are interviewing with — questions often come from their domain.
- **22:54** Read a few real-world architectures, and work through object-oriented design questions as well as system design ones.

### 23:03 — Credits, sources, and attribution

- **23:03** This film is adapted from Donne Martin’s System Design Primer, copyright 2017, licensed CC BY 4.0. The Primer thanks Hired in Tech, Cracking the Coding Interview, High Scalability, and many contributors.
- **23:16** The written guide contains the full text, links, diagrams, Anki flashcards, and the solutions folder with all eight designs. Read it alongside the film.

### 23:27 — Designing Systems That Stay Up

- **23:28** That is the System Design Primer in one film. Everything in it is a trade-off: choose deliberately, state the cost, and measure before you change anything.
- **23:38** Read the written guide, solve the exercises, and design systems that stay up. Good luck in your interviews.

## Worked designs

*Worked designs · Eight complete systems, six scenes each*

### 23:46 — Design Pastebin.com (or Bit.ly)

- **23:46** Design Pastebin.com (or Bit.ly). A URL shortener: write a paste, get a short link, and read it back fast.
- **23:53** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 24:01 — Design Pastebin.com (or Bit.ly) — constraints and estimates

- **24:01** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **24:10** State every assumption out loud — an interviewer can correct a stated assumption, never a hidden one.

### 24:19 — Design Pastebin.com (or Bit.ly) — high-level design

- **24:19** Step two: sketch the main components and the connections between them.
- **24:27** The relational database acts as a large hash table from shortlink to a file-server path; paste content lives in an object store.

### 24:37 — Design Pastebin.com (or Bit.ly) — Generating and storing the short link

- **24:38** Core components, part 1: Generating and storing the short link. Turn the full URL into a unique key and persist it before returning it.
- **24:47** Walk through the data flow — and name what can go wrong at each hop.

### 24:56 — Design Pastebin.com (or Bit.ly) — Reading a paste and tracking analytics

- **24:57** Core components, part 2: Reading a paste and tracking analytics. The read path must be fast; analytics can be asynchronous.
- **25:06** Walk through the data flow — and name what can go wrong at each hop.

### 25:15 — Design Pastebin.com (or Bit.ly) — scale the design

- **25:16** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **25:25** State the iterative loop: benchmark and load test, profile for bottlenecks, address them while weighing trade-offs, repeat.

### 25:34 — Design Pastebin.com (or Bit.ly) — trade-offs and practice

- **25:34** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **25:41** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 25:50 — Design the Twitter timeline and search

- **25:51** Design the Twitter timeline and search. Post a tweet, fan it out to followers, serve timelines fast, and search keywords.
- **25:58** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 26:06 — Design the Twitter timeline and search — constraints and estimates

- **26:06** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **26:15** Fanout volume is 10x ingest — that ratio shapes the entire write path.

### 26:24 — Design the Twitter timeline and search — high-level design

- **26:24** Step two: sketch the main components and the connections between them.
- **26:32** Fanout pushes each tweet into follower timeline caches asynchronously; reads come straight from memory.

### 26:41 — Design the Twitter timeline and search — Posting a tweet — fanout on write

- **26:41** Core components, part 1: Posting a tweet — fanout on write. The write path is write-heavy at ingest and 10x heavier during fanout.
- **26:51** Walk through the data flow — and name what can go wrong at each hop.

### 27:00 — Design the Twitter timeline and search — Viewing timelines and searching

- **27:00** Core components, part 2: Viewing timelines and searching. Reads must be fast: serve from memory, and rebuild cold users on demand.
- **27:10** Walk through the data flow — and name what can go wrong at each hop.

### 27:19 — Design the Twitter timeline and search — scale the design

- **27:19** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **27:28** Traffic is not evenly distributed: keep active users and recent tweets hot, and rebuild cold timelines on demand.

### 27:38 — Design the Twitter timeline and search — trade-offs and practice

- **27:38** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **27:45** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 27:54 — Design a web crawler

- **27:55** Design a web crawler. Crawl a billion links, extract text, build a reverse index, and answer searches.
- **28:01** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 28:09 — Design a web crawler — constraints and estimates

- **28:09** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **28:18** The crawl is a write-heavy ingest problem; search is a read-heavy serving problem.

### 28:27 — Design a web crawler — high-level design

- **28:27** Step two: sketch the main components and the connections between them.
- **28:35** Two loops: the crawler loop fills the index, and the search loop reads it. They scale independently.

### 28:44 — Design a web crawler — Crawling — duplicates, cycles, and freshness

- **28:44** Core components, part 1: Crawling — duplicates, cycles, and freshness. Dedup before fetching; cap hops; refresh by popularity.
- **28:53** Walk through the data flow — and name what can go wrong at each hop.

### 29:03 — Design a web crawler — Indexing and serving search

- **29:03** Core components, part 2: Indexing and serving search. Tokenize, store, and cache the popular queries.
- **29:12** Walk through the data flow — and name what can go wrong at each hop.

### 29:22 — Design a web crawler — scale the design

- **29:22** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **29:31** The Primer’s note: the reverse index and document services will likely need heavy sharding and federation.

### 29:40 — Design a web crawler — trade-offs and practice

- **29:40** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **29:47** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 29:56 — Design Mint.com

- **29:57** Design Mint.com. Aggregate bank transactions, categorize them, and recommend a budget.
- **30:02** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 30:10 — Design Mint.com — constraints and estimates

- **30:10** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **30:19** Write-heavy: design the ingest path first, then make the reads cheap.

### 30:28 — Design Mint.com — high-level design

- **30:28** Step two: sketch the main components and the connections between them.
- **30:36** Raw statements land in an object store; normalized transactions go to SQL; budget rollups are computed by workers.

### 30:46 — Design Mint.com — Connecting accounts and extracting transactions

- **30:46** Core components, part 1: Connecting accounts and extracting transactions. A daily batch per active user, normalized into a queryable schema.
- **30:55** Walk through the data flow — and name what can go wrong at each hop.

### 31:05 — Design Mint.com — Recommending a budget

- **31:05** Core components, part 2: Recommending a budget. Start from a template; store only what the user overrides.
- **31:14** Walk through the data flow — and name what can go wrong at each hop.

### 31:24 — Design Mint.com — scale the design

- **31:24** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **31:33** Write-heavy with bursts: ingest and rollups belong on queues; the user-facing read path belongs on a cache.

### 31:42 — Design Mint.com — trade-offs and practice

- **31:42** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **31:49** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 31:58 — Design the data structures for a social network

- **31:59** Design the data structures for a social network. 100M users, 5B friend edges — find the shortest path between any two people.
- **32:06** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 32:14 — Design the data structures for a social network — constraints and estimates

- **32:14** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **32:23** A BFS that touches a node costs a machine jump — keep traversals cached and local.

### 32:32 — Design the data structures for a social network — high-level design

- **32:32** Step two: sketch the main components and the connections between them.
- **32:40** Person data is sharded across servers; a BFS hops between shards, so caching partial traversals pays off.

### 32:49 — Design the data structures for a social network — Representing the graph

- **32:49** Core components, part 1: Representing the graph. Adjacency lists on sharded person servers — no special graph database required.
- **32:58** Walk through the data flow — and name what can go wrong at each hop.

### 33:08 — Design the data structures for a social network — Shortest path with BFS

- **33:08** Core components, part 2: Shortest path with BFS. Breadth-first search, bounded by hops and time.
- **33:17** Walk through the data flow — and name what can go wrong at each hop.

### 33:27 — Design the data structures for a social network — scale the design

- **33:27** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **33:36** People you search for are often searched more than once — cache traversals, not just profiles.

### 33:45 — Design the data structures for a social network — trade-offs and practice

- **33:45** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **33:52** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 34:01 — Design a key-value cache for search

- **34:02** Design a key-value cache for search. Save the results of the most recent web-server queries — an LRU cache, sharded to many machines.
- **34:10** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 34:17 — Design a key-value cache for search — constraints and estimates

- **34:17** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **34:26** Memory is the constraint: an eviction policy and an expiration policy are the design.

### 34:35 — Design a key-value cache for search — high-level design

- **34:35** Step two: sketch the main components and the connections between them.
- **34:43** The cache sits between the web tier and the search cluster; a miss falls through to the index.

### 34:52 — Design a key-value cache for search — An LRU cache in memory

- **34:52** Core components, part 1: An LRU cache in memory. O(1) lookup with a hash map; O(1) eviction with a doubly linked list.
- **35:02** Walk through the data flow — and name what can go wrong at each hop.

### 35:11 — Design a key-value cache for search — Scaling the cache to many machines

- **35:11** Core components, part 2: Scaling the cache to many machines. Three options from the Primer — sharding is usually the right one.
- **35:21** Walk through the data flow — and name what can go wrong at each hop.

### 35:30 — Design a key-value cache for search — scale the design

- **35:30** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **35:39** The Primer walks three ways to spread the cache — pick sharding, then add replication for availability.

### 35:48 — Design a key-value cache for search — trade-offs and practice

- **35:48** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **35:55** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 36:05 — Design Amazon's sales rank by category

- **36:05** Design Amazon's sales rank by category. Ingest a transaction log, compute top sellers per category each hour, and serve 100B reads a month.
- **36:14** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 36:21 — Design Amazon's sales rank by category — constraints and estimates

- **36:22** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **36:30** With 100:1 reads, the cache is the design; aggregation is the easy half.

### 36:39 — Design Amazon's sales rank by category — high-level design

- **36:40** Step two: sketch the main components and the connections between them.
- **36:48** An hourly batch turns the raw transaction log into a small, cacheable top-K list per category.

### 36:56 — Design Amazon's sales rank by category — Aggregating the transaction log

- **36:57** Core components, part 1: Aggregating the transaction log. Parse, group by category, keep a top-K — every hour.
- **37:06** Walk through the data flow — and name what can go wrong at each hop.

### 37:15 — Design Amazon's sales rank by category — Serving the read path

- **37:16** Core components, part 2: Serving the read path. 40,000 reads/s belongs in memory — not in the database.
- **37:25** Walk through the data flow — and name what can go wrong at each hop.

### 37:34 — Design Amazon's sales rank by category — scale the design

- **37:35** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **37:44** The Analytics Database can be a warehouse such as Redshift or BigQuery; the hot path never touches it.

### 37:52 — Design Amazon's sales rank by category — trade-offs and practice

- **37:53** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **37:59** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

### 38:09 — Scale to millions of users on AWS

- **38:09** Scale to millions of users on AWS. Evolve a single EC2 box into a highly-available, autoscaling architecture — Users+ to Users+++++.
- **38:17** As the Primer does: scope it, sketch it, go deep on the core components, then scale it.

### 38:24 — Scale to millions of users on AWS — constraints and estimates

- **38:25** State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.
- **38:34** The Primer scales this one step at a time — never jump straight to the final diagram.

### 38:42 — Scale to millions of users on AWS — high-level design

- **38:43** Step two: sketch the main components and the connections between them.
- **38:51** Each layer is added only when a measured bottleneck demands it — benchmark, profile, fix, repeat.

### 38:59 — Scale to millions of users on AWS — Users to Users+++ — one box to a fleet

- **39:00** Core components, part 1: Users to Users+++ — one box to a fleet. Stateless web tier, managed storage, and read replicas.
- **39:09** Walk through the data flow — and name what can go wrong at each hop.

### 39:18 — Scale to millions of users on AWS — Users++++ to Users+++++ — autoscaling and sharding

- **39:19** Core components, part 2: Users++++ to Users+++++ — autoscaling and sharding. Scale what is measured, then shard what cannot scale further.
- **39:28** Walk through the data flow — and name what can go wrong at each hop.

### 39:37 — Scale to millions of users on AWS — scale the design

- **39:38** Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.
- **39:47** Iterate: benchmark, profile, fix bottlenecks, repeat. The final diagram is the end of a process, not its start.

### 39:56 — Scale to millions of users on AWS — trade-offs and practice

- **39:56** Close by restating the trade-offs you made, then try the design yourself from a blank page.
- **40:03** Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer’s written solution.

---

Total runtime: 40m 13s · 102 scenes · 8 sections.

Sources: `README.md`, `solutions/system_design/*/README.md`, `solutions/object_oriented_design/`.
License: CC BY 4.0 (see LICENSE.txt).
