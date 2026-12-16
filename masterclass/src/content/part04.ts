import type { Part } from './types.js';

export const part04: Part = {
  part: 4,
  slug: 'dns-cdns-load-balancers-and-edge',
  title: 'DNS, CDNs, Load Balancers & the Edge',
  subtitle: 'How requests find their way to your system — and how you keep them fast from the first hop.',
  file: 'part04-dns-cdns-load-balancers-and-edge',
  scenes: [
    {
      id: 'p4-01-chapter',
      kind: 'chapter',
      chapterNo: '04',
      chapter: 'Part 04 · Edge',
      title: 'DNS, CDNs, Load Balancers & Proxies',
      deck: 'Move work closer to users and distribute traffic without hiding failure.',
      narration: [
        'Part four covers everything between the user and your application servers: DNS, content delivery networks, load balancers, and reverse proxies.',
        'These are the components that make a system feel fast from the first hop — and the ones interviewers expect you to place correctly on the diagram.',
      ],
    },
    {
      id: 'p4-02-dns',
      chapter: 'Part 04 · Edge',
      title: 'Domain name system',
      deck: 'A hierarchical, cached, globally distributed phone book.',
      narration: [
        'A domain name system translates a domain name like www.example.com into an IP address.',
        'DNS is hierarchical, with a few authoritative servers at the top level. Your router or ISP provides information about which DNS servers to contact. Lower-level DNS servers cache mappings, which can become stale due to propagation delays.',
        'DNS results can also be cached by your browser or operating system for a period determined by the time to live, or TTL.',
        'The four record types you should recognize: NS specifies the name servers, MX specifies mail servers, an A record points a name to an IP address, and CNAME points a name to another name.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'NS — name server for the domain', sub: 'Who is authoritative.' },
          { text: 'MX — mail exchange servers', sub: 'Where email is accepted.' },
          { text: 'A — name to IP address', sub: 'The address lookup.' },
          { text: 'CNAME — name to another name', sub: 'example.com → www.example.com.' },
        ],
        diagram: {
          kind: 'flow',
          direction: 'v',
          nodes: [
            { label: 'Resolver', sub: 'ISP or public DNS', tone: 'amber' },
            { label: 'Root servers', sub: '.', tone: 'ice' },
            { label: 'TLD servers', sub: '.com', tone: 'ice' },
            { label: 'Authoritative NS', sub: 'example.com', tone: 'mint' },
          ],
        },
        note: 'Every level caches results for its TTL.',
      },
    },
    {
      id: 'p4-03-dns-routing',
      chapter: 'Part 04 · Edge',
      title: 'DNS as traffic routing',
      deck: 'Managed DNS can steer traffic by weight, latency, and geography.',
      narration: [
        'Managed DNS services like Cloudflare and Route 53 can do more than resolve names — they can route traffic.',
        'Weighted round robin lets you prevent traffic from going to servers under maintenance, balance between varying cluster sizes, and run A/B tests.',
        'Latency-based routing sends users to the region with the lowest latency. Geolocation-based routing picks a region by where the user is.',
        'DNS also has drawbacks: lookups add delay, DNS server management is complex and partly controlled by others, and DNS itself has been a target of distributed denial of service attacks.',
      ],
      visual: {
        kind: 'cards',
        cols: 3,
        cards: [
          { tag: 'WEIGHTED', title: 'Weighted round robin', body: 'Drain a server for maintenance, balance uneven clusters, run A/B tests.', tone: 'amber' },
          { tag: 'LATENCY', title: 'Latency-based', body: 'Route each user to the region that answers fastest.', tone: 'ice' },
          { tag: 'GEO', title: 'Geolocation-based', body: 'Route by the user’s location for data residency or content.', tone: 'mint' },
        ],
        note: 'DNS caching limits how fast you can shift traffic: respect TTLs when planning failover.',
      },
    },
    {
      id: 'p4-04-cdn',
      chapter: 'Part 04 · Edge',
      title: 'Content delivery network',
      deck: 'Proxy servers all over the world, serving content close to the user.',
      narration: [
        'A content delivery network is a globally distributed network of proxy servers that serves content from locations closer to the user. Static files such as HTML, CSS, JavaScript, photos, and videos are usually served from a CDN, and some CDNs support dynamic content too.',
        'CDNs improve performance in two ways: users receive content from data centers close to them, and your servers do not have to serve requests that the CDN fulfills.',
        'Push CDNs receive new content whenever changes occur on your server. You take responsibility for uploading content directly to the CDN, which minimizes traffic but maximizes storage.',
        'Pull CDNs grab new content from your server when the first user requests it. A TTL decides how long it is cached. Pull CDNs minimize CDN storage but can create redundant traffic when files expire before they change.',
      ],
      visual: {
        kind: 'table',
        columns: ['', 'Push CDN', 'Pull CDN'],
        colWeights: [1.1, 2.4, 2.4],
        rows: [
          ['Who uploads', 'You upload on every change', 'CDN pulls on first request'],
          ['Storage', 'Maximized on the CDN', 'Minimized; only recent content'],
          ['Traffic', 'Minimized; upload only on change', 'Redundant pulls when TTL expires'],
          ['Best for', 'Low traffic, rarely updated content', 'Heavy traffic, frequently changing content'],
        ],
        note: 'CDN drawbacks: cost scales with traffic, content can be stale until TTL expires, and static URLs change.',
      },
    },
    {
      id: 'p4-05-load-balancer',
      chapter: 'Part 04 · Edge',
      title: 'Load balancer',
      deck: 'Distribute requests, remove unhealthy servers, and eliminate a single point of failure.',
      narration: [
        'Load balancers distribute incoming client requests to computing resources such as application servers and databases, and return the response from the resource to the appropriate client.',
        'They prevent requests from going to unhealthy servers, prevent overloading resources, and help eliminate a single point of failure.',
        'Extra benefits: SSL termination, so backend servers do not have to perform expensive decryption, and session persistence, issuing cookies to route a specific client to the same instance.',
        'They can route by random choice, least loaded, session or cookie, round robin, weighted round robin, or by layer four or layer seven information.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'Health checks remove unhealthy servers', sub: 'Traffic only reaches healthy instances.' },
          { text: 'SSL termination offloads TLS', sub: 'No X.509 certificates on every backend.' },
          { text: 'Session persistence via cookies', sub: 'A workaround when apps are not stateless.' },
          { text: 'Routing strategies matter', sub: 'Round robin, least loaded, weighted, layer 4 or 7.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Clients', tone: 'neutral' },
            { label: 'Load balancer', tone: 'amber' },
            { label: 'App servers', tone: 'ice' },
          ],
        },
        note: 'Run multiple load balancers in active-passive or active-active mode — a single load balancer is a single point of failure.',
      },
    },
    {
      id: 'p4-06-l4-l7',
      chapter: 'Part 04 · Edge',
      title: 'Layer 4 vs layer 7 load balancing',
      deck: 'Route packets or route requests.',
      narration: [
        'Layer 4 load balancers look at information at the transport layer to decide how to distribute requests. Generally this involves the source and destination IP addresses and ports in the header, but not the contents of the packet. They forward network packets to and from the upstream server using network address translation, or NAT.',
        'Layer 7 load balancers look at the application layer. That can involve the contents of the header, the message, and cookies.',
        'A layer 7 load balancer terminates network traffic, reads the message, makes a load-balancing decision, then opens a connection to the selected server.',
        'For example, a layer 7 load balancer can direct video traffic to servers that host videos, while directing more sensitive billing traffic to security-hardened servers. Layer 4 needs less time and computing resources, though the performance gap can be small on modern hardware.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'Layer 4 (transport)',
          tone: 'ice',
          items: [
            { text: 'Looks at IP addresses and ports', sub: 'Not the contents of the packet.' },
            { text: 'Forwards packets with NAT', sub: 'Faster, less CPU per connection.' },
            { text: 'Cannot route by URL or cookie', sub: 'But great for raw throughput.' },
          ],
        },
        right: {
          title: 'Layer 7 (application)',
          tone: 'amber',
          items: [
            { text: 'Reads headers, cookies, and URLs', sub: 'Routes video vs billing vs API.' },
            { text: 'Terminates and re-opens connections', sub: 'More flexible policy at the edge.' },
            { text: 'Higher cost per request', sub: 'Usually worth it for smart routing.' },
          ],
        },
        verdict: 'AT the cost of flexibility, layer 4 requires less time and computing resources than layer 7.',
      },
    },
    {
      id: 'p4-07-reverse-proxy',
      chapter: 'Part 04 · Edge',
      title: 'Reverse proxy (web server)',
      deck: 'One front door that centralizes internal services.',
      narration: [
        'A reverse proxy is a web server that centralizes internal services and provides unified interfaces to the public. Requests from clients are forwarded to a server that can fulfill them, and the reverse proxy returns the response.',
        'Benefits include increased security, because backend servers are hidden; increased scalability and flexibility, because clients only see the proxy IP; and SSL termination.',
        'A reverse proxy can also compress responses, cache responses, and serve static content such as HTML, CSS, JavaScript, photos, and videos directly.',
        'Load balancer or reverse proxy? A load balancer is useful when you have multiple servers serving the same function. A reverse proxy is useful even with one server. NGINX and HAProxy can do both.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'Reverse proxy',
          tone: 'ice',
          items: [
            { text: 'Unified front door for internal services', sub: 'Useful even with a single web server.' },
            { text: 'TLS termination, compression, caching', sub: 'Static content served directly.' },
            { text: 'Hides backend topology', sub: 'Security and flexibility at the edge.' },
          ],
        },
        right: {
          title: 'Load balancer',
          tone: 'amber',
          items: [
            { text: 'Spreads traffic across many servers', sub: 'Useful when servers share a function.' },
            { text: 'Health checks and failover', sub: 'Removes unhealthy backends.' },
            { text: 'A single LB is a single point of failure', sub: 'Run them in active-passive or active-active.' },
          ],
        },
        verdict: 'NGINX and HAProxy support both layer 7 reverse proxying and load balancing.',
      },
    },
    {
      id: 'p4-08-recursion-dns',
      chapter: 'Part 04 · Edge',
      title: 'Putting the edge together',
      deck: 'Follow one request from a user’s browser into your system.',
      narration: [
        'Let us trace one request end to end. The browser resolves the domain through DNS, which returns an address — often the CDN or the edge load balancer.',
        'Static assets are served by the CDN from a nearby point of presence. Dynamic requests pass through the edge, which terminates TLS and routes by path at layer 7.',
        'The reverse proxy forwards to a pool of stateless application servers chosen by the load balancer, which checks health and applies session persistence when needed.',
        'Behind the application servers sit caches, databases, and queues. Each hop adds latency, so keep the sequence short and place caches as close to users as you can.',
      ],
      visual: {
        kind: 'arch',
        tiers: [
          { label: 'USER', tone: 'neutral', nodes: [{ label: 'Browser', tone: 'neutral' }] },
          { label: 'NAME → EDGE', tone: 'amber', nodes: [{ label: 'DNS', sub: 'TTL, geo', tone: 'amber' }, { label: 'CDN PoP', sub: 'static + cache', tone: 'amber' }] },
          { label: 'ROUTE', tone: 'ice', nodes: [{ label: 'L7 proxy', sub: 'TLS, path routing', tone: 'ice' }, { label: 'Load balancer', sub: 'health, affinity', tone: 'ice' }] },
          { label: 'SERVE', tone: 'mint', nodes: [{ label: 'App servers', sub: 'stateless', tone: 'mint' }, { label: 'Cache', sub: 'hot reads', tone: 'mint' }, { label: 'Database', sub: 'source of truth', tone: 'mint' }] },
        ],
        note: 'Each hop adds latency — keep the sequence short, and cache as close to the user as possible.',
      },
    },
    {
      id: 'p4-09-recap',
      chapter: 'Part 04 · Edge',
      title: 'Recap: the edge is a latency budget',
      deck: 'DNS, CDN, load balancer, reverse proxy — four tools, four jobs.',
      narration: [
        'To recap: DNS resolves names and can steer traffic by weight, latency, or geography, but caching limits how fast you can shift it.',
        'CDNs move static and cacheable content close to users; choose push for rarely changing content and pull for heavy, dynamic traffic.',
        'Load balancers distribute traffic and remove unhealthy servers; layer 4 is lean, layer 7 is smart. Reverse proxies centralize security, TLS, compression, and caching.',
        'Next, we open the box behind the load balancer: the application layer, databases, and how data scales.',
      ],
      visual: {
        kind: 'cards',
        cols: 4,
        cards: [
          { tag: 'DNS', title: 'Name → address', body: 'TTL and caching; weighted, latency, and geo routing.', tone: 'amber' },
          { tag: 'CDN', title: 'Content near users', body: 'Push vs pull; TTL and invalidation; fewer origin requests.', tone: 'ice' },
          { tag: 'LB', title: 'Spread the traffic', body: 'Health checks, SSL termination, L4 vs L7 routing.', tone: 'mint' },
          { tag: 'PROXY', title: 'One front door', body: 'TLS, compression, caching, static files, hiding backends.', tone: 'violet' },
        ],
      },
      keyIdea: 'Next: the application layer and the database.',
      hold: 0.8,
    },
  ],
};
