# The System Design Primer · Masterclass — Transcript

Full narration script, exported from `src/content/part*.ts`.


---

## Part 01 · Foundations & the Interview Method

### 01. System Design|Masterclass

_Design large-scale systems with confidence — and prepare for every system design interview._

Welcome to the System Design Masterclass: a complete, guided journey through the System Design Primer.

Across fourteen parts, you will learn how to design any large-scale system, and how to lead every system design interview with confidence.

Everything here is built from one principle: everything is a trade-off.

### 02. How this masterclass works

_A structured path from first principles to worked interview case studies._

This course follows the Primer section by section, from foundational trade-offs to complete interview solutions.

Parts one through four cover principles, reliability, and the edge of the network. Parts five through eight cover data, caching, and asynchronous systems.

Parts nine through fourteen cover communication, security, latency numbers, eight worked designs, object-oriented design, and a practice plan you can follow.

Pause, draw each diagram yourself, and rewatch any part before an interview.

### 03. Why system design matters

_Scalable systems are designed deliberately — not by accident._

Learning to design scalable systems will make you a better engineer, because it forces you to reason about constraints instead of guessing.

System design is a broad topic, with a vast number of resources scattered across the web. This course organizes them into one coherent framework.

And system design is a required component of the technical interview at many tech companies, right alongside coding.

The goal is not to memorize architectures. The goal is to learn the principles that let you derive the right architecture for any problem.

### 04. Performance vs scalability

_Two words engineers confuse — and interviewers listen for._

A service is scalable if it results in increased performance in a manner proportional to the resources added.

Think about it this way: if you have a performance problem, your system is slow for a single user.

If you have a scalability problem, your system is fast for a single user, but slow under heavy load.

Performance is about doing the work faster. Scalability is about handling more work by adding resources.

### 05. Latency vs throughput

_Aim for maximal throughput with acceptable latency._

Latency is the time to perform some action or produce a result. Throughput is the number of such actions or results per unit of time.

Generally, you should aim for maximal throughput with acceptable latency.

A highway is a good analogy. Latency is how long one car takes to reach the destination. Throughput is how many cars arrive every hour.

Adding lanes raises throughput, but it does not make any single car faster. That is why batching improves throughput while it can hurt tail latency.

### 06. Step 1: Outline use cases, constraints and assumptions

_The system design interview is an open-ended conversation — and you lead it._

Step one of the four-step method: gather requirements and scope the problem. Ask questions to clarify use cases and constraints, and discuss your assumptions out loud.

Who is going to use the system, and how? How many users are there, and what does the system actually do?

What are the inputs and outputs, how much data will you handle, how many requests per second do you expect, and what is the read-to-write ratio?

Also clarify what is out of scope. A crisp contract prevents an unbounded architecture.

### 07. Step 2: Create a high level design

_Sketch the main components and the connections between them._

Step two: outline a high-level design with all the important components. Sketch the main components and connections, and justify your ideas.

Start with the narrowest waist: client, then DNS or CDN at the edge, then load balancer, then stateless application servers.

Behind the application servers sit your data stores and caches, and a queue for work that does not need to block the response.

Trace one read and one write end to end before you propose any scale-out. Do not name brands yet — name responsibilities.

### 08. Step 3: Design core components

_Dive into details — for example, a URL shortener._

Step three: dive into the details of each core component. Suppose you were asked to design a URL shortening service.

To map a short link to the full URL, you need to generate and store a hash of the full URL. Consider MD5 and Base 62 encoding, and think about hash collisions.

Decide whether the mapping lives in SQL or NoSQL, write down the database schema, and design the API and object-oriented model.

Then follow the read path: translating a hashed URL back to the full URL is a database lookup, so the access pattern drives the schema and the indexes.

### 09. Step 4: Scale the design

_Identify and address bottlenecks, given the constraints._

Step four: scale the design. Identify the bottlenecks given your constraints, and discuss potential solutions and trade-offs.

Ask whether you need a load balancer, horizontal scaling, caching, or database sharding — and what each one costs you.

Important: do not jump straight to the final design. Say that you would iterate: benchmark and load test, profile for bottlenecks, address them, and repeat.

Every component you add buys something and costs something. Explain both sides.

### 10. Back-of-the-envelope calculations

_Turn vague scale into concrete design constraints._

You may be asked to do some estimates by hand. These calculations turn vague scale into concrete design constraints.

Start with a conversion guide: there are about two and a half million seconds per month. One request per second is two and a half million requests per month. Forty per second is one hundred million. Four hundred per second is one billion.

For example, ten million paste writes and one hundred million reads per month gives four writes per second and forty reads per second on average.

State the peak factor, show the arithmetic, round transparently, and recalculate when your assumptions change.

### 11. Latency numbers every programmer should know

_The numbers that justify caching, batching and edge delivery._

These are the latency numbers every programmer should know, from a reference in the Primer. They are orders of magnitude, and they justify almost every design decision in this course.

A main memory reference takes about one hundred nanoseconds. Reading one megabyte sequentially from memory takes about two hundred and fifty microseconds.

Reading one megabyte sequentially from SSD takes about one millisecond, and from a spinning disk about thirty milliseconds. A round trip inside a data center is around half a millisecond.

And a packet from California to the Netherlands and back takes about one hundred and fifty milliseconds — that is why you put a CDN close to users.

### 12. Powers of two, and how to practise

_Two references to keep beside your notebook while you prepare._

Two more references complete your estimation kit. The powers of two table: ten bits is about one thousand, twenty bits about one million, thirty bits about one billion, forty bits about one trillion.

Then adjust your study plan to your timeline: a short timeline aims for breadth, a medium timeline for breadth and some depth, and a long timeline for breadth and more depth.

Work through the interview questions in the Primer, compare your answer with the sample solutions, and practise the four steps out loud until they are automatic.

In the next part, we move from the method to the principles: performance, scalability, availability, consistency, and the CAP theorem.


---

## Part 02 · Scalability, Latency & Performance

### 01. Scalability, Latency & Performance

_Everything that follows in this course is about one question: what happens when load grows?_

In part one we built the interview method. Now we go deeper into the first principle: what actually limits a system as load grows.

By the end of this part you will be able to look at any architecture and name its bottleneck, its saturation point, and the trade-off behind each fix.

### 02. Scale is a workload, not a slogan

_Performance, scalability, latency and throughput are four different questions._

Performance asks how fast one operation runs. Scalability asks how performance changes when you add resources or load.

Latency is the time to produce one result. Throughput is how many results you produce per unit of time.

A system can be fast and not scalable, or scalable and still slow. You need to know which question you are answering.

In an interview, always say which of the four you are optimizing, and what you are willing to sacrifice for it.

### 03. Vertical vs horizontal scaling

_Scale up one big machine — or out across many commodity ones._

Vertical scaling means upgrading to a bigger machine. Horizontal scaling means adding more machines and spreading the load across them.

Horizontal scaling with commodity hardware is usually more cost efficient and gives you higher availability than scaling up a single server on expensive hardware.

But horizontal scaling introduces complexity. Servers should be stateless, holding no user data like sessions or profile pictures, so any server can serve any request.

Sessions move to a centralized data store such as a database, or a persistent cache like Redis or Memcached. And downstream caches and databases must handle more simultaneous connections.

### 04. Stateless services: the key to scale-out

_Any server must be able to serve any request._

If a server stores session state in local memory, then requests from the same user must always return to that server. That is sticky sessions, and it undermines both scaling and failover.

The fix is to make application servers stateless. Keep user state in a shared store: a SQL or NoSQL database, or a persistent cache like Redis or Memcached.

Now a load balancer can send any request to any server, and you can add or remove servers freely.

This single decision makes horizontal scaling, rolling deploys, and automatic failover all straightforward.

### 05. Capacity is bounded by the bottleneck

_Optimize the saturated resource — not the most visible component._

Every system has a constrained resource: CPU, memory, disk input output, network bandwidth, or connection pools. Throughput is bounded by whichever one saturates first.

Optimizing anything except the bottleneck does not increase capacity. It just moves pressure around.

So the discipline is measure, then optimize. Benchmark with realistic load, profile to find the saturated resource, address it, and repeat.

As you fix one bottleneck, the next one surfaces. That loop is the actual work of scaling a system.

### 06. Tail latency is the user experience

_Averages hide the requests that people actually notice._

Averages are comforting and misleading. What users feel is the slow tail: the ninety-fifth and ninety-ninth percentile of latency.

This matters even more when one request fans out to many dependencies. If a page calls twenty services and each has a one percent chance of being slow, the page is slow far more often than one percent of the time.

Fan-out amplifies tail latency. Reduce it with caching, hedged or parallel requests, timeouts with fallbacks, and by removing unnecessary hops.

When you estimate performance budgets, give each hop a slice of the total latency budget.

### 07. Batching and pipelining

_Better throughput often costs a little latency._

Batching groups many small operations into fewer, larger ones. Pipelining overlaps operations so that they do not wait for each other in sequence.

Both raise throughput by using resources more efficiently. Both can increase the latency of an individual item, because it may wait for the batch.

That is a trade-off you should state explicitly: batch size controls the balance between throughput and per-item latency.

Networking, disk writes, and database round trips all benefit from batching — which is why connection pooling and request coalescing show up everywhere at scale.

### 08. Capacity planning and headroom

_Size for peak, plan for failure, and leave room to fail over._

Capacity planning turns traffic estimates into a fleet size. Start with average load, then multiply by a peak factor that you state out loud.

Add headroom for bursts and for failure. A common target is that losing one availability zone or one node group should not take the system down.

Autoscaling reacts to load, but it lags: queues and saturation signals are late. So keep a buffer, and scale on leading indicators where you can.

When you are over capacity, shed or delay low-priority work rather than collapsing the whole system.

### 09. Estimation drills you can do in your head

_Three formulas cover most back-of-the-envelope questions._

Drill these three formulas until they are automatic. Requests per second equals daily operations times a peak factor, divided by eighty-six thousand four hundred seconds in a day.

Storage equals events per day times bytes per event, times retention in days, times replication factor.

Bandwidth equals requests per second times average payload size. Distinguish ingress from egress, because egress usually costs more.

Round aggressively, write the units down, and say the assumption you used. Interviewers grade the reasoning, not the arithmetic.

### 10. Recap: how to talk about scale

_Five sentences that make you sound like an engineer who has operated systems._

To recap: separate performance from scalability, and state which one you are optimizing.

Look for the bottleneck, measure before you optimize, and remember that tail latency is what users feel.

Keep servers stateless so you can scale out; batch and pipeline to raise throughput; size for peak plus failure, and keep headroom.

Next, we tackle the hardest trade-off in distributed systems: availability versus consistency, and the CAP theorem.


---

## Part 03 · Availability, Consistency & the CAP Theorem

### 01. Availability, Consistency & CAP

_The trade-off that shapes every distributed system you will ever design._

Part three is about the hardest trade-off in distributed systems: availability versus consistency, and the CAP theorem that connects them.

Understanding this deeply is what separates a memorized answer from a senior one.

### 02. The CAP theorem

_In the presence of a network partition, choose consistency or availability._

The CAP theorem says that in a distributed system you can only support two of three guarantees: consistency, availability, and partition tolerance.

Consistency means every read receives the most recent write, or an error. Availability means every request receives a response, without a guarantee that it contains the most recent version of the information.

Partition tolerance means the system continues to operate despite arbitrary partitioning due to network failures.

Networks are not reliable, so you will need partition tolerance. That leaves a software trade-off between consistency and availability when a partition happens.

### 03. CP vs AP in practice

_Atomic reads and writes, or staying responsive under failure?_

A CP system chooses consistency and partition tolerance. Waiting for a response from the partitioned node might result in a timeout error. CP is a good choice when your business needs atomic reads and writes.

An AP system chooses availability and partition tolerance. Responses return the most readily available version of data on any node, which might not be the latest, and writes may take time to propagate when the partition is resolved.

AP is a good choice when the business allows eventual consistency, or when the system must keep working despite external errors.

And remember: choose per operation. A bank transfer differs from a like counter.

### 04. Consistency patterns

_With multiple copies of data, how do clients get a consistent view?_

With multiple copies of the same data, you must decide how to synchronize them so clients get a consistent view. There are three common patterns.

Weak consistency: after a write, reads may or may not see it, and a best-effort approach is taken. This is used in real-time systems like voice over IP, video chat, and multiplayer games, where old data is worthless.

Eventual consistency: after a write, reads will eventually see it, typically within milliseconds, because data is replicated asynchronously. DNS and email work this way, and it suits highly available systems.

Strong consistency: after a write, reads will see it, because data is replicated synchronously. File systems and relational databases offer this, and it suits systems that need transactions.

### 05. Fail-over: active-passive and active-active

_Redundancy turns a failed server into a non-event._

There are two complementary patterns for high availability: fail-over and replication. Start with fail-over.

In active-passive fail-over, heartbeats are sent between the active and the passive server on standby. If the heartbeat is interrupted, the passive server takes over the active IP address and resumes service.

The downtime depends on whether the passive server is already running in hot standby or needs to start from cold standby. Only the active server handles traffic.

In active-active, both servers manage traffic and spread the load between them. If they are public-facing, DNS must know about both public IP addresses; if internal, application logic must know about both.

### 06. Replication for availability

_Copies of data protect against node failure — at the cost of lag._

Replication keeps copies of data on multiple nodes. In master-slave replication, the master serves reads and writes and replicates writes to one or more slaves, which serve reads.

If the master goes offline, the system can operate in read-only mode until a slave is promoted or a new master is provisioned. That promotion requires extra logic.

In master-master replication, both masters serve reads and writes and coordinate with each other. You will need a load balancer or application logic to decide where to write, and conflict resolution becomes important.

The cost of replication: potential data loss if the master fails before writes replicate, replication lag that grows with read replicas, and more hardware to manage.

### 07. Availability in numbers

_Availability is measured in nines — and the downtime adds up fast._

Availability is quantified as uptime percentage, often called the number of nines. Three nines is ninety-nine point nine percent; four nines is ninety-nine point nine nine percent.

Three nines allows about eight hours and forty-six minutes of downtime per year, or about forty-four minutes per month.

Four nines allows only fifty-two minutes per year, about four minutes per month, and eight point six seconds per day.

Each additional nine cuts your allowed downtime by a factor of ten — and usually adds significant cost and complexity.

### 08. Availability in sequence vs in parallel

_Dependencies multiply failure; redundancy divides it._

If a service consists of multiple components prone to failure, overall availability depends on whether those components are in sequence or in parallel.

Components in sequence multiply their availabilities, so overall availability decreases. If Foo and Bar each have ninety-nine point nine percent availability, together in sequence they have ninety-nine point eight percent.

Components in parallel increase availability: one minus the product of the failure probabilities. Two ninety-nine point nine percent components in parallel reach ninety-nine point nine nine nine nine percent.

This is the math behind redundancy. Adding a second independent path does far more for availability than making one path slightly more reliable.

### 09. Design for partial failure

_Timeouts, retries with budgets, circuit breakers, and bulkheads._

In a distributed system things fail partially all the time. Design every request path to fail safely.

Set timeouts so a slow dependency cannot hang your threads forever, and remember that a timeout is an unknown result, not proof of failure.

Retry only transient errors, with exponential backoff, jitter, and a retry budget. Retries multiply load, so guard them carefully.

Use circuit breakers to stop calling an unhealthy dependency, and bulkheads to isolate pools so one slow tenant cannot take all capacity.

### 10. Recap: reliability is a product decision

_Pick semantics per operation, then engineer redundancy around them._

To recap: CAP is about what happens during a partition, and you choose consistency or availability per operation.

Consistency patterns range from weak to eventual to strong. Stronger guarantees cost latency and availability.

Availability comes from fail-over and replication, measured in nines, and engineered through parallel, independent paths.

Finally, design for partial failure with timeouts, backoff, circuit breakers, and bulkheads. Next, we go to the edge: DNS, CDNs, load balancers, and proxies.


---

## Part 04 · DNS, CDNs, Load Balancers & the Edge

### 01. DNS, CDNs, Load Balancers & Proxies

_Move work closer to users and distribute traffic without hiding failure._

Part four covers everything between the user and your application servers: DNS, content delivery networks, load balancers, and reverse proxies.

These are the components that make a system feel fast from the first hop — and the ones interviewers expect you to place correctly on the diagram.

### 02. Domain name system

_A hierarchical, cached, globally distributed phone book._

A domain name system translates a domain name like www.example.com into an IP address.

DNS is hierarchical, with a few authoritative servers at the top level. Your router or ISP provides information about which DNS servers to contact. Lower-level DNS servers cache mappings, which can become stale due to propagation delays.

DNS results can also be cached by your browser or operating system for a period determined by the time to live, or TTL.

The four record types you should recognize: NS specifies the name servers, MX specifies mail servers, an A record points a name to an IP address, and CNAME points a name to another name.

### 03. DNS as traffic routing

_Managed DNS can steer traffic by weight, latency, and geography._

Managed DNS services like Cloudflare and Route 53 can do more than resolve names — they can route traffic.

Weighted round robin lets you prevent traffic from going to servers under maintenance, balance between varying cluster sizes, and run A/B tests.

Latency-based routing sends users to the region with the lowest latency. Geolocation-based routing picks a region by where the user is.

DNS also has drawbacks: lookups add delay, DNS server management is complex and partly controlled by others, and DNS itself has been a target of distributed denial of service attacks.

### 04. Content delivery network

_Proxy servers all over the world, serving content close to the user._

A content delivery network is a globally distributed network of proxy servers that serves content from locations closer to the user. Static files such as HTML, CSS, JavaScript, photos, and videos are usually served from a CDN, and some CDNs support dynamic content too.

CDNs improve performance in two ways: users receive content from data centers close to them, and your servers do not have to serve requests that the CDN fulfills.

Push CDNs receive new content whenever changes occur on your server. You take responsibility for uploading content directly to the CDN, which minimizes traffic but maximizes storage.

Pull CDNs grab new content from your server when the first user requests it. A TTL decides how long it is cached. Pull CDNs minimize CDN storage but can create redundant traffic when files expire before they change.

### 05. Load balancer

_Distribute requests, remove unhealthy servers, and eliminate a single point of failure._

Load balancers distribute incoming client requests to computing resources such as application servers and databases, and return the response from the resource to the appropriate client.

They prevent requests from going to unhealthy servers, prevent overloading resources, and help eliminate a single point of failure.

Extra benefits: SSL termination, so backend servers do not have to perform expensive decryption, and session persistence, issuing cookies to route a specific client to the same instance.

They can route by random choice, least loaded, session or cookie, round robin, weighted round robin, or by layer four or layer seven information.

### 06. Layer 4 vs layer 7 load balancing

_Route packets or route requests._

Layer 4 load balancers look at information at the transport layer to decide how to distribute requests. Generally this involves the source and destination IP addresses and ports in the header, but not the contents of the packet. They forward network packets to and from the upstream server using network address translation, or NAT.

Layer 7 load balancers look at the application layer. That can involve the contents of the header, the message, and cookies.

A layer 7 load balancer terminates network traffic, reads the message, makes a load-balancing decision, then opens a connection to the selected server.

For example, a layer 7 load balancer can direct video traffic to servers that host videos, while directing more sensitive billing traffic to security-hardened servers. Layer 4 needs less time and computing resources, though the performance gap can be small on modern hardware.

### 07. Reverse proxy (web server)

_One front door that centralizes internal services._

A reverse proxy is a web server that centralizes internal services and provides unified interfaces to the public. Requests from clients are forwarded to a server that can fulfill them, and the reverse proxy returns the response.

Benefits include increased security, because backend servers are hidden; increased scalability and flexibility, because clients only see the proxy IP; and SSL termination.

A reverse proxy can also compress responses, cache responses, and serve static content such as HTML, CSS, JavaScript, photos, and videos directly.

Load balancer or reverse proxy? A load balancer is useful when you have multiple servers serving the same function. A reverse proxy is useful even with one server. NGINX and HAProxy can do both.

### 08. Putting the edge together

_Follow one request from a user’s browser into your system._

Let us trace one request end to end. The browser resolves the domain through DNS, which returns an address — often the CDN or the edge load balancer.

Static assets are served by the CDN from a nearby point of presence. Dynamic requests pass through the edge, which terminates TLS and routes by path at layer 7.

The reverse proxy forwards to a pool of stateless application servers chosen by the load balancer, which checks health and applies session persistence when needed.

Behind the application servers sit caches, databases, and queues. Each hop adds latency, so keep the sequence short and place caches as close to users as you can.

### 09. Recap: the edge is a latency budget

_DNS, CDN, load balancer, reverse proxy — four tools, four jobs._

To recap: DNS resolves names and can steer traffic by weight, latency, or geography, but caching limits how fast you can shift it.

CDNs move static and cacheable content close to users; choose push for rarely changing content and pull for heavy, dynamic traffic.

Load balancers distribute traffic and remove unhealthy servers; layer 4 is lean, layer 7 is smart. Reverse proxies centralize security, TLS, compression, and caching.

Next, we open the box behind the load balancer: the application layer, databases, and how data scales.


---

## Part 05 · Application Layer & Microservices

### 01. Application Layer & Microservices

_Where the logic lives, how it is split, and how services discover each other._

Part five opens the box behind the load balancer: the application layer, microservices, and service discovery.

The goal is to show how separating layers and small autonomous services changes the way you scale, deploy, and evolve a system.

### 02. Separate the web layer from the application layer

_Two tiers, scaled and configured independently._

Separating the web layer from the application layer, also called the platform layer, lets you scale and configure both independently.

Adding a new API results in adding application servers, without necessarily adding more web servers.

The single responsibility principle advocates for small and autonomous services that work together. Small teams with small services can plan more aggressively for rapid growth.

Workers in the application layer also help enable asynchronism, by picking up jobs from queues instead of blocking the request.

### 03. Microservices

_Independently deployable, small, modular services._

Microservices can be described as a suite of independently deployable, small, modular services.

Each service runs a unique process and communicates through a well-defined, lightweight mechanism to serve a business goal.

For example, Pinterest could have microservices for user profile, follower, feed, search, and photo upload.

The benefit is independent scaling and deployment. The cost is operational complexity: more moving parts, more network calls, and more failure modes to observe.

### 04. Microservices: the honest trade-off

_Monolith vs services is a question about teams and failure, not fashion._

Adding an application layer with loosely coupled services requires a different approach from an architectural, operations, and process viewpoint compared with a monolithic system.

Microservices can add complexity in terms of deployments and operations. Every network boundary can fail, be slow, or return partial data.

A monolith is simpler to build and debug, and often the right answer for a small team or an early product.

The rule of thumb: split when independent scaling, deployment, or ownership gives you more than the coordination cost it introduces.

### 05. Service discovery

_In a world of changing instances, how do services find each other?_

When instances come and go, hardcoded IP addresses stop working. Service discovery keeps track of registered names, addresses, and ports.

Systems such as Consul, Etcd, and Zookeeper help services find each other. Health checks verify service integrity and are often done using an HTTP endpoint.

Both Consul and Etcd have a built-in key-value store that can be useful for storing config values and other shared data.

Clients ask the registry where a service is, and stop sending traffic to instances that fail their health checks.

### 06. The API gateway pattern

_One public contract in front of many internal services._

Clients should not know about every internal service. An API gateway provides one public interface and routes to the services behind it.

It can also centralize cross-cutting concerns: authentication, rate limiting, request logging, and response aggregation.

That keeps each service focused on its single responsibility, while the gateway owns the public contract.

Whether you use a dedicated gateway or the edge reverse proxy, the principle is the same: a narrow, stable boundary to the outside world.

### 07. Design for operation: measure the system

_If a box has no owner or failure story, it is not designed yet._

A distributed system you cannot see is a distributed system you cannot operate. Design observability in from the start.

The golden signals are latency, traffic, errors, and saturation. Watch user-facing service level objectives, not just raw metrics.

Use distributed tracing across service boundaries, and attach a correlation identifier to every request.

Alert on symptoms that users feel, and test capacity with realistic bursts, skew, and failure injection.

### 08. Recap: the application layer

_Small services, clear boundaries, and the plumbing to keep them talking._

To recap: separate the web tier from the application tier so each scales independently, and keep application servers stateless.

Microservices give independent scaling and deployment at the cost of operational complexity — split when it pays for itself.

Service discovery keeps changing instances reachable, and an API gateway gives clients one stable contract.

Next: the database layer — replication, federation, sharding, denormalization, and SQL tuning.


---

## Part 06 · Databases: RDBMS, NoSQL & Scaling Data

### 01. Databases: RDBMS, NoSQL & Scaling Data

_The hardest thing to change later is usually your data model. Get it right._

Part six is the data layer: relational databases, the patterns for scaling them, and when a NoSQL store is the right answer.

This is the part of the interview where depth is most visible, so we will go methodically.

### 02. Relational databases and ACID

_Tables, transactions, and four guarantees that make them trustworthy._

A relational database like SQL is a collection of data items organized in tables. ACID is a set of properties of relational database transactions.

Atomicity means each transaction is all or nothing. Consistency means any transaction brings the database from one valid state to another.

Isolation means executing transactions concurrently has the same result as executing them serially. Durability means once a transaction has been committed, it will remain so.

There are many techniques to scale a relational database: master-slave replication, master-master replication, federation, sharding, denormalization, and SQL tuning.

### 03. Master-slave and master-master replication

_Copy data to scale reads, and to survive a failed master._

In master-slave replication, the master serves reads and writes, replicating writes to one or more slaves, which serve only reads. Slaves can also replicate to additional slaves in a tree-like fashion.

If the master goes offline, the system can continue in read-only mode until a slave is promoted to master or a new master is provisioned. That promotion needs additional logic.

In master-master replication, both masters serve reads and writes and coordinate with each other on writes. If either goes down, the system can continue to operate with both reads and writes.

But most master-master systems are loosely consistent, or have increased write latency due to synchronization, and conflict resolution comes into play as write nodes and latency increase.

### 04. Federation (functional partitioning)

_Split monolithic databases by function._

Federation, or functional partitioning, splits up databases by function. Instead of a single monolithic database, you could have three databases: forums, users, and products.

That results in less read and write traffic to each database, and therefore less replication lag. Smaller databases mean more data fits in memory, which improves cache hits through better locality.

With no single central master serializing writes, you can write in parallel, increasing throughput.

The downside: federation is not effective if your schema requires huge functions or tables, you must update application logic to choose the database, and joining data across databases becomes more complex.

### 05. Sharding

_Distribute data across databases so each manages a subset._

Sharding distributes data across different databases such that each database can only manage a subset of the data. As the number of users increases, more shards are added to the cluster.

Like federation, sharding results in less read and write traffic, less replication, and more cache hits. Index size is reduced, which generally improves query performance. If one shard goes down, the others keep operating, though you will want replication to avoid data loss.

A common way to shard a users table is by the user’s last name initial or by geographic location.

The costs: application logic must handle shards, data distribution can become lopsided — a set of power users on one shard can hotspot it — cross-shard joins get complex, and rebalancing adds complexity. Consistent hashing reduces the data transferred.

### 06. Denormalization

_Trade write speed and duplication for faster reads._

Denormalization attempts to improve read performance at the expense of some write performance. Redundant copies of the data are written in multiple tables to avoid expensive joins.

Some relational databases, such as PostgreSQL and Oracle, support materialized views, which handle the work of storing redundant information and keeping copies consistent.

Once data becomes distributed with federation and sharding, managing joins across data centers further increases complexity. Denormalization might circumvent the need for such complex joins.

In most systems, reads heavily outnumber writes — one hundred to one, or even a thousand to one — and a read that results in a complex join can be very expensive. But data is duplicated, constraints get more complex, and heavy write load may perform worse.

### 07. SQL tuning

_Benchmark, profile, then optimize with knowledge._

SQL tuning is a broad topic. The important part is to benchmark and profile to simulate and uncover bottlenecks.

Benchmark with tools such as ab to simulate high-load situations. Profile with tools such as the slow query log to track performance issues.

Tighten up the schema: use CHAR for fixed-length fields, TEXT for large blocks, INT for large numbers, DECIMAL for currency, and avoid storing large BLOBs — store the location of the object instead.

Use good indices on columns you query, group, order or join by. Avoid expensive joins by denormalizing where performance demands it, partition tables to keep hot spots in memory, and tune the query cache carefully.

### 08. NoSQL: four families

_Key-value, document, wide column, and graph._

NoSQL is a collection of data items represented in a key-value store, document store, wide column store, or graph database. Data is denormalized and joins are generally done in application code.

A key-value store is a hash table abstraction that allows O of one reads and writes, often backed by memory or SSD. It is the basis for more complex systems like document stores.

A document store is a key-value store with documents stored as values — XML, JSON, binary — with APIs to query based on internal structure. MongoDB and CouchDB are examples.

A wide column store has columns grouped in column families, with row keys and timestamps for versioning; Bigtable, HBase and Cassandra. And a graph database stores nodes and relationships, optimized for complex many-to-many relationships.

### 09. SQL or NoSQL?

_Choose by data shape, consistency needs, and workload — not fashion._

Reasons for SQL: structured data, strict schema, relational data, a need for complex joins, transactions, clear patterns for scaling, a mature ecosystem, and very fast lookups by index.

Reasons for NoSQL: semi-structured data, a dynamic or flexible schema, non-relational data, no need for complex joins, and storing many terabytes or petabytes.

Good NoSQL workloads include rapid ingest of clickstream and log data, leaderboard or scoring data, temporary data such as a shopping cart, frequently accessed hot tables, and metadata lookups.

NoSQL is not one thing, and SQL versus NoSQL is not a scale-only decision. Pick by access pattern, invariants, and operational maturity.

### 10. Recap: how to scale data

_Replicate for reads and availability; partition when one node is not enough._

To recap the data layer: relational databases give you ACID transactions and flexible queries.

Scale reads with replication, split by function with federation, and split by key range with sharding. Denormalize when read-heavy workloads make joins expensive, and tune schema and indexes.

Choose NoSQL for semi-structured data, flexible schemas, and very large or very hot workloads; remember BASE trades consistency for availability.

Next: the cache layer — where it lives, what to cache, and when to update it.


---

## Part 07 · Caching

### 01. Caching

_The fastest request is the one you never make._

Caching is the art of trading capacity for proximity: keeping data in faster storage that sits closer to the consumer.

Part seven goes through every layer where a cache lives, what to cache, and the four strategies for keeping it fresh.

### 02. Where caches live

_Every layer can cache — and each layer has a different lifetime._

Caching can happen at every layer of the stack. On the client, browsers cache responses and assets respecting headers such as cache-control and expires.

A CDN caches at the edge, close to users. A web server caches static assets and precomputed pages. The application layer caches hot objects in memory, and the database has a query cache or buffer pool.

The closer the cache is to the user, the faster the hit, and the harder it is to invalidate.

Choose the layer that matches the data’s volatility: long-lived assets at the edge, personalized data in the app.

### 03. Client and CDN caching

_Tell the browser and the edge how long an asset stays valid._

Client caching is controlled by headers. Cache-control with max-age and public or private tells browsers and shared caches how long a response is fresh. Expires sets an absolute time.

Fingerprinted asset URLs — app.3f9c1.js — let you cache forever, while HTML documents stay short-lived.

A CDN caches the response at points of presence. A cache hit is served from the edge; a miss goes back to the origin, and the CDN stores the answer for the next user.

Set time to live per content type, respect the origin’s cache-control, and purge or version keys when content must change immediately.

### 04. Web server, application and database caches

_From reverse-proxy page cache to per-process object cache._

A web server or reverse proxy cache can store static and precomputed content, and even full page responses for anonymous users, directly at the front door.

An application cache stores the result of expensive queries, computations, or remote calls in memory — Redis or Memcached as a shared cache, or a local in-process cache for the hottest items. Cache-aside is the most common pattern.

A database cache includes the query cache and the buffer pool: pages loaded from disk into memory. It is transparent, but it is still a cache, and it obeys the same rules of locality and eviction.

The trade-off at every layer is the same: memory is fast and finite, and the moment data changes you have a freshness problem.

### 05. Cache a query string, or cache an object?

_Granularity decides invalidation cost._

You can cache the result of a database query as a string keyed by the SQL text. That is simple, and it is fragile: the key contains the exact parameters, and any write to either table must invalidate every dependent query.

Or you can cache objects or fragments keyed by entity: user:42, product:7. When one row changes, you invalidate one key.

In practice, cache objects when you need targeted invalidation and query results when a complex aggregate is expensive and derivable.

Cache keys should include everything that changes the answer: tenant, locale, permissions, and a schema or version number.

### 06. Four cache update strategies

_Cache-aside, write-through, write-behind, refresh-ahead._

Cache-aside, or lazy loading, checks the cache first. A miss loads from the database and populates the cache. The application owns the logic, and a cold cache is slow.

Write-through writes to the cache and the database synchronously, so the cache is always fresh. That adds write latency and may cache data that is never read.

Write-behind, or write-back, writes to the cache first and flushes to the database asynchronously. It is fast and can batch writes, but risks data loss if the cache dies.

Refresh-ahead reloads hot data before it expires, predicting what will be needed. It reduces latency, but can waste work on data that is not accessed again.

### 07. TTL, eviction, and invalidation

_Every cache has a policy for what leaves and when._

A time to live bounds how stale data may become. Short TTLs mean fresher data and more misses; long TTLs mean fewer misses and risk of serving old values.

When the cache is full, an eviction policy decides what leaves. LRU evicts the least recently used item; LFU the least frequently used; random is surprisingly effective at scale.

Invalidation can be time-based, write-based, or event-driven via a publish-subscribe channel. Thundering herds happen when a hot key expires and thousands of requests refill it at once.

Mitigate with stale-while-revalidate, per-key lock or coalescing, and jittered TTLs to spread expirations.

### 08. Caching: the four questions

_What, where, how fresh, and what happens on a miss._

Whenever you add a cache, answer four questions. What are you caching: a query, an object, a page, or a file?

Where does the cache live: client, edge, proxy, app process, or shared cache like Redis?

How fresh must it be: can the application tolerate seconds of staleness, or does it need strong consistency?

And what happens on a miss or a stampede: does the origin survive the refill, and does the cache fail open or closed?

### 09. Recap: caching

_Push data toward the user, and be explicit about freshness._

To recap: caching happens at the client, the CDN, the web server, the application, and the database. Each layer trades freshness for speed.

Cache objects when invalidation must be precise, and query results when computation is expensive.

Pick a strategy — cache-aside by default, write-through for freshness, write-behind for write speed, refresh-ahead for hot reads — and define TTL, eviction, and stampede protection.

Next: asynchronism — queues, task queues, back pressure, and exponential backoff.


---

## Part 08 · Asynchronism

### 01. Asynchronism

_Do the request now; do the work soon._

Part eight is asynchronism — the set of techniques that let a system respond now and do the heavy work later.

Queues, task queues, back pressure, and exponential backoff are how large systems absorb spikes without dropping a single request.

### 02. Why asynchronous processing?

_Move slow, non-essential work off the request path._

Asynchronous workflows help reduce request times for expensive operations that would otherwise be performed in-line. They can also help by doing time-consuming work in advance to defer processing until a user needs it.

If a request is too slow, we can do the work asynchronously and notify the user when it is done. Sending email, encoding video, and generating reports are classic examples.

An asynchronous workflow also absorbs load spikes: the queue buffers the burst while workers drain it at a steady rate.

The cost is complexity: you need idempotency, retries, and a place to store state, because the caller no longer waits for the result.

### 03. Message queues

_Decouple producers from consumers and buffer bursts._

Message queues receive, hold, and deliver messages. If an operation is too slow to perform inline, use a queue: the producer pushes a message and a consumer later pulls it.

A queue decouples the producer from the consumer and buffers spikes. Redis Lists, RabbitMQ, Amazon SQS, and Kafka are common choices.

Redis is a fast in-memory store with list, set, and sorted-set commands that make a simple queue easy. RabbitMQ is a dedicated broker with routing, exchanges, and delivery guarantees. Amazon SQS is managed and scales automatically.

Queues make delivery at-least-once the default — so consumers must be idempotent, dedupe by message id, and retry dead letters deliberately.

### 04. Task queues

_Hand off slow work to workers — and keep the result somewhere._

Tasks queues receive tasks and their related data, run them, and deliver results. They can support scheduling and can run computationally intensive jobs in the background.

Celery supports scheduling and is a common choice with Python. Other options include Gearman, RQ, and Sidekiq in Ruby.

A task queue needs a broker — Redis or RabbitMQ — plus a result backend where the outcome is stored, and a UI or API for the caller to poll or be notified.

Watch for the classic failure: a poison task that crashes its worker over and over. Detect retries, move it to a dead-letter queue, and alert.

### 05. Back pressure

_When consumers fall behind, limit how much work producers can push._

Back pressure means limiting the rate of incoming work when downstream consumers cannot keep up.

Without it, an unbounded queue grows without limit, memory fills, latency grows for everyone, and the eventual failure is sudden and total.

Techniques include bounded queues, load shedding, rate limiting, and signaling upstream to slow down — for example, returning 429 too many requests or using consumer-driven flow control.

The goal is graceful degradation: under overload, preserve the critical path and shed the least important work, rather than collapsing entirely.

### 06. Retries and exponential backoff

_Failures are normal: back off, add jitter, and cap._

Network calls fail. A good retry strategy is essential for both availability and performance.

A common strategy is exponential backoff, with retries delayed by increasing amounts. An example pattern is retry three times with delays of one second, four seconds, and sixteen seconds, or one, two, four, eight.

Add jitter so that thousands of clients do not retry in lockstep, creating a synchronized thundering herd. Cap the maximum delay and the total attempts.

Use a circuit breaker to fail fast when a dependency is unhealthy, and be sure retries are safe — idempotent operations only.

### 07. Choosing a queue: throughput, ordering, retention

_Not every queue is the same kind of tool._

When choosing a queue, ask about throughput, ordering, delivery guarantees, retention, and replay.

A work queue — SQS, RabbitMQ, Redis — distributes jobs so each message is handled once. A log-based stream — Kafka, Kinesis — retains an ordered log that many consumers can read at their own offset.

Streams give you replay and fan-out; work queues give you simple per-message routing and retry. Some systems need both, side by side.

Also define what happens on failure: retries, dead-letter queue, and alerting. A message you never look at again is a message you lost.

### 08. Recap: asynchronism

_Move slow work off the request path — and protect what is left._

To recap: asynchronism moves slow or non-essential work off the request path, absorbs spikes with queues, and precomputes results.

Message queues decouple producers from consumers; task queues add scheduling and result backends; at-least-once delivery means consumers must be idempotent.

Back pressure bounds the queue and sheds excess work; exponential backoff with jitter and a circuit breaker handles the failures that will happen.

Next: communication — HTTP, TCP and UDP, REST, RPC, and how to choose between them.


---

## Part 09 · Communication

### 01. Communication

_Every service boundary is a protocol choice. Choose on purpose._

Part nine is communication: how services and clients talk to each other over HTTP, TCP and UDP, RPC, and REST.

The protocol you pick determines latency, coupling, and how hard it is to evolve the system later.

### 02. Hypertext transfer protocol (HTTP)

_A request-response protocol built on TCP._

HTTP is a method for encoding and transporting data between a client and a server. It is a request and response protocol: clients issue requests and servers issue responses with relevant content and completion status information.

HTTP is self-contained, allowing requests and responses to flow through many intermediate routers and servers that perform load balancing, caching, encryption, and compression.

A basic HTTP request consists of a verb, such as GET, POST, PUT, or DELETE, a resource, a header block, and an optional body.

HTTP is an application layer protocol relying on lower-level protocols such as TCP and UDP.

### 03. TCP vs UDP

_Ordered, reliable streams — or fast, fire-and-forget datagrams._

TCP is connection-oriented: a handshake establishes a session, and it provides reliable, ordered delivery with retransmission, flow control, and congestion control. The cost is latency and per-connection state.

UDP is connectionless and provides no delivery guarantee or ordering. That sounds bad, but it is exactly right when a late packet is worse than a lost one.

Video and voice streams, live games, DNS queries, and the QUIC transport under HTTP/3 all use UDP and add their own reliability where they need it.

If you need a dependable stream, use TCP. If you need minimum latency and can tolerate loss, use UDP.

### 04. Remote procedure call (RPC)

_Make a network call look like a local function call._

Remote procedure calls are a way for a program to cause a procedure to execute in another address space. It is a form of inter-process communication that attempts to hide the network behind a familiar function call.

Frameworks include gRPC, Thrift, Apache Avro, and JSON-RPC. The advantages are a simple, clear interface and efficient binary serialization with strict typing.

The risks are equally clear: a network call is not a local call. It can be slow, fail partially, or be retried twice. Ignoring that leads to leaky abstractions and fragile code.

RPC frameworks also couple client and server tightly, often requiring a shared schema and a code-generation step in the build.

### 05. Representational state transfer (REST)

_Resources, representations, and self-descriptive messages._

REST is an architectural style that enforces stateless communication and separates a server’s API from the underlying implementation. It relies on the HTTP verbs and resource-oriented URLs.

Four qualities matter in interviews. Resource identification in requests: each resource is named by a URL. Resource manipulation through representations: clients hold a representation, such as JSON, and use it to modify state.

Self-descriptive messages: each message includes enough information to describe how to process it. And hypermedia as the engine of application state, HATEOAS: responses link to available actions.

REST is not a protocol and it is not a synonym for JSON over HTTP. It is a set of constraints you can adopt partially.

### 06. RPC vs REST: choose the contract

_Action-oriented, typed, internal — or resource-oriented, uniform, public._

A common interview question: RPC versus REST.

RPC is action-oriented: call this procedure with these arguments. It is efficient, strongly typed, and natural for internal service-to-service traffic where both sides share a schema and want low latency.

REST is resource-oriented: operate on nouns with a uniform set of verbs. It is cacheable, visible, and easy for browsers and third parties to consume, which is why public APIs tend to be REST or HTTP-based.

The pragmatic answer: use a typed RPC such as gRPC between internal services, expose a REST or GraphQL API at the edge, and document the trade-off.

### 07. Designing an API that survives change

_Version it, make writes idempotent, and never break a contract silently._

APIs live longer than the implementations behind them. Version the public contract, and make additive changes whenever you can: new optional fields, new endpoints, never changing the meaning of an existing field.

Make writes idempotent with a client-supplied idempotency key, so a retried POST does not charge the customer twice.

Define pagination, rate limits, error formats, and timeouts as part of the contract, not afterthoughts.

And treat an API change like a database migration: deploy compatible code first, migrate traffic, then remove the old path.

### 08. Recap: communication

_Match the protocol to the coupling you want._

To recap: HTTP is the request-response protocol of the web, self-contained enough to pass through proxies and caches.

TCP gives you reliable ordered delivery; UDP gives you minimum latency and trusts you to handle loss.

RPC hides the network behind typed function calls — convenient, efficient, and tightly coupled. REST is resource-oriented, uniform, and cacheable.

Next: security — protecting data in transit, at rest, and the application itself.


---

## Part 10 · Security

### 01. Security

_The design is not finished until you can say who can do what, and what happens when they try._

Part ten is security. In a system design interview you do not need to be a penetration tester, but you do need to reason about trust boundaries.

We cover encryption in transit and at rest, cross-site scripting, injection, and the principle of least privilege.

### 02. Encryption in transit

_Protect data moving between clients and servers._

Encryption in transit protects data as it moves across the network. Every connection that carries credentials, personal data, or payment details must be encrypted.

TLS is the standard. Terminate TLS at the edge for the client connection, and re-encrypt — or use a private network — behind the load balancer, so traffic is protected inside your own data center too.

Use HSTS so browsers refuse to downgrade to plain HTTP, and use mutual TLS when services must authenticate each other.

Certificates should be short-lived and rotated automatically. Expired certificates are one of the most common and most avoidable outages.

### 03. Encryption at rest

_If a disk walks out, the data should not walk with it._

Encryption at rest protects data stored on disk: database files, object storage, backups, and log archives.

Encrypt with keys managed by a key management service, not with keys committed in code. Separate keys per tenant or per data class so a single compromise is limited in scope.

Hash passwords with an adaptive algorithm such as bcrypt, scrypt, or Argon2 and a per-user salt. Never store reversible passwords, and never log them.

Also think about deletion: if you cannot delete a user’s data from every replica, backup, and cache, your privacy story is incomplete.

### 04. Cross-site scripting (XSS)

_Never trust user input when you render HTML._

Cross-site scripting is a kind of injection attack where malicious client-side code is executed on another user’s browser.

XSS can happen when untrusted user input is injected into a page without escaping. It can steal cookies, hijack sessions, or deface the application.

Prevent it by escaping output by default, using a templating engine that escapes automatically, validating and sanitizing input, and setting a Content-Security-Policy header that limits where scripts can load from.

Mark session cookies HttpOnly and SameSite so a script cannot read them or ride them cross-site.

### 05. SQL injection and parameterized queries

_The query and the data must never share a channel._

SQL injection happens when user input is concatenated into a query string. The attacker closes the quote and writes their own SQL — often reading or deleting the whole table.

Parameterized queries, also called prepared statements, keep the query structure separate from the values, so input can never become code.

ORM query builders that bind parameters are fine. String concatenation is not, no matter how well you think you filtered the input.

Apply least privilege to the database user as well: the web application should not be able to drop tables or read tables it has no business reading.

### 06. Principle of least privilege

_Give every component the minimum access it needs, and nothing more._

The principle of least privilege says each process, user, and service should have only the access required to do its job.

That means separate credentials per service, scoped tokens with short lifetimes, read-only replicas for read paths, and a strict role-based access model for internal tools.

It also means segmenting the network: the web tier does not talk directly to the database, and workloads are isolated from each other.

Least privilege limits blast radius. When a component is compromised, the question is how far the attacker can move — and the answer should be: not far.

### 07. Abuse, rate limits, and denial of service

_Design so that one bad actor cannot take down everyone else._

A denial of service attack aims to make a service unavailable to legitimate users. DDoS attacks can be simple volume floods or complicated attacks on specific applications.

Mitigations include a cloud provider with a large capacity footprint and an edge network that absorbs and scrubs traffic before it reaches your origin.

Application-level protections matter as much: rate limiting per user and per IP, request size limits, authentication before expensive work, and caching for hot endpoints.

Put abuse detection and alerting in place, and make sure your on-call runbook says who to call when traffic spikes.

### 08. Recap: security

_Encrypt, escape, bind, and minimize._

To recap: encrypt data in transit with TLS and at rest with managed keys, and hash passwords with an adaptive algorithm.

Escape output to prevent cross-site scripting, and bind parameters to prevent SQL injection.

Apply least privilege everywhere — credentials, database users, and network paths — so one compromise stays small.

Next: the appendix of latency numbers and back-of-the-envelope estimation.


---

## Part 11 · Appendix: Latency Numbers & Estimation

### 01. Latency Numbers & Estimation

_The arithmetic that turns a whiteboard into a credible design._

Part eleven is the appendix: the latency numbers every engineer should know, and the back-of-the-envelope math that turns assumptions into a capacity plan.

Before we start, one warning: these numbers are approximate. Simulate and measure on your hardware before you commit a system to them.

### 02. Latency numbers every programmer should know

_From a CPU cache hit to a round trip across an ocean._

An L1 cache reference is about half a nanosecond. A main memory reference is about a hundred nanoseconds.

Reading one megabyte sequentially from memory is about a quarter of a millisecond. A round trip within the same data center is about half a millisecond.

Reading one megabyte sequentially from SSD is roughly one millisecond. A disk seek is around ten milliseconds. Reading one megabyte from a spinning disk is around thirty milliseconds.

And a round trip from California to the Netherlands is about one hundred and fifty milliseconds. Notice that the network makes memory look infinitely fast.

### 03. Powers of two, with approximate English names

_Rough orders of magnitude make the arithmetic fast._

Powers of two are how you estimate quantities without a calculator.

A thousand is about two to the tenth; a million is about two to the twentieth; a billion is about two to the thirtieth; a trillion is about two to the fortieth; a quadrillion is about two to the fiftieth.

If a daily rate is given, divide by about one hundred thousand to get requests per second: eighty-six thousand seconds in a day is roughly ten to the fifth.

And remember: two billion writes a day is roughly twenty-three thousand writes per second — not a million, not a hundred.

### 04. Worked example: back of the envelope

_Assume, calculate, sanity-check — and state your assumptions out loud._

Let us estimate a design similar to Twitter: one hundred million daily active users, five hundred million tweets a day, and a read-to-write ratio of roughly one hundred to one.

Five hundred million tweets a day divided by eighty-six thousand four hundred seconds is about six thousand tweets per second at average — and call it ten to twelve thousand at peak.

One hundred to one reads gives six hundred thousand reads per second, about a hundred times the write rate. If each tweet is roughly three hundred bytes plus metadata, five hundred million tweets a day is about one hundred and fifty gigabytes a month, and about five and a half petabytes over three years.

That is why you separate the write path — ingestion, fan-out into timelines — from the read path — heavily cached timelines served by a fleet of read replicas.

### 05. Estimation heuristics that always work

_Four rules that make any capacity estimate defensible._

First: reads vastly outnumber writes in most consumer systems, often one hundred to one or a thousand to one. Design the read path first.

Second: use the daily-rate shortcut — divide by one hundred thousand to get requests per second, then multiply by a peak factor of two to three.

Third: storage is cheap until it is a query. Estimate bytes per record, multiply by volume, and multiply by the retention window.

Fourth: state every assumption. Interviewers will forgive an approximate number backed by a stated assumption; they will not forgive a precise number with no reasoning.

### 06. Recap: latency and estimation

_These numbers are the units of every design conversation._

To recap: an L1 hit is half a nanosecond, memory is a hundred nanoseconds, a same-data-center round trip is half a millisecond, SSD is around a millisecond, disk is tens of milliseconds, and a transatlantic round trip is one hundred and fifty milliseconds.

Powers of two give you fast orders of magnitude; divide a daily rate by one hundred thousand to get requests per second; state assumptions loudly.

Next: eight worked system designs, where we apply every technique in this course.


---

## Part 12 · Worked Designs I: Pastebin, Twitter, Crawler, Mint

### 01. Worked Designs I

_Pastebin · Twitter · Web crawler · Mint — the method applied end to end._

Part twelve is the first set of worked designs: Pastebin, Twitter, a web crawler, and Mint.

Watch how each design follows the same rhythm: scope the problem, estimate with numbers, sketch the boxes, then drill into the bottleneck.

### 02. Design Pastebin.com

_Store plain text by key, expire it later, scale reads ten to one._

Pastebin lets users store plain text by a unique key, with an expiry. Assume ten million users, ten million writes a month and a hundred million reads a month — a ten to one read ratio.

Ten million writes a month is about four writes per second; a hundred million reads a month is about forty reads per second. At three hundred and fifty gigabytes per year of raw text, three years of data is roughly four hundred and fifty gigabytes.

The object store holds the blobs; a SQL database holds the key to the object location and metadata. Reads hit a cache first: most keys are hot for a short time after creation.

To scale: shard the metadata store by key, cache hot objects, expire data with a background job, and use a CDN for the read-only paste pages.

### 03. Design Twitter

_Fan-out on write, served from cached timelines._

Twitter: one hundred million active users, five hundred million tweets a day, and a hundred thousand read requests per second.

The key design decision is fan-out. On write, each tweet is pushed into the timelines of the author’s followers — fan-out on write — so reading a timeline is a single cache lookup. Alternatives include fan-out on read, where the timeline is assembled at read time, and a hybrid for celebrities.

Six thousand tweets per second, at about three hundred bytes of metadata each before fan-out magnification, is about one hundred and fifty three hundred gigabytes a month — call it five and a half petabytes over three years.

Use a cache for each user’s timeline, a feed cache, a graph database or a sharded adjacency list for follows, and a queue between the tweet store and the fan-out workers.

### 04. Design a web crawler

_Polite, breadth-first, deduplicated, and distributed._

A web crawler starts with a set of seed URLs and expands breadth-first. One billion links refreshed in a week is about four billion crawls a month; at five hundred kilobytes per page that is two petabytes a month, and seventy-two petabytes over three years.

The crawl frontier is a priority queue of URLs. A URL-seen set deduplicates, and a distributed queue partitions the frontier across workers so you can scale horizontally.

Be polite: respect robots.txt, rate-limit per host, and add jitter so you do not hammer a single site. Use the sitemap and last-modified headers to prioritize recrawls.

Storage is split: an object store for page content, an index for search, and a graph or link table for the crawl frontier and dedupe.

### 05. Design Mint.com

_Aggregate banking data on a schedule, then serve analytics._

Mint aggregates personal finance data from banks. Ten million users, thirty million accounts, five billion transactions a month — about two thousand transactions per second on the write side, and two hundred reads per second on the analytics side.

A scheduled crawler on the consumer side pulls transactions from banking APIs, per-account, with rate limits and retries. Nine terabytes per year of transaction history is a realistic storage estimate.

The write path is an append-heavy ingest; the read path is analytics: monthly spending by category, budgets, trends. Use a SQL store for accuracy and transactions, and an aggregation or columnar store for the analytics queries.

Shard by user, deduplicate transactions, and make the ingest idempotent — a retried bank sync must not double-count spending.

### 06. Recap: four designs, one method

_Scope, estimate, sketch, then drill into the bottleneck._

Notice the same method in every design: scope the problem with numbers, estimate reads, writes and storage, sketch the main components, then drill into the bottleneck.

Pastebin is a storage-plus-cache problem. Twitter is a fan-out problem. The crawler is a frontier-and-dedupe problem. Mint is an idempotent ingest-plus-analytics problem.

Each one also has a clear place where you would scale next if traffic increased by ten.

In the next part we do four more: a social graph, a query cache, a sales-rank service, and scaling a web app on AWS.


---

## Part 13 · Worked Designs II: Social Graph, Query Cache, Sales Rank, AWS Scaling

### 01. Worked Designs II

_Social graph · Query cache · Sales rank · Scaling on AWS._

Part thirteen continues the worked designs with four more: a social graph, a query cache, a sales-rank service, and scaling a web application on AWS.

Each one stresses a different axis: relationships, caching, read-heavy aggregation, and infrastructure scale-out.

### 02. Design a social graph

_Who follows whom — at billions of edges and lookups._

A social graph stores who follows whom. One hundred million users with fifty friends each is five billion edges. If the service handles one billion requests a month, that is about four hundred requests per second.

Use an adjacency list — a row per edge, indexed on both sides — or a specialized graph store. For celebrity accounts, keep a hybrid model: do not fan out billions of edges to one node; store the edge once and assemble at read time.

Reads are lookups by user id, so shard by user id. Caching the friend list of hot users is the biggest win; the graph is read-heavy and write-light.

Estimating: a few hundred bytes per edge, five billion edges, is a terabyte-class dataset that fits comfortably on a sharded SQL or wide-column store.

### 03. Design a query cache

_Cache results of expensive queries with LRU eviction and low latency._

A query cache takes a query, returns a cached result if there is one, and otherwise runs the query and stores the result. Assume ten billion queries a month — about four thousand per second — with results of roughly one kilobyte each: that is ten terabytes a month of result data, so two point seven terabytes for the ninety-day window the primer uses.

The core data structure is an LRU cache keyed by the query text. A miss runs the query against the database, stores the result, and returns it.

When the cache is full, evict the least recently used entry. Use a consistent hash ring to distribute cache nodes, and add a write-through or invalidation hook so updated tables expire the affected keys.

Latency budget: a cache hit should be a single memory lookup; the database only ever sees the misses, which is where the capacity win comes from.

### 04. Design a sales rank

_Hundreds of billions of reads over a small, hot dataset._

A sales-rank service reports the best-selling products by category. Ten million products, a thousand categories, a billion transactions a month, and a hundred billion reads a month — a hundred to one read-to-write ratio, at about forty thousand reads per second.

The data is small: ten million products with rank and metadata is a few gigabytes, which fits in memory. The read path is a cache or in-memory store of sorted sets per category.

Ranks change on an interval — hourly for the primer — so recompute them in a batch job, then atomically swap the published rank table. Serving the batch result means the read path never touches the write path.

This is the classic pattern: heavy write aggregation, tiny read latency, and a batch boundary between them.

### 05. Scale a web app on AWS to millions of users

_Ten million users, a billion writes a month, a hundred billion reads._

The scenario: take a web application hosted on AWS from a single server to servicing millions of users — ten million users, a billion writes a month and a hundred billion reads a month, a one terabyte dataset growing thirty-six terabytes over three years.

A billion writes a month is about four hundred writes per second; a hundred billion reads a month is about forty thousand reads per second. The read-to-write ratio is one hundred to one, so the architecture is all about serving reads.

Start with a single server and DNS pointing at an elastic IP — the classic wrong upgrade is vertical scaling only. Then split the database off the web server, add read replicas, then a load balancer across web servers, and a CDN and cache for hot reads.

Beyond a single database: shard or federate, move static assets to object storage served by a CDN, queue async work, and automate the infrastructure with autoscaling groups so capacity follows traffic.

### 06. Recap: four more designs

_Relationships, cache, batch aggregation, and infrastructure scale-out._

To recap: the social graph is about relationships and adjacency indexes; the query cache is about eviction and invalidation; the sales-rank service is about batch aggregation and a tiny read path.

Scaling on AWS follows the same sequence every time: separate tiers, replicate the database, load balance the stateless web tier, put static content on a CDN, and shard when the primary fills.

In each case, the arithmetic from part eleven told us which tier was the bottleneck before we drew a single box.

The final part moves from systems to objects: six object-oriented design problems, plus the study guide and flash cards.


---

## Part 14 · Object-Oriented Design & The Study Guide

### 01. Object-Oriented Design & Study Guide

_Six classic OOD problems, the flash cards, and the plan that gets you ready._

Part fourteen closes the course with object-oriented design — the other half of many system design interviews — and the study guide that ties everything together.

Object-oriented design is about code structure: classes, interfaces, and the relationships between them, rather than boxes and arrows across a data center.

### 02. How to run an OOD interview

_Clarify scope, define core objects, analyze relationships, then investigate actions._

Step one: clarify what you are being asked to design — scope, constraints, use cases. Restate the problem in your own words.

Step two: define the core objects of the system, for example Room, User, Chat, and Message. Step three: analyze relationships — how objects relate, what is one-to-many, and what inherits from what.

Step four: investigate actions — the key operations and edge cases, then how objects handle them. Step five: describe how the objects interact to complete a goal.

The practical tip: write a skeleton class diagram on the whiteboard before you get lost in details. That skeleton is the map for the rest of the interview.

### 03. Six classic OOD problems

_Design a hash map, LRU cache, call center, deck of cards, parking lot, chat server._

The classic six: design a hash map; design a least-recently-used cache; design a call center; design a deck of cards; design a parking lot; design an online chat server.

Each problem tests the same four things: data structures, concurrency, interfaces, and the ability to separate concerns cleanly.

A hash map tests arrays of buckets and chaining or open addressing. An LRU cache tests a doubly linked list plus a hash map for O of one operations. A call center tests queues, priorities, and concurrency.

A deck of cards tests object modeling and shuffling. A parking lot tests a hierarchy of spots and assignment policy. A chat server tests message delivery, presence, and fan-out.

### 04. Deep dive: an LRU cache in fifty lines

_Hash map for lookup, doubly linked list for recency._

Let us sketch the LRU cache that shows up in both OOD and system design interviews. The trick is to combine two structures.

A hash map gives O of one lookup from key to node. A doubly linked list keeps nodes in recency order: get and put move a node to the front, and eviction removes the node at the back.

Watch the invariants: a get on a missing key returns null without changing the order; a put on an existing key updates the value and moves the node to the front; a put at capacity evicts the tail first.

In a thread-safe implementation, guard both structures with a single lock or a sharded set of locks — and say out loud which operations are atomic.

### 05. Concurrency in an OOD answer

_Say how objects are shared between threads — and what is atomic._

Most OOD problems hide a concurrency requirement: many threads call into the same objects at once.

Name the shared state: the cache, the queue, the deck. Then pick a policy: a single coarse lock for simplicity, fine-grained locks per bucket for throughput, or lock-free structures if you can reason about them.

State which operations are atomic end to end: a check-then-act sequence is a race unless it is under one lock.

Finish with failure semantics: what happens if a worker crashes mid-operation, and how the system recovers.

### 06. The study guide

_Drill the flash cards, then work the problems in order._

The course follows the primer’s study guide: use the flash cards to drill the vocabulary, then work through the design problems for a topic.

For each topic, follow four steps: review the solution, work through the problem by hand with motivating use cases, compare your design to the solution, and read the solution deeply until you can explain it to someone else.

Then repeat with the spaced-repetition schedule: one day, three days, one week, two weeks. Spacing works because your brain is forced to retrieve, not just recognize.

The primer’s repository has solutions for each topic and a matching set of flash cards. Pair this video with those cards and you have a complete cycle.

### 07. How to run a system design interview

_The four-step script, and how the conversation should actually flow._

Step one: outline the use cases, constraints and assumptions. Step two: create a high-level design with a rough path from client to the data store.

Step three: create a core components design. Dive into two or three components deeply, not every component superficially. Step four: discuss bottlenecks and how you would scale.

Here is how it should flow: you ask questions, make no assumptions, state your assumptions and the reasons behind them, provide estimates, describe trade-offs, and — above all — communicate.

The solution does not need to be complete. It needs to be well reasoned, and iterative: your interviewer will nudge you toward the final design.

### 08. Flash-card drill

_Test yourself before an interview — twelve answers you should have ready._

Let us do a fast flash-card drill. Cover the answers mentally and see if you can say each one before I do.

CAP versus availability: under a partition you keep consistency or availability. Cache-aside: check cache, on miss load from the database and populate. Load balancer versus reverse proxy: one spreads traffic across equivalent servers, the other gives a unified front door even with one server.

SQL versus NoSQL: SQL for structured, relational, transactional data; NoSQL for semi-structured, flexible, very large or very hot workloads. Vertical versus horizontal scaling: bigger machine versus more machines.

And the latency ladder: L1 half a nanosecond, memory a hundred nanoseconds, same data center half a millisecond, disk tens of milliseconds, cross-ocean a hundred and fifty milliseconds. Put the flash cards away and explain each to a friend.

### 09. You now have the complete method

_Scope, estimate, sketch, drill into the bottleneck, and state the trade-offs._

That is the complete field guide. Foundations and the interview method; scalability, latency and performance; availability and consistency; the edge; the application layer; databases; caching; asynchronism; communication; security; latency numbers; and eight worked designs plus OOD.

The through-line is the same everywhere: scope the problem, estimate with numbers, sketch the boxes, drill into the bottleneck, and state the trade-offs you are making.

You will not be judged on memorizing the primer. You will be judged on whether you can reason out loud about a system that was designed by nobody and must serve millions of people.

Now go and do the reps: read the repository, run the flash cards, and draw one system a day until the method is automatic. Good luck in your interviews.

