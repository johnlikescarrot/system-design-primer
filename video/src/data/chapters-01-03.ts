import { ChapterDef } from '../types.ts';

export const CHAPTERS_01_03: ChapterDef[] = [
  // =========================================================================
  // CHAPTER 01 — FOUNDATIONS, STUDY GUIDE & INTERVIEW FRAMEWORK (7 scenes)
  // =========================================================================
  {
    index: 1,
    slug: 'ch01-foundations',
    shortTitle: 'Foundations',
    title: 'Foundations & Interview Framework',
    description: 'Study guide, 4-step interview method, performance vs scalability, latency vs throughput, CAP theorem, consistency, and availability.',
    scenes: [
      {
        id: '01-01',
        label: 'Title',
        narration:
          'Welcome to The System Design Primer, the complete masterclass on designing large-scale distributed systems and excelling in every technical design interview.',
        layout: {
          kind: 'hero',
          eyebrow: 'Complete Visual & Audio Treatise · 10 Chapters · 73 Scenes',
          title: 'The System Design',
          titleItalic: 'Primer',
          subtitle:
            'Learn how to architect any large-scale system from first principles and lead every system design and object-oriented design interview with clarity.',
          tagline: 'CORE PRINCIPLE · EVERYTHING IS A TRADE-OFF',
          ghost: 'SCALE',
          stats: [
            { value: '42', label: 'Core Concepts', detail: 'System Design.apkg deck', tone: 'accent' },
            { value: '08', label: 'Full Architectures', detail: 'AWS · Twitter · Pastebin · +5', tone: 'sage' },
            { value: '06', label: 'OO Design Solutions', detail: 'LRU · HashMap · Chat · +3', tone: 'slate' },
            { value: '23', label: 'Extra Interview Blueprints', detail: '+ 17 real-world systems', tone: 'terracotta' },
          ],
          footerNote: 'Based on johnlikescarrot/system-design-primer (Donne Martin · CC BY 4.0) · Built in TypeScript with OpenDesign HyperFrames',
        },
      },
      {
        id: '01-02',
        label: 'Study Guide',
        narration:
          'You do not need to memorize everything at once. Match your study timeline from short to long, start broad then go deep, and reinforce concepts with the three Anki flashcard decks.',
        layout: {
          kind: 'matrix',
          eyebrow: 'Chapter 01 · Preparation Roadmap',
          title: 'Study Guide & Spaced Repetition',
          subtitle: 'Tailor breadth and depth to your timeline, seniority, target role, and company domain.',
          ghost: 'GUIDE',
          table: {
            headers: ['Preparation Activity', 'Short', 'Medium', 'Long'],
            colWidths: ['58%', '14%', '14%', '14%'],
            highlightCol: 3,
            rows: [
              ['Read core System Design topics for broad mental models', '✓ Yes', '✓ Yes', '✓ Yes'],
              ['Read engineering blogs of your target companies', '✓ Yes', '✓ Yes', '✓ Yes'],
              ['Study a few foundational real-world architectures', '✓ Yes', '✓ Yes', '✓ Yes'],
              ['Master the 4-step interview approach framework', '✓ Yes', '✓ Yes', '✓ Yes'],
              ['Solve System Design interview exercises (8 solutions)', 'Some', 'Many', 'Most'],
              ['Solve Object-Oriented Design exercises (6 solutions)', 'Some', 'Many', 'Most'],
              ['Review 23 additional system design questions', 'Some', 'Many', 'Most'],
            ],
          },
          side: {
            heading: 'Bundled Anki Decks (56 Cards)',
            stats: [
              { value: '42', label: 'System Design', detail: 'Core theory', tone: 'accent' },
              { value: '8', label: 'SD Exercises', detail: 'Case studies', tone: 'sage' },
              { value: '6', label: 'OO Design', detail: 'Class models', tone: 'slate' },
            ],
            bullets: [
              { lead: 'Start with breadth:', text: 'Know how every major building block fits before going deep on a few.' },
              { lead: 'Interview variables:', text: 'Expectations scale with experience, background, level, company, and luck.' },
              { lead: 'Starter resources:', text: 'Harvard scalability lecture plus the four pillars: clones, databases, caches, and asynchronism.' },
              { lead: 'Sister repo:', text: 'Interactive Coding Challenges pairs algorithmic practice with an extra Coding Anki deck.' },
            ],
          },
          callout: {
            label: 'Golden Rule',
            text: 'Every architectural choice trades one property for another — complexity, latency, consistency, availability, or cost.',
            tone: 'accent',
          },
        },
      },
      {
        id: '01-03',
        label: '4-Step Framework',
        narration:
          'Treat every system design interview as an open-ended conversation that you lead. Follow four repeatable steps: scope requirements, sketch the high-level design, detail core components, then scale iteratively.',
        layout: {
          kind: 'timeline',
          eyebrow: 'Chapter 01 · Interview Methodology',
          title: 'How to Approach Any System Design Interview',
          subtitle: 'Never jump straight to the final architecture. Lead the interviewer methodically through four stages.',
          ghost: '4 STEPS',
          steps: [
            {
              num: '01',
              title: 'Scope & Constraints',
              subtitle: 'Clarify & estimate',
              tag: '5 MIN',
              tone: 'accent',
              bullets: [
                'Who uses it and how?',
                'Inputs, outputs, core use cases',
                'Explicitly list out-of-scope items',
                'User count, data size, RPS',
                'Read-to-write ratio & skew',
                'Back-of-the-envelope math',
              ],
            },
            {
              num: '02',
              title: 'High-Level Design',
              subtitle: 'End-to-end skeleton',
              tag: '10 MIN',
              tone: 'slate',
              bullets: [
                'Sketch main boxes & arrows',
                'Client → Web → API → Storage',
                'Trace primary request flows',
                'Keep it simple and working first',
                'Justify every box you draw',
              ],
            },
            {
              num: '03',
              title: 'Core Components',
              subtitle: 'Deep technical dive',
              tag: '15 MIN',
              tone: 'sage',
              bullets: [
                'e.g. MD5 + Base62 URL hashing',
                'Handle hash collisions & retries',
                'SQL vs NoSQL & exact schema',
                'Public REST APIs & internal RPC',
                'Key classes, indices & algorithms',
              ],
            },
            {
              num: '04',
              title: 'Scale the Design',
              subtitle: 'Fix real bottlenecks',
              tag: '15 MIN',
              tone: 'terracotta',
              bullets: [
                'Benchmark & load test first',
                'Profile to locate bottlenecks',
                'Add LB, horizontal scaling, cache',
                'Replicas, federation, sharding',
                'Compare alternatives & trade-offs',
                'Repeat as constraints tighten',
              ],
            },
          ],
          callout: {
            label: 'Back-of-the-Envelope Prep',
            text: 'Keep Powers of Two, Jeff Dean’s Latency Numbers, and 2.5 million seconds per month at your fingertips.',
            formula: '400 RPS ≈ 1B req / mo',
            tone: 'sage',
          },
        },
      },
      {
        id: '01-04',
        label: 'Perf & Latency',
        narration:
          'First, separate core trade-offs. A performance issue slows one user down, while a scalability issue only surfaces under heavy load. Meanwhile, aim for maximal throughput at acceptable latency.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 01 · Fundamental Trade-Offs',
          title: 'Performance vs Scalability · Latency vs Throughput',
          subtitle: 'A service is scalable when added resources increase performance proportionally — serving more or larger units of work.',
          ratio: '42-58',
          bullets: [
            { lead: 'Performance problem:', text: 'Your system is slow even for a single user. Fix algorithms, queries, or I/O.', tone: 'terracotta' },
            { lead: 'Scalability problem:', text: 'Fast for a single user, but degrades under heavy load or larger datasets.', tone: 'accent' },
            { lead: 'Latency:', text: 'The elapsed time to perform one action or produce one result (ms / µs).', tone: 'slate' },
            { lead: 'Throughput:', text: 'The number of actions or results completed per unit of time (RPS / MB/s).', tone: 'sage' },
            { lead: 'Four Harvard pillars:', text: 'Clones (stateless servers), Databases (replication/sharding), Caches (RAM), and Asynchronism (queues).' },
          ],
          callout: {
            label: 'Optimization Target',
            text: 'You cannot minimize latency and maximize throughput blindly — batching boosts throughput while adding latency.',
            tone: 'accent',
          },
          diagram: {
            type: 'custom',
            id: 'perf-scale-quadrant',
            caption: 'Diagnostic matrix: single-user speed vs load scaling & pipe metrics',
          },
        },
      },
      {
        id: '01-05',
        label: 'CAP Theorem',
        narration:
          'In distributed systems, networks inevitably partition, so you must support partition tolerance. The CAP theorem forces a choice between consistency, returning fresh data or an error, and availability, always returning a response.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 01 · Distributed Theory',
          title: 'Availability vs Consistency: The CAP Theorem',
          subtitle: 'When a network partition splits your cluster, every distributed store must choose between CP and AP.',
          ratio: '44-56',
          bullets: [
            { lead: 'Consistency (C):', text: 'Every read receives the most recent write or an error.', tone: 'accent' },
            { lead: 'Availability (A):', text: 'Every request gets a non-error response, without guaranteeing it holds the latest write.', tone: 'sage' },
            { lead: 'Partition Tolerance (P):', text: 'The system continues operating despite arbitrary dropped messages between nodes.', tone: 'accent' },
            { lead: 'Choose CP:', text: 'When atomic reads and writes are required (banking, inventory). Waiting during a partition may time out.', tone: 'slate' },
            { lead: 'Choose AP:', text: 'When uptime beats freshness and eventual consistency works (feeds, DNS, carts). Writes reconcile once healed.', tone: 'sage' },
          ],
          callout: {
            label: 'Why Not CA?',
            text: 'Real networks are never 100% reliable. Partition tolerance is mandatory in any multi-node system.',
            tone: 'terracotta',
          },
          diagram: {
            type: 'custom',
            id: 'cap-triangle',
            caption: 'CAP theorem guarantees during a network partition',
          },
        },
      },
      {
        id: '01-06',
        label: 'Consistency',
        narration:
          'When data has multiple copies, choose how replicas synchronize: weak consistency for real-time audio and video, eventual consistency for high availability like DNS, or strong consistency for transactional databases.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Chapter 01 · Replication Semantics',
          title: 'Consistency Patterns Across Replicas',
          subtitle: 'Three models govern whether a read sees a newly completed write when multiple copies exist.',
          diagram: {
            type: 'custom',
            id: 'consistency-lanes',
            caption: 'Read visibility over time following a write x = v2 across replicated nodes',
          },
          strip: [
            { label: 'Weak · Best Effort', value: 'VoIP, video chat, realtime multiplayer games, Memcached — dropped frames aren’t replayed.', tone: 'terracotta' },
            { label: 'Eventual · Async', value: 'DNS, email, highly available NoSQL — reads converge within milliseconds once replicated.', tone: 'accent' },
            { label: 'Strong · Sync', value: 'RDBMS, distributed file systems — ideal for ACID transactions; higher write latency.', tone: 'sage' },
          ],
        },
      },
      {
        id: '01-07',
        label: 'Availability',
        narration:
          'Finally, high availability relies on failover and replication. Active-passive uses heartbeats and hot or cold standby, while active-active shares traffic. Remember the nines: components in sequence drop uptime, while parallel components multiply it.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 01 · High Availability',
          title: 'Fail-Over Patterns & Availability in Numbers',
          subtitle: 'Measured in "nines" of uptime — watch how serial dependencies erode it and parallel redundancy multiplies it.',
          ratio: '46-54',
          table: {
            headers: ['Window', '99.9% (Three 9s)', '99.99% (Four 9s)'],
            highlightCol: 2,
            compact: true,
            rows: [
              ['Per year', '8h 45m 57s', '52m 35.7s'],
              ['Per month', '43m 49.7s', '4m 23s'],
              ['Per week', '10m 4.8s', '1m 5s'],
              ['Per day', '1m 26.4s', '8.6s'],
            ],
          },
          callout: {
            label: 'Sequence vs Parallel (Foo = Bar = 99.9%)',
            text: 'Serial: A(Foo) × A(Bar) = 99.8% · Parallel: 1 − (1−A)² = 99.9999%',
            formula: '99.8% vs 99.9999%',
            tone: 'sage',
          },
          bullets: [
            { lead: 'Failover downsides:', text: 'Extra hardware & complexity; potential data loss if active dies before replicating.', tone: 'terracotta' },
            { lead: 'Hot vs cold standby:', text: 'Hot standby cuts takeover downtime; cold standby must boot first.' },
          ],
          diagram: {
            type: 'custom',
            id: 'failover-modes',
            caption: 'Active-passive vs active-active failover topologies',
          },
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 02 — EDGE, NETWORKING, LOAD BALANCING & APP LAYER (7 scenes)
  // =========================================================================
  {
    index: 2,
    slug: 'ch02-networking-edge',
    shortTitle: 'Edge & Routing',
    title: 'Edge, Networking & Application Layer',
    description: 'DNS, Push & Pull CDNs, Load Balancers (L4/L7), vertical vs horizontal scaling, reverse proxies, microservices, and service discovery.',
    scenes: [
      {
        id: '02-01',
        label: 'Intro',
        narration:
          'Chapter two traces a request from browser to application tier: DNS, CDNs, load balancers, horizontal scaling, reverse proxies, and microservices.',
        layout: {
          kind: 'chapter',
          number: '02',
          eyebrow: 'Chapter Two · Entry & Compute Tiers',
          title: 'Edge, Networking & Application Layer',
          subtitle: 'How internet-scale architectures resolve, cache, shield, balance, and route millions of concurrent requests.',
          ghost: 'EDGE',
          outline: [
            'Domain Name System (DNS) hierarchy, records & routing',
            'Content Delivery Networks — Push vs Pull CDNs',
            'Load Balancers — Layer 4 vs Layer 7, SSL & HA',
            'Vertical vs Horizontal Scaling & statelessness',
            'Reverse Proxy vs Load Balancer',
            'Application Layer, Microservices & Service Discovery',
          ],
        },
      },
      {
        id: '02-02',
        label: 'DNS',
        narration:
          'DNS translates human domain names into IP addresses through a cached hierarchy governed by time to live. Managed providers like Route 53 and Cloudflare route via weighted round robin, latency, or geolocation.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 02 · Name Resolution',
          title: 'Domain Name System (DNS)',
          subtitle: 'Hierarchical global directory cached by browsers, OS resolvers, and ISPs according to TTL.',
          ratio: '46-54',
          table: {
            headers: ['Record', 'Purpose'],
            compact: true,
            colWidths: ['24%', '76%'],
            rows: [
              ['NS', 'Name server — authoritative DNS servers for domain'],
              ['MX', 'Mail exchange — mail servers accepting email'],
              ['A', 'Address — maps a domain name directly to an IP'],
              ['CNAME', 'Canonical — aliases one name to another or to an A record'],
            ],
          },
          bullets: [
            { lead: 'Routing policies:', text: 'Weighted round robin (maintenance, cluster size, A/B tests), latency-based, and geolocation-based.', tone: 'accent' },
            { lead: 'Trade-offs:', text: 'Adds lookup delay (mitigated by TTL caching); stale entries during propagation.', tone: 'terracotta' },
            { lead: 'Risk:', text: 'Complex management and DDoS vulnerability (e.g. Dyn outage blocking access without raw IPs).', tone: 'terracotta' },
          ],
          diagram: {
            type: 'custom',
            id: 'dns-hierarchy',
            caption: 'Recursive DNS resolution from browser cache to authoritative server',
          },
        },
      },
      {
        id: '02-03',
        label: 'CDN',
        narration:
          'Content delivery networks place static and sometimes dynamic assets close to users, cutting latency and offloading your origin. Push CDNs fit low-traffic stable files, while pull CDNs fit heavy traffic with TTL expiry.',
        layout: {
          kind: 'compare',
          eyebrow: 'Chapter 02 · Global Edge Caching',
          title: 'Content Delivery Network: Push vs Pull',
          subtitle: 'Globally distributed proxy servers (e.g. CloudFront) serve HTML, CSS, JS, photos, and videos from nearby PoPs.',
          columns: [
            {
              eyebrow: 'Proactive Upload',
              title: 'Push CDN',
              subtitle: 'You upload content directly whenever it changes',
              tone: 'slate',
              bullets: [
                { lead: 'Origin pushes:', text: 'Upload only new or modified files; rewrite URLs to point to CDN.' },
                { lead: 'Full control:', text: 'Explicitly configure expiration and update timing.' },
                { lead: 'Traffic vs storage:', text: 'Minimizes origin traffic, but maximizes CDN storage.', tone: 'sage' },
                { lead: 'Best fit:', text: 'Low-traffic sites or assets that rarely change — uploaded once, not re-pulled.' },
              ],
              footer: 'Trade-off: pay for storing rarely requested files',
            },
            {
              eyebrow: 'Lazy Fetch on Miss',
              title: 'Pull CDN',
              subtitle: 'Edge fetches from your origin on the first user request',
              tone: 'accent',
              bullets: [
                { lead: 'Keep on origin:', text: 'Rewrite URLs; first request pays a slower origin fetch miss.' },
                { lead: 'TTL governed:', text: 'Time-to-live controls how long the asset stays cached at the edge.' },
                { lead: 'Traffic vs storage:', text: 'Minimizes CDN storage, keeping only recently requested files.', tone: 'sage' },
                { lead: 'Best fit:', text: 'Heavy-traffic sites — load spreads evenly; beware redundant pulls on expiry.' },
              ],
              footer: 'Trade-off: cold first request + redundant re-pulls',
            },
          ],
          callout: {
            label: 'CDN Disadvantages',
            text: 'Significant bandwidth cost at scale · Stale content if updated before TTL expires · Requires rewriting static asset URLs.',
            tone: 'terracotta',
          },
        },
      },
      {
        id: '02-04',
        label: 'Load Balancer',
        narration:
          'Load balancers spread incoming traffic across healthy servers, terminate SSL, and eliminate single points of failure. Layer four routes fast using IP addresses and ports, while layer seven inspects HTTP headers, URLs, and cookies.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 02 · Traffic Distribution',
          title: 'Load Balancer: L4 vs L7 & High Availability',
          subtitle: 'Hardware appliances or software like HAProxy prevent overload and isolate unhealthy nodes.',
          ratio: '42-58',
          bullets: [
            { lead: 'Core wins:', text: 'Skip unhealthy servers, prevent overload, terminate SSL (no X.509 on every backend), session persistence.', tone: 'sage' },
            { lead: 'HA pairing:', text: 'Run multiple LBs in active-passive or active-active mode — a single LB is a SPOF.', tone: 'accent' },
            { lead: 'Routing policies:', text: 'Random, least loaded, session/cookies, round robin, weighted round robin, L4 or L7.' },
            { lead: 'L4 vs L7:', text: 'L4 is faster/lighter (NAT, no payload peek); L7 terminates traffic to inspect headers, path, and cookies.' },
            { lead: 'Drawbacks:', text: 'Can bottleneck if under-provisioned; adds architectural complexity.', tone: 'terracotta' },
          ],
          diagram: {
            type: 'custom',
            id: 'l4-vs-l7',
            caption: 'Layer 4 transport NAT forwarding vs Layer 7 content-aware routing',
          },
        },
      },
      {
        id: '02-05',
        label: 'Scaling Out',
        narration:
          'Horizontal scaling adds commodity servers instead of buying one larger machine. It is cheaper and more resilient than vertical scaling, provided your servers stay stateless by moving sessions into Redis or a database.',
        layout: {
          kind: 'compare',
          eyebrow: 'Chapter 02 · Compute Capacity',
          title: 'Vertical vs Horizontal Scaling',
          subtitle: 'Scale up (bigger hardware) for early simplicity; scale out (cloned commodity machines) for web scale.',
          columns: [
            {
              eyebrow: 'Scale Up',
              title: 'Vertical Scaling',
              subtitle: 'Add CPU, RAM, or disk to one box',
              tone: 'slate',
              bullets: [
                { lead: 'Simple operations:', text: 'No load balancer, cloning, or distributed state changes.' },
                { lead: 'Hard ceiling:', text: 'Enterprise hardware gets exponentially expensive quickly.', tone: 'terracotta' },
                { lead: 'Single point of failure:', text: 'No built-in redundancy or failover if the host dies.', tone: 'terracotta' },
                { lead: 'Talent:', text: 'Specialized enterprise hardware is harder to staff for.' },
              ],
              footer: 'Best for: early prototypes & 1–1,000 users',
            },
            {
              eyebrow: 'Scale Out',
              title: 'Horizontal Scaling',
              subtitle: 'Add cloned commodity servers behind an LB',
              tone: 'sage',
              bullets: [
                { lead: 'Cost & resilience:', text: 'Cheaper commodity machines with far higher availability.', tone: 'sage' },
                { lead: 'Stateless rule:', text: 'Never store sessions or profile photos on local web server disks!', tone: 'accent' },
                { lead: 'Externalized state:', text: 'Move sessions to centralized Redis, Memcached, SQL, or NoSQL.' },
                { lead: 'Downstream pressure:', text: 'More upstream clones mean far more simultaneous DB & cache connections.', tone: 'terracotta' },
              ],
              footer: 'Best for: high traffic, autoscaling & HA',
            },
          ],
          callout: {
            label: 'Interview Signal',
            text: 'Always state: “To autoscale horizontally, our web servers must be completely stateless — sessions live in Redis or a DB.”',
            tone: 'accent',
          },
        },
      },
      {
        id: '02-06',
        label: 'Reverse Proxy',
        narration:
          'A reverse proxy hides internal services behind one public address. Unlike a load balancer for multiple servers, it adds security, compression, caching, and static serving even for one.',
        layout: {
          kind: 'split',
          eyebrow: 'Chapter 02 · Web Server Tier',
          title: 'Reverse Proxy vs Load Balancer',
          subtitle: 'Tools like NGINX and HAProxy routinely act as both a Layer 7 reverse proxy and a load balancer.',
          ratio: '46-54',
          bullets: [
            { lead: 'Security shield:', text: 'Hide backend topology/IPs, blacklist bad IPs, cap connections per client.', tone: 'sage' },
            { lead: 'Flexibility:', text: 'Clients see only the proxy IP — swap or resize backends invisibly.' },
            { lead: 'SSL termination:', text: 'Decrypt inbound TLS once at the proxy; centralize X.509 certs.' },
            { lead: 'Compression & cache:', text: 'Gzip/compress responses and serve cached replies directly.' },
            { lead: 'Static content:', text: 'Serve HTML, CSS, JS, images, and videos without touching app code.' },
            { lead: 'When to pick which:', text: 'Reverse proxy helps even with 1 server; LB targets multiple identical backends.', tone: 'accent' },
          ],
          diagram: {
            type: 'graph',
            viewBox: [740, 440],
            caption: 'Reverse proxy shielding internal services behind a unified public endpoint',
            groups: [{ label: 'Private Network (Hidden IPs)', x: 430, y: 36, w: 280, h: 368, dashed: true, tone: 'slate' }],
            nodes: [
              { id: 'c1', label: 'Client A', kind: 'client', x: 96, y: 145, w: 132, h: 58 },
              { id: 'c2', label: 'Client B', kind: 'client', x: 96, y: 295, w: 132, h: 58 },
              { id: 'rp', label: 'Reverse Proxy', sublabel: 'NGINX / HAProxy\nTLS · Cache · Gzip', kind: 'web', x: 295, y: 220, w: 175, h: 108, tone: 'accent' },
              { id: 's1', label: 'Web / App 1', sublabel: '10.0.1.11', kind: 'app', x: 570, y: 110, w: 190, h: 64, tone: 'sage' },
              { id: 's2', label: 'Web / App 2', sublabel: '10.0.1.12', kind: 'app', x: 570, y: 220, w: 190, h: 64, tone: 'sage' },
              { id: 'st', label: 'Static Assets', sublabel: 'HTML / CSS / JS', kind: 'object', x: 570, y: 330, w: 190, h: 64, tone: 'slate' },
            ],
            edges: [
              { from: 'c1', to: 'rp', label: 'HTTPS' },
              { from: 'c2', to: 'rp', label: 'HTTPS' },
              { from: 'rp', to: 's1', tone: 'sage' },
              { from: 'rp', to: 's2', tone: 'sage' },
              { from: 'rp', to: 'st', dashed: true, tone: 'slate' },
            ],
          },
        },
      },
      {
        id: '02-07',
        label: 'App Layer',
        narration:
          'Separating the web tier from the application layer lets each scale independently. Microservices break systems into small deployable units like feed and search, while Consul, Etcd, or Zookeeper handle service discovery and health checks.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Chapter 02 · Platform Tier',
          title: 'Application Layer, Microservices & Service Discovery',
          subtitle: 'Guided by the Single Responsibility Principle — small autonomous teams scale services independently.',
          diagram: {
            type: 'graph',
            viewBox: [1180, 440],
            caption: 'Decoupled web tier, domain microservices (Pinterest example), async workers & service registry',
            groups: [
              { label: 'Web Tier', x: 220, y: 50, w: 195, h: 330, dashed: true, tone: 'slate' },
              { label: 'Application / Microservices Tier', x: 470, y: 34, w: 430, h: 368, dashed: true, tone: 'accent' },
            ],
            nodes: [
              { id: 'lb', label: 'Load Balancer', kind: 'lb', x: 100, y: 215, w: 160, h: 72, tone: 'accent' },
              { id: 'w1', label: 'Web Server 1', sublabel: 'Reverse proxy', kind: 'web', x: 318, y: 150, w: 160, h: 66, tone: 'slate' },
              { id: 'w2', label: 'Web Server 2', sublabel: 'Reverse proxy', kind: 'web', x: 318, y: 280, w: 160, h: 66, tone: 'slate' },
              { id: 'm1', label: 'User Profile', kind: 'service', x: 580, y: 105, w: 175, h: 58, tone: 'sage' },
              { id: 'm2', label: 'Follower Svc', kind: 'service', x: 785, y: 105, w: 175, h: 58, tone: 'sage' },
              { id: 'm3', label: 'Feed Service', kind: 'service', x: 580, y: 195, w: 175, h: 58, tone: 'sage' },
              { id: 'm4', label: 'Search Svc', kind: 'service', x: 785, y: 195, w: 175, h: 58, tone: 'sage' },
              { id: 'm5', label: 'Photo Upload', kind: 'service', x: 580, y: 285, w: 175, h: 58, tone: 'sage' },
              { id: 'wk', label: 'Async Workers', sublabel: 'Background jobs', kind: 'worker', x: 785, y: 285, w: 175, h: 58, tone: 'accent' },
              { id: 'sd', label: 'Service Discovery', sublabel: 'Consul · Etcd · ZK\nIPs + HTTP Health + KV', kind: 'dns', x: 1055, y: 215, w: 205, h: 108, tone: 'terracotta' },
            ],
            edges: [
              { from: 'lb', to: 'w1' },
              { from: 'lb', to: 'w2' },
              { from: 'w1', to: 'm1' },
              { from: 'w1', to: 'm3' },
              { from: 'w2', to: 'm3' },
              { from: 'w2', to: 'm5' },
              { from: 'm5', to: 'wk', label: 'queue', dashed: true, tone: 'accent' },
              { from: 'm2', to: 'sd', label: 'register', dashed: true, tone: 'terracotta' },
              { from: 'm4', to: 'sd', label: 'lookup', dashed: true, tone: 'terracotta' },
            ],
          },
          strip: [
            { label: 'Independent Scaling', value: 'Add Read/Write API servers without scaling web servers.', tone: 'accent' },
            { label: 'Service Discovery', value: 'Consul, Etcd & Zookeeper track names, IPs, ports & HTTP health checks.', tone: 'sage' },
            { label: 'Built-in KV Store', value: 'Consul and Etcd also store shared config & coordination metadata.', tone: 'slate' },
            { label: 'Trade-Off', value: 'Adds operational, deployment, and distributed-debugging complexity vs monolith.', tone: 'terracotta' },
          ],
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 03 — DATABASES: RDBMS, SCALING SQL & NOSQL (8 scenes)
  // =========================================================================
  {
    index: 3,
    slug: 'ch03-databases',
    shortTitle: 'Databases',
    title: 'Databases: SQL, Scaling & NoSQL',
    description: 'ACID properties, master-slave & master-master replication, federation, sharding, denormalization, SQL tuning, BASE, four NoSQL models, and SQL vs NoSQL.',
    scenes: [
      {
        id: '03-01',
        label: 'Intro',
        narration:
          'Chapter three covers persistence: ACID relational databases, six SQL scaling patterns, BASE semantics, four NoSQL families, and choosing the right store.',
        layout: {
          kind: 'chapter',
          number: '03',
          eyebrow: 'Chapter Three · Persistence & Storage',
          title: 'Databases: SQL, Scaling & NoSQL',
          subtitle: 'Every scalable architecture eventually bottlenecks at storage. Master every lever to scale reads, writes, and schema flexibility.',
          ghost: 'DATA',
          outline: [
            'RDBMS & ACID transactional guarantees',
            'Replication: Master-Slave vs Master-Master',
            'Federation (functional) & Sharding (horizontal)',
            'Denormalization & practical SQL tuning',
            'NoSQL & BASE guarantees',
            'The four NoSQL models & SQL vs NoSQL decision matrix',
          ],
        },
      },
      {
        id: '03-02',
        label: 'RDBMS & ACID',
        narration:
          'Relational databases store structured tables with ACID transactions: atomicity, consistency, isolation, and durability. Scale them with replication, federation, sharding, denormalization, and SQL tuning.',
        layout: {
          kind: 'timeline',
          eyebrow: 'Chapter 03 · Relational Databases',
          title: 'RDBMS & ACID Transactions',
          subtitle: 'Strong transactional guarantees — paired with six classic patterns to scale past a single SQL server.',
          ghost: 'ACID',
          steps: [
            { num: 'A', title: 'Atomicity', subtitle: 'All or nothing', tone: 'accent', bullets: ['Every statement in a transaction succeeds together, or all roll back.', 'Prevents half-completed transfers.'] },
            { num: 'C', title: 'Consistency', subtitle: 'Valid state → valid state', tone: 'slate', bullets: ['Enforces constraints, types, foreign keys, and invariants.', 'Never leaves corrupted schema state.'] },
            { num: 'I', title: 'Isolation', subtitle: 'Concurrent ≡ serial', tone: 'sage', bullets: ['Concurrent transactions yield the same result as serial execution.', 'Prevents dirty reads & races.'] },
            { num: 'D', title: 'Durability', subtitle: 'Committed stays committed', tone: 'terracotta', bullets: ['Once committed, data survives power loss or crashes.', 'Backed by write-ahead logs on disk.'] },
          ],
          callout: {
            label: '6 Techniques to Scale an RDBMS',
            text: '1. Master-Slave Replication · 2. Master-Master Replication · 3. Federation · 4. Sharding · 5. Denormalization · 6. SQL Tuning',
            tone: 'accent',
          },
        },
      },
      {
        id: '03-03',
        label: 'Replication',
        narration:
          'Master-slave replication writes to one master and reads from replicas, promoting on failure. Master-master accepts writes on both, adding conflict resolution, sync latency, or looser consistency.',
        layout: {
          kind: 'compare',
          eyebrow: 'Chapter 03 · Scaling SQL (1 & 2 of 6)',
          title: 'Master-Slave vs Master-Master Replication',
          subtitle: 'Duplicate data across servers to boost read throughput and survive hardware loss.',
          columns: [
            {
              eyebrow: 'Single Writer · Many Readers',
              title: 'Master-Slave Replication',
              tone: 'slate',
              diagram: {
                type: 'graph',
                viewBox: [500, 190],
                nodes: [
                  { id: 'm', label: 'Master', sublabel: 'R / W', kind: 'sql', x: 110, y: 95, w: 140, h: 64, tone: 'accent' },
                  { id: 's1', label: 'Slave 1', sublabel: 'Read only', kind: 'sql', x: 365, y: 45, w: 145, h: 52, tone: 'sage' },
                  { id: 's2', label: 'Slave 2', sublabel: 'Read only', kind: 'sql', x: 365, y: 105, w: 145, h: 52, tone: 'sage' },
                  { id: 's3', label: 'Slave 3', sublabel: 'Tree replica', kind: 'sql', x: 365, y: 160, w: 145, h: 46, tone: 'sage' },
                ],
                edges: [
                  { from: 'm', to: 's1', label: 'replicate' },
                  { from: 'm', to: 's2' },
                  { from: 'm', to: 's3' },
                ],
              },
              bullets: [
                { lead: 'Read-only survival:', text: 'If master fails, reads continue until a slave is promoted or replaced.' },
                { lead: 'Tree fan-out:', text: 'Slaves can replicate further to downstream slaves.' },
                { lead: 'Con:', text: 'Requires extra logic to safely promote a slave to master.', tone: 'terracotta' },
              ],
            },
            {
              eyebrow: 'Dual Writers · High Write HA',
              title: 'Master-Master Replication',
              tone: 'accent',
              diagram: {
                type: 'graph',
                viewBox: [500, 190],
                nodes: [
                  { id: 'm1', label: 'Master A', sublabel: 'R / W', kind: 'sql', x: 120, y: 95, w: 150, h: 70, tone: 'accent' },
                  { id: 'm2', label: 'Master B', sublabel: 'R / W', kind: 'sql', x: 380, y: 95, w: 150, h: 70, tone: 'accent' },
                ],
                edges: [{ from: 'm1', to: 'm2', label: 'sync / coordinate', bidirectional: true, tone: 'terracotta' }],
              },
              bullets: [
                { lead: 'Full survival:', text: 'If one master fails, both reads AND writes keep running.' },
                { lead: 'Routing needed:', text: 'LB or app logic must decide which master receives each write.' },
                { lead: 'Con:', text: 'Loosely consistent (violates ACID) or slow sync writes; conflict resolution grows harder.', tone: 'terracotta' },
              ],
            },
          ],
          callout: {
            label: 'Shared Replication Downsides',
            text: 'Data loss if master dies pre-sync · Heavy writes bog down read replicas · More slaves = more lag · Some replicas replay writes single-threaded.',
            tone: 'terracotta',
          },
        },
      },
      {
        id: '03-04',
        label: 'Fed & Shard',
        narration:
          'Federation splits databases by function like users and products. Sharding splits one table across machines, shrinking indices for parallel writes, but adds hot shards and cross-shard joins.',
        layout: {
          kind: 'compare',
          eyebrow: 'Chapter 03 · Scaling SQL (3 & 4 of 6)',
          title: 'Federation & Sharding',
          subtitle: 'When one write master can no longer keep up, partition data across independent databases.',
          columns: [
            {
              eyebrow: 'Functional Partitioning',
              title: 'Federation',
              tone: 'sage',
              diagram: {
                type: 'graph',
                viewBox: [500, 185],
                nodes: [
                  { id: 'f', label: 'Forums DB', kind: 'sql', x: 92, y: 95, w: 138, h: 66, tone: 'sage' },
                  { id: 'u', label: 'Users DB', kind: 'sql', x: 250, y: 95, w: 138, h: 66, tone: 'accent' },
                  { id: 'p', label: 'Products DB', kind: 'sql', x: 408, y: 95, w: 142, h: 66, tone: 'slate' },
                ],
                edges: [],
              },
              bullets: [
                { lead: 'Benefits:', text: 'Less R/W traffic per DB, less replication lag, better RAM cache locality, parallel writes.', tone: 'sage' },
                { lead: 'Limit:', text: 'Ineffective if one single table or function is already massive.', tone: 'terracotta' },
                { lead: 'Joins & routing:', text: 'App must route queries; cross-DB joins need slow server links.' },
              ],
            },
            {
              eyebrow: 'Horizontal Partitioning',
              title: 'Sharding',
              tone: 'accent',
              diagram: {
                type: 'graph',
                viewBox: [500, 185],
                nodes: [
                  { id: 's1', label: 'Users A–I', sublabel: 'Shard 1', kind: 'sql', x: 92, y: 95, w: 136, h: 66, tone: 'accent' },
                  { id: 's2', label: 'Users J–R', sublabel: 'Shard 2', kind: 'sql', x: 250, y: 95, w: 136, h: 66, tone: 'accent' },
                  { id: 's3', label: 'Users S–Z', sublabel: 'Shard 3', kind: 'sql', x: 408, y: 95, w: 136, h: 66, tone: 'accent' },
                ],
                edges: [],
              },
              bullets: [
                { lead: 'Keys:', text: 'Shard by last-name initial, geography, or user_id hash. Smaller B-tree indices!' },
                { lead: 'Fault isolation:', text: 'One shard down leaves others up (still replicate each shard!).', tone: 'sage' },
                { lead: 'Hot spots & rebalance:', text: 'Power users skew shards; consistent hashing minimizes moved data.', tone: 'terracotta' },
              ],
            },
          ],
          callout: {
            label: 'Shared Cost',
            text: 'Both federation and sharding add hardware, routing logic in application code, and make distributed JOINs and transactions complex.',
            tone: 'slate',
          },
        },
      },
      {
        id: '03-05',
        label: 'SQL Tuning',
        narration:
          'Denormalization duplicates data to avoid joins on heavy reads. Pair it with SQL tuning: profile the slow query log, tighten column types, add B-tree indices, and partition hot tables.',
        layout: {
          kind: 'compare',
          eyebrow: 'Chapter 03 · Scaling SQL (5 & 6 of 6)',
          title: 'Denormalization & SQL Tuning',
          subtitle: 'Squeeze 10× more performance out of SQL before introducing distributed sharding complexity.',
          columns: [
            {
              eyebrow: 'Trade Write Cost for Read Speed',
              title: 'Denormalization',
              tone: 'accent',
              bullets: [
                { lead: 'Why:', text: 'Reads often outnumber writes 100:1 or 1000:1; joins hit disk heavily.' },
                { lead: 'Materialized views:', text: 'PostgreSQL and Oracle can manage redundant pre-joined copies automatically.' },
                { lead: 'Distributed fit:', text: 'Avoids costly joins across federated or sharded databases.' },
                { lead: 'Con — duplicated data:', text: 'Sync constraints add complexity; heavy write workloads may get slower.', tone: 'terracotta' },
              ],
              footer: 'Benchmark with ab · Profile with slow query log',
            },
            {
              eyebrow: 'Tighten Schema & Indices',
              title: 'SQL Tuning Checklist',
              tone: 'sage',
              bullets: [
                { lead: 'CHAR vs VARCHAR:', text: 'CHAR gives fast random access for fixed-length; VARCHAR(255) uses 1 length byte.' },
                { lead: 'Exact types:', text: 'TEXT for blogs (pointer on disk); INT up to 2³² (4B); DECIMAL for currency (no float error).' },
                { lead: 'No large BLOBs:', text: 'Store files in S3 / object storage and save only the path.' },
                { lead: 'NOT NULL:', text: 'Set where applicable to speed up index/search scans.' },
                { lead: 'B-tree indices:', text: 'Index SELECT/GROUP/ORDER/JOIN (O(log n)); slower writes; disable during bulk loads.' },
                { lead: 'Partition & cache:', text: 'Split hot columns/rows; beware MySQL query cache lock contention.' },
              ],
            },
          ],
        },
      },
      {
        id: '03-06',
        label: 'NoSQL & BASE',
        narration:
          'NoSQL denormalizes data and joins in application code. Most follow BASE: basically available, soft state, and eventual consistency, trading strict consistency for availability and scale.',
        layout: {
          kind: 'timeline',
          eyebrow: 'Chapter 03 · Non-Relational Storage',
          title: 'NoSQL & BASE Properties',
          subtitle: 'Compared to ACID under the CAP theorem, BASE trades immediate consistency for massive availability and throughput.',
          ghost: 'BASE',
          steps: [
            { num: 'BA', title: 'Basically Available', subtitle: 'Always responsive', tone: 'sage', bullets: ['System guarantees availability on requests.', 'Matches AP side of CAP theorem.', 'Continues serving even during node failures or partitions.'] },
            { num: 'S', title: 'Soft State', subtitle: 'State can evolve', tone: 'accent', bullets: ['System state may change over time even without new input.', 'Driven by background replication and eventual convergence.'] },
            { num: 'E', title: 'Eventual Consistency', subtitle: 'Converges over time', tone: 'slate', bullets: ['Becomes consistent once updates stop arriving.', 'Joins happen in application code; data is denormalized.'] },
          ],
          callout: {
            label: 'Four NoSQL Abstractions',
            text: 'Key-Value Store (hash table) · Document Store (JSON/XML) · Wide-Column Store (nested map) · Graph Database (nodes & arcs)',
            tone: 'accent',
          },
        },
      },
      {
        id: '03-07',
        label: '4 NoSQL Models',
        narration:
          'Match four NoSQL models to your data: key-value acts like a hash table, document stores JSON, wide-column holds sparse nested maps, and graphs model rich relationships.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Chapter 03 · NoSQL Taxonomy',
          title: 'The Four NoSQL Data Models',
          subtitle: 'Know the abstraction, ordering behavior, and signature production systems for each family.',
          cols: 2,
          cards: [
            {
              index: 'MODEL 01 · O(1) HASH TABLE',
              category: 'Redis · Memcached',
              title: 'Key-Value Store',
              tone: 'accent',
              summary: 'O(1) reads and writes backed by RAM or SSD. Can keep keys in lexicographic order for range scans and attach value metadata. Foundation for caches and higher-level stores; shifts extra logic to app code.',
              tags: ['Abstraction: hash table', 'Simple / fast-changing data', 'In-memory cache'],
            },
            {
              index: 'MODEL 02 · KV + DOCUMENTS',
              category: 'MongoDB · CouchDB · DynamoDB',
              title: 'Document Store',
              tone: 'slate',
              summary: 'Stores self-contained JSON, XML, or binary documents in collections or tags. Documents in the same collection can have completely different fields. Supports querying internal fields; some offer SQL-like APIs.',
              tags: ['Flexible schema', 'DynamoDB: KV + Doc', 'Occasionally changing data'],
            },
            {
              index: 'MODEL 03 · NESTED MAP',
              category: 'Bigtable · HBase · Cassandra',
              title: 'Wide-Column Store',
              tone: 'sage',
              summary: 'ColumnFamily<RowKey, Columns<ColKey, Value, Timestamp>>. Group columns into families; fetch columns independently by row key with timestamps for versioning & conflict resolution. Lexicographic range queries.',
              tags: ['High availability', 'Massive TB/PB datasets', 'Google Bigtable origin'],
            },
            {
              index: 'MODEL 04 · NODES & ARCS',
              category: 'Neo4j · FlockDB',
              title: 'Graph Database',
              tone: 'terracotta',
              summary: 'Each node is a record and each arc is a relationship. Excels at deeply connected many-to-many data like social networks. Newer ecosystem with fewer tools; often queried via REST APIs.',
              tags: ['Complex relationships', 'Social networks', 'Many-to-many traversal'],
            },
          ],
        },
      },
      {
        id: '03-08',
        label: 'SQL vs NoSQL',
        narration:
          'Pick SQL for structured schemas, complex joins, and ACID. Pick NoSQL for semi-structured data, rapid prototyping, or extreme scale like clickstreams, leaderboards, carts, and lookups.',
        layout: {
          kind: 'matrix',
          eyebrow: 'Chapter 03 · Decision Framework',
          title: 'SQL vs NoSQL: When to Choose Which',
          subtitle: 'Most production architectures are polyglot — pairing SQL for core relational records with NoSQL for high-volume workloads.',
          table: {
            headers: ['Dimension', 'SQL (RDBMS)', 'NoSQL'],
            colWidths: ['24%', '38%', '38%'],
            rows: [
              ['Data shape', 'Structured, relational data', 'Semi-structured or non-relational'],
              ['Schema', 'Strict, predefined schema', 'Dynamic or flexible schema'],
              ['Joins', 'Native complex JOINs', 'No complex joins (done in app code)'],
              ['Transactions', 'Full ACID guarantees', 'BASE / eventual consistency (typical)'],
              ['Scale & IOPS', 'Clear patterns up to TB (sharding)', 'Built for many TB / PB & very high IOPS'],
              ['Ecosystem', 'Mature devs, tooling, index lookups', 'Specialized engines per access pattern'],
            ],
          },
          side: {
            heading: '5 Ideal NoSQL Workloads',
            bullets: [
              { lead: '1. Clickstreams & logs:', text: 'Rapid, append-heavy ingest at high throughput.', tone: 'accent' },
              { lead: '2. Leaderboards:', text: 'Fast scoring and ranked updates.', tone: 'sage' },
              { lead: '3. Shopping carts:', text: 'Temporary, flexible session-like state.', tone: 'slate' },
              { lead: '4. Hot tables:', text: 'Frequently accessed data needing low-latency IOPS.', tone: 'accent' },
              { lead: '5. Metadata & lookups:', text: 'Simple key-to-blob or lookup records.', tone: 'sage' },
            ],
          },
        },
      },
    ],
  },
];
