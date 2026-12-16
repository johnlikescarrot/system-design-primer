# Study Guide — Key Ideas & Formulas

One line per scene, extracted from the same source as the videos.

## Part 01 · Foundations & the Interview Method

- **System Design|Masterclass** — Design large-scale systems with confidence — and prepare for every system design interview.
- **How this masterclass works** — **Breadth first, depth where it matters — and always explain the trade-off.**
- **Why system design matters** — **A system is not scalable in the abstract — it is fit for a workload.**
- **Performance vs scalability** — **Performance is a single-user property. Scalability is a load property.**
- **Latency vs throughput** — Aim for maximal throughput with acceptable latency.
- **Step 1: Outline use cases, constraints and assumptions** — **State assumptions, invite correction, then proceed.**
- **Step 2: Create a high level design** — Sketch the main components and the connections between them.
- **Step 3: Design core components** — Dive into details — for example, a URL shortener.
- **Step 4: Scale the design** — **Do not jump to the final design — evolve it under evidence.**
- **Back-of-the-envelope calculations** — `requests/sec = requests/month ÷ 2.5 million`
- **Latency numbers every programmer should know** — **Memory is fast, disk is slow, and the network is slower than you think.**
- **Powers of two, and how to practise** — **Next: availability, consistency, and the CAP theorem.**

## Part 02 · Scalability, Latency & Performance

- **Scalability, Latency & Performance** — Everything that follows in this course is about one question: what happens when load grows?
- **Scale is a workload, not a slogan** — **Name the property you are optimizing — and the one you are trading away.**
- **Vertical vs horizontal scaling** — Scale up one big machine — or out across many commodity ones.
- **Stateless services: the key to scale-out** — Any server must be able to serve any request.
- **Capacity is bounded by the bottleneck** — Optimize the saturated resource — not the most visible component.
- **Tail latency is the user experience** — **Measure end to end, then break latency into network, compute, storage and queue time.** · `P(page slow) = 1 − (1 − p)^n`
- **Batching and pipelining** — Better throughput often costs a little latency.
- **Capacity planning and headroom** — Size for peak, plan for failure, and leave room to fail over.
- **Estimation drills you can do in your head** — `QPS = ops/day × peak ÷ 86,400`
- **Recap: how to talk about scale** — **Next: availability, consistency, and the CAP theorem.**

## Part 03 · Availability, Consistency & the CAP Theorem

- **Availability, Consistency & CAP** — The trade-off that shapes every distributed system you will ever design.
- **The CAP theorem** — **CAP describes behavior during a partition — it is not a database ranking.**
- **CP vs AP in practice** — Atomic reads and writes, or staying responsive under failure?
- **Consistency patterns** — With multiple copies of data, how do clients get a consistent view?
- **Fail-over: active-passive and active-active** — Redundancy turns a failed server into a non-event.
- **Replication for availability** — Copies of data protect against node failure — at the cost of lag.
- **Availability in numbers** — Availability is measured in nines — and the downtime adds up fast.
- **Availability in sequence vs in parallel** — **A healthy component does not guarantee a healthy user journey.** · `parallel: 1 − (1 − A₁) × (1 − A₂)`
- **Design for partial failure** — Timeouts, retries with budgets, circuit breakers, and bulkheads.
- **Recap: reliability is a product decision** — **Next: DNS, CDNs, load balancers and reverse proxies.**

## Part 04 · DNS, CDNs, Load Balancers & the Edge

- **DNS, CDNs, Load Balancers & Proxies** — Move work closer to users and distribute traffic without hiding failure.
- **Domain name system** — A hierarchical, cached, globally distributed phone book.
- **DNS as traffic routing** — Managed DNS can steer traffic by weight, latency, and geography.
- **Content delivery network** — Proxy servers all over the world, serving content close to the user.
- **Load balancer** — Distribute requests, remove unhealthy servers, and eliminate a single point of failure.
- **Layer 4 vs layer 7 load balancing** — Route packets or route requests.
- **Reverse proxy (web server)** — One front door that centralizes internal services.
- **Putting the edge together** — Follow one request from a user’s browser into your system.
- **Recap: the edge is a latency budget** — **Next: the application layer and the database.**

## Part 05 · Application Layer & Microservices

- **Application Layer & Microservices** — Where the logic lives, how it is split, and how services discover each other.
- **Separate the web layer from the application layer** — Two tiers, scaled and configured independently.
- **Microservices** — Independently deployable, small, modular services.
- **Microservices: the honest trade-off** — Monolith vs services is a question about teams and failure, not fashion.
- **Service discovery** — In a world of changing instances, how do services find each other?
- **The API gateway pattern** — One public contract in front of many internal services.
- **Design for operation: measure the system** — If a box has no owner or failure story, it is not designed yet.
- **Recap: the application layer** — **Next: databases, replication, sharding, and SQL tuning.**

## Part 06 · Databases: RDBMS, NoSQL & Scaling Data

- **Databases: RDBMS, NoSQL & Scaling Data** — The hardest thing to change later is usually your data model. Get it right.
- **Relational databases and ACID** — Tables, transactions, and four guarantees that make them trustworthy.
- **Master-slave and master-master replication** — Copy data to scale reads, and to survive a failed master.
- **Federation (functional partitioning)** — Split monolithic databases by function.
- **Sharding** — **Sharding splits one big table into independent databases — pick the key that matches your hottest query.**
- **Denormalization** — Trade write speed and duplication for faster reads.
- **SQL tuning** — Benchmark, profile, then optimize with knowledge.
- **NoSQL: four families** — Key-value, document, wide column, and graph.
- **SQL or NoSQL?** — Choose by data shape, consistency needs, and workload — not fashion.
- **Recap: how to scale data** — **Next: caching — the fastest request is the one you never make.**

## Part 07 · Caching

- **Caching** — The fastest request is the one you never make.
- **Where caches live** — Every layer can cache — and each layer has a different lifetime.
- **Client and CDN caching** — Tell the browser and the edge how long an asset stays valid.
- **Web server, application and database caches** — From reverse-proxy page cache to per-process object cache.
- **Cache a query string, or cache an object?** — Granularity decides invalidation cost.
- **Four cache update strategies** — Cache-aside, write-through, write-behind, refresh-ahead.
- **TTL, eviction, and invalidation** — Every cache has a policy for what leaves and when.
- **Caching: the four questions** — What, where, how fresh, and what happens on a miss.
- **Recap: caching** — **Next: asynchronism.**

## Part 08 · Asynchronism

- **Asynchronism** — Do the request now; do the work soon.
- **Why asynchronous processing?** — Move slow, non-essential work off the request path.
- **Message queues** — Decouple producers from consumers and buffer bursts.
- **Task queues** — Hand off slow work to workers — and keep the result somewhere.
- **Back pressure** — When consumers fall behind, limit how much work producers can push.
- **Retries and exponential backoff** — Failures are normal: back off, add jitter, and cap.
- **Choosing a queue: throughput, ordering, retention** — Not every queue is the same kind of tool.
- **Recap: asynchronism** — **Next: communication protocols.**

## Part 09 · Communication

- **Communication** — Every service boundary is a protocol choice. Choose on purpose.
- **Hypertext transfer protocol (HTTP)** — A request-response protocol built on TCP.
- **TCP vs UDP** — Ordered, reliable streams — or fast, fire-and-forget datagrams.
- **Remote procedure call (RPC)** — Make a network call look like a local function call.
- **Representational state transfer (REST)** — Resources, representations, and self-descriptive messages.
- **RPC vs REST: choose the contract** — Action-oriented, typed, internal — or resource-oriented, uniform, public.
- **Designing an API that survives change** — Version it, make writes idempotent, and never break a contract silently.
- **Recap: communication** — **Next: security.**

## Part 10 · Security

- **Security** — The design is not finished until you can say who can do what, and what happens when they try.
- **Encryption in transit** — Protect data moving between clients and servers.
- **Encryption at rest** — If a disk walks out, the data should not walk with it.
- **Cross-site scripting (XSS)** — Never trust user input when you render HTML.
- **SQL injection and parameterized queries** — The query and the data must never share a channel.
- **Principle of least privilege** — Give every component the minimum access it needs, and nothing more.
- **Abuse, rate limits, and denial of service** — Design so that one bad actor cannot take down everyone else.
- **Recap: security** — **Next: latency numbers and estimation.**

## Part 11 · Appendix: Latency Numbers & Estimation

- **Latency Numbers & Estimation** — The arithmetic that turns a whiteboard into a credible design.
- **Latency numbers every programmer should know** — From a CPU cache hit to a round trip across an ocean.
- **Powers of two, with approximate English names** — Rough orders of magnitude make the arithmetic fast.
- **Worked example: back of the envelope** — `QPS = DAU × actions / 86,400 s`
- **Estimation heuristics that always work** — Four rules that make any capacity estimate defensible.
- **Recap: latency and estimation** — **Next: eight worked system designs.**

## Part 12 · Worked Designs I: Pastebin, Twitter, Crawler, Mint

- **Worked Designs I** — Pastebin · Twitter · Web crawler · Mint — the method applied end to end.
- **Design Pastebin.com** — Store plain text by key, expire it later, scale reads ten to one.
- **Design Twitter** — **Fan-out is a trade: pay on write to make reads a single lookup.**
- **Design a web crawler** — Polite, breadth-first, deduplicated, and distributed.
- **Design Mint.com** — Aggregate banking data on a schedule, then serve analytics.
- **Recap: four designs, one method** — **Next: four more worked designs.**

## Part 13 · Worked Designs II: Social Graph, Query Cache, Sales Rank, AWS Scaling

- **Worked Designs II** — Social graph · Query cache · Sales rank · Scaling on AWS.
- **Design a social graph** — Who follows whom — at billions of edges and lookups.
- **Design a query cache** — Cache results of expensive queries with LRU eviction and low latency.
- **Design a sales rank** — Hundreds of billions of reads over a small, hot dataset.
- **Scale a web app on AWS to millions of users** — Ten million users, a billion writes a month, a hundred billion reads.
- **Recap: four more designs** — **Next: object-oriented design and the study guide.**

## Part 14 · Object-Oriented Design & The Study Guide

- **Object-Oriented Design & Study Guide** — Six classic OOD problems, the flash cards, and the plan that gets you ready.
- **How to run an OOD interview** — Clarify scope, define core objects, analyze relationships, then investigate actions.
- **Six classic OOD problems** — Design a hash map, LRU cache, call center, deck of cards, parking lot, chat server.
- **Deep dive: an LRU cache in fifty lines** — Hash map for lookup, doubly linked list for recency.
- **Concurrency in an OOD answer** — Say how objects are shared between threads — and what is atomic.
- **The study guide** — Drill the flash cards, then work the problems in order.
- **How to run a system design interview** — The four-step script, and how the conversation should actually flow.
- **Flash-card drill** — Test yourself before an interview — twelve answers you should have ready.
- **You now have the complete method** — **Draw one system a day until the method is automatic.**

