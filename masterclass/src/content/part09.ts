import type { Part } from './types.js';

export const part09: Part = {
  part: 9,
  slug: 'communication',
  title: 'Communication',
  subtitle: 'HTTP, TCP and UDP, RPC, REST — and how to choose the right contract between services.',
  file: 'part09-communication',
  scenes: [
    {
      id: 'p9-01-chapter',
      kind: 'chapter',
      chapterNo: '09',
      chapter: 'Part 09 · Communication',
      title: 'Communication',
      deck: 'Every service boundary is a protocol choice. Choose on purpose.',
      narration: [
        'Part nine is communication: how services and clients talk to each other over HTTP, TCP and UDP, RPC, and REST.',
        'The protocol you pick determines latency, coupling, and how hard it is to evolve the system later.',
      ],
    },
    {
      id: 'p9-02-http',
      chapter: 'Part 09 · Communication',
      title: 'Hypertext transfer protocol (HTTP)',
      deck: 'A request-response protocol built on TCP.',
      narration: [
        'HTTP is a method for encoding and transporting data between a client and a server. It is a request and response protocol: clients issue requests and servers issue responses with relevant content and completion status information.',
        'HTTP is self-contained, allowing requests and responses to flow through many intermediate routers and servers that perform load balancing, caching, encryption, and compression.',
        'A basic HTTP request consists of a verb, such as GET, POST, PUT, or DELETE, a resource, a header block, and an optional body.',
        'HTTP is an application layer protocol relying on lower-level protocols such as TCP and UDP.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'Request / response protocol', sub: 'Client asks, server answers with status and body.' },
          { text: 'Self-contained messages', sub: 'They can pass through proxies, caches, and gateways.' },
          { text: 'Verb + resource + headers + body', sub: 'GET, POST, PUT, PATCH, DELETE.' },
          { text: 'Runs on TCP (and QUIC/UDP)', sub: 'HTTP/2 multiplexing; HTTP/3 over QUIC.' },
        ],
        diagram: {
          kind: 'cards',
          cols: 2,
          cards: [
            { tag: 'REQUEST', title: 'POST /v1/pastes', body: 'Verb + resource + headers + JSON body.', tone: 'amber' },
            { tag: 'RESPONSE', title: '201 Created', body: 'Status code plus a representation of the new paste.', tone: 'mint' },
            { tag: 'SAFE', title: 'GET is idempotent', body: 'Cacheable by browsers, CDNs, and proxies.', tone: 'ice' },
            { tag: 'STATUS', title: '2xx · 4xx · 5xx', body: 'Success, client error, server error — say which.', tone: 'violet' },
          ],
        },
      },
    },
    {
      id: 'p9-03-tcp-udp',
      chapter: 'Part 09 · Communication',
      title: 'TCP vs UDP',
      deck: 'Ordered, reliable streams — or fast, fire-and-forget datagrams.',
      narration: [
        'TCP is connection-oriented: a handshake establishes a session, and it provides reliable, ordered delivery with retransmission, flow control, and congestion control. The cost is latency and per-connection state.',
        'UDP is connectionless and provides no delivery guarantee or ordering. That sounds bad, but it is exactly right when a late packet is worse than a lost one.',
        'Video and voice streams, live games, DNS queries, and the QUIC transport under HTTP/3 all use UDP and add their own reliability where they need it.',
        'If you need a dependable stream, use TCP. If you need minimum latency and can tolerate loss, use UDP.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'TCP',
          tone: 'ice',
          items: [
            { text: 'Connection-oriented handshake', sub: 'State per connection on both ends.' },
            { text: 'Reliable and ordered delivery', sub: 'Retransmits and resequences lost packets.' },
            { text: 'Flow and congestion control', sub: 'Protects the network; adds latency.' },
          ],
        },
        right: {
          title: 'UDP',
          tone: 'amber',
          items: [
            { text: 'Connectionless datagrams', sub: 'No handshake, no session state.' },
            { text: 'No guarantee of delivery or order', sub: 'Best effort only.' },
            { text: 'Minimum latency and overhead', sub: 'Voice, video, games, DNS, QUIC.' },
          ],
        },
        verdict: 'Choose UDP when a late packet is worse than a lost one.',
      },
    },
    {
      id: 'p9-04-rpc',
      chapter: 'Part 09 · Communication',
      title: 'Remote procedure call (RPC)',
      deck: 'Make a network call look like a local function call.',
      narration: [
        'Remote procedure calls are a way for a program to cause a procedure to execute in another address space. It is a form of inter-process communication that attempts to hide the network behind a familiar function call.',
        'Frameworks include gRPC, Thrift, Apache Avro, and JSON-RPC. The advantages are a simple, clear interface and efficient binary serialization with strict typing.',
        'The risks are equally clear: a network call is not a local call. It can be slow, fail partially, or be retried twice. Ignoring that leads to leaky abstractions and fragile code.',
        'RPC frameworks also couple client and server tightly, often requiring a shared schema and a code-generation step in the build.',
      ],
      visual: {
        kind: 'cards',
        cols: 2,
        cards: [
          { tag: 'PRO', title: 'Simple, typed contracts', body: 'Function-style APIs with generated stubs — gRPC, Thrift, Avro.', tone: 'mint' },
          { tag: 'PRO', title: 'Efficient binary serialization', body: 'Protobuf on the wire, HTTP/2 streams, tight payloads.', tone: 'ice' },
          { tag: 'CON', title: 'The network is not local', body: 'Latency, partial failure, duplicate retries.', tone: 'amber' },
          { tag: 'CON', title: 'Tight coupling', body: 'Shared schema and a codegen step in every build.', tone: 'rose' },
        ],
        note: 'Treat an RPC like a network call: timeouts, retries, idempotency.',
      },
    },
    {
      id: 'p9-05-rest',
      chapter: 'Part 09 · Communication',
      title: 'Representational state transfer (REST)',
      deck: 'Resources, representations, and self-descriptive messages.',
      narration: [
        'REST is an architectural style that enforces stateless communication and separates a server’s API from the underlying implementation. It relies on the HTTP verbs and resource-oriented URLs.',
        'Four qualities matter in interviews. Resource identification in requests: each resource is named by a URL. Resource manipulation through representations: clients hold a representation, such as JSON, and use it to modify state.',
        'Self-descriptive messages: each message includes enough information to describe how to process it. And hypermedia as the engine of application state, HATEOAS: responses link to available actions.',
        'REST is not a protocol and it is not a synonym for JSON over HTTP. It is a set of constraints you can adopt partially.',
      ],
      visual: {
        kind: 'cards',
        cols: 4,
        cards: [
          { tag: '1', title: 'Resource identification', body: 'Requests name a resource by URL.', tone: 'amber' },
          { tag: '2', title: 'Manipulation via representations', body: 'Clients modify state through JSON documents.', tone: 'ice' },
          { tag: '3', title: 'Self-descriptive messages', body: 'Headers and media types say how to process them.', tone: 'mint' },
          { tag: '4', title: 'HATEOAS', body: 'Responses link to the next available actions.', tone: 'violet' },
        ],
        note: 'REST is a style of constraints — you can adopt it partially, and most APIs do.',
      },
    },
    {
      id: 'p9-06-rpc-vs-rest',
      chapter: 'Part 09 · Communication',
      title: 'RPC vs REST: choose the contract',
      deck: 'Action-oriented, typed, internal — or resource-oriented, uniform, public.',
      narration: [
        'A common interview question: RPC versus REST.',
        'RPC is action-oriented: call this procedure with these arguments. It is efficient, strongly typed, and natural for internal service-to-service traffic where both sides share a schema and want low latency.',
        'REST is resource-oriented: operate on nouns with a uniform set of verbs. It is cacheable, visible, and easy for browsers and third parties to consume, which is why public APIs tend to be REST or HTTP-based.',
        'The pragmatic answer: use a typed RPC such as gRPC between internal services, expose a REST or GraphQL API at the edge, and document the trade-off.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'RPC',
          tone: 'amber',
          items: [
            { text: 'Action-oriented verbs', sub: 'getUser(id), chargeCard(card).' },
            { text: 'Typed, binary, fast', sub: 'Great between services with a shared schema.' },
            { text: 'Tight coupling and codegen', sub: 'Client and server version together.' },
          ],
        },
        right: {
          title: 'REST',
          tone: 'ice',
          items: [
            { text: 'Resource-oriented nouns', sub: 'GET /users/42, POST /charges.' },
            { text: 'Cacheable and uniform', sub: 'Proxies and browsers understand it.' },
            { text: 'Public and third-party friendly', sub: 'Easy to try with curl.' },
          ],
        },
        verdict: 'gRPC inside, REST at the edge — and be ready to justify it.',
      },
    },
    {
      id: 'p9-07-evolution',
      chapter: 'Part 09 · Communication',
      title: 'Designing an API that survives change',
      deck: 'Version it, make writes idempotent, and never break a contract silently.',
      narration: [
        'APIs live longer than the implementations behind them. Version the public contract, and make additive changes whenever you can: new optional fields, new endpoints, never changing the meaning of an existing field.',
        'Make writes idempotent with a client-supplied idempotency key, so a retried POST does not charge the customer twice.',
        'Define pagination, rate limits, error formats, and timeouts as part of the contract, not afterthoughts.',
        'And treat an API change like a database migration: deploy compatible code first, migrate traffic, then remove the old path.',
      ],
      visual: {
        kind: 'steps',
        orientation: 'v',
        steps: [
          { title: 'Version the public contract', body: 'Additive changes first: new fields, new endpoints. Never redefine an existing field.', tone: 'amber' },
          { title: 'Idempotency keys on writes', body: 'A retried POST with the same key returns the original result.', tone: 'ice' },
          { title: 'Specify the boring parts', body: 'Pagination, rate limits, error schema, timeouts.', tone: 'mint' },
          { title: 'Migrate like a database change', body: 'Compatible code → shift traffic → delete the old path.', tone: 'violet' },
        ],
      },
    },
    {
      id: 'p9-08-recap',
      chapter: 'Part 09 · Communication',
      title: 'Recap: communication',
      deck: 'Match the protocol to the coupling you want.',
      narration: [
        'To recap: HTTP is the request-response protocol of the web, self-contained enough to pass through proxies and caches.',
        'TCP gives you reliable ordered delivery; UDP gives you minimum latency and trusts you to handle loss.',
        'RPC hides the network behind typed function calls — convenient, efficient, and tightly coupled. REST is resource-oriented, uniform, and cacheable.',
        'Next: security — protecting data in transit, at rest, and the application itself.',
      ],
      visual: {
        kind: 'table',
        columns: ['Protocol', 'Model', 'Pick it for'],
        colWeights: [1.1, 2.2, 2.7],
        highlightCol: 0,
        rows: [
          ['HTTP', 'Request / response', 'Public APIs, browsers, proxies'],
          ['TCP', 'Reliable ordered stream', 'Anything that must not lose or reorder bytes'],
          ['UDP', 'Best-effort datagrams', 'Voice, video, games, DNS, QUIC'],
          ['RPC', 'Typed function call', 'Internal service-to-service, low latency'],
          ['REST', 'Resource + uniform verbs', 'Cacheable, public, long-lived APIs'],
        ],
        note: 'gRPC inside, REST at the edge is a common default.',
      },
      keyIdea: 'Next: security.',
      hold: 0.8,
    },
  ],
};
