import type { Act } from '../types.js';

/** ACT 02 — Trade-offs & Theory: the physics of distributed systems. */
export const act02: Act = {
  id: 2,
  slug: 'tradeoffs-theory',
  name: 'Trade-offs & Theory',
  kicker: 'ACT 02 / THE PHYSICS',
  energy: 0.62,
  roots: [-2, -5, 2, -4],
  filename: 'ultimate-act-02-tradeoffs-theory.mp4',
  scenes: [
    {
      kind: 'chapter', part: '02', title: 'Trade-offs & Theory',
      contents: [
        'Performance vs scalability', 'Latency vs throughput',
        "Little's law: the queueing you must know", 'CAP theorem: pick two (really one)',
        'CP vs AP in practice', 'Consistency patterns: weak, eventual, strong',
        'The 9s: what availability actually costs', 'Sequence vs parallel reliability math',
        'Bottlenecks, SPOFs, and redundancy',
      ],
      dur: 16,
    },
    {
      kind: 'compare', kicker: 'Core trade-off #1', title: 'Performance vs scalability',
      left: { head: 'Performance', items: ['Slow for a SINGLE user = performance problem', 'Optimizes latency of one request', 'Faster queries, better algorithms, caching one path'] },
      right: { head: 'Scalability', items: ['Fast for one user, SLOW under heavy load', 'Serving more work as resources are added', 'Proportional gains from added hardware'] },
      caption: 'A service is scalable if adding resources increases performance proportionally.',
      dur: 18,
    },
    {
      kind: 'compare', kicker: 'Core trade-off #2', title: 'Latency vs throughput',
      left: { head: 'Latency', items: ['Time to perform ONE action', 'Milliseconds per request', 'Optimize when users wait interactively'] },
      right: { head: 'Throughput', items: ['Actions completed per unit of time', 'Requests/sec · jobs/sec · bytes/sec', 'Optimize for batch and background work'] },
      caption: 'Aim for MAXIMAL throughput with ACCEPTABLE latency.',
      dur: 17,
    },
    {
      kind: 'metric', kicker: 'Queueing theory', title: "Little's law runs every queue you'll ever meet",
      big: 'L = λ × W', points: [
        'L = average work in flight · λ = arrival rate · W = average time in system',
        'Example: 10,000 req/s × 0.2 s ≈ 2,000 requests in flight',
        'Near saturation, queueing delay explodes — watch p95 and p99, not the average',
        'Fan-out magnifies tails: one request inherits its slowest dependency',
      ],
      caption: 'Async runtimes multiplex waiting work — in-flight ≠ threads. Bound concurrency, set deadlines, measure the whole path.',
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Core trade-off #3', title: 'CAP theorem: you can only pick two',
      nodes: [
        { id: 'c', label: 'Consistency\nEvery read = most recent write', x: 0.5, y: 0.10, w: 470, h: 100, tone: 'accent' },
        { id: 'a', label: 'Availability\nEvery request gets a response', x: 0.17, y: 0.76, w: 440, h: 100 },
        { id: 'p', label: 'Partition tolerance\nSurvives network failures', x: 0.83, y: 0.76, w: 440, h: 100 },
        { id: 'cp', label: 'CP', x: 0.335, y: 0.43, w: 130, h: 72, tone: 'warn' },
        { id: 'ap', label: 'AP', x: 0.665, y: 0.43, w: 130, h: 72, tone: 'warn' },
      ],
      edges: [
        { from: 'c', to: 'a' }, { from: 'a', to: 'p' }, { from: 'p', to: 'c' },
      ],
      caption: 'Networks are not reliable — partition tolerance is mandatory. The real choice is consistency vs availability.',
      dur: 22,
    },
    {
      kind: 'compare', kicker: 'CAP theorem', title: 'CP vs AP — what to choose',
      left: { head: 'CP — consistency + partition tolerance', items: ['Waiting on a partitioned node may time out', 'Good when business needs atomic reads and writes', 'Banking ledgers · inventory reservations'] },
      right: { head: 'AP — availability + partition tolerance', items: ['Returns the most readily available version — maybe stale', 'Writes propagate after the partition resolves', 'Feeds · DNS · carts — systems that must keep working'] },
      caption: 'One product usually contains BOTH behaviors for different operations. Name the operation and the failure model first.',
      dur: 20,
    },
    {
      kind: 'bullets', kicker: 'Consistency patterns', title: 'Three ways to synchronize replicas',
      bullets: [
        { text: 'Weak consistency — reads may or may not see a write (best effort)', sub: 'memcached · VoIP, video chat, realtime multiplayer games' },
        { text: 'Eventual consistency — reads eventually see the write, typically within milliseconds', sub: 'DNS, email · replicated asynchronously · ideal for highly available systems' },
        { text: 'Strong consistency — after a write, reads WILL see it (synchronous replication)', sub: 'File systems, RDBMS · required for transactions' },
        { text: 'CAP consistency: every read receives the most recent write or an error', sub: 'Choose the WEAKEST model that preserves correctness' },
      ],
      dur: 22,
    },
    {
      kind: 'stats', kicker: 'Availability', title: 'What the 9s actually cost you',
      stats: [
        { value: '99%', label: '3.65 days down / year' },
        { value: '99.9%', label: '8.77 hours down / year' },
        { value: '99.99%', label: '52.6 minutes down / year' },
        { value: '99.999%', label: '5.26 minutes down / year' },
      ],
      caption: 'Each extra 9 is roughly 10× the engineering. Promise only what the business will pay to operate.',
      dur: 18,
    },
    {
      kind: 'diagram', kicker: 'Reliability math', title: 'Sequence vs parallel changes everything',
      nodes: [
        { id: 's1', label: 'Service A\n99.9%', x: 0.2, y: 0.22, w: 300, h: 96 },
        { id: 's2', label: 'Service B\n99.9%', x: 0.5, y: 0.22, w: 300, h: 96 },
        { id: 's3', label: 'Sequence: 99.9% × 99.9%\n= 99.8%', x: 0.8, y: 0.22, w: 380, h: 96, tone: 'warn' },
        { id: 'p1', label: 'Replica A\n99.9%', x: 0.2, y: 0.72, w: 300, h: 96 },
        { id: 'p2', label: 'Replica B\n99.9%', x: 0.5, y: 0.72, w: 300, h: 96 },
        { id: 'p3', label: 'Parallel: 1 − (0.1%)²\n= 99.9999%', x: 0.8, y: 0.72, w: 380, h: 96, tone: 'accent' },
      ],
      edges: [
        { from: 's1', to: 's2', label: 'then' }, { from: 's2', to: 's3', label: 'then' },
        { from: 'p1', to: 'p3', label: 'or' }, { from: 'p2', to: 'p3', label: 'or' },
      ],
      caption: 'Dependencies in SEQUENCE multiply failure. Replicas in PARALLEL multiply survival. Draw both in every interview.',
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Systems thinking', title: 'Bottlenecks, SPOFs, and redundancy',
      bullets: [
        { text: 'Find the single bottleneck before adding anything', sub: 'CPU? memory? disk IOPS? network? A serial lock or hot partition survives 100 new workers' },
        { text: 'Every single point of failure needs a named answer', sub: 'Load balancers, masters, queues — all can die; say how each fails over' },
        { text: 'Redundancy = duplicate state AND behavior', sub: 'Replicas, multi-AZ, multi-region — then prove failover works with drills, not hope' },
        { text: 'Scale by evidence: benchmark → profile → change one thing → repeat', sub: 'Never present a final architecture as if it appeared fully formed' },
      ],
      dur: 22,
    },
    {
      kind: 'quote', dur: 10,
      text: 'Aim for maximal throughput with acceptable latency.',
      attrib: 'The performance summary to quote when an interviewer asks what you optimize for',
    },
  ],
};
