import type { Act } from '../types.js';

/** ACT 07 — Web, APIs, Security & Operations. */
export const act07: Act = {
  id: 7,
  slug: 'web-apis-security',
  name: 'Web, APIs, Security & Ops',
  kicker: 'ACT 07 / PROTOCOLS & PRODUCTION',
  energy: 0.85,
  roots: [3, 0, -2, -5],
  filename: 'ultimate-act-07-web-apis-security.mp4',
  scenes: [
    {
      kind: 'chapter', part: '07', title: 'Web, APIs, Security & Ops',
      contents: [
        'HTTP: verbs, status, statelessness', 'The five verbs, precisely',
        'TCP vs UDP: the reliability trade', 'RPC vs REST: two styles',
        'Same operations, two styles', 'Realtime: WebSocket, SSE, polling',
        'Security checklist', 'Reliability patterns that save on-calls',
        'Observability: metrics, logs, traces', 'Taming tail latency',
      ],
      dur: 16,
    },
    {
      kind: 'bullets', kicker: 'HTTP', title: 'Request/response, self-contained, hop-by-hop',
      bullets: [
        { text: 'Stateless application protocol over TCP (or QUIC): each request stands alone', sub: 'Cookies, tokens, and headers carry context the protocol refuses to keep' },
        { text: '1.1 keep-alive · 2 multiplexing + HPACK · 3 over QUIC kills head-of-line blocking', sub: 'Know what each version fixed — interviewers ask' },
        { text: 'Status codes ARE your API contract: 2xx, 4xx (client), 5xx (you)', sub: '429 rate-limited · 503 + Retry-After for backpressure — use them' },
        { text: 'Cache-Control, ETag, and conditional GETs make the web fast', sub: 'Correct caching headers beat another CDN feature every time' },
      ],
      dur: 22,
    },
    {
      kind: 'table', kicker: 'HTTP', title: 'The five verbs you must know cold',
      headers: ['Verb', 'Meaning', 'Safe? · Idempotent?'],
      rows: [
        ['GET', 'Read a resource', 'Yes · Yes'],
        ['POST', 'Create / trigger an action', 'No · No (use idempotency keys)'],
        ['PUT', 'Replace a resource', 'No · Yes'],
        ['PATCH', 'Partial update', 'No · Maybe (design it)'],
        ['DELETE', 'Remove a resource', 'No · Yes'],
      ],
      caption: 'Retries are safe ONLY for idempotent operations. Every POST that mutates needs an idempotency key.',
      dur: 20,
    },
    {
      kind: 'compare', kicker: 'Transport', title: 'Connection-oriented vs connectionless',
      left: { head: 'TCP — reliable', items: ['Handshake, ordering, retransmission', 'Congestion + flow control adapt to the network', 'Costs: RTTs, head-of-line blocking'] },
      right: { head: 'UDP — fast', items: ['No handshake, no order, no guarantees', 'Tiny header, multicast, realtime-friendly', 'DNS · VoIP · video · games · QUIC'] },
      caption: 'The reliability trade-off: TCP spends latency to guarantee delivery; UDP spends guarantees to buy speed.',
      dur: 19,
    },
    {
      kind: 'bullets', kicker: 'Transport', title: 'TCP deep cuts + where UDP wins',
      bullets: [
        { text: '3-way handshake + TLS adds RTTs — reuse connections, terminate at edge', sub: 'Slow start, congestion avoidance, and backoff shape every transfer' },
        { text: 'Head-of-line blocking: one lost packet stalls the whole stream', sub: 'HTTP/2 multiplexes but still shares fate; QUIC streams fail independently' },
        { text: 'UDP wins: live media, gaming, DNS — loss beats delay', sub: 'Apps add their own sequencing/retransmit ONLY where needed (QUIC, RTP)' },
        { text: 'Choose per interaction: bulk transfer → TCP · realtime → UDP-based', sub: 'Say the trade, not just the acronym' },
      ],
      dur: 21,
    },
    {
      kind: 'compare', kicker: 'APIs', title: 'Remote procedure call vs REST',
      left: { head: 'RPC — verbs', items: ['A local call, remotely: getUser(42)', 'gRPC: typed, fast, streaming, codegen', 'Tight coupling; great inside the mesh'] },
      right: { head: 'REST — nouns', items: ['Resources, not procedures: GET /users/42', 'Cacheable, uniform, debuggable in a browser', 'Loose coupling; great at the boundary'] },
      caption: 'Same operations, two styles. gRPC inside, REST (or GraphQL) outside is the common production split.',
      dur: 20,
    },
    {
      kind: 'table', kicker: 'APIs', title: 'Same operations, two styles',
      headers: ['Operation', 'REST', 'RPC (gRPC)'],
      rows: [
        ['Fetch user 42', 'GET /users/42', 'GetUser({id: 42})'],
        ['Create order', 'POST /orders {…}', 'CreateOrder({…})'],
        ['Update email', 'PATCH /users/42 {email}', 'UpdateUser({id, email})'],
        ['Watch live feed', 'SSE / WebSocket', 'streaming WatchFeed()'],
      ],
      caption: 'Costs: REST over/under-fetching and chatty calls · RPC schema coupling and poor cacheability. Version both.',
      dur: 20,
    },
    {
      kind: 'bullets', kicker: 'Realtime', title: 'WebSocket, SSE, polling — pick by direction',
      bullets: [
        { text: 'Short polling: simple, wasteful — N clients × interval, mostly empty', sub: 'Fine for rare updates; brutal at scale' },
        { text: 'Long polling: server holds until event or timeout — fewer empties', sub: 'Works everywhere HTTP does; reconnect churn under load' },
        { text: 'SSE: one-way server→client stream over HTTP — live scores, tickers', sub: 'Auto-reconnect + event IDs; no client→server channel' },
        { text: 'WebSocket: full-duplex frames — chat, collab, games', sub: 'Stateful connections: sticky routing, presence, backpressure per socket' },
      ],
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Security', title: 'The security basics every candidate should say',
      bullets: [
        { text: 'Encrypt in transit (TLS everywhere) and at rest (KMS-managed keys)', sub: 'HSTS, modern ciphers, certificate rotation — no exceptions for "internal"' },
        { text: 'Authenticate users (OAuth2/OIDC, MFA) — authorize every action (least privilege)', sub: 'Never trust the client: validate and sanitize ALL input — SQLi, XSS, SSRF' },
        { text: 'Secrets in a vault with rotation; parameterized queries; rate limits + WAF', sub: 'API keys are passwords: scope them, expire them, audit them' },
        { text: 'Log access, alert on anomalies, plan for breach: detect, contain, rotate', sub: 'Security is a design constraint, not a hardening ticket at the end' },
      ],
      dur: 22,
    },
    {
      kind: 'flow', kicker: 'Reliability', title: 'Patterns that save on-calls: fail fast, isolate, degrade',
      steps: ['Deadline + timeout', 'Retry w/ backoff+jitter', 'Circuit breaker', 'Bulkhead isolate', 'Graceful fallback'],
      caption: 'Propagate ONE end-to-end deadline. Breakers stop futile calls; bulkheads stop one tenant killing all; fallbacks preserve the contract.',
      dur: 21,
    },
    {
      kind: 'bullets', kicker: 'Observability', title: 'Metrics, logs, traces — and SLOs that mean something',
      bullets: [
        { text: 'Metrics: RED (rate, errors, duration) per service + USE per resource', sub: 'Alert on burn rate, not on every spike' },
        { text: 'Structured logs with request IDs; trace across every hop', sub: 'One trace should explain one slow request end to end' },
        { text: 'SLOs: "99% of feed reads < 300 ms in-region at stated load"', sub: 'Percentiles, scope, and load range — or the SLO is theater' },
        { text: 'Dashboards for the 4 golden signals; runbooks linked from alerts', sub: 'If the alert has no runbook, the alert is the incident' },
      ],
      dur: 22,
    },
    {
      kind: 'metric', kicker: 'Tail latency', title: 'Averages lie — the tail is the user experience',
      big: 'p99', points: [
        'Fan-out: waiting on N services inherits the SLOWEST one',
        'One slow shard poisons every request that touches it — isolate + hedge',
        'Hedged requests cut tails ONLY where duplicates are safe and cheap',
        'Report p50/p95/p99 together; optimize the percentile in the SLO',
      ],
      caption: 'At 10k req/s, p99 pain hits 100 users every second. Design the tail: timeouts, isolation, load shedding.',
      dur: 21,
    },
    {
      kind: 'quote', dur: 10,
      text: 'Everything fails, all the time.',
      attrib: 'Werner Vogels (Amazon CTO) — design for failure as the normal case, not the edge case',
    },
  ],
};
