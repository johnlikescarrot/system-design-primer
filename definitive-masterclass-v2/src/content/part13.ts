import type { Part } from '../types.js';

/** PART 13 — Production Depth I: estimation drills, tails & queues, security, privacy, abuse. New in the Definitive Edition (closes AUDIT.md gaps). */
export const part13: Part = {
  id: 13,
  slug: 'production-depth-1',
  name: 'Production Depth I: Estimates, Tails, Security & Abuse',
  filename: 'part-13-production-depth-1.mp4',
  scenes: [
    {
      kind: 'chapter', part: '13', title: 'Estimates, tails, and abuse resistance',
      contents: ['Little\'s law drills', 'Latency budgets and tail fan-out math', 'Retry storms, circuit breakers, load shedding', 'Security and tenancy as design axes', 'Privacy by design'],
      dur: 10,
      say: 'Part thirteen: production depth. We drill estimation arithmetic, tail latency mathematics, overload protection, and then security, privacy, and abuse resistance as first-class design axes, not afterthoughts.',
    },
    {
      kind: 'bullets', kicker: 'Estimation drill', title: 'Little\'s law sizes your concurrency',
      bullets: [
        { text: 'Concurrency = throughput × latency (Little\'s law)', sub: 'In steady state, for any stable system = queue' },
        { text: '1,000 QPS at 200 ms p95 → 200 concurrent requests in flight', sub: '1,000 × 0.2 = 200 — size pools and threads from this' },
        { text: '10,000 concurrent writes at 5 ms each → 50,000 writes/sec ceiling', sub: 'Per-connection parallelism turns latency into capacity' },
        { text: 'Every estimate: state the unit, the average, and the peak factor', sub: 'Peak is often 2–5× average; say which you sized for' },
      ],
      dur: 14,
      say: 'Little\'s law: concurrency equals throughput times latency. A thousand requests per second at two hundred milliseconds means two hundred requests in flight, so size your connection pools from that arithmetic, and always state whether you sized for average or peak.',
    },
    {
      kind: 'stats', kicker: 'Latency budgets', title: 'Spend the budget where users feel it',
      stats: [
        { value: '300 ms', label: 'example end-to-end p95 budget' },
        { value: '90 ms', label: 'client + last-mile network' },
        { value: '120 ms', label: 'edge + API + auth checks' },
        { value: '90 ms', label: 'data tier + downstream calls' },
      ],
      caption: 'A budget with owners beats a hope: each layer errors loudly when its slice is spent.',
      dur: 12,
      say: 'Split a three hundred millisecond budget across layers before you design: ninety for the client and network, one twenty for edge and API, ninety for data. A budget with owners beats a hope.',
    },
    {
      kind: 'bullets', kicker: 'Tail latency', title: 'Fan-out multiplies your worst case',
      bullets: [
        { text: '100-way fan-out, 1% slow calls → ~63% chance at least one is slow', sub: '1 − 0.99^100 ≈ 63% — the tail becomes the median experience' },
        { text: 'Your p99 is the p99 of the slowest dependency, roughly', sub: 'Per-call p99s compound across sequential hops too' },
        { text: 'Defenses: deadlines, timeouts, hedged requests, cancellation', sub: 'Hedge after p95 delay; cancel losers to protect capacity' },
        { text: 'Report p50, p95, p99 — averages hide the pain', sub: 'Users remember the slowest request, not the mean' },
      ],
      dur: 14,
      say: 'Fan-out multiplies tails. With a hundred parallel calls and one percent slow, there is a sixty-three percent chance at least one is slow, so your users live at the tail. Defend with deadlines, cancellation, and hedged requests.',
    },
    {
      kind: 'flow', kicker: 'Overload', title: 'Retry storms and load shedding',
      steps: ['Bounded queues', 'Timeouts + jittered retries', 'Circuit breakers open', 'Shed low-priority load'],
      caption: 'Retries without budgets turn a brownout into a total outage: cap attempts, add jitter, and shed early.',
      dur: 13,
      say: 'Under overload, retries amplify the failure. Bound the queues, time out fast, retry with jitter and a strict attempt budget, open circuit breakers per dependency, and shed low-priority work early while protecting the core path.',
    },
    {
      kind: 'diagram', kicker: 'Overload', title: 'A circuit breaker has three states',
      nodes: [
        { id: 'closed', label: 'CLOSED\ncalls flow', x: 0.16, y: 0.5, w: 300, h: 92, tone: 'accent' },
        { id: 'open', label: 'OPEN\nfail fast, no calls', x: 0.5, y: 0.5, w: 340, h: 92, tone: 'warn' },
        { id: 'half', label: 'HALF-OPEN\nprobe with 1 call', x: 0.84, y: 0.5, w: 340, h: 92 },
      ],
      edges: [
        { from: 'closed', to: 'open', label: 'errors > threshold' },
        { from: 'open', to: 'half', label: 'cooldown expires' },
        { from: 'half', to: 'closed', label: 'probe succeeds' },
      ],
      caption: 'Failing fast protects threads, pools and users; the probe proves recovery before full traffic returns.',
      dur: 13,
      say: 'A circuit breaker cycles through three states. Closed means calls flow. Too many errors opens it, and calls fail fast without touching the struggling dependency. After a cooldown, a single probe call tests recovery.',
    },
    {
      kind: 'bullets', kicker: 'Backpressure', title: 'Backpressure is a contract, end to end',
      bullets: [
        { text: 'Every queue gets a bound, a policy, and a metric', sub: 'Drop, delay, or degrade — choose per message class' },
        { text: 'Producers must feel pressure: 429 + Retry-After, credits, windows', sub: 'Silent unbounded buffering just moves the crash later' },
        { text: 'Admission control at the edge beats collapse at the core', sub: 'Reject cheaply before expensive work begins' },
        { text: 'Autoscale on queue age, not just CPU', sub: 'A growing queue age is tomorrow\'s latency incident' },
      ],
      dur: 14,
      say: 'Backpressure is a contract. Every queue needs a bound, a policy, and a metric. Producers must feel pressure through rate signals and retry hints, admission control at the edge beats collapse at the core, and you should autoscale on queue age.',
    },
    {
      kind: 'diagram', kicker: 'Security', title: 'Authentication happens once, authorization everywhere',
      nodes: [
        { id: 'client', label: 'Client', x: 0.08, y: 0.5, w: 200, h: 84, tone: 'accent' },
        { id: 'gw', label: 'Edge gateway\nTLS + rate limit', x: 0.36, y: 0.5, w: 300, h: 92 },
        { id: 'auth', label: 'Auth service\nidentity + policy', x: 0.64, y: 0.5, w: 320, h: 92, tone: 'accent' },
        { id: 'api', label: 'APIs + data\nper-tenant checks', x: 0.9, y: 0.5, w: 300, h: 92 },
      ],
      edges: [
        { from: 'client', to: 'gw', label: 'TLS' },
        { from: 'gw', to: 'auth', label: 'verify token' },
        { from: 'auth', to: 'api', label: 'identity + scopes' },
      ],
      caption: 'Verify identity at the edge; enforce tenant and object-level authorization in every service that touches data.',
      dur: 13,
      say: 'Authenticate once at the edge, but authorize everywhere. The gateway terminates TLS and verifies tokens, while every service re-checks tenant and object-level permissions before touching data, because a single missing check leaks across tenants.',
    },
    {
      kind: 'compare', kicker: 'Sessions', title: 'Opaque sessions vs bearer tokens',
      left: { head: 'Opaque session token', items: ['Server-side lookup per request', 'Instant revocation, easy logout-all', 'Costs a lookup; cache it briefly', 'Best for browsers and admin'] },
      right: { head: 'Signed bearer token (JWT)', items: ['Self-contained claims, no lookup', 'Revocation is hard before expiry', 'Keep lifetimes short + refresh flow', 'Best for service-to-service APIs'] },
      caption: 'Neither is purer: choose by revocation needs, lookup cost, and who the caller is.',
      dur: 13,
      say: 'Opaque sessions give instant revocation at the cost of a lookup per request. Signed bearer tokens avoid the lookup but are hard to revoke before expiry, so keep lifetimes short with a refresh flow. Choose by revocation needs.',
    },
    {
      kind: 'bullets', kicker: 'Abuse resistance', title: 'Design for the hostile client',
      bullets: [
        { text: 'Rate-limit per user, per IP, per tenant, per endpoint', sub: 'Limits are quotas with prices: free tier vs paid tier' },
        { text: 'Credential stuffing defenses: slow failures, anomaly signals', sub: 'Bot scores, device signals, step-up challenges' },
        { text: 'Scraping: budget the crawl, honor robots and terms', sub: 'Your bandwidth is someone else\'s abuse surface too' },
        { text: 'Every public write needs an abuse case and a cost cap', sub: 'Uploads, sends, invites: bound bytes and count' },
      ],
      dur: 14,
      say: 'Design for the hostile client. Rate-limit per user, per IP, per tenant, and per endpoint. Defend credential stuffing with slow failures and anomaly signals, and give every public write an abuse case with a cost cap.',
    },
    {
      kind: 'table', kicker: 'Threats', title: 'Name the threat, the control, the cost',
      headers: ['Threat', 'Primary control', 'What it costs'],
      rows: [
        ['Account takeover', 'MFA + anomaly checks', 'Login friction, support load'],
        ['Tenant data leak', 'Authz in data layer', 'More queries, careful tests'],
        ['Scraping / bot abuse', 'Rate limits + challenges', 'False positives to tune'],
        ['Insider snooping', 'Audit logs + need-to-know', 'Storage, review process'],
        ['Supply-chain compromise', 'Pinned deps, signing', 'Build pipeline effort'],
      ],
      caption: 'Interviewers reward this table: threat, control, and the price you knowingly pay.',
      dur: 14,
      say: 'Present threats as a table: the threat, the primary control, and what it costs. Account takeover wants multi-factor and anomaly checks. Tenant leaks want authorization in the data layer. Every control has a price; name it.',
    },
    {
      kind: 'bullets', kicker: 'Privacy', title: 'Privacy by design is an architecture input',
      bullets: [
        { text: 'Collect the minimum; encrypt in transit and at rest', sub: 'Keys rotate; per-tenant keys bound blast radius' },
        { text: 'Retention and deletion are features with owners', sub: 'Legal holds vs erasure requests: design both paths' },
        { text: 'Region pinning for residency rules', sub: 'Data gravity: the region chooses the architecture' },
        { text: 'Logs and traces are data stores too — redact PII', sub: 'Observability pipelines leak what APIs protect' },
      ],
      dur: 14,
      say: 'Privacy by design: collect the minimum, encrypt in transit and at rest, rotate keys, and design retention and deletion as owned features. Remember that logs and traces are data stores too, and must redact personal data.',
    },
    {
      kind: 'quote', text: 'Hope is not a capacity plan.', attrib: 'Production depth I — estimate, budget, shed, and measure', dur: 9,
      say: 'Hope is not a capacity plan. Estimate with arithmetic, budget latency per layer, shed load deliberately, and measure everything. That discipline is what scale actually means.',
    },
  ],
};
