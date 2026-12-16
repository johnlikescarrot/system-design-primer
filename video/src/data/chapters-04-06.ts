import { ChapterDef } from '../types.ts';

export const CHAPTERS_04_06: ChapterDef[] = [
  // =========================================================================
  // CHAPTER 04 — CACHING, ASYNCHRONISM, PROTOCOLS & SECURITY (8 scenes)
  // =========================================================================
  {
    index: 4,
    slug: 'ch04-cache-async-proto',
    shortTitle: 'Cache & Protocols',
    title: 'Caching, Asynchronism & Protocols',
    description: 'Cache tiers, query vs object caching, 4 cache update patterns, message & task queues, back pressure, HTTP/TCP/UDP, RPC vs REST, security & core distributed patterns.',
    scenes: [
      {
        id: '04-01',
        label: 'Intro',
        narration:
          'Chapter four covers distributed glue: multi-tier caching, update strategies, async queues with back pressure, network protocols, security, and three bonus patterns.',
        layout: {
          kind: 'chapter',
          number: '04',
          eyebrow: 'Chapter Four · Speed, Glue & Safety',
          title: 'Caching, Asynchronism & Protocols',
          subtitle: 'Absorb uneven traffic spikes, decouple slow work, pick the right wire protocol, and secure every boundary.',
          ghost: 'CACHE',
          outline: [
            'Where & what to cache — 5 tiers, Redis vs Memcached',
            'Cache update strategies: Cache-Aside & Write-Through',
            'Write-Behind & Refresh-Ahead + invalidation trade-offs',
            'Asynchronism: Message queues, task queues & back pressure',
            'Communication: HTTP verbs, TCP vs UDP',
            'RPC vs REST + 7-operation comparison & Security / Bonus',
          ],
        },
      },
      {
        id: '04-02',
        label: 'Cache Tiers',
        narration:
          'Cache across five tiers: browser, CDN, reverse proxy, Redis or Memcached, and database. Prefer object caching over query hashing, evict with LRU, and avoid local file caches.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Chapter 04 · Caching Architecture',
          title: 'Where to Cache & What to Cache',
          subtitle: 'RAM beats disk by orders of magnitude — cache keeps popular items fast and shields databases from skew.',
          diagram: {
            type: 'custom',
            id: 'cache-layers',
            caption: 'Five-tier caching hierarchy from client edge to database buffer pool',
          },
          strip: [
            { label: 'Query-Level Cache', value: 'Hash SQL query → result. Hard to invalidate when one cell updates across queries.', tone: 'terracotta' },
            { label: 'Object-Level Cache', value: 'Cache assembled objects: sessions, rendered HTML, activity streams, user graphs.', tone: 'sage' },
            { label: 'Redis vs Memcached', value: 'Both in-memory KV + LRU. Redis adds persistence + sorted sets & lists.', tone: 'accent' },
            { label: 'Avoid File Caching', value: 'Local disk cache breaks cloning & autoscaling across stateless web servers.', tone: 'slate' },
          ],
        },
      },
      {
        id: '04-03',
        label: 'Cache Update I',
        narration:
          'Cache-aside lazy-loads on demand, taking three trips per miss with a TTL. Write-through updates cache and database together for fresh reads, trading slower writes.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Chapter 04 · When to Update the Cache (1/2)',
          title: 'Cache-Aside vs Write-Through',
          subtitle: 'Cache-aside puts the app in charge (Memcached default); write-through puts the cache in front of the DB.',
          ratio: '46-54',
          codes: [
            {
              title: 'cache_aside.py — Lazy Loading',
              language: 'python',
              compact: true,
              code: `def get_user(self, user_id):
    user = cache.get(f"user.{user_id}")
    if user is None:
        user = db.query("SELECT * FROM users WHERE id = ?", user_id)
        if user is not None:
            cache.set(f"user.{user_id}", json.dumps(user))
    return user`,
            },
            {
              title: 'write_through.py — Sync Cache + DB',
              language: 'python',
              compact: true,
              code: `# Application writes to cache as main store:
set_user(12345, {"foo": "bar"})

# Cache synchronously persists to DB:
def set_user(user_id, values):
    user = db.query("UPDATE Users SET ... WHERE id = ?", user_id)
    cache.set(user_id, user)`,
            },
          ],
          diagram: { type: 'custom', id: 'cache-aside-write-through' },
          bullets: [
            { lead: 'Cache-aside cons:', text: '3 trips on miss · Stale if DB updated directly (use TTL) · Empty cold node on failure.', tone: 'terracotta' },
            { lead: 'Write-through cons:', text: 'Higher write latency · Unread data fills RAM (use TTL) · Combine with cache-aside for cold nodes.', tone: 'slate' },
          ],
        },
      },
      {
        id: '04-04',
        label: 'Cache Update II',
        narration:
          'Write-behind returns fast and flushes asynchronously, risking loss on a cache crash. Refresh-ahead reloads hot keys before expiry when predictions stay accurate.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Chapter 04 · When to Update the Cache (2/2)',
          title: 'Write-Behind & Refresh-Ahead',
          subtitle: 'Remember: cache invalidation is hard — every cache adds sync complexity and application changes.',
          diagram: {
            type: 'custom',
            id: 'cache-write-behind-refresh',
            caption: 'Asynchronous write-back vs predictive pre-expiration refresh',
          },
          strip: [
            { label: 'Cache-Aside', value: 'Best read-heavy general default · Only caches requested keys · TTL bounds staleness.', tone: 'accent' },
            { label: 'Write-Through', value: 'Never stale · Slow writes · Users tolerate write latency better than read latency.', tone: 'slate' },
            { label: 'Write-Behind', value: 'Fastest writes (async) · Risk of data loss on crash · Most complex to implement.', tone: 'terracotta' },
            { label: 'Refresh-Ahead', value: 'Zero-miss latency on hot keys · Hurts performance if predictions are wrong.', tone: 'sage' },
          ],
        },
      },
      {
        id: '04-05',
        label: 'Asynchronism',
        narration:
          'Queues move heavy work off the request path via Redis, RabbitMQ, SQS, or Celery. Add back pressure: bound queue size and return HTTP 503 with exponential backoff.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Chapter 04 · Decoupled Workflows',
          title: 'Asynchronism: Queues & Back Pressure',
          subtitle: 'Offload slow inline work or pre-compute periodic aggregations — e.g. post tweet instantly, fan out asynchronously.',
          diagram: {
            type: 'graph',
            viewBox: [1160, 390],
            caption: 'Producer → bounded queue → worker pool with back-pressure rejection (HTTP 503)',
            nodes: [
              { id: 'u', label: 'Client', sublabel: 'Instant ACK', kind: 'client', x: 105, y: 185, w: 150, h: 72, tone: 'accent' },
              { id: 'api', label: 'Producer API', sublabel: 'Publish job', kind: 'app', x: 350, y: 185, w: 175, h: 76, tone: 'slate' },
              { id: 'q', label: 'Bounded Queue', sublabel: 'Max size limit\nRedis · RabbitMQ · SQS', kind: 'queue', x: 645, y: 185, w: 225, h: 92, tone: 'accent', badge: 'BACK PRESSURE' },
              { id: 'w1', label: 'Worker 1', sublabel: 'Celery / Lambda', kind: 'worker', x: 985, y: 105, w: 185, h: 66, tone: 'sage' },
              { id: 'w2', label: 'Worker 2', sublabel: 'Process & signal', kind: 'worker', x: 985, y: 265, w: 185, h: 66, tone: 'sage' },
              { id: 'bp', label: 'Queue Full → 503', sublabel: 'Retry w/ exp. backoff', kind: 'generic', x: 350, y: 325, w: 215, h: 58, tone: 'terracotta' },
            ],
            edges: [
              { from: 'u', to: 'api', label: '1. request' },
              { from: 'api', to: 'q', label: '2. enqueue' },
              { from: 'q', to: 'w1', label: '3. pull', tone: 'sage' },
              { from: 'q', to: 'w2', label: '3. pull', tone: 'sage' },
              { from: 'q', to: 'bp', label: 'if full', dashed: true, tone: 'terracotta' },
              { from: 'bp', to: 'u', label: 'HTTP 503', dashed: true, tone: 'terracotta' },
            ],
          },
          strip: [
            { label: 'Redis', value: 'Simple, fast broker — but messages can be lost.', tone: 'slate' },
            { label: 'RabbitMQ', value: 'Popular AMQP broker — requires managing your own nodes.', tone: 'accent' },
            { label: 'Amazon SQS', value: 'Fully hosted — higher latency, possible duplicate delivery.', tone: 'sage' },
            { label: 'Task Queue & Con', value: 'Celery supports scheduling (Python). Skip queues for cheap/realtime sync work.', tone: 'terracotta' },
          ],
        },
      },
      {
        id: '04-06',
        label: 'HTTP, TCP, UDP',
        narration:
          'HTTP defines verbs with clear safety and idempotency rules. Below it, TCP guarantees ordered delivery via handshakes and retries; UDP drops guarantees for low latency and broadcast.',
        layout: {
          kind: 'matrix',
          eyebrow: 'Chapter 04 · Network Protocols (OSI Layers 4 & 7)',
          title: 'HTTP Verbs · TCP vs UDP',
          subtitle: 'Idempotent means calling an operation repeatedly yields the same outcome.',
          table: {
            headers: ['Verb', 'Action', 'Idempotent', 'Safe', 'Cacheable'],
            colWidths: ['12%', '34%', '16%', '12%', '26%'],
            compact: true,
            rows: [
              ['`GET`', 'Reads a resource', 'Yes', 'Yes', 'Yes'],
              ['`POST`', 'Creates resource / triggers process', 'No', 'No', 'Yes, with freshness info'],
              ['`PUT`', 'Creates or replaces a resource', 'Yes', 'No', 'No'],
              ['`PATCH`', 'Partially updates a resource', 'No', 'No', 'Yes, with freshness info'],
              ['`DELETE`', 'Deletes a resource', 'Yes', 'No', 'No'],
            ],
          },
          side: {
            heading: 'Transport Layer: TCP vs UDP',
            bullets: [
              { lead: 'TCP (reliable):', text: 'Connection handshake, sequence numbers, checksums, ACKs, retransmission, flow & congestion control.', tone: 'slate' },
              { lead: 'TCP cost & fix:', text: 'Many open sockets burn RAM — use connection pooling (web, DB, SMTP, FTP, SSH).' },
              { lead: 'UDP (fast):', text: 'Connectionless datagrams; may arrive out of order or drop; no congestion control.', tone: 'accent' },
              { lead: 'UDP broadcast:', text: 'Powers DHCP before a client has an IP.' },
              { lead: 'When UDP wins:', text: 'Lowest latency, late data worse than lost data, custom error correction (VoIP, video, games).', tone: 'sage' },
            ],
          },
        },
      },
      {
        id: '04-07',
        label: 'RPC vs REST',
        narration:
          'RPC invokes actions via Protobuf, Thrift, or Avro, great for fast internal services though tightly coupled. REST exposes stateless resources via URIs and HTTP verbs for public APIs.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 04 · Service API Styles',
          title: 'RPC vs REST Architecture',
          subtitle: 'Internal microservices favor RPC (behaviors, speed); public APIs favor REST (resources, loose coupling).',
          ratio: '54-46',
          table: {
            headers: ['Operation', 'RPC (Behavior)', 'REST (Resource)'],
            compact: true,
            colWidths: ['24%', '40%', '36%'],
            rows: [
              ['Signup', '`POST /signup`', '`POST /persons`'],
              ['Resign', '`POST /resign` `{id}`', '`DELETE /persons/1234`'],
              ['Read person', '`GET /readPerson?id=1234`', '`GET /persons/1234`'],
              ['List items', '`GET /readUsersItemsList?id=1234`', '`GET /persons/1234/items`'],
              ['Add item', '`POST /addItemToUsersItemsList`', '`POST /persons/1234/items`'],
              ['Update item', '`POST /modifyItem`', '`PUT /items/456`'],
              ['Delete item', '`POST /removeItem`', '`DELETE /items/456`'],
            ],
          },
          bullets: [
            { lead: 'REST 4 qualities:', text: 'Resource URIs · HTTP verbs/representations · Self-descriptive status codes · HATEOAS.', tone: 'sage' },
            { lead: 'REST cons:', text: 'Multiple round trips for nested data, payload bloat over time, awkward non-CRUD actions.', tone: 'terracotta' },
            { lead: 'RPC cons:', text: 'Tight coupling, new API per operation, harder to debug & cache (e.g. Squid).' },
          ],
          diagram: {
            type: 'custom',
            id: 'rpc-flow',
            caption: 'RPC call flow: stub marshaling & unmarshaling (Protobuf / Thrift / Avro)',
          },
        },
      },
      {
        id: '04-08',
        label: 'Security & Bonus',
        narration:
          'Encrypt in transit and at rest, sanitize inputs, use parameterized queries, and enforce least privilege. Also master consistent hashing, MapReduce, and scatter-gather.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 04 · Security & Distributed Primitives',
          title: 'Security Basics & Under-Development Topics',
          subtitle: 'Core interview security hygiene plus the three referenced primitives: Consistent Hashing, MapReduce & Scatter-Gather.',
          ratio: '40-60',
          bullets: [
            { lead: 'Encrypt everywhere:', text: 'TLS in transit and server-side / disk encryption at rest.', tone: 'sage' },
            { lead: 'Sanitize inputs:', text: 'Escape/validate all user inputs & parameters to prevent XSS and SQL injection.', tone: 'terracotta' },
            { lead: 'Parameterized queries:', text: 'Never interpolate user strings into SQL — bind parameters.' },
            { lead: 'Least privilege:', text: 'Grant each user, service, and subnet only the minimum permissions required.', tone: 'accent' },
            { lead: 'Consistent hashing:', text: 'Maps servers & keys onto a ring with virtual nodes; only K/N keys move on resize.' },
            { lead: 'MapReduce & Scatter-Gather:', text: 'MapReduce processes massive batch logs offline; scatter-gather queries search shards in parallel and merges ranks.' },
          ],
          diagram: {
            type: 'custom',
            id: 'consistent-hashing',
            caption: 'Consistent hashing ring, MapReduce pipeline & scatter-gather fan-out',
          },
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 05 — LATENCY MATH & SCALING ON AWS (8 scenes)
  // =========================================================================
  {
    index: 5,
    slug: 'ch05-numbers-aws',
    shortTitle: 'Math & AWS Scale',
    title: 'Numbers & Scaling to Millions on AWS',
    description: 'Powers of two, QPS shortcuts, latency numbers every programmer should know, and the 6-stage iterative evolution from 1 user to 10M+ users on AWS.',
    scenes: [
      {
        id: '05-01',
        label: 'Intro',
        narration:
          'Chapter five gives you the numbers to memorize, then walks step by step through scaling an app from one box to ten million users on AWS.',
        layout: {
          kind: 'chapter',
          number: '05',
          eyebrow: 'Chapter Five · Quantitative Design & Case Study 01',
          title: 'Numbers & Scaling on AWS',
          subtitle: 'Master back-of-the-envelope math, then iteratively evolve an architecture from 1 server to 40,000 reads per second.',
          ghost: '10M+',
          outline: [
            'Powers of two table & monthly QPS shortcut',
            'Latency numbers every programmer should know',
            'AWS Case Study — Scope & Stage 0 (Single Box)',
            'Stage 1 (Users+) & Stage 2 (Users++)',
            'Stage 3 (Users+++) & Stage 4 (Users++++)',
            'Stage 5 (Users+++++) — Full 10M+ architecture & loop',
          ],
        },
      },
      {
        id: '05-02',
        label: 'Powers of Two',
        narration:
          'Memorize powers of two from one KB at two to the tenth to one TB at two to the fortieth. At 2.5 million seconds per month, one billion monthly requests equals 400 per second.',
        layout: {
          kind: 'matrix',
          eyebrow: 'Chapter 05 · Appendix Reference',
          title: 'Powers of Two & QPS Conversion Sheet',
          subtitle: 'Every case study in this course uses this exact conversion table for sizing storage and throughput.',
          table: {
            headers: ['Power', 'Exact Value', 'Approx Value', 'Bytes'],
            highlightCol: 3,
            rows: [
              ['2⁷', '128', '—', '128 B'],
              ['2⁸', '256', '—', '256 B'],
              ['2¹⁰', '1,024', '1 thousand', '1 KB'],
              ['2¹⁶', '65,536', '65 thousand', '64 KB'],
              ['2²⁰', '1,048,576', '1 million', '1 MB'],
              ['2³⁰', '1,073,741,824', '1 billion', '1 GB'],
              ['2³²', '4,294,967,296', '4.3 billion', '4 GB'],
              ['2⁴⁰', '1,099,511,627,776', '1 trillion', '1 TB'],
            ],
          },
          side: {
            heading: 'Handy QPS Conversion Guide',
            callouts: [
              { label: 'Base Constant', text: '30 days × 86,400s ≈ 2.59M', formula: '2.5M sec / mo', tone: 'accent' },
              { label: 'Low Traffic', text: '2.5 million req / month', formula: '1 RPS', tone: 'slate' },
              { label: 'Medium Traffic', text: '100 million req / month', formula: '40 RPS', tone: 'sage' },
              { label: 'High Traffic', text: '1 billion req / month', formula: '400 RPS', tone: 'terracotta' },
            ],
            bullets: [
              { lead: 'Quick check:', text: '250B req/mo × (400 / 1B) = 100,000 RPS (Twitter timeline!).' },
              { lead: 'Quick tip:', text: 'Clarify with your interviewer how much hand calculation they want.' },
            ],
          },
        },
      },
      {
        id: '05-03',
        label: 'Latency Numbers',
        narration:
          'Latency spans eight orders of magnitude: RAM is 100 nanoseconds, 1 MB sequential RAM is 250 microseconds, SSD is four times slower, intra-datacenter round trip is half a millisecond, and transatlantic is 150 milliseconds.',
        layout: {
          kind: 'chart',
          eyebrow: 'Chapter 05 · Appendix Reference',
          title: 'Latency Numbers Every Programmer Should Know',
          subtitle: '1 ns = 10⁻⁹s · 1 µs = 1,000 ns · 1 ms = 1,000 µs = 1,000,000 ns (Jeff Dean / Jonas Bonér).',
          diagram: {
            type: 'custom',
            id: 'latency-bars',
            caption: 'Logarithmic comparison from L1 cache (0.5 ns) to global RTT (150 ms)',
          },
          sideHeading: 'Sequential Throughput & RTT',
          stats: [
            { value: '4 GB/s', label: 'RAM seq. read', tone: 'sage' },
            { value: '1 GB/s', label: 'SSD seq. read', tone: 'accent' },
          ],
          bullets: [
            { lead: 'HDD sequential:', text: '30 MB/s (1 MB in 30 ms — 120× RAM, 30× SSD).', tone: 'terracotta' },
            { lead: '1 Gbps Ethernet:', text: '100 MB/s (1 MB in 10 ms — 40× RAM).', tone: 'slate' },
            { lead: 'Same data center:', text: '~2,000 round trips per second (500 µs each).', tone: 'accent' },
            { lead: 'Worldwide RTT:', text: 'Only 6–7 round trips per second (150 ms each)!', tone: 'terracotta' },
          ],
          callout: {
            label: 'Why Caching Wins',
            text: '1 MB seq: RAM 250 µs · SSD 1 ms (4×) · HDD 30 ms (120×; seek 10 ms).',
            tone: 'sage',
          },
        },
      },
      {
        id: '05-04',
        label: 'AWS Stage 0',
        narration:
          'Case one targets 10 million users, 400 writes and 40,000 reads per second, and 1 TB monthly. Start at Stage zero: one EC2 box with web and MySQL, Elastic IP, Route 53, and locked ports.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 01 · Scaling to Millions on AWS',
          title: 'Scope & Stage 0: Start with a Single Box',
          subtitle: '100:1 read-to-write relational app — for 1 to 2 users, simplicity beats premature distribution.',
          ratio: '48-52',
          stats: [
            { value: '10M', label: 'Users', detail: 'Skewed load', tone: 'accent' },
            { value: '1 TB/mo', label: 'New data', detail: '36 TB / 3 yr', tone: 'slate' },
            { value: '400 WPS', label: 'Avg writes', detail: '1B / mo · 1 KB', tone: 'terracotta' },
            { value: '40K RPS', label: 'Avg reads', detail: '100B / mo (100:1)', tone: 'sage' },
          ],
          bullets: [
            { lead: 'Single EC2 box:', text: 'Runs web server, local user storage, and MySQL together.' },
            { lead: 'Vertical scaling:', text: 'Pick a bigger instance first; watch CPU, RAM, I/O, network via CloudWatch, top, nagios, statsd, graphite.' },
            { lead: 'Elastic IP + Route 53:', text: 'Static public IP survives reboots and speeds failover; DNS maps domain to IP.' },
            { lead: 'Tight firewall:', text: 'Open only 80 (HTTP), 443 (HTTPS), and 22 (SSH, whitelisted IPs); block outbound initiation.', tone: 'sage' },
          ],
          diagram: {
            type: 'graph',
            viewBox: [680, 390],
            caption: 'Stage 0 — Single-box deployment (1–2 users)',
            groups: [{ label: 'Single EC2 Instance (Elastic IP)', x: 350, y: 56, w: 290, h: 278, tone: 'accent', dashed: true }],
            nodes: [
              { id: 'u', label: 'Client', kind: 'client', x: 105, y: 195, w: 140, h: 66, tone: 'slate' },
              { id: 'dns', label: 'Route 53', sublabel: 'DNS lookup', kind: 'dns', x: 105, y: 78, w: 150, h: 58 },
              { id: 'w', label: 'Web Server', sublabel: 'Ports 80 / 443 / 22', kind: 'web', x: 495, y: 138, w: 215, h: 68, tone: 'accent' },
              { id: 'db', label: 'MySQL + Files', sublabel: 'Same host disk', kind: 'sql', x: 495, y: 256, w: 215, h: 68, tone: 'sage' },
            ],
            edges: [
              { from: 'u', to: 'dns', dashed: true, bidirectional: true },
              { from: 'u', to: 'w', label: 'HTTPS' },
              { from: 'w', to: 'db', bidirectional: true },
            ],
          },
        },
      },
      {
        id: '05-05',
        label: 'Users+ & ++',
        narration:
          'At Users plus, move assets to S3 and MySQL to RDS in a private VPC. At double plus, add ELB with SSL, split web and app servers, CloudFront CDN, and multi-AZ failover.',
        layout: {
          kind: 'compare',
          eyebrow: 'Case Study 01 · AWS Evolution',
          title: 'Stage 1 (Users+) & Stage 2 (Users++)',
          subtitle: 'Each upgrade answers a measured bottleneck from load testing and profiling.',
          columns: [
            {
              eyebrow: 'Stage 1 · MySQL & Disk Bottleneck',
              title: 'Users+  —  Decouple Data',
              tone: 'slate',
              diagram: {
                type: 'graph',
                viewBox: [520, 195],
                nodes: [
                  { id: 'c', label: 'Client', kind: 'client', x: 64, y: 98, w: 100, h: 52 },
                  { id: 'w', label: 'Web EC2', sublabel: 'Public subnet', kind: 'web', x: 222, y: 98, w: 140, h: 60, tone: 'accent' },
                  { id: 's3', label: 'Amazon S3', sublabel: 'Static + SSE', kind: 'object', x: 420, y: 50, w: 145, h: 52, tone: 'sage' },
                  { id: 'rds', label: 'RDS MySQL', sublabel: 'Private subnet', kind: 'sql', x: 420, y: 145, w: 145, h: 52, tone: 'slate' },
                ],
                edges: [
                  { from: 'c', to: 'w' },
                  { from: 'w', to: 's3' },
                  { from: 'w', to: 'rds' },
                ],
              },
              bullets: [
                { lead: 'S3 Object Store:', text: 'Offload user files, JS, CSS, images, videos with server-side encryption.' },
                { lead: 'Managed RDS:', text: 'Independent scaling, multi-AZ support, encryption at rest.' },
                { lead: 'VPC isolation:', text: 'Public subnet for web server only; private subnet for everything else.', tone: 'sage' },
              ],
            },
            {
              eyebrow: 'Stage 2 · Single Web Server & SPOF',
              title: 'Users++  —  HA & Split Tiers',
              tone: 'accent',
              diagram: {
                type: 'graph',
                viewBox: [540, 195],
                nodes: [
                  { id: 'cdn', label: 'CloudFront', kind: 'cdn', x: 75, y: 45, w: 120, h: 44, tone: 'slate' },
                  { id: 'lb', label: 'ELB', sublabel: 'SSL term', kind: 'lb', x: 75, y: 130, w: 110, h: 54, tone: 'accent' },
                  { id: 'w', label: 'Web ×N', sublabel: 'Multi-AZ', kind: 'web', x: 225, y: 130, w: 118, h: 54, tone: 'slate' },
                  { id: 'a', label: 'Read/Write\nAPI ×N', kind: 'app', x: 365, y: 130, w: 112, h: 56, tone: 'sage' },
                  { id: 'db', label: 'RDS M/S', sublabel: 'Failover', kind: 'sql', x: 480, y: 130, w: 96, h: 56, tone: 'terracotta' },
                ],
                edges: [
                  { from: 'lb', to: 'w' },
                  { from: 'w', to: 'a' },
                  { from: 'a', to: 'db' },
                ],
              },
              bullets: [
                { lead: 'ELB + Multi-AZ:', text: 'SSL termination, active-active/passive HA if self-hosted.' },
                { lead: 'Web vs App tiers:', text: 'Web acts as reverse proxy; separate Read API and Write API pools.' },
                { lead: 'CloudFront + RDS M/S:', text: 'Edge cache static assets; master-slave failover across AZs.', tone: 'sage' },
              ],
            },
          ],
        },
      },
      {
        id: '05-06',
        label: 'Users+++ & ++++',
        narration:
          'At triple plus, ease 100-to-1 reads with ElastiCache for hot queries and sessions, plus MySQL read replicas. At quadruple plus, add autoscaling, DevOps automation, and six monitoring layers.',
        layout: {
          kind: 'compare',
          eyebrow: 'Case Study 01 · AWS Evolution',
          title: 'Stage 3 (Users+++) & Stage 4 (Users++++)',
          subtitle: 'Conquer read pressure first, then automate elastic capacity and full observability.',
          columns: [
            {
              eyebrow: 'Stage 3 · 100:1 Read Bottleneck',
              title: 'Users+++  —  Cache & Replicas',
              tone: 'sage',
              bullets: [
                { lead: 'Check DB cache first:', text: 'Tune built-in MySQL cache before introducing a new cluster.' },
                { lead: 'ElastiCache (RAM):', text: 'Cache hot MySQL records AND move sessions off web servers so they are stateless!', tone: 'accent' },
                { lead: 'MySQL Read Replicas:', text: 'Split reads from writes in app/web logic; place internal LB in front of replicas.' },
                { lead: 'Scale compute:', text: 'Add more Web and Application servers for responsiveness.' },
              ],
              footer: 'RAM 250 µs/MB vs SSD 1 ms vs HDD 30 ms',
            },
            {
              eyebrow: 'Stage 4 · Traffic Spikes & Cost',
              title: 'Users++++  —  Autoscale & Ops',
              tone: 'accent',
              bullets: [
                { lead: 'Autoscaling groups:', text: 'One group per Web & App type across AZs, min/max bounds, CloudWatch triggers (schedule, CPU, latency, net, custom).' },
                { lead: 'Autoscaling caveat:', text: 'Adds complexity; lag exists while scaling up/down.', tone: 'terracotta' },
                { lead: 'DevOps automation:', text: 'Chef, Puppet, Ansible, etc.' },
                { lead: '6 Monitoring layers:', text: 'Host (EC2) · Aggregate (LB) · Logs (CloudWatch/CloudTrail/Splunk/Loggly/Sumo) · External (Pingdom/New Relic) · Alerts (PagerDuty) · Errors (Sentry).' },
              ],
            },
          ],
        },
      },
      {
        id: '05-07',
        label: 'AWS Stage 5',
        narration:
          'At quintuple plus, move cold data to Redshift, use DynamoDB where fit, shard or federate SQL writes, and offload thumbnails to SQS with EC2 or Lambda workers.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 01 · Complete 10M+ Architecture',
          title: 'Stage 5 (Users+++++): Full AWS Architecture',
          subtitle: 'Internal load balancers and autoscaling group boxes omitted for readability.',
          diagram: {
            type: 'graph',
            viewBox: [1220, 450],
            caption: 'End-state architecture serving 10M users · 40K RPS reads · 400 WPS writes · 1 TB/mo',
            nodes: [
              { id: 'c', label: 'Client', kind: 'client', x: 74, y: 225, w: 112, h: 62, tone: 'accent' },
              { id: 'dns', label: 'Route 53', kind: 'dns', x: 220, y: 72, w: 138, h: 54 },
              { id: 'cdn', label: 'CloudFront', sublabel: 'CDN', kind: 'cdn', x: 220, y: 150, w: 138, h: 54, tone: 'slate' },
              { id: 's3', label: 'Amazon S3', sublabel: 'Object Store', kind: 'object', x: 1095, y: 72, w: 168, h: 58, tone: 'sage' },
              { id: 'lb', label: 'ELB', sublabel: 'SSL · HA', kind: 'lb', x: 220, y: 260, w: 126, h: 64, tone: 'accent' },
              { id: 'w', label: 'Web Servers', sublabel: 'Reverse Proxy ×N', kind: 'web', x: 398, y: 260, w: 162, h: 68, tone: 'slate' },
              { id: 'ra', label: 'Read API ×N', kind: 'app', x: 605, y: 185, w: 152, h: 58, tone: 'sage' },
              { id: 'wa', label: 'Write API ×N', kind: 'app', x: 605, y: 315, w: 152, h: 58, tone: 'terracotta' },
              { id: 'mc', label: 'ElastiCache', sublabel: 'Redis / Memcached', kind: 'cache', x: 840, y: 125, w: 178, h: 60, tone: 'accent' },
              { id: 'rr', label: 'SQL Read\nReplicas', kind: 'sql', x: 840, y: 215, w: 158, h: 60, tone: 'sage' },
              { id: 'wm', label: 'SQL Master\nM/S Failover', kind: 'sql', x: 840, y: 305, w: 168, h: 60, tone: 'terracotta' },
              { id: 'q', label: 'SQS Queue', kind: 'queue', x: 605, y: 405, w: 148, h: 50, tone: 'accent' },
              { id: 'wk', label: 'Workers', sublabel: 'EC2 / Lambda', kind: 'worker', x: 840, y: 405, w: 160, h: 52, tone: 'slate' },
              { id: 'rs', label: 'Redshift', sublabel: 'Warehouse (1TB/mo)', kind: 'warehouse', x: 1095, y: 178, w: 178, h: 62, tone: 'slate' },
              { id: 'dy', label: 'DynamoDB', sublabel: 'NoSQL', kind: 'nosql', x: 1095, y: 280, w: 178, h: 60, tone: 'accent' },
            ],
            edges: [
              { from: 'c', to: 'dns', dashed: true },
              { from: 'c', to: 'cdn', tone: 'slate' },
              { from: 'cdn', to: 's3', label: 'pull', dashed: true, curve: -24, tone: 'sage' },
              { from: 'c', to: 'lb' },
              { from: 'lb', to: 'w' },
              { from: 'w', to: 'ra', tone: 'sage' },
              { from: 'w', to: 'wa', tone: 'terracotta' },
              { from: 'ra', to: 'mc', tone: 'accent' },
              { from: 'ra', to: 'rr', tone: 'sage' },
              { from: 'wa', to: 'wm', tone: 'terracotta' },
              { from: 'wm', to: 'rr', label: 'repl', dashed: true },
              { from: 'wm', to: 'rs', dashed: true },
              { from: 'wa', to: 'dy', dashed: true },
              { from: 'wa', to: 'q', label: 'async', tone: 'accent' },
              { from: 'q', to: 'wk', tone: 'accent' },
              { from: 'wk', to: 's3', dashed: true, curve: 32, fromSide: 'right', toSide: 'bottom' },
            ],
          },
          strip: [
            { label: 'Hot vs Cold', value: 'Keep recent window in RDS; archive 1 TB/mo into Redshift / S3.', tone: 'slate' },
            { label: 'Write Scaling', value: '400 avg WPS (higher peak): federation, sharding, denormalization, SQL tuning.', tone: 'terracotta' },
            { label: 'Async Example', value: 'Photo upload → SQS → EC2/Lambda thumbnailer → DB + S3.', tone: 'accent' },
          ],
        },
      },
      {
        id: '05-08',
        label: 'Iterative Loop',
        narration:
          'Golden rule for every case study: never leap straight to the final diagram. Benchmark, profile, fix the real bottleneck while weighing trade-offs, and repeat.',
        layout: {
          kind: 'timeline',
          eyebrow: 'Case Study 01 · Universal Principle',
          title: 'The Iterative Scaling Loop',
          subtitle: 'These AWS principles generalize directly to GCP, Azure, and bare-metal clusters.',
          diagram: { type: 'custom', id: 'scaling-loop' },
          steps: [
            { num: '1', title: 'Don’t Over-Engineer', tone: 'slate', bullets: ['Start simple so you deliver fast and spend less.', 'Wait for evidence before adding sharding or queues.'] },
            { num: '2', title: 'Measure Everything', tone: 'accent', bullets: ['Benchmark with synthetic load tests.', 'Profile CPU, memory, slow SQL, and network I/O.'] },
            { num: '3', title: 'State Trade-Offs', tone: 'sage', bullets: ['Every box removes one bottleneck and adds complexity.', 'Name alternatives (e.g. SQL vs NoSQL, Redis vs Memcached).'] },
          ],
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 06 — CASE STUDIES I: PASTEBIN/BIT.LY & TWITTER (7 scenes)
  // =========================================================================
  {
    index: 6,
    slug: 'ch06-pastebin-twitter',
    shortTitle: 'Pastebin & Twitter',
    title: 'Case Studies: Pastebin & Twitter',
    description: 'Complete 4-step designs for Pastebin.com / Bit.ly (MD5+Base62, schema, MapReduce) and Twitter timeline & search (fanout, Redis lists, celebrity hybrid, Lucene).',
    scenes: [
      {
        id: '06-01',
        label: 'Intro',
        narration:
          'Chapter six applies our four steps to two classic prompts: Pastebin or Bitly, and Twitter timeline and search.',
        layout: {
          kind: 'chapter',
          number: '06',
          eyebrow: 'Chapter Six · Case Studies 02 & 03',
          title: 'Pastebin.com & Twitter Timeline',
          subtitle: 'From deterministic Base62 shortlinks to fanning out sixty thousand tweets per second.',
          ghost: 'FEED',
          outline: [
            'Pastebin (or Bit.ly) — scope, constraints & math',
            'Pastebin — schema, MD5 + Base62 & MapReduce analytics',
            'Pastebin — scaled production architecture',
            'Twitter — scope, fanout & search math',
            'Twitter — Redis list layout, MGET & Lucene search',
            'Twitter — scaled architecture & celebrity problem',
          ],
        },
      },
      {
        id: '06-02',
        label: 'Pastebin Math',
        narration:
          'Pastebin saves text to a short expiring link, serves pastes, and tracks analytics; Bitly simply stores a URL. Ten million monthly writes at 1.27 KB need 450 GB over three years.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 02 · Design Pastebin.com (or Bit.ly)',
          title: 'Requirements, Scope & Usage Math',
          subtitle: 'Step 1 — Outline exact in-scope vs out-of-scope features before calculating storage and QPS.',
          ratio: '50-50',
          stats: [
            { value: '10M', label: 'Users', detail: 'Anonymous', tone: 'accent' },
            { value: '10:1', label: 'Read : Write', detail: '100M : 10M / mo', tone: 'sage' },
            { value: '4 WPS', label: 'Avg writes', detail: '10M / 2.5M s', tone: 'terracotta' },
            { value: '40 RPS', label: 'Avg reads', detail: '100M / 2.5M s', tone: 'slate' },
          ],
          bullets: [
            { lead: 'In scope:', text: 'Save text → random shortlink (no expiry default, optional TTL) · View paste · Monthly hit analytics (not realtime) · Delete expired · HA.', tone: 'sage' },
            { lead: 'Out of scope:', text: 'Accounts, email verification, login, editing pastes, visibility settings, custom shortlinks.', tone: 'terracotta' },
            { lead: 'Bit.ly delta:', text: 'Store the original unshortened URL instead of a paste body in object storage.' },
            { lead: 'Assumptions:', text: 'Skewed traffic · Fast link reads · Text-only pastes · Mostly new writes.' },
          ],
          diagram: {
            type: 'graph',
            viewBox: [640, 400],
            caption: 'Storage budget per paste: ~1.27 KB → 12.7 GB/mo → ~450 GB / 3 yr',
            nodes: [
              { id: 'a', label: 'paste content', sublabel: '1,000 bytes (1 KB)', x: 320, y: 65, w: 420, h: 48, tone: 'accent' },
              { id: 'b', label: 'paste_path', sublabel: '255 bytes', x: 320, y: 128, w: 420, h: 46, tone: 'slate' },
              { id: 'c', label: 'shortlink', sublabel: '7 bytes (char 7)', x: 185, y: 192, w: 185, h: 46, tone: 'sage' },
              { id: 'd', label: 'expiration_min', sublabel: '4 bytes (int)', x: 380, y: 192, w: 160, h: 46 },
              { id: 'e', label: 'created_at', sublabel: '5 bytes', x: 525, y: 192, w: 105, h: 46 },
              { id: 't', label: '3-Year Totals: ~450 GB · 360M shortlinks', sublabel: '1.27 KB × 10M/mo = 12.7 GB/mo', x: 320, y: 310, w: 500, h: 72, tone: 'sage' },
            ],
            edges: [
              { from: 'c', to: 't' },
              { from: 'd', to: 't' },
              { from: 'e', to: 't' },
            ],
          },
        },
      },
      {
        id: '06-03',
        label: 'Pastebin Core',
        narration:
          'Build links by Base62 encoding an MD5 of IP plus timestamp, taking seven characters for 62 to the seventh URL-safe keys. Check SQL for collisions, store text in S3, and count hits via MapReduce.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Case Study 02 · Pastebin Core Components',
          title: 'Schema, MD5 + Base62 & Analytics MapReduce',
          subtitle: '62⁷ ≈ 3.5 trillion unique links — easily covers 360M shortlinks over 3 years.',
          ratio: '50-50',
          codes: [
            {
              title: 'pastes table (SQL as large hash table)',
              language: 'sql',
              compact: true,
              code: `shortlink                    CHAR(7) NOT NULL,
expiration_length_in_minutes INT NOT NULL,
created_at                   DATETIME NOT NULL, -- indexed
paste_path                   VARCHAR(255) NOT NULL,
PRIMARY KEY (shortlink)      -- unique B-tree index`,
            },
            {
              title: 'base62.py & pastebin.py (MRJob HitCounts)',
              language: 'python',
              compact: true,
              code: `# Base62: [a-zA-Z0-9] (no '+' or '/' like Base64), O(k=7)
url = base_encode(md5(ip_address + timestamp), 62)[:7]

class HitCounts(MRJob):
    def mapper(self, _, line):
        yield (self.extract_year_month(line),
               self.extract_url(line)), 1
    def reducer(self, key, values):
        yield key, sum(values)`,
            },
          ],
          bullets: [
            { lead: 'Collision check:', text: 'Write API queries SQL `pastes` PK; regenerate if duplicate.' },
            { lead: 'Public REST API:', text: 'POST /api/v1/paste → {"shortlink":"foobar"} · GET /api/v1/paste?shortlink=foobar (internal RPC).' },
            { lead: 'Expiry cleanup:', text: 'Background job scans SQL for expired entries and deletes or marks expired.' },
            { lead: 'Storage alternatives:', text: 'SQL + S3 (or NoSQL KV / Document store). Compare ACID & tooling.' },
            { lead: 'MD5 properties:', text: '128-bit uniform hash; deterministic Base62 avoids URL escaping.' },
          ],
        },
      },
      {
        id: '06-04',
        label: 'Pastebin Scale',
        narration:
          'At scale, put a memory cache before SQL read replicas for viral spikes. S3 absorbs 12.7 GB monthly, while MapReduce writes monthly stats to Redshift or BigQuery.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 02 · Step 4',
          title: 'Pastebin.com — Scaled Architecture',
          subtitle: 'Separates Write API and Read API; CDN serves static site assets while RAM cache absorbs skewed 40 RPS reads.',
          diagram: {
            type: 'graph',
            viewBox: [1200, 420],
            caption: 'Scaled Pastebin architecture (internal load balancers omitted)',
            nodes: [
              { id: 'c', label: 'Client', kind: 'client', x: 76, y: 210, w: 116, h: 62, tone: 'accent' },
              { id: 'cdn', label: 'CDN', sublabel: 'Static UI', kind: 'cdn', x: 245, y: 80, w: 145, h: 54, tone: 'slate' },
              { id: 'lb', label: 'Load Balancer', kind: 'lb', x: 245, y: 210, w: 155, h: 66, tone: 'accent' },
              { id: 'ws', label: 'Web Servers', sublabel: 'Reverse Proxy', kind: 'web', x: 448, y: 210, w: 162, h: 68, tone: 'slate' },
              { id: 'wa', label: 'Write API', sublabel: 'MD5 + Base62', kind: 'app', x: 660, y: 125, w: 158, h: 62, tone: 'terracotta' },
              { id: 'ra', label: 'Read API', kind: 'app', x: 660, y: 295, w: 158, h: 62, tone: 'sage' },
              { id: 'mc', label: 'Memory Cache', sublabel: 'Hot pastes', kind: 'cache', x: 895, y: 295, w: 168, h: 62, tone: 'accent' },
              { id: 'wm', label: 'SQL Master\nM/S Failover', kind: 'sql', x: 895, y: 125, w: 168, h: 62, tone: 'terracotta' },
              { id: 'rr', label: 'SQL Read\nReplicas', kind: 'sql', x: 1098, y: 210, w: 154, h: 62, tone: 'sage' },
              { id: 's3', label: 'Object Store', sublabel: 'S3 · 12.7 GB/mo', kind: 'object', x: 1098, y: 80, w: 164, h: 58, tone: 'slate' },
              { id: 'mr', label: 'MapReduce', sublabel: 'Web logs', kind: 'worker', x: 448, y: 355, w: 158, h: 54 },
              { id: 'an', label: 'Analytics DB', sublabel: 'Redshift / BigQuery', kind: 'warehouse', x: 695, y: 385, w: 185, h: 54, tone: 'slate' },
            ],
            edges: [
              { from: 'c', to: 'cdn' },
              { from: 'cdn', to: 's3', dashed: true },
              { from: 'c', to: 'lb' },
              { from: 'lb', to: 'ws' },
              { from: 'ws', to: 'wa', tone: 'terracotta' },
              { from: 'ws', to: 'ra', tone: 'sage' },
              { from: 'wa', to: 'wm', tone: 'terracotta' },
              { from: 'wa', to: 's3' },
              { from: 'wm', to: 'rr', dashed: true },
              { from: 'ra', to: 'mc', tone: 'accent' },
              { from: 'ra', to: 'rr', tone: 'sage' },
              { from: 'ra', to: 's3', dashed: true, curve: 34 },
              { from: 'ws', to: 'mr', dashed: true, label: 'logs' },
              { from: 'mr', to: 'an' },
            ],
          },
          strip: [
            { label: 'Reads (40 RPS avg)', value: 'Memory cache serves viral pastes & spikes; read replicas handle misses.', tone: 'sage' },
            { label: 'Writes (4 WPS avg)', value: 'Single SQL M/S suffices; grow via federation/sharding/NoSQL if peaks spike.', tone: 'terracotta' },
            { label: 'Analytics', value: 'Offline MapReduce → Redshift / BigQuery keeps analytics off OLTP DB.', tone: 'slate' },
          ],
        },
      },
      {
        id: '06-05',
        label: 'Twitter Math',
        narration:
          'Next, Twitter timeline and search. One hundred million users post 500 million tweets daily: 6,000 writes, 60,000 fanout writes, 100,000 timeline reads, and 4,000 searches per second.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 03 · Twitter Timeline & Search',
          title: 'Requirements & Massive Scale Math',
          subtitle: 'Step 1 — Also applies to Facebook News Feed & Search. Read-heavy timelines paired with write-heavy fanout.',
          ratio: '50-50',
          stats: [
            { value: '100M', label: 'Active users', tone: 'accent' },
            { value: '6K WPS', label: 'Tweets / sec', detail: '500M/d · 15B/mo', tone: 'terracotta' },
            { value: '60K/s', label: 'Fanout / sec', detail: '10× avg · 150B/mo', tone: 'terracotta' },
            { value: '100K RPS', label: 'Timeline reads', detail: '250B / mo', tone: 'sage' },
          ],
          bullets: [
            { lead: '4 In-scope use cases:', text: 'Post tweet (fanout + push/email) · User timeline · Home timeline · Keyword search · HA.', tone: 'sage' },
            { lead: 'Out of scope:', text: 'Firehose stream, visibility rules (@reply / hide retweets), analytics.', tone: 'terracotta' },
            { lead: 'Search load:', text: '10 billion searches / month → 4,000 search RPS.' },
            { lead: 'Tweet size (~10 KB):', text: 'tweet_id (8B) + user_id (32B) + text (140B) + media (~10 KB).' },
            { lead: 'Storage:', text: '150 TB / month → 5.4 PB in 3 years!', tone: 'accent' },
          ],
          diagram: {
            type: 'custom',
            id: 'redis-timeline-layout',
            caption: 'Compact Redis native list entry (17 bytes) for pre-computed home timelines',
          },
        },
      },
      {
        id: '06-06',
        label: 'Twitter Core',
        narration:
          'On each tweet, Fan Out writes a 17-byte entry into every follower\'s Redis home timeline and indexes it for search. Reads pull that list in constant time, then multi-get tweet and user services.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Case Study 03 · Core Flows & APIs',
          title: 'Fanout, Timeline Hydration & Search',
          subtitle: 'Pre-computing home timelines in RAM turns 100K RPS reads into fast O(1) lookups plus MGET hydration.',
          ratio: '46-54',
          codes: [
            {
              title: 'Public REST APIs (internal RPC)',
              language: 'http',
              compact: true,
              code: `POST /api/v1/tweet
{"user_id":"123","auth_token":"ABC","status":"hi","media_ids":"987"}

GET  /api/v1/home_timeline?user_id=123
GET  /api/v1/user_timeline?user_id=123
GET  /api/v1/search?query=hello+world`,
            },
            {
              title: 'Search Query Pipeline (Lucene)',
              language: 'python',
              compact: true,
              code: `# 1. Parse/tokenize: strip markup, split terms,
#    fix typos, normalize case, boolean ops
# 2. Scatter-gather every server in Search Cluster
# 3. Merge, rank, sort & return hydrated tweets`,
            },
          ],
          bullets: [
            { lead: 'Write path:', text: 'Write API → SQL (user timeline) → Fan Out Service → User Graph (cache) → insert into each follower’s Redis list (O(n)) + Search Index + Object Store (media) + async Notification queue.', tone: 'terracotta' },
            { lead: 'Home timeline read:', text: 'Read API → Timeline Service → Redis list O(1) → MGET Tweet Info O(n) → MGET User Info O(n).', tone: 'sage' },
            { lead: 'User timeline read:', text: 'Read API reads the author’s own tweets directly from SQL (cached).' },
            { lead: 'Why not SQL fanout?', text: '60K fanout writes/sec would crush a traditional relational database.', tone: 'accent' },
          ],
        },
      },
      {
        id: '06-07',
        label: 'Twitter Scale',
        narration:
          'The bottleneck is celebrities: pushing to millions takes minutes and races replies. Use a hybrid: skip push fanout for huge accounts, merge them on read, and cache only 30-day active users.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 03 · Step 4',
          title: 'Twitter — Scaled Architecture & Celebrity Fix',
          subtitle: 'Hybrid fanout-on-write + fanout-on-read plus strict RAM budgeting and SQL sharding.',
          diagram: {
            type: 'graph',
            viewBox: [1220, 420],
            caption: 'Scaled Twitter timeline & search architecture',
            nodes: [
              { id: 'c', label: 'Client', kind: 'client', x: 70, y: 210, w: 108, h: 60, tone: 'accent' },
              { id: 'lb', label: 'LB + Web', sublabel: 'Reverse Proxy', kind: 'lb', x: 225, y: 210, w: 146, h: 66, tone: 'slate' },
              { id: 'wa', label: 'Write API', kind: 'app', x: 425, y: 90, w: 138, h: 54, tone: 'terracotta' },
              { id: 'ra', label: 'Read API', kind: 'app', x: 425, y: 210, w: 138, h: 54, tone: 'sage' },
              { id: 'sa', label: 'Search API', kind: 'search', x: 425, y: 330, w: 138, h: 54, tone: 'slate' },
              { id: 'fo', label: 'Fan Out Svc', sublabel: 'Skip celebrities', kind: 'service', x: 645, y: 90, w: 162, h: 60, tone: 'terracotta' },
              { id: 'tl', label: 'Timeline Svc', sublabel: 'Merge + reorder', kind: 'service', x: 645, y: 210, w: 162, h: 60, tone: 'sage' },
              { id: 'ss', label: 'Search Svc', sublabel: 'Parse & rank', kind: 'search', x: 645, y: 330, w: 162, h: 60, tone: 'slate' },
              { id: 'ug', label: 'User Graph', sublabel: 'Followers', kind: 'service', x: 895, y: 62, w: 160, h: 50 },
              { id: 'rc', label: 'Redis Cache', sublabel: 'Active 30d lists', kind: 'cache', x: 895, y: 145, w: 165, h: 56, tone: 'accent' },
              { id: 'ti', label: 'Tweet / User Info', sublabel: '1 mo / active', kind: 'service', x: 895, y: 232, w: 170, h: 54, tone: 'sage' },
              { id: 'sc', label: 'Lucene Cluster', sublabel: 'In-memory shards', kind: 'search', x: 895, y: 330, w: 170, h: 60, tone: 'slate' },
              { id: 'db', label: 'SQL / NoSQL', sublabel: 'Sharded + repl', kind: 'sql', x: 1110, y: 145, w: 158, h: 60, tone: 'terracotta' },
              { id: 's3', label: 'Object Store', sublabel: 'Media · 150TB/mo', kind: 'object', x: 1110, y: 250, w: 162, h: 58, tone: 'accent' },
            ],
            edges: [
              { from: 'c', to: 'lb' },
              { from: 'lb', to: 'wa' },
              { from: 'lb', to: 'ra' },
              { from: 'lb', to: 'sa' },
              { from: 'wa', to: 'fo', tone: 'terracotta' },
              { from: 'wa', to: 'db', dashed: true, curve: -36 },
              { from: 'fo', to: 'ug' },
              { from: 'fo', to: 'rc', tone: 'accent' },
              { from: 'fo', to: 'sc', dashed: true },
              { from: 'ra', to: 'tl', tone: 'sage' },
              { from: 'tl', to: 'rc', tone: 'accent' },
              { from: 'tl', to: 'ti', tone: 'sage' },
              { from: 'tl', to: 'ss', label: 'celeb pull', dashed: true, tone: 'accent' },
              { from: 'sa', to: 'ss' },
              { from: 'ss', to: 'sc' },
              { from: 'ti', to: 'db', dashed: true },
              { from: 'fo', to: 's3', dashed: true },
            ],
          },
          strip: [
            { label: 'Celebrity Hybrid', value: 'Don’t fan out mega-accounts; query & merge at read time + reorder @replies.', tone: 'terracotta' },
            { label: 'RAM Pruning', value: 'Keep only a few hundred tweets/home timeline & only users active in past 30 days.', tone: 'accent' },
            { label: 'Cold Rebuild', value: 'Inactive user returns → query User Graph + SQL to rebuild Redis list.', tone: 'sage' },
            { label: 'Search & DB', value: 'Keep Lucene tweets in RAM; 1 mo in Tweet Info; shard/federate SQL & NoSQL.', tone: 'slate' },
          ],
        },
      },
    ],
  },
];
