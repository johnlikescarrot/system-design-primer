import type { Part } from './types.js';

export const part05: Part = {
  part: 5,
  slug: 'application-layer-and-microservices',
  title: 'Application Layer & Microservices',
  subtitle: 'Separating web from application servers, decomposing services, and letting them find each other.',
  file: 'part05-application-layer-and-microservices',
  scenes: [
    {
      id: 'p5-01-chapter',
      kind: 'chapter',
      chapterNo: '05',
      chapter: 'Part 05 · Application layer',
      title: 'Application Layer & Microservices',
      deck: 'Where the logic lives, how it is split, and how services discover each other.',
      narration: [
        'Part five opens the box behind the load balancer: the application layer, microservices, and service discovery.',
        'The goal is to show how separating layers and small autonomous services changes the way you scale, deploy, and evolve a system.',
      ],
    },
    {
      id: 'p5-02-app-layer',
      chapter: 'Part 05 · Application layer',
      title: 'Separate the web layer from the application layer',
      deck: 'Two tiers, scaled and configured independently.',
      narration: [
        'Separating the web layer from the application layer, also called the platform layer, lets you scale and configure both independently.',
        'Adding a new API results in adding application servers, without necessarily adding more web servers.',
        'The single responsibility principle advocates for small and autonomous services that work together. Small teams with small services can plan more aggressively for rapid growth.',
        'Workers in the application layer also help enable asynchronism, by picking up jobs from queues instead of blocking the request.',
      ],
      visual: {
        kind: 'arch',
        tiers: [
          { label: 'WEB', tone: 'amber', nodes: [{ label: 'Reverse proxy', sub: 'TLS, static, cache', tone: 'amber' }, { label: 'Web servers', sub: 'routing, auth', tone: 'amber' }] },
          { label: 'APP', tone: 'ice', nodes: [{ label: 'API servers', sub: 'stateless', tone: 'ice' }, { label: 'Workers', sub: 'async jobs', tone: 'ice' }, { label: 'Schedulers', sub: 'timers, retries', tone: 'ice' }] },
          { label: 'DATA', tone: 'mint', nodes: [{ label: 'Database', sub: 'source of truth', tone: 'mint' }, { label: 'Cache', sub: 'hot reads', tone: 'mint' }, { label: 'Queue', sub: 'decouple work', tone: 'mint' }] },
        ],
        note: 'Each tier scales and deploys on its own schedule.',
      },
    },
    {
      id: 'p5-03-microservices',
      chapter: 'Part 05 · Application layer',
      title: 'Microservices',
      deck: 'Independently deployable, small, modular services.',
      narration: [
        'Microservices can be described as a suite of independently deployable, small, modular services.',
        'Each service runs a unique process and communicates through a well-defined, lightweight mechanism to serve a business goal.',
        'For example, Pinterest could have microservices for user profile, follower, feed, search, and photo upload.',
        'The benefit is independent scaling and deployment. The cost is operational complexity: more moving parts, more network calls, and more failure modes to observe.',
      ],
      visual: {
        kind: 'cards',
        cols: 3,
        cards: [
          { tag: 'PROFILE', title: 'User profile', body: 'Identity, preferences, account data.', tone: 'amber' },
          { tag: 'GRAPH', title: 'Follower', body: 'Who follows whom; the social graph.', tone: 'ice' },
          { tag: 'FEED', title: 'Feed', body: 'Timelines assembled from follow edges.', tone: 'mint' },
          { tag: 'SEARCH', title: 'Search', body: 'Indexed terms to pins and boards.', tone: 'violet' },
          { tag: 'MEDIA', title: 'Photo upload', body: 'Ingest, resize, store in object storage.', tone: 'amber' },
          { tag: 'NOTIFY', title: 'Notifications', body: 'Push and email fan-out via queues.', tone: 'ice' },
        ],
        note: 'Each service is deployable and scalable on its own — and each adds a network boundary.',
      },
    },
    {
      id: 'p5-04-microservices-tradeoffs',
      chapter: 'Part 05 · Application layer',
      title: 'Microservices: the honest trade-off',
      deck: 'Monolith vs services is a question about teams and failure, not fashion.',
      narration: [
        'Adding an application layer with loosely coupled services requires a different approach from an architectural, operations, and process viewpoint compared with a monolithic system.',
        'Microservices can add complexity in terms of deployments and operations. Every network boundary can fail, be slow, or return partial data.',
        'A monolith is simpler to build and debug, and often the right answer for a small team or an early product.',
        'The rule of thumb: split when independent scaling, deployment, or ownership gives you more than the coordination cost it introduces.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'Monolith',
          tone: 'amber',
          items: [
            { text: 'One deployable, simple to debug', sub: 'In-process calls, one transaction boundary.' },
            { text: 'Harder to scale parts independently', sub: 'You scale the whole application.' },
            { text: 'Good for small teams and early products', sub: 'Optimize for speed of change.' },
          ],
        },
        right: {
          title: 'Microservices',
          tone: 'mint',
          items: [
            { text: 'Independent scaling and deployment', sub: 'Small services, small teams.' },
            { text: 'Operational complexity and network failure', sub: 'Every call is a boundary you must observe.' },
            { text: 'Good when ownership and load diverge', sub: 'Different components, different needs.' },
          ],
        },
        verdict: 'Split when the coordination cost buys you something real.',
      },
    },
    {
      id: 'p5-05-service-discovery',
      chapter: 'Part 05 · Application layer',
      title: 'Service discovery',
      deck: 'In a world of changing instances, how do services find each other?',
      narration: [
        'When instances come and go, hardcoded IP addresses stop working. Service discovery keeps track of registered names, addresses, and ports.',
        'Systems such as Consul, Etcd, and Zookeeper help services find each other. Health checks verify service integrity and are often done using an HTTP endpoint.',
        'Both Consul and Etcd have a built-in key-value store that can be useful for storing config values and other shared data.',
        'Clients ask the registry where a service is, and stop sending traffic to instances that fail their health checks.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'Registry of names, addresses, ports', sub: 'Consul, Etcd, Zookeeper.' },
          { text: 'Health checks via HTTP endpoints', sub: 'Unhealthy instances are removed from rotation.' },
          { text: 'Built-in key-value stores', sub: 'Config and shared state.' },
          { text: 'Clients resolve, then call', sub: 'Keep caches short-lived.' },
        ],
        diagram: {
          kind: 'flow',
          direction: 'v',
          nodes: [
            { label: 'Service A', sub: 'asks for the registry', tone: 'amber' },
            { label: 'Discovery registry', sub: 'Consul / Etcd / Zookeeper', tone: 'ice' },
            { label: 'Service B', sub: 'healthy instance + port', tone: 'mint' },
          ],
        },
        note: 'Combine discovery with client-side or proxy-side load balancing for resilience.',
      },
    },
    {
      id: 'p5-06-api-gateway',
      chapter: 'Part 05 · Application layer',
      title: 'The API gateway pattern',
      deck: 'One public contract in front of many internal services.',
      narration: [
        'Clients should not know about every internal service. An API gateway provides one public interface and routes to the services behind it.',
        'It can also centralize cross-cutting concerns: authentication, rate limiting, request logging, and response aggregation.',
        'That keeps each service focused on its single responsibility, while the gateway owns the public contract.',
        'Whether you use a dedicated gateway or the edge reverse proxy, the principle is the same: a narrow, stable boundary to the outside world.',
      ],
      visual: {
        kind: 'flow',
        nodes: [
          { label: 'Client', tone: 'neutral' },
          { label: 'API gateway', sub: 'auth · limits · routing', tone: 'amber' },
          { label: 'Services', sub: 'independent contracts', tone: 'ice' },
          { label: 'Stores', sub: 'owned per service', tone: 'mint' },
        ],
        note: 'Cross-cutting concerns live at the gateway; business logic stays in services.',
      },
    },
    {
      id: 'p5-07-observability',
      chapter: 'Part 05 · Application layer',
      title: 'Design for operation: measure the system',
      deck: 'If a box has no owner or failure story, it is not designed yet.',
      narration: [
        'A distributed system you cannot see is a distributed system you cannot operate. Design observability in from the start.',
        'The golden signals are latency, traffic, errors, and saturation. Watch user-facing service level objectives, not just raw metrics.',
        'Use distributed tracing across service boundaries, and attach a correlation identifier to every request.',
        'Alert on symptoms that users feel, and test capacity with realistic bursts, skew, and failure injection.',
      ],
      visual: {
        kind: 'cards',
        cols: 4,
        cards: [
          { tag: 'L', title: 'Latency', body: 'p50, p95, p99 by endpoint and dependency.', tone: 'amber' },
          { tag: 'T', title: 'Traffic', body: 'Requests per second, queue depths, fan-out.', tone: 'ice' },
          { tag: 'E', title: 'Errors', body: 'Error rate by type; retries and timeouts.', tone: 'rose' },
          { tag: 'S', title: 'Saturation', body: 'CPU, memory, connections, queue age.', tone: 'mint' },
        ],
        note: 'Golden signals: latency, traffic, errors, saturation — plus traces with a correlation id.',
      },
    },
    {
      id: 'p5-08-recap',
      chapter: 'Part 05 · Application layer',
      title: 'Recap: the application layer',
      deck: 'Small services, clear boundaries, and the plumbing to keep them talking.',
      narration: [
        'To recap: separate the web tier from the application tier so each scales independently, and keep application servers stateless.',
        'Microservices give independent scaling and deployment at the cost of operational complexity — split when it pays for itself.',
        'Service discovery keeps changing instances reachable, and an API gateway gives clients one stable contract.',
        'Next: the database layer — replication, federation, sharding, denormalization, and SQL tuning.',
      ],
      visual: {
        kind: 'bullets',
        accent: 'amber',
        items: [
          { text: 'Separate web and application tiers', sub: 'Scale and configure independently.' },
          { text: 'Microservices: trade coordination for autonomy', sub: 'Every boundary is a network call.' },
          { text: 'Service discovery + health checks', sub: 'Consul, Etcd, Zookeeper; short-lived caches.' },
          { text: 'Observability is part of the design', sub: 'Golden signals and distributed tracing.' },
        ],
      },
      keyIdea: 'Next: databases, replication, sharding, and SQL tuning.',
      hold: 0.8,
    },
  ],
};
