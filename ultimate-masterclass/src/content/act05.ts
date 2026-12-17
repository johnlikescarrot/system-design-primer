import type { Act } from '../types.js';

/** ACT 05 — Data II: NoSQL and distributed state. */
export const act05: Act = {
  id: 5,
  slug: 'data-nosql',
  name: 'Data II — NoSQL & Distributed State',
  kicker: 'ACT 05 / BEYOND RELATIONAL',
  energy: 0.74,
  roots: [0, 3, -4, -2],
  filename: 'ultimate-act-05-data-nosql.mp4',
  scenes: [
    {
      kind: 'chapter', part: '05', title: 'Data II — NoSQL & Distributed State',
      contents: [
        'BASE: the NoSQL counterpart to ACID', 'Key-value vs document stores',
        'Wide-column vs graph databases', 'SQL or NoSQL? the decision matrix',
        'Consistent hashing on a ring', 'Quorums: tunable consistency',
        'Sync vs async replication, precisely', 'Partitioning strategies',
        'Choosing your store: the 4-question flow',
      ],
      dur: 16,
    },
    {
      kind: 'compare', kicker: 'Philosophy', title: 'BASE — the NoSQL counterpart to ACID',
      left: { head: 'ACID (relational)', items: ['Strong consistency, always', 'Transactions across rows', 'Scale vertically first'] },
      right: { head: 'BASE (NoSQL)', items: ['Basically Available — keep serving', 'Soft state — replicas may disagree briefly', 'Eventual consistency — converge without new writes'] },
      caption: 'BASE trades immediate truth for availability and horizontal scale. Pick per workload, not per fashion.',
      dur: 19,
    },
    {
      kind: 'compare', kicker: 'NoSQL shapes', title: 'Key-value store & document store',
      left: { head: 'Key-value — Redis, DynamoDB', items: ['Opaque value behind one key: O(1) lookups', 'Sessions, carts, counters, caches', 'Partition by key hash — scales linearly'] },
      right: { head: 'Document — MongoDB, CouchDB', items: ['JSON-like objects with indexes inside', 'Catalogs, profiles, content with varying shape', 'Flexible schema — enforce shape in code'] },
      caption: 'Both shard beautifully. Neither joins for you — model access patterns before modeling entities.',
      dur: 20,
    },
    {
      kind: 'compare', kicker: 'NoSQL shapes', title: 'Wide-column store & graph database',
      left: { head: 'Wide-column — Cassandra, Bigtable', items: ['Rows with millions of sorted columns', 'Time series, metrics, message history', 'Write-optimized LSM trees; tune consistency per query'] },
      right: { head: 'Graph — Neo4j', items: ['Nodes + edges as first-class citizens', 'Social graphs, fraud rings, recommendations', 'Traversals that would be 10 painful joins'] },
      caption: 'Four shapes, four superpowers. Name the SHAPE of your data before naming a vendor.',
      dur: 20,
    },
    {
      kind: 'table', kicker: 'Decision', title: 'SQL or NoSQL? Ask the workload.',
      headers: ['Question', '→ SQL', '→ NoSQL'],
      rows: [
        ['Schema', 'Structured, stable, relational', 'Semi-structured, evolving fast'],
        ['Scale pattern', 'Moderate; vertical + replicas suffice', 'Massive writes / web scale-out'],
        ['Queries', 'Complex joins, ad-hoc analytics', 'Known key-based access patterns'],
        ['Consistency', 'Strong, transactional (ledger)', 'Eventual acceptable (feed, cart)'],
        ['Team reality', 'You know it; hire for it', 'You measured that SQL bottlenecks'],
      ],
      caption: 'Default to SQL. Move to NoSQL with measured evidence — most "web scale" interviews never outgrow Postgres.',
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Distribution', title: 'Consistent hashing: a ring that barely moves',
      nodes: [
        { id: 'r', label: 'Hash ring\n0 … 2^32', x: 0.5, y: 0.18, w: 520, h: 96, tone: 'accent' },
        { id: 'n1', label: 'Node A\n+ virtual nodes', x: 0.18, y: 0.62, w: 300, h: 110 },
        { id: 'n2', label: 'Node B\n+ virtual nodes', x: 0.44, y: 0.62, w: 300, h: 110 },
        { id: 'n3', label: 'Node C\n+ virtual nodes', x: 0.70, y: 0.62, w: 300, h: 110 },
        { id: 'k', label: 'Keys walk clockwise\nto first node', x: 0.90, y: 0.62, w: 0, h: 0 },
      ],
      edges: [
        { from: 'r', to: 'n1' }, { from: 'r', to: 'n2' }, { from: 'r', to: 'n3' },
      ],
      caption: 'Adding a node remaps only K/n keys — not everything. Virtual nodes smooth the load; hot keys still need their own plan.',
      dur: 21,
    },
    {
      kind: 'bullets', kicker: 'Distribution', title: 'Quorums: consistency you can tune per request',
      bullets: [
        { text: 'N replicas · W writes · R reads — R + W > N guarantees overlap', sub: 'Read and write sets intersect: strong reads without full sync' },
        { text: 'W > N/2 (majority write) prevents split-brain commits', sub: 'Two majorities always overlap — at most one wins' },
        { text: 'W = 1, R = 1: fast and available — but possibly stale', sub: 'Dynamo/Cassandra let you dial this per query, per table' },
        { text: 'Hinted handoff + read repair converge stragglers in the background', sub: 'Quorums + anti-entropy = AP systems that still mostly agree' },
      ],
      dur: 22,
    },
    {
      kind: 'compare', kicker: 'Replication', title: 'Synchronous vs asynchronous — precisely',
      left: { head: 'Synchronous', items: ['Write waits for replicas to ACK', 'No committed-data loss on one crash', 'Slowest replica sets your latency'] },
      right: { head: 'Asynchronous', items: ['Write ACKs, replicas catch up', 'Fast writes; lag + loss window on crash', 'Needs idempotent replay + monitoring'] },
      caption: 'Semi-sync (wait for a QUORUM) is the middle path most production systems actually take.',
      dur: 19,
    },
    {
      kind: 'compare', kicker: 'Partitioning', title: 'Key-range vs hash partitioning',
      left: { head: 'Key-range (ordered)', items: ['Adjacent keys live together', 'Range scans are fast and local', 'Risk: hot ranges + uneven growth'] },
      right: { head: 'Hash (scattered)', items: ['Keys spread uniformly at random', 'Even load, no hot ranges', 'Range scans scatter-gather everywhere'] },
      caption: 'Ordered for scans, hashed for spread. Bigtable-style systems often layer both: hash buckets of ordered rows.',
      dur: 19,
    },
    {
      kind: 'flow', kicker: 'Decision', title: 'Choosing your store: four questions, one answer',
      steps: ['Structured + joins?', 'Web-scale writes?', 'Strong consistency?', 'Known access keys?'],
      caption: 'Yes→SQL · Yes→partitioned/NoSQL · Yes→CP/ACID · Yes→KV/document/wide-column. Walk the interviewer down this flow OUT LOUD.',
      dur: 18,
    },
    {
      kind: 'quote', dur: 10,
      text: 'NoSQL is not "no SQL" — it is "not only SQL".',
      attrib: 'Polyglot persistence: use the right store per workload, and say why each one earned its place',
    },
  ],
};
