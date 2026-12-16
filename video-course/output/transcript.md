# System Design / Field Manual — transcript

## 01 — The field manual & interview method

### Design systems. Defend trade-offs.

Welcome to the System Design Field Manual. This is a complete, practical course for designing large-scale systems and for preparing for system design interviews. We will move from first principles through databases, networking, caching, queues, and reliability. Then we will work through every system design solution in the primer, its object-oriented exercises, and the additional interview prompts. The goal is not to memorize a famous architecture. It is to learn a repeatable way to turn ambiguous requirements into a defensible design, explain trade-offs, and identify what would fail first when the system grows. You can watch in order or jump to a chapter. Every chapter includes concrete examples and questions to practice aloud. The original primer is credited throughout and in the companion materials.

Sources: README.md#motivation, LICENSE.txt

### How to use this course

The primer is an organized collection of open-source resources, not a checklist that every candidate must memorize. The study guide recommends a short, medium, or long path depending on your experience, role, company, and time available. For a short timeline, aim for breadth and solve a few problems. For a medium timeline, solve many problems and go deeper in selected areas. For a long timeline, solve most problems and deepen your understanding of the trade-offs. This course mirrors that progression. Pause after each worked example and redraw the diagram from memory. Read the original solution only after you have tried it yourself. The repository also includes three Anki decks: system design concepts, system design exercises, and object-oriented exercises. Spaced repetition is useful for terminology; it does not replace explaining a design aloud.

Sources: README.md#study-guide, README.md#anki-flashcards, resources/flash_cards/

### 01 / Clarify before you draw

The interview is an open-ended conversation, and you are expected to lead it. Start with requirements, not technology. Ask who uses the system, what they are trying to do, what the inputs and outputs are, and how much data and traffic are expected. Ask about the read-to-write ratio, expected latency, availability, and data retention. Clarify whether consistency, privacy, or regulatory constraints matter. Then state your assumptions and explicitly identify what is out of scope. A good candidate says, for example, that this version supports anonymous pastes but not accounts or editing. The point is not to ask an endless list of questions. It is to narrow ambiguity to a design you can explain in the available time and to give the interviewer an opportunity to correct you before you commit to a path.

Sources: README.md#step-1-outline-use-cases-constraints-and-assumptions

### Back-of-envelope math is a tool

Use rough numbers to reveal bottlenecks, not to pretend you know exact production traffic. The primer uses about two and a half million seconds per month. One request per second is therefore about two and a half million requests per month; four hundred requests per second is about one billion per month. If you have one hundred billion reads per month, that is about forty thousand reads per second on average. If each of one billion writes contains one kilobyte, that is about one terabyte per month, or thirty-six terabytes in three years before replication. State a peak factor separately, because averages can hide spikes. Convert bytes, time, and request rates explicitly, and explain which dimension dominates: storage, bandwidth, memory, or compute. If the interviewer does not want calculations, summarize the result and move on.

Sources: README.md#back-of-the-envelope-calculations, README.md#powers-of-two-table

### 02 / Draw the simplest useful system

The second step is to sketch a high-level design. Draw the client, entry point, service, and data store. Add only the components needed to explain the core workflows. Trace a read and a write through the diagram and say what happens when each step fails. Identify the source of truth, which operations are synchronous, and which can happen later. Do not jump directly to a final diagram with dozens of boxes. Interviewers want to see how your design evolves under constraints. A simple first drawing creates a shared mental model and makes it easy to introduce a cache, queue, or replica when evidence shows it is useful. Every component must earn its place by solving a problem you can name.

Sources: README.md#step-2-create-a-high-level-design

### 03 / Dive into the difficult core

Once the high-level picture is clear, dive into the component that makes the problem interesting. For a link shortener, that might be generating unique identifiers and handling collisions. For a timeline, it might be fanout, ordering, and hot accounts. Define the API contract and data model, including primary keys, indexes, and ownership. Explain what must remain true even when requests are retried or a node fails. For a write, decide whether an idempotency key is needed. For a read, decide whether stale data is acceptable. Describe the failure path, not only the happy path. Ask how much code the interviewer expects before writing it. The goal is to show that you can turn a vague requirement into a concrete mechanism without losing sight of the larger architecture.

Sources: README.md#step-3-design-core-components, solutions/system_design/pastebin/README.md

### 04 / Scale by evidence, not habit

The fourth step is scaling the design. Start with a bottleneck that follows from your assumptions, then select a mechanism to remove it. If the application is stateless and CPU-bound, horizontal scaling may help. If reads overwhelm a database, consider caching or replicas, but account for stale data. If writes are the bottleneck, federation or sharding may help, but cross-shard transactions become harder. The primer’s AWS example uses a loop: benchmark, profile, address the bottleneck, then repeat. Never present the final architecture as if it appeared fully formed. Explain how you would observe the system, what metric would trigger a change, and what new complexity that change introduces. A good design is a sequence of defensible trade-offs, not a collection of fashionable technologies.

Sources: README.md#step-4-scale-the-design, solutions/system_design/scaling_aws/README.md

### Lead the conversation

A system design interview is also a communication exercise. Use a visible structure and keep track of time. Spend a few minutes clarifying requirements, sketch the high-level design, dive into the hardest component, then scale and summarize. If you are unsure, state a reasonable assumption and invite correction. Do not hide uncertainty behind jargon or list products without explaining why they help. Explain alternatives, including why you did not choose them. When the interviewer redirects you, adapt rather than defending a plan that no longer fits. At the end, recap the core invariants, the main bottleneck, and what you would measure after launch. A strong candidate can explain the architecture in one minute without naming a vendor, then go deeper when asked.

Sources: README.md#how-to-approach-a-system-design-interview-question, README.md#study-guide

## 02 — Scalability, networking & availability

### Performance is not scalability

Performance and scalability sound similar, but they diagnose different problems. A performance problem means the system is slow for a single user. A scalability problem means it is fast for one user but slows as load increases. A scalable system gains performance roughly in proportion to the resources added, although real systems have diminishing returns. Latency is the time to perform an action; throughput is the number of actions completed per unit of time. Aim for high throughput with acceptable latency, and measure percentiles such as p95 and p99 rather than only averages. Averages hide the slow requests that damage user experience. The primer’s first learning resources introduce vertical scaling, horizontal scaling, caching, load balancing, replication, and partitioning; those are the mechanisms we will evaluate throughout the course.

Sources: README.md#performance-vs-scalability, README.md#latency-vs-throughput, README.md#system-design-topics-start-here

### CAP: choose during a partition

The CAP theorem says that during a network partition, a distributed system must choose between consistency and availability for an operation. Here consistency means a read sees the latest completed write or returns an error; availability means every request receives a response, even if it is stale. Networks are unreliable, so partition tolerance is not a feature you can simply turn off. A CP choice may wait or return an error rather than expose stale data. An AP choice may return the available copy and reconcile later. CAP is not a permanent label for an entire product, and it does not say you must sacrifice consistency when there is no partition. Also, the C in CAP is different from the C in ACID, which refers to database invariants.

Sources: README.md#availability-vs-consistency, README.md#cap-theorem

### Weak, eventual and strong

Consistency patterns describe what clients observe when there are multiple copies of data. Weak consistency is best effort: after a write, reads may or may not see it. This is acceptable for real-time voice or games where a missed update is less useful than the next live update. Eventual consistency means replicas converge if writes stop; DNS and email are familiar examples. Strong consistency means a read sees a completed write, generally through synchronous coordination or a quorum. It is useful for transactions and invariants, but increases coordination cost and can reduce availability during a partition. Many products combine these models: a payment ledger may require strong guarantees while recommendations can lag. State the guarantee at the operation level, and describe how clients detect or tolerate staleness.

Sources: README.md#consistency-patterns

### Availability is a product decision

Availability is often expressed as a percentage of time the service is usable. Three nines, or ninety-nine point nine percent, allows about eight hours and forty-six minutes of downtime a year. Four nines allows about fifty-two minutes and thirty-six seconds. When components are in sequence, their availability multiplies, so two independent ninety-nine point nine percent components provide about ninety-nine point eight percent together. In parallel, the probability that both fail is the product of their failure probabilities, so two independent components can yield ninety-nine point nine nine nine nine percent. The independence assumption matters: shared power, networking, or a bad deployment can fail both together. Active-passive failover keeps a standby; active-active spreads traffic across both. Failover adds hardware and complexity and may lose writes if replication lags.

Sources: README.md#availability-patterns, README.md#availability-in-numbers

### DNS: names, records and routing

The domain name system translates names into addresses. A browser or operating system may cache the result; otherwise a recursive resolver asks authoritative servers. The A record points a name to an IPv4 address, AAAA points to IPv6, CNAME aliases one name to another, NS identifies nameservers, and MX identifies mail servers. Time to live controls how long a result can be cached and therefore how quickly a routing change propagates. Managed DNS services can route traffic using weighted round robin, latency, or geography. This helps with maintenance, experiments, and regional routing, but DNS is still a dependency. DNS attacks or misconfiguration can make an otherwise healthy service unreachable. Caching mitigates lookup latency, but it can also delay recovery after an address change.

Sources: README.md#domain-name-system

### CDN: move bytes closer

A content delivery network is a globally distributed set of proxy servers that serves content close to users and reduces work at the origin. Push CDNs receive new content when you upload it and give you control over expiration and updates; they suit smaller or infrequently changing libraries. Pull CDNs fetch content from the origin when a user first requests it. The first request is slower, but hot content stays near users and storage is used more efficiently. Both approaches need a cache key and invalidation strategy. If content changes before its TTL expires, users may see stale data. CDN costs must be weighed against origin bandwidth, latency, and operational complexity. Modern CDNs can also cache some dynamic responses, but only when headers, user identity, and authorization rules are handled correctly.

Sources: README.md#content-delivery-network

### Load balancing & horizontal scale

Load balancers distribute requests across healthy resources and help prevent overload. Layer four balancing uses transport information such as IP addresses and ports. Layer seven can inspect application data such as paths, headers, and cookies, allowing routing by service or customer class. Algorithms include random, round robin, weighted round robin, and least-loaded. TLS termination and session persistence can be useful, but sticky sessions are not a substitute for stateless application servers. Horizontal scaling adds commodity machines instead of buying a larger machine; it improves resilience and can lower cost, but introduces coordination and downstream connection pressure. The load balancer itself can become a bottleneck or a single point of failure, so production designs usually require redundancy.

Sources: README.md#load-balancer, README.md#horizontal-scaling

### Reverse proxy is not just balancing

A reverse proxy centralizes access to internal services and presents a unified public interface. It can hide backend details, restrict connections, terminate TLS, compress responses, cache results, and serve static content. Unlike a load balancer, a reverse proxy can provide value even when there is only one application server. Products such as NGINX and HAProxy can perform both roles. The trade-off is added complexity and another potential failure point. In a design interview, explain why the proxy exists: perhaps it handles authentication at the edge, centralizes rate limits, or shields a changing internal topology. Do not add it merely because architecture diagrams often contain it. If it is critical, discuss redundancy and how failures are detected.

Sources: README.md#reverse-proxy-web-server, README.md#load-balancer-vs-reverse-proxy

### Separate web, application and workers

Separating the web and application layers allows them to scale and be configured independently. The web tier can proxy requests while application services implement business logic; workers can perform asynchronous tasks. Microservices are independently deployable modules with clear interfaces and a business purpose. They can help autonomous teams move quickly, but add operational, deployment, and observability complexity. Service discovery tools such as Consul, etcd, and ZooKeeper track registered names, addresses, ports, and health. In an interview, do not assume microservices are mandatory. A modular monolith can be simpler until clear boundaries and operational needs justify extraction. Explain which service owns data and how callers discover it, retry it, and observe failures.

Sources: README.md#application-layer, README.md#microservices, README.md#service-discovery

## 03 — Databases, caches & queues

### Relational data and ACID

A relational database organizes data into tables and is a strong default for structured records and relationships. ACID describes transaction guarantees. Atomicity means a transaction is all or nothing. Consistency means it preserves declared database invariants. Isolation defines how concurrent transactions interact; stronger isolation can cost throughput. Durability means committed changes survive failures. The C in ACID is not the same as CAP consistency. A relational database also offers indexes, joins, and mature tooling. Scaling it can involve primary-replica replication, multi-primary replication, federation, sharding, denormalization, and query tuning. Start with a schema that reflects the business invariants, and choose a scaling technique only after identifying the bottleneck. Do not equate SQL with an inability to scale, or NoSQL with automatic scalability.

Sources: README.md#database, README.md#relational-database-management-system-rdbms

### Replication: read scale vs write coordination

Primary-replica replication lets one primary accept writes while replicas serve reads. It improves read capacity and provides redundancy, but asynchronous replicas can lag, and a failed primary may lose writes that were not replicated. Promotion requires logic and fencing so the old primary cannot accept conflicting writes after recovery. Multi-primary replication lets multiple nodes accept writes, which can improve availability, but introduces conflict resolution and synchronization costs. The more replicas you add, the more replication work and potential lag there may be. Replication is not a substitute for backups, and it does not automatically give you strong consistency. In an interview, state whether reads may lag, how a failed primary is detected, and whether a write is acknowledged before it is durable on another node.

Sources: README.md#master-slave-replication, README.md#master-master-replication, README.md#disadvantages-replication

### Federation vs sharding

Federation splits databases by function: users, products, and forums might live in separate databases. It reduces contention and improves locality, but cross-database joins and routing become more complex. Sharding splits rows of the same dataset across machines, for example by user identifier or geography. It can distribute reads and writes and reduce index size, but hot keys can overload a shard. Rebalancing data is operationally expensive; consistent hashing can reduce how much data moves when nodes change. A shard key should match the dominant access pattern and avoid concentrating power users. Cross-shard transactions and joins are difficult, so prefer keeping frequently accessed records together. Explain how you route a request, recover a failed shard, and move data when capacity changes.

Sources: README.md#federation, README.md#sharding

### Tune before you distribute

SQL tuning begins with measurement, not guesses. Benchmark realistic load and profile slow queries. Choose appropriate types, use decimal for currency, avoid storing large blobs when an object store is better, and set constraints when applicable. Index columns used in filters, joins, grouping, and sorting, but remember that each index consumes storage and adds write work. A B-tree index supports logarithmic lookup and ordered access; it is not free. Partition hot tables when it improves locality, and consider denormalization when repeated joins dominate reads. Denormalization duplicates data and can slow writes, so establish how copies stay consistent. The primer also mentions query caches, but engine-specific behavior changes over time; validate current documentation and benchmark before relying on a database’s internal cache.

Sources: README.md#denormalization, README.md#sql-tuning

### NoSQL is four different abstractions

NoSQL is not one database model. Key-value stores offer fast lookup by key and shift complex querying into application code. Document stores group fields into flexible documents and may offer query languages. Wide-column stores organize data by row key and column families and are useful for very large datasets and selective key ranges. Graph databases represent nodes and relationships and optimize traversals across them. The primer describes BASE as basically available, soft state, and eventual consistency, but modern NoSQL products vary widely and some offer transactions and stronger guarantees. Choose based on access patterns, consistency needs, and operational maturity. Do not choose a graph database simply because a product has social features; a graph service can also be built with simpler stores when the access pattern is narrow.

Sources: README.md#nosql, README.md#key-value-store, README.md#document-store, README.md#wide-column-store, README.md#graph-database

### SQL or NoSQL: ask about access

SQL is attractive when data is structured, schemas are stable, joins are important, and transactions preserve business rules. NoSQL is attractive for flexible schemas, very large datasets, simple access paths, or high-throughput workloads such as clickstreams and logs. The primer lists hot tables, leaderboards, temporary carts, and metadata lookups as examples. Neither category is universally faster or more reliable. Many real systems combine them: relational records for money or accounts, object storage for large blobs, and a key-value cache for hot reads. This is called polyglot persistence, but it adds synchronization and operational complexity. Choose a default that minimizes uncertainty, then introduce another store only when a concrete workload or invariant justifies it.

Sources: README.md#sql-or-nosql

### Cache at the right layer

Caching can occur at the client, CDN, web server, database, or application layer. In-memory stores such as Redis and Memcached reduce latency and protect databases from hot keys. Redis also provides data structures such as lists and sorted sets and optional persistence; Memcached is simpler and commonly used for object caching. You can cache rows, query results, fully assembled objects, or rendered HTML. Query-result caching is hard to invalidate when any underlying row changes. Object caching is easier to reason about if the application owns the object and its invalidation rules. Avoid file-based caches on individual application servers when you need to clone or autoscale them. The key design questions are what to cache, where, for how long, and how stale data is detected.

Sources: README.md#cache, README.md#client-caching, README.md#application-caching, README.md#caching-at-the-database-query-level, README.md#caching-at-the-object-level

### Four cache update strategies

Cache-aside, also called lazy loading, lets the application read the cache, fetch from storage on a miss, and populate the cache. It only stores requested data, but misses cost extra trips and data can become stale. Write-through writes to the cache and synchronously to storage, so subsequent reads are current, but writes are slower and cold nodes may be empty. Write-behind acknowledges the cache immediately and persists asynchronously; it improves write performance but risks data loss if the cache fails. Refresh-ahead updates hot entries before expiration to reduce misses, but incorrect predictions waste resources. Choose based on read/write patterns and failure tolerance. A TTL is a useful safety net, but it is not a correctness guarantee.

Sources: README.md#cache-aside, README.md#write-through, README.md#write-behind-write-back, README.md#refresh-ahead

### Cache failure is a design exercise

A cache is not a magic speedup. It adds consistency, invalidation, and operational complexity. When a popular key expires, many requests can hit the database simultaneously, causing a stampede. Request coalescing, jittered expirations, and stale-while-revalidate patterns can help. Hot keys may need replication or special handling. If a cache node fails, the replacement may be empty and latency may spike while it warms. Least recently used eviction keeps recently touched entries, but it does not guarantee a good hit rate for every workload. Use versioned keys or explicit invalidation when correctness matters, and monitor hit rate, memory pressure, and database load. If the database is the source of truth, make sure the system still behaves correctly when the cache is unavailable.

Sources: README.md#disadvantages-cache, README.md#application-caching

### Queues decouple work and time

Asynchronous workflows reduce request time when expensive work does not need to finish inline. A producer enqueues a job, a worker processes it, and the user can be notified later. Message queues deliver messages; task queues such as Celery also provide scheduling and task execution. Redis can be a simple broker but may lose messages, RabbitMQ requires protocol and operational knowledge, and hosted queues such as SQS can deliver duplicates. Design workers to be idempotent and use acknowledgments, retries, and dead-letter handling. If a queue grows without bound, memory pressure and disk access can make the system slower. Apply back pressure by bounding capacity and returning a retryable response such as HTTP 503. Clients can retry with exponential backoff and jitter.

Sources: README.md#asynchronism, README.md#message-queues, README.md#task-queues, README.md#back-pressure

## 04 — Communication, security & operations

### HTTP: methods are contracts

HTTP is a request-response protocol over lower-level transports. The method is part of the API contract. GET is safe and idempotent, meaning repeated calls should not change the resource. PUT and DELETE are idempotent, though not safe. POST creates resources or triggers processing and is not inherently idempotent. PATCH is not inherently idempotent unless the operation is designed that way. The primer’s table notes that some responses can be cached when freshness information is present, but cache behavior also depends on status, headers, and intermediaries. Use standard status codes rather than inventing your own, and consider idempotency keys for retryable side effects. HTTP is an application protocol; it can run over TCP or, in HTTP/3, QUIC over UDP.

Sources: README.md#communication, README.md#hypertext-transfer-protocol-http

### TCP vs UDP: what must arrive?

TCP provides a reliable, ordered byte stream using handshakes, sequence numbers, acknowledgments, retransmission, flow control, and congestion control. It is useful when data must arrive intact, such as for databases, web traffic, email, or SSH. Keeping many TCP connections open can consume memory, so connection pooling matters. UDP sends datagrams without connection setup or delivery guarantees. Packets can arrive out of order or not at all, and UDP itself does not implement congestion control. It is useful when low latency matters and late data is worse than missing data, such as real-time voice or games. Applications can add their own reliability or correction. HTTP/3 uses QUIC over UDP, so saying that HTTP always uses TCP is no longer accurate.

Sources: README.md#transmission-control-protocol-tcp, README.md#user-datagram-protocol-udp

### RPC vs REST: behavior vs resources

RPC makes a remote procedure look like a local call. Client and server stubs marshal arguments and results; frameworks such as Protobuf, Thrift, and Avro help define efficient contracts. RPC is useful for internal behavior-oriented APIs, but can couple clients to implementation details and make debugging harder. REST exposes resources through URIs and representations. It uses standard methods and status codes and is naturally suited to public HTTP APIs. Statelessness helps horizontal scaling, and cacheability can reduce load. REST can be awkward for complex operations and nested views that require multiple round trips. The primer contrasts operations such as signup or read-person in both styles. Choose based on clients, caching needs, versioning, and operational familiarity, not ideology.

Sources: README.md#remote-procedure-call-rpc, README.md#representational-state-transfer-rest, README.md#rpc-and-rest-calls-comparison

### Security is part of the design

Security is broad, but every system design should address the basics. Encrypt data in transit and at rest. Sanitize untrusted inputs to prevent cross-site scripting and injection, and use parameterized queries to prevent SQL injection. Apply least privilege to users, services, and infrastructure. Do not treat authentication as authorization: a signed-in user may still not own the requested resource. Protect secrets, restrict network access, and log security-sensitive actions without leaking credentials. Rate limits protect both abuse and accidental overload. The primer notes that its security section could use updates, so do not assume it is exhaustive. For sensitive systems, discuss data retention, deletion, key rotation, auditing, and how a compromised component would be contained.

Sources: README.md#security

### Observe the system, not only the host

A scalable design is incomplete without observability. Track latency, traffic, errors, and saturation, often called the four golden signals. Use structured logs with request identifiers so an event can be followed across services. Distributed traces reveal where time is spent across network and service boundaries. Define service-level objectives around user impact, then alert on error budgets or sustained SLO burn rather than every transient host event. The primer’s AWS example names host metrics, aggregate load-balancer metrics, log analysis, external performance checks, incident notifications, and error reporting. Those categories are more important than the specific vendors. In an interview, say what would tell you the design is unhealthy and what you would inspect first during an incident.

Sources: solutions/system_design/scaling_aws/README.md, README.md#real-world-architectures

### Failure modes must be explicit

Reliability is about what happens when assumptions fail. Use timeouts so a slow dependency does not consume resources indefinitely. Retry only when it is safe, with exponential backoff and jitter; idempotency prevents duplicate side effects. Circuit breakers stop repeated calls to a failing dependency, and bulkheads isolate resource pools. Define recovery point objective, or how much data loss is acceptable, and recovery time objective, or how long restoration may take. Replicas protect against some failures but do not replace backups or protect against accidental deletion. Test failover and restoration rather than assuming they work. In an interview, walk through a failure: a node dies, a queue backs up, or a region is partitioned. Explain how the system detects, contains, and recovers from it.

Sources: README.md#availability-patterns, README.md#asynchronism, solutions/system_design/scaling_aws/README.md

### Async does not mean eventually correct

When a service writes to a database and publishes an event, those operations can fail independently. An outbox pattern records the event in the same transaction as the business change, then a worker publishes it. Consumers must still tolerate duplicates because delivery can be at least once. Use idempotency keys, unique constraints, or deduplication records to prevent duplicate side effects. If data is replicated across systems, reconciliation jobs can detect and repair divergence. This matters for payments, analytics, and any workflow that spans services. Do not promise exactly-once processing globally without defining the boundaries and assumptions. The useful interview answer is to identify which operation must be atomic, which can be asynchronous, and how failures are recovered without losing or duplicating business effects.

Sources: README.md#asynchronism, README.md#consistency-patterns, README.md#database

## 05 — Worked systems I: content & feeds

### Pastebin / Bit.ly: scope and estimates

The Pastebin exercise supports anonymous users who create a paste, receive a randomly generated link, and read it later. Expiration is optional; analytics are monthly, and expired pastes must be removed. Accounts, editing, visibility controls, and custom links are out of scope. The primer assumes ten million writes and one hundred million reads per month, a ten-to-one read/write ratio. At about one point two seven kilobytes per paste, that is about twelve point seven gigabytes per month and roughly four hundred fifty gigabytes in three years. The average is four writes and forty reads per second, though peaks must be considered. Bitly is similar but stores a target URL instead of paste contents. The important interview move is to scope the problem before selecting storage and to separate average traffic from peak traffic.

Sources: solutions/system_design/pastebin/README.md

### Pastebin: identifier, metadata, content

The primer maps a short link to metadata in SQL and paste contents in an object store. It discusses hashing an input with MD5 and encoding it in Base62, which uses letters and digits and avoids URL escaping. Seven Base62 characters provide about three and a half trillion possibilities, comfortably above the assumed three hundred sixty million links in three years, but collisions still require a uniqueness check and retry. For a new implementation, prefer a cryptographically secure random ID or a dedicated generator; MD5 is not a security recommendation. The read path checks metadata, then fetches content, with a cache for popular items. Monthly analytics can be computed asynchronously from logs. Expiration must account for metadata, object deletion, and cached copies. The write primary and read replicas can evolve as measured load demands.

Sources: solutions/system_design/pastebin/README.md, solutions/system_design/pastebin/pastebin.py

### Twitter: fanout is the hard part

The Twitter exercise covers posting, home timelines, user timelines, and keyword search. The primer assumes one hundred million active users, five hundred million tweets per day, and an average fanout of ten deliveries per tweet. That produces about six thousand tweets per second and sixty thousand fanout deliveries per second. It also assumes two hundred fifty billion reads per month, about one hundred thousand per second, and ten billion searches per month, about four thousand per second. At roughly ten kilobytes per tweet, the example reaches one hundred fifty terabytes per month. These are historical exercise assumptions, not claims about Twitter today. The key design tension is that posting should be fast while the service may need to deliver a tweet to many followers and serve a read-heavy timeline.

Sources: solutions/system_design/twitter/README.md

### Twitter: push, pull, and celebrity accounts

The primer stores a user’s own tweets in SQL and uses a fast store or memory cache for follower timelines. The fanout service finds followers, inserts tweet identifiers into their home timelines, updates search indexing, and queues notifications. The home timeline can fetch identifiers quickly, then hydrate tweet and user details with batched reads. Fanout on write is efficient for ordinary accounts but expensive for celebrities with millions of followers. A hybrid design can push for ordinary users and pull recent posts from very popular accounts at read time. Keep only recent timelines for active users in cache, and define eviction and rebuild behavior. Search should use an inverted index rather than scanning tweets. The critical trade-off is write amplification versus read-time aggregation, with a clear strategy for hot accounts.

Sources: solutions/system_design/twitter/README.md

### Web crawler: freshness and deduplication

The crawler exercise starts with one billion links, refreshed about weekly, yielding four billion crawls per month. At five hundred kilobytes per page, that is about two petabytes per month if each crawl is counted as new content. Average crawl writes are about sixteen hundred per second, and one hundred billion searches per month imply about forty thousand searches per second. The exercise excludes analytics, personalization, and PageRank, and asks for a traditional design rather than relying on an existing search engine. The challenge is to avoid cycles, detect duplicates, and decide when pages need refreshing. Popular sites may need more frequent crawling, while unchanged or low-priority pages can wait. Treat these estimates as assumptions to validate, not a requirement to store every historical version forever.

Sources: solutions/system_design/web_crawler/README.md

### Crawler: frontier, signatures, indexes

The crawler maintains a priority frontier of links to crawl and a store of already crawled links and signatures. It selects the highest-priority URL, checks for a similar page, and lowers priority when it detects a duplicate or cycle. For new pages it extracts child links, queues reverse-index work, and queues title and snippet generation. The primer uses a key-value store and discusses Redis sorted sets for ranked URLs. A MapReduce job can identify duplicate URLs, while a signature helps detect similar content. Search then queries the reverse index for document IDs and a document service for titles and snippets. In production, also respect robots rules and per-host rate limits, and avoid overwhelming any single site. DNS and index sharding are likely bottlenecks at the stated scale.

Sources: solutions/system_design/web_crawler/README.md, solutions/system_design/web_crawler/web_crawler_snippets.py, solutions/system_design/web_crawler/web_crawler_mapreduce.py

### Mint: a write-heavy financial pipeline

Mint connects financial accounts, extracts transactions, categorizes spending, and recommends budgets. The example assumes ten million users, thirty million accounts, and five billion transactions per month. At fifty bytes per transaction, that is about two hundred fifty gigabytes per month, or nine terabytes in three years. The average is two thousand transactions per second and two hundred reads per second, a ten-to-one write-heavy ratio. Automatic refresh applies only to users active in the past thirty days, and budget notifications need not be instant. The exercise explicitly allows manual category overrides but excludes automatic recategorization. The most important constraints are reliable ingestion, correct aggregation, and sensitive data handling. Do not confuse the service’s write-heavy ingestion with the much smaller number of dashboard reads.

Sources: solutions/system_design/mint/README.md

### Mint: extraction, categories, budgets

The Mint design stores account metadata in SQL and queues extraction jobs so slow financial institutions do not block requests. Workers fetch transactions, persist raw logs, categorize each transaction, and update monthly spending. The category service can map sellers to categories, while user overrides must remain authoritative. The budget service aggregates spending and notifies users when they approach or exceed a budget. The primer uses MapReduce to aggregate monthly totals and suggests caching dashboard reads. The service must be resilient to retries and partial failures: a transaction should not be counted twice, and a failed extraction should be recoverable. In a modern design, credentials should be tokenized or stored in a secrets system, and access to financial data should be tightly controlled and audited.

Sources: solutions/system_design/mint/README.md, solutions/system_design/mint/mint_mapreduce.py, solutions/system_design/mint/mint_snippets.py

## 06 — Worked systems II: graphs, caches & scale

### Social graph: shortest path at scale

The social graph exercise finds the shortest path between two people. It assumes one hundred million users, fifty friends per user on average, and one billion friend searches per month. That is roughly five billion friend relationships and four hundred searches per second. The graph does not fit on one machine, and edges are unweighted, so breadth-first search is the natural algorithm. The primer deliberately avoids specialized graph databases to make the data structure and distribution decisions explicit. A person record stores an identifier, name, and friend identifiers. The service must find which machine owns a person, fetch neighbors, and track visited identifiers across the traversal. The interview challenge is not just implementing breadth-first search; it is controlling network calls and memory when the graph is distributed.

Sources: solutions/system_design/social_graph/README.md

### Graph: BFS, lookup and locality

A distributed breadth-first search uses a queue, visited identifiers, and parent pointers to reconstruct the path. The graph service asks a lookup service which person server owns each identifier, then fetches that person’s neighbors. Naively doing this one person at a time creates excessive network calls, so batch lookups where possible. The primer suggests caching complete or partial traversals and using bidirectional search from both endpoints. Geographic sharding can improve locality because friends often live near each other, but it can still create hot partitions. The search must bound work, handle missing people, and avoid revisiting nodes. In an interview, explain the difference between algorithmic complexity and distributed cost: a small number of graph hops can still mean many remote requests.

Sources: solutions/system_design/social_graph/README.md, solutions/system_design/social_graph/social_graph_snippets.py

### Query cache: popularity is not uniform

The query cache exercise stores recent web search results in memory. It assumes ten million users and ten billion queries per month, about four thousand requests per second. A query plus title and snippet is roughly two hundred seventy bytes; storing every unique result would require about two point seven terabytes per month. That is not feasible in a limited cache, so the design favors popular queries and evicts cold entries. The query API normalizes input, checks the cache, and on a miss queries the reverse index and document service before populating the cache. Cached results can become stale when pages change, disappear, or rankings change. A TTL is a simple policy, but invalidation and refresh strategies depend on freshness requirements and traffic patterns.

Sources: solutions/system_design/query_cache/README.md

### LRU: hash map plus linked list

The primer implements least recently used caching with a hash map and a doubly linked list. The map provides constant-time lookup to a node, while the list tracks recency. Every hit moves the node to the head. At capacity, a new entry evicts the tail and removes its map entry. The implementation must keep head and tail pointers consistent and handle empty and single-item lists. At cluster scale, independent caches per machine reduce hit rate, while duplicating the full cache wastes memory. Sharding by a query hash is more efficient, and consistent hashing reduces movement when nodes change. Hot queries may still need special handling. In an interview, explain both the data structure and how the distributed cache would recover after a node failure.

Sources: solutions/system_design/query_cache/README.md, solutions/system_design/query_cache/query_cache_snippets.py

### Sales rank: a rolling weekly aggregate

The sales ranking exercise calculates the most popular products by category over the past week. It assumes ten million products, one thousand categories, one billion transactions per month, and one hundred billion reads per month. At forty bytes per transaction, that is about forty gigabytes per month and one point four four terabytes in three years. Average traffic is four hundred writes and forty thousand reads per second. Results must update hourly, with more popular products potentially needing faster updates. Products may belong to multiple categories, but category changes and subcategories are out of scope. The design separates ingestion and aggregation from the read path, because a ranking query should not scan raw transactions at request time. The important distinction is between fresh data and a precomputed, read-optimized view.

Sources: solutions/system_design/sales_rank/README.md

### Sales rank: MapReduce plus a read model

The primer stores raw sales logs in object storage and uses a two-stage MapReduce job. The first mapper emits category and product identifiers with quantities for transactions in the past week. The reducer sums quantities for each pair. The second stage emits category and quantity as a composite key so the distributed sort produces ordered results by category. The output is written to a ranking table that the read API can query directly. The read path is heavily skewed, so cache popular categories and use replicas or other scaling patterns when measured load requires them. The pipeline should be idempotent and able to rerun a window without double-counting. A failed job should not replace a good ranking table with partial data. This is a useful example of separating a write-heavy analytical pipeline from a read-heavy serving layer.

Sources: solutions/system_design/sales_rank/README.md, solutions/system_design/sales_rank/sales_rank_mapreduce.py

### AWS: evolve from one box

The AWS exercise starts with one EC2 instance running a web server and database. This is enough for a few users and makes the first bottlenecks visible. Vertical scaling is simple but expensive and has no redundancy. As load grows, move static content to object storage and separate the database from the application. Add a load balancer and multiple web and application servers across availability zones, then separate tiers so each can scale independently. The primer uses MySQL, S3, CloudFront, and ELB as examples, but the underlying principles apply to other platforms. Each step should follow benchmarking and profiling, not a predetermined checklist. The interview goal is to show how a simple design becomes reliable and scalable while preserving clear ownership and failure boundaries.

Sources: solutions/system_design/scaling_aws/README.md

### AWS: cache, replicas, autoscale, queues

At larger scale, the AWS example assumes a one hundred-to-one read/write ratio, forty thousand average reads and four hundred writes per second. One kilobyte per write yields about one terabyte per month and thirty-six terabytes in three years. Hot reads can be served by a memory cache, and read replicas can reduce primary load. Autoscaling groups can react to traffic, but scaling takes time and must account for downstream limits. Queues and workers can separate expensive tasks such as thumbnail generation from synchronous requests. If the primary database remains a bottleneck, consider federation, sharding, denormalization, or moving suitable data to NoSQL. Continue monitoring at host, aggregate, log, and external-service levels. The lesson is iterative scaling, not a claim that one architecture fits every workload.

Sources: solutions/system_design/scaling_aws/README.md

## 07 — Object-oriented interview exercises

### Object design: model behavior first

Object-oriented interviews focus on entities, responsibilities, state, and interfaces. Start by clarifying the scope and listing the objects that own important state. Define how those objects interact and which transitions are legal. Prefer composition when a relationship is a capability rather than an is-a relationship. Keep invariants close to the object that owns the state, and separate interfaces from implementation so alternatives can be tested. The primer labels this section under development, but it includes six notebooks and Python scaffolds. They are intentionally incomplete in places, so treat them as exercises rather than production code. For each problem, explain your assumptions, sketch the classes, walk through a workflow, and identify where concurrency or invalid input could violate an invariant.

Sources: README.md#object-oriented-design-interview-questions-with-solutions

### Hash map: collisions and complexity

The hash map exercise assumes integer keys, chaining for collisions, and data that fits in memory. A simple hash function such as key modulo table size selects a bucket. Each bucket holds a list of items with matching hash values. Lookups scan that bucket and compare keys. Average operations are constant time when distribution is good, but worst-case behavior degrades if many keys collide. Define how set replaces an existing key, how get reports a miss, and how delete removes an entry. The exercise ignores load factors for simplicity, but a real design should resize and rehash when the table becomes too full. Explain why a poor hash function can undermine the average complexity claim.

Sources: solutions/object_oriented_design/hash_table/hash_map.ipynb, solutions/object_oriented_design/hash_table/hash_map.py

### LRU cache: O(1) access and eviction

The LRU exercise caches web query results. A hash map maps keys to nodes, and a doubly linked list tracks recency. A hit moves the node to the head; insertion at capacity removes the tail. The list must support efficient removal from arbitrary positions, which is why a doubly linked list is useful. The repository scaffold leaves some operations incomplete, so practice writing them yourself. Handle an empty list, a single node, a full cache, and updating an existing key. Explain why both get and set are expected constant time, and how you would protect shared state if multiple threads access it. The same pattern appears in the distributed query cache exercise, where routing and hot keys become additional concerns.

Sources: solutions/object_oriented_design/lru_cache/lru_cache.ipynb, solutions/object_oriented_design/lru_cache/lru_cache.py

### Call center: routing and escalation

The call center exercise models operators, supervisors, and directors. Calls start with operators and escalate when no operator is available or when an operator cannot handle them. Directors are assumed able to handle all calls; if nobody is available, the call is queued. The repository uses an employee abstraction, a rank enum, and call states such as ready, in progress, and complete. The call center dispatches calls and should be notified when a call completes or escalates. The scaffold leaves some notification and redispatch methods incomplete. In an interview, explain how to avoid assigning two calls to the same employee, how queued calls are selected, and how state changes remain atomic under concurrency.

Sources: solutions/object_oriented_design/call_center/call_center.ipynb, solutions/object_oriented_design/call_center/call_center.py

### Deck of cards: abstraction and game rules

The deck exercise starts with a generic fifty-two-card deck and extends it for blackjack. A card has a value, suit, and availability. A deck tracks dealt cards and supports shuffling and dealing. A hand stores cards and computes a score. The generic abstraction should not hard-code blackjack rules: a blackjack hand can specialize scoring, including aces that may count as one or eleven. The repository scaffold leaves shuffling and possible ace scoring incomplete, so those are useful practice points. Discuss how to represent face cards, whether a deck can be reset, and how to prevent dealing the same card twice. The lesson is to separate reusable domain objects from game-specific behavior.

Sources: solutions/object_oriented_design/deck_of_cards/deck_of_cards.ipynb, solutions/object_oriented_design/deck_of_cards/deck_of_cards.py

### Parking lot: allocation and constraints

The parking lot exercise supports motorcycles, cars, and buses. A motorcycle can use motorcycle, compact, or large spots. A car can use compact or large spots. A bus needs five consecutive large spots. The repository models vehicle size, spot size, parking spots, levels, and a parking lot that coordinates allocation. The key is to express the rules clearly and avoid invalid assignments. Track available spots efficiently, and define what happens when a vehicle leaves or when no suitable spot exists. Concurrency matters if two vehicles arrive at once. Explain how to allocate and release spots atomically, and how to find consecutive spaces without scanning more than necessary.

Sources: solutions/object_oriented_design/parking_lot/parking_lot.ipynb, solutions/object_oriented_design/parking_lot/parking_lot.py

### Online chat: users and conversations

The online chat exercise focuses on text conversations, users, friend requests, and group behavior. The repository separates user services from conversations and messages, and leaves many methods as scaffolds. Clarify whether users can approve or reject friend requests, remove friends, and add or remove participants from a conversation. Define who can send messages, how history is fetched, and what happens when a user leaves. The exercise is object-oriented rather than a distributed chat architecture, but the boundary is useful: first model the domain and state transitions, then discuss persistence and real-time delivery if the interviewer asks. Do not silently add media, presence, or encryption to the scope without stating that they are extensions.

Sources: solutions/object_oriented_design/online_chat/online_chat.ipynb, solutions/object_oriented_design/online_chat/online_chat.py

### Circular array: the unfinished prompt

The primer also lists a circular array as a contribution opportunity, without a supplied solution. It is still a useful exercise. A fixed-capacity buffer stores values in an array, tracks a head index and size, and wraps indexes with modulo arithmetic. Define whether enqueue overwrites the oldest item when full or rejects the new item. Define how dequeue behaves when empty. Test wraparound, full capacity, and repeated insertion and removal. The same idea appears in bounded queues and ring buffers used for metrics or streaming systems. This is a good example of distinguishing repository content from an added exercise: the prompt is listed, but the implementation and policy choices are yours to explain.

Sources: README.md#object-oriented-design-interview-questions-with-solutions

## 08 — Interview drills, real architectures & next steps

### Drill: Dropbox and Google Docs

The additional interview questions include a file sync service like Dropbox and collaborative documents like Google Docs. For Dropbox, separate metadata from file chunks, hash chunks for deduplication, and synchronize deltas rather than uploading whole files. Handle resumable uploads, version history, and conflicts when two clients edit offline. For Google Docs, model edits as operations with ordering and conflict handling, then discuss presence and offline editing. Operational transformation and conflict-free replicated data types are possible approaches, but do not name them without explaining their trade-offs. The common interview challenge is what happens when clients disagree. Define an ordering or merge policy and say how users are informed when automatic resolution is not possible.

Sources: README.md#additional-system-design-interview-questions

### Drill: search engine and crawler

The primer lists a search engine like Google and a scalable crawler as separate prompts. For a search engine, separate crawling, indexing, ranking, and serving. An inverted index maps terms to document identifiers; a document store provides titles, snippets, and metadata. Ranking can start with simple relevance and evolve into more sophisticated signals, but do not claim PageRank is required for a minimum viable design. Crawler politeness, deduplication, and freshness remain important. At serving time, cache popular queries and shard indexes when needed. Explain how updates become visible, how to handle a bad index build, and how to roll back. The key is to avoid treating search as one monolithic database query.

Sources: README.md#additional-system-design-interview-questions, solutions/system_design/web_crawler/README.md

### Drill: Redis-like store and Memcached

A Redis-like key-value store and a Memcached-like cache are related but not identical prompts. A durable store must define persistence, replication, partitioning, and what an acknowledgment means. A cache can often be rebuilt from a source of truth, but it still needs eviction, TTLs, hot-key handling, and stampede protection. Both require a strategy for node failure and rebalancing. Consistent hashing can limit movement when membership changes, but hot keys can still overwhelm a single owner. In an interview, state whether the data is authoritative, whether it can be stale, and what happens if an entire cache cluster disappears. The answer changes dramatically depending on whether losing a key is acceptable.

Sources: README.md#additional-system-design-interview-questions, README.md#key-value-store, README.md#cache

### Drill: recommendations and TinyURL

The primer lists Amazon-like recommendations and TinyURL as additional prompts. For recommendations, separate candidate generation from ranking and serving. Offline jobs can compute candidates, while an online service applies filters, personalization, and freshness rules. Capture feedback and consider exploration so the system does not overfit to yesterday’s behavior. For TinyURL, the core is a short identifier mapped to a target URL. Choose an ID strategy, enforce uniqueness, and handle collisions, expiration, abuse, and redirects. The read path is usually much hotter than writes, so caching and CDN behavior matter. In both designs, separate the authoritative state from derived or cached views and explain how they are rebuilt.

Sources: README.md#additional-system-design-interview-questions, solutions/system_design/pastebin/README.md

### Drill: WhatsApp, Instagram and Facebook

The primer’s additional prompts include WhatsApp, Instagram, Facebook news feed, timeline, chat, and graph search. For chat, model message identifiers, delivery state, ordering, and offline queues. For photo sharing, separate upload and processing from feed delivery, and store media in object storage. For feeds and timelines, decide between fanout on write and pull on read, then account for privacy and hot accounts. Graph search needs relationship traversal and permission-aware results. Do not reuse one architecture for all of them. The interview is testing whether you can identify the hard invariant: reliable message delivery, media processing, feed freshness, or relationship visibility. Start with that invariant and build outward.

Sources: README.md#additional-system-design-interview-questions, solutions/system_design/twitter/README.md, solutions/system_design/social_graph/README.md

### Drill: CDN, trending topics and IDs

The primer also lists a CDN, trending topics, random identifier generation, and top-K requests in a time interval. A CDN design needs edge routing, cache keys, invalidation, and origin protection. Trending requires time windows, counts, decay, and a definition of what is significant; a naive global counter can hide emerging topics. Identifier generation must choose between randomness, sortability, coordination, and collision handling; Snowflake is a useful reference, not a universal requirement. Top-K can use bounded structures or approximate counting when exactness is unnecessary. For each prompt, state the observable requirement: low latency, global ordering, exact counts, or approximate detection. The algorithm follows from that requirement, not the other way around.

Sources: README.md#additional-system-design-interview-questions, README.md#content-delivery-network

### Drill: regions, multiplayer and GC

Serving data from multiple data centers requires routing, replication, and a clear partition policy. Decide whether writes are regional or globally coordinated and how conflicts are resolved. An online multiplayer card game needs authoritative state, turn ordering, reconnect behavior, and protection against cheating. Garbage collection is a systems prompt: model reachability, allocation, marking, sweeping, and pause behavior. An API rate limiter needs a key, time window, burst policy, and a decision about local versus shared state. Token buckets and sliding windows are common approaches, but the important trade-off is accuracy versus coordination cost. These prompts span infrastructure and algorithms; the same method still applies: scope, sketch, dive into invariants, and scale.

Sources: README.md#additional-system-design-interview-questions

### Drill: stock exchange and matching

The stock exchange prompt is a high-stakes exercise in ordering and correctness. Define order types, matching rules, and how price-time priority is enforced. A sequencer can establish order before a matching engine processes it, while market data is published separately. The ledger must prevent double execution and support audit and recovery. Discuss how to handle duplicate orders, reconnects, and a failed matching node. A simple design may use a single authoritative sequencer for a market, with replicas for recovery; scaling across markets is different from scaling one order book. Explain why global ordering and low latency can conflict, and why the system must not acknowledge a trade before it is durable.

Sources: README.md#additional-system-design-interview-questions

### Modern extensions: notifications and video

Two common modern prompts extend the same patterns. A notification service must deduplicate events, respect user preferences, prioritize urgent messages, and retry delivery without spamming. Separate event ingestion from channel delivery and track delivery state. A video streaming service must ingest media, transcode into multiple bitrates, store objects, and serve through a CDN. Adaptive streaming changes quality based on network conditions, while origin protection prevents a cache miss storm. Both systems benefit from asynchronous work and clear retry semantics. These prompts are supplemental rather than claims about the original primer. They show how to transfer the same method to new domains instead of memorizing a fixed set of diagrams.

Sources: README.md#additional-system-design-interview-questions, README.md#asynchronism, README.md#content-delivery-network

### Distributed patterns: MapReduce, hashing, scatter/gather

The primer lists distributed computing with MapReduce, consistent hashing, and scatter-gather as areas under development. MapReduce expresses parallel work as map, shuffle, and reduce stages; it is useful for batch aggregation and can be rerun when jobs are deterministic. Consistent hashing maps keys and nodes onto a ring so adding or removing a node moves only part of the key space, although virtual nodes help balance load. Scatter-gather sends a request to many shards and merges results; it must bound tail latency and define whether partial results are acceptable. These patterns recur throughout the worked examples. Use them when the access pattern justifies them, and be explicit about failures, retries, and how partial or stale results are handled.

Sources: README.md#under-development, solutions/system_design/sales_rank/sales_rank_mapreduce.py, solutions/system_design/query_cache/README.md

### Real architectures: recurring patterns

The primer’s real-world architecture list covers MapReduce, Spark, and Storm for processing; Bigtable, HBase, Cassandra, DynamoDB, MongoDB, Spanner, Memcached, and Redis for storage; and GFS, HDFS, Chubby, Dapper, Kafka, and ZooKeeper for infrastructure. The useful way to study them is to identify the problem each component solves, where it works, and where it does not. Look for recurring patterns such as replication, partitioning, batching, coordination, observability, and caching. Do not memorize every implementation detail. Ask what constraint forced the design and what trade-off the authors accepted. The companion source index preserves the original links so you can explore each reference in depth.

Sources: README.md#real-world-architectures

### Company case studies: read critically

The company architecture section includes Amazon, Cinchcast, DataSift, Dropbox, ESPN, Google, Instagram, Justin.tv, Facebook, Flickr, Mailbox, Netflix, Pinterest, Playfish, PlentyOfFish, Salesforce, Stack Overflow, TripAdvisor, Tumblr, Twitter, Uber, WhatsApp, and YouTube. These articles describe different traffic shapes, data sizes, and operational constraints. Read them critically: a historical article is not proof of a company’s current stack, and a solution that worked at one scale may be inappropriate at another. Extract the bottleneck, the mechanism, and the trade-off. The primer also lists company engineering blogs for targeted interview preparation. Choose a few relevant to the company and role, rather than trying to read every article.

Sources: README.md#company-architectures, README.md#company-engineering-blogs

### Latency numbers: know the orders of magnitude

The primer’s latency table is useful for order-of-magnitude reasoning. It lists an L1 cache reference at about half a nanosecond, main memory at about one hundred nanoseconds, a four-kilobyte random SSD read at about one hundred fifty microseconds, and a same-datacenter round trip at about five hundred microseconds. An HDD seek is about ten milliseconds, and a California-to-Netherlands round trip is about one hundred fifty milliseconds. These are historical reference values, not promises about modern hardware. The useful insight is the gap between memory, storage, local networking, and wide-area networking. A design that performs many remote calls can be slower than one that does more local computation. Use estimates to identify which operations dominate, then benchmark real systems.

Sources: README.md#latency-numbers-every-programmer-should-know, README.md#powers-of-two-table

### A practical study plan

For a short timeline, review the core topics, the four-step method, and a few worked problems. For a medium timeline, solve many problems and deepen selected areas such as databases, caching, or distributed consistency. For a long timeline, work through most exercises and read real-world architecture articles. The repository includes Anki decks for concepts, system design exercises, and object-oriented exercises. Use them for spaced repetition, but do not mistake recall for design skill. Practice aloud with a timer, redraw diagrams without notes, and ask a partner to challenge assumptions. The translations, contribution guide, and credits are part of the repository; the English primer is the source for this course, and the companion index lists the other tracked resources.

Sources: README.md#study-guide, README.md#anki-flashcards, CONTRIBUTING.md, TRANSLATIONS.md

### You can design any system if you can explain its trade-offs.

The final checklist is simple. Clarify scope and assumptions. Draw the smallest useful system. Dive into the component that owns the hard invariant. Then scale by evidence and explain the trade-offs. For every component, say what problem it solves, what it costs, and what happens when it fails. Rehearse aloud, redraw without notes, and compare your solution with the primer after you have tried it yourself. No course can guarantee every interview question, but this method transfers across products and companies. The original System Design Primer is by Donne Martin and is licensed under Creative Commons Attribution 4.0. This independent adaptation credits that work and adds practical framing where noted. Thank you for studying, and keep practicing.

Sources: LICENSE.txt, README.md#credits, README.md#license
