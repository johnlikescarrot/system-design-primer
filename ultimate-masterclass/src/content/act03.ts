import type { Act } from '../types.js';

/** ACT 03 — Edge & Traffic: from user keystroke to your servers. */
export const act03: Act = {
  id: 3,
  slug: 'edge-traffic',
  name: 'Edge & Traffic',
  kicker: 'ACT 03 / AVAILABILITY & INFRASTRUCTURE',
  energy: 0.7,
  roots: [3, -2, 0, -4],
  filename: 'ultimate-act-03-edge-traffic.mp4',
  scenes: [
    {
      kind: 'chapter', part: '03', title: 'Edge & Traffic',
      contents: [
        'The journey of one request', 'DNS: names to IPs, hierarchically',
        'Records, routing policies, risks', 'CDN: push vs pull, worth-it check',
        'Load balancers L4 vs L7', 'Reverse proxies & API gateways',
        'Vertical vs horizontal scaling', 'Stateless app tier & sessions',
        'Microservices & service discovery',
      ],
      dur: 16,
    },
    {
      kind: 'flow', kicker: 'Mental model', title: 'The journey of one request',
      steps: ['Client', 'DNS', 'CDN edge', 'Load balancer', 'App servers', 'Data stores'],
      caption: 'Trace ONE read and ONE write through this path in every interview — then say what happens when each step fails.',
      dur: 18,
    },
    {
      kind: 'diagram', kicker: 'DNS', title: 'Domain Name System: name → IP, hierarchically',
      nodes: [
        { id: 'b', label: 'Browser / OS\nstub resolver', x: 0.12, y: 0.45, w: 300, h: 110 },
        { id: 'r', label: 'Recursive\nresolver', x: 0.36, y: 0.45, w: 300, h: 110, tone: 'accent' },
        { id: 'root', label: 'Root + TLD\nservers', x: 0.60, y: 0.20, w: 300, h: 100 },
        { id: 'auth', label: 'Authoritative\nname servers', x: 0.60, y: 0.70, w: 300, h: 100 },
        { id: 'ip', label: 'IP address\n+ TTL', x: 0.86, y: 0.45, w: 260, h: 110, tone: 'warn' },
      ],
      edges: [
        { from: 'b', to: 'r' }, { from: 'r', to: 'root' }, { from: 'r', to: 'auth' }, { from: 'auth', to: 'ip' },
      ],
      caption: 'Caching happens at every level — browser, OS, resolver — and each cache entry carries a TTL.',
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'DNS', title: 'Records, routing, and risks',
      bullets: [
        { text: 'A / AAAA map names to IPs · CNAME aliases · MX mail · TXT verification', sub: 'ALIAS/ANAME at the apex; SRV for service discovery' },
        { text: 'Route by policy: latency-based, geolocation, weighted, failover', sub: 'DNS doubles as crude global load balancing — with TTL-delayed truth' },
        { text: 'Low TTL = fast change, slow resolution · High TTL = fast, but stale', sub: 'Plan TTL cuts BEFORE migrations, not during them' },
        { text: 'Risks: propagation delay, cache poisoning, DNS as DDoS amplifier', sub: 'DNS is a dependency — design for its failure and its lies' },
      ],
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'CDN', title: 'How a pull CDN serves the world',
      nodes: [
        { id: 'u1', label: 'Users\nEurope', x: 0.13, y: 0.30, w: 250, h: 100 },
        { id: 'u2', label: 'Users\nAsia', x: 0.13, y: 0.72, w: 250, h: 100 },
        { id: 'e1', label: 'Edge PoP\ncache HIT', x: 0.42, y: 0.30, w: 280, h: 100, tone: 'accent' },
        { id: 'e2', label: 'Edge PoP\ncache MISS', x: 0.42, y: 0.72, w: 280, h: 100 },
        { id: 'o', label: 'Origin\nservers', x: 0.72, y: 0.51, w: 280, h: 110, tone: 'warn' },
        { id: 's', label: 'Shield /\nparent cache', x: 0.90, y: 0.51, w: 0, h: 0 },
      ],
      edges: [
        { from: 'u1', to: 'e1' }, { from: 'u2', to: 'e2' }, { from: 'e2', to: 'o', label: 'fill' },
      ],
      caption: 'HITs never touch your origin. MISS storms do — version your assets and size origin for a cold cache.',
      dur: 20,
    },
    {
      kind: 'compare', kicker: 'CDN', title: 'Push CDNs vs pull CDNs',
      left: { head: 'Push CDN', items: ['YOU upload content to the CDN when it changes', 'Best for large, infrequent updates (video drops)', 'Full control — and full responsibility for freshness'] },
      right: { head: 'Pull CDN', items: ['Edge fetches from YOUR origin on first MISS', 'Best for request-driven traffic (web assets)', 'TTL + invalidation API govern staleness'] },
      caption: 'Both cut latency and origin load. Neither forgives missing cache headers or unversioned filenames.',
      dur: 19,
    },
    {
      kind: 'bullets', kicker: 'CDN', title: 'When a CDN is (and is not) worth it',
      bullets: [
        { text: 'Worth it: global users, static/immutable assets, traffic spikes', sub: 'Images, video, JS bundles, downloads — bytes that repeat' },
        { text: 'Also worth it: TLS termination, WAF, and DDoS absorption at edge', sub: 'Attack traffic dies far from your origin' },
        { text: 'Not worth it: purely dynamic, uncacheable, single-region traffic', sub: 'A CDN in front of a chatty private API buys little' },
        { text: 'Costs: money per GB, invalidation complexity, debugging through caches', sub: '"Purge and pray" is not a deployment strategy' },
      ],
      dur: 20,
    },
    {
      kind: 'diagram', kicker: 'Load balancing', title: 'The load balancer in front of everything',
      nodes: [
        { id: 'c', label: 'Clients', x: 0.12, y: 0.5, w: 220, h: 100 },
        { id: 'lb', label: 'Load balancer\nhealth checks', x: 0.38, y: 0.5, w: 330, h: 120, tone: 'accent' },
        { id: 'a1', label: 'App 1', x: 0.68, y: 0.22, w: 220, h: 90 },
        { id: 'a2', label: 'App 2', x: 0.68, y: 0.5, w: 220, h: 90 },
        { id: 'a3', label: 'App 3', x: 0.68, y: 0.78, w: 220, h: 90 },
        { id: 'db', label: 'Shared\nstate', x: 0.90, y: 0.5, w: 220, h: 100, tone: 'warn' },
      ],
      edges: [
        { from: 'c', to: 'lb' }, { from: 'lb', to: 'a1' }, { from: 'lb', to: 'a2' }, { from: 'lb', to: 'a3' },
        { from: 'a1', to: 'db', dashed: true }, { from: 'a2', to: 'db', dashed: true }, { from: 'a3', to: 'db', dashed: true },
      ],
      caption: 'Distribute load, route around the dead — but the balancer itself must be redundant, or it is your SPOF.',
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Load balancing', title: 'Benefits, routing metrics, and costs',
      bullets: [
        { text: 'Benefits: spread load, isolate failures, enable zero-downtime deploys', sub: 'Add capacity by adding servers, not by rewriting the app' },
        { text: 'Route by: round-robin, least connections, response time, hash(IP/URL)', sub: 'Consistent hashing keeps caches warm when servers churn' },
        { text: 'Health checks decide who gets traffic — active AND passive', sub: 'Slow endpoints must be ejected, not just dead ones' },
        { text: 'Costs: extra hop, TLS termination complexity, session affinity traps', sub: 'Prefer stateless app servers + shared session store over sticky sessions' },
      ],
      dur: 21,
    },
    {
      kind: 'compare', kicker: 'Load balancing', title: 'Layer 4 vs Layer 7 load balancing',
      left: { head: 'Layer 4 — transport', items: ['Routes on IP + TCP/UDP port', 'Fast, cheap, protocol-blind', 'NAT / DSR tricks for scale'] },
      right: { head: 'Layer 7 — application', items: ['Routes on URL, headers, cookies', 'Smart: A/B, canary, auth-aware', 'Terminates TLS — sees everything, costs more'] },
      caption: 'Rule of thumb: L4 for raw scale and cost, L7 when routing needs to UNDERSTAND the request.',
      dur: 19,
    },
    {
      kind: 'bullets', kicker: 'Edge', title: 'Reverse proxies & API gateways: one face for your system',
      bullets: [
        { text: 'Reverse proxy: one public face for many internal services', sub: 'TLS, compression, caching, static files — Nginx/HAProxy/Envoy patterns' },
        { text: 'API gateway adds: auth, rate limiting, request shaping, versioning', sub: 'The bouncer AND the translator for your microservices' },
        { text: 'Forward proxy vs reverse proxy: who is being protected?', sub: 'Forward hides clients · Reverse hides servers — know both directions' },
        { text: 'Costs: another hop, config sprawl, gateway-as-monolith risk', sub: 'Keep gateway logic thin; business rules belong in services' },
      ],
      dur: 21,
    },
    {
      kind: 'compare', kicker: 'Scaling', title: 'Vertical vs horizontal scaling',
      left: { head: 'Vertical — scale UP', items: ['Bigger box: more CPU, RAM, disk', 'Simple: no code or topology change', 'Bounded: one box, one failure domain'] },
      right: { head: 'Horizontal — scale OUT', items: ['More boxes behind a balancer', 'Near-unbounded — if work partitions', 'Complex: state, coordination, consistency'] },
      caption: 'Start vertical for simplicity. Go horizontal when the workload partitions — stateless tiers first.',
      dur: 18,
    },
    {
      kind: 'bullets', kicker: 'Application tier', title: 'Separate the web tier from the application tier',
      bullets: [
        { text: 'Web tier: stateless, cacheable, horizontally scalable', sub: 'Serve pages and APIs; hold NO session state locally' },
        { text: 'Sessions live in a shared store — Redis, Memcached, or the DB', sub: 'Any server can serve any user; killing a box loses nothing' },
        { text: 'Sticky sessions are a trap that looks like a shortcut', sub: 'Uneven load, painful failover, deploy coupling — avoid by default' },
        { text: 'Application tier: the workers, queues, and services behind the web', sub: 'Scale each tier independently by ITS bottleneck' },
      ],
      dur: 20,
    },
    {
      kind: 'bullets', kicker: 'Architecture', title: 'Microservices: independently deployable, small, modular',
      bullets: [
        { text: 'Split by bounded context — each service owns its data and deploys alone', sub: 'Users, billing, search: separate code, separate schema, separate fate' },
        { text: 'Service discovery + contracts: find each other, version everything', sub: 'DNS, registry, or mesh — plus backward-compatible APIs' },
        { text: 'Gains: team autonomy, independent scaling, polyglot where justified', sub: 'Ship the search team daily without touching billing' },
        { text: 'Costs: distributed debugging, network failure everywhere, data duplication', sub: 'A monolith with modules beats premature microservices — say this in interviews' },
      ],
      dur: 22,
    },
  ],
};
