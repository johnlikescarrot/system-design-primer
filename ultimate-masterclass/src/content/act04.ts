import type { Act } from '../types.js';

/** ACT 04 — Data I: relational databases at scale. */
export const act04: Act = {
  id: 4,
  slug: 'data-relational',
  name: 'Data I — Relational at Scale',
  kicker: 'ACT 04 / DATABASES AT SCALE',
  energy: 0.66,
  roots: [-4, 0, -2, 3],
  filename: 'ultimate-act-04-data-relational.mp4',
  scenes: [
    {
      kind: 'chapter', part: '04', title: 'Data I — Relational at Scale',
      contents: [
        'RDBMS and ACID, precisely', 'Master-slave: one writer, many readers',
        'Master-master: everyone writes, conflicts included', 'The shared costs of replication',
        'Federation: split by function', 'Sharding: split by row — and its pitfalls',
        'Denormalization: trade writes for reads', 'Benchmark, profile, tighten the schema',
        'Indexes: the double-edged sword', 'The relational scaling ladder',
      ],
      dur: 16,
    },
    {
      kind: 'bullets', kicker: 'RDBMS', title: 'Relational databases and ACID',
      bullets: [
        { text: 'Atomicity: all of the transaction or none of it', sub: 'No half-applied transfers — ever' },
        { text: 'Consistency: every transaction takes the DB from one valid state to another', sub: 'Constraints, cascades, triggers enforced together' },
        { text: 'Isolation: concurrent transactions behave as if serialized (at strict levels)', sub: 'Read phenomena: dirty, non-repeatable, phantom — pick your level deliberately' },
        { text: 'Durability: committed means survived — WAL, fsync, replication', sub: 'Postgres/MySQL scale far; know them before reaching for exotic stores' },
      ],
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Replication', title: 'Master-slave: one writer, many readers',
      nodes: [
        { id: 'w', label: 'Writes', x: 0.12, y: 0.28, w: 200, h: 90 },
        { id: 'm', label: 'MASTER\nread + write', x: 0.38, y: 0.28, w: 320, h: 110, tone: 'warn' },
        { id: 's1', label: 'replica 1\nread', x: 0.30, y: 0.76, w: 260, h: 96, tone: 'accent' },
        { id: 's2', label: 'replica 2\nread', x: 0.55, y: 0.76, w: 260, h: 96, tone: 'accent' },
        { id: 's3', label: 'replica 3\nread', x: 0.80, y: 0.76, w: 260, h: 96, tone: 'accent' },
        { id: 'r', label: 'Reads fan out', x: 0.88, y: 0.28, w: 220, h: 90 },
      ],
      edges: [
        { from: 'w', to: 'm' }, { from: 'm', to: 's1', label: 'async log' }, { from: 'm', to: 's2', label: 'async log' }, { from: 'm', to: 's3', label: 'async log' },
      ],
      caption: 'Reads scale linearly with replicas. Writes still bottleneck on ONE master — and replicas lag by design.',
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Replication', title: 'Master-master: both nodes take reads and writes',
      nodes: [
        { id: 'a', label: 'MASTER A\nregion 1', x: 0.28, y: 0.45, w: 320, h: 120, tone: 'warn' },
        { id: 'b', label: 'MASTER B\nregion 2', x: 0.72, y: 0.45, w: 320, h: 120, tone: 'warn' },
        { id: 'c', label: 'Conflict resolution\nrequired', x: 0.5, y: 0.82, w: 460, h: 90, tone: 'accent' },
      ],
      edges: [
        { from: 'a', to: 'b', label: 'replicate' }, { from: 'b', to: 'a', label: 'replicate' },
        { from: 'a', to: 'c', dashed: true }, { from: 'b', to: 'c', dashed: true },
      ],
      caption: 'Local writes everywhere — but concurrent writes to the same row CONFLICT. Last-write-wins loses data silently.',
      dur: 20,
    },
    {
      kind: 'bullets', kicker: 'Replication', title: 'The shared costs of replication',
      bullets: [
        { text: 'Replication lag: replicas serve the recent past, not the present', sub: 'Read-your-write, monotonic reads, session pinning — name your guarantee' },
        { text: 'Failover is a procedure, not a feature — promote, redirect, verify', sub: 'Split-brain kills: fencing + consensus (or managed failover) required' },
        { text: 'Write amplification: every write pays N times across replicas', sub: 'Sync = durable but slow · Async = fast but lossy on crash' },
        { text: 'Operational load: monitoring lag, backups, version skew, resync drills', sub: 'Rehearse failover quarterly or discover it during the outage' },
      ],
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Partitioning', title: 'Federation: split by function, not by row',
      nodes: [
        { id: 'app', label: 'App routers\nby domain', x: 0.16, y: 0.5, w: 300, h: 110, tone: 'accent' },
        { id: 'u', label: 'Users DB\nprofiles, auth', x: 0.47, y: 0.24, w: 320, h: 104 },
        { id: 'p', label: 'Products DB\ncatalog, inventory', x: 0.47, y: 0.5, w: 320, h: 104 },
        { id: 'o', label: 'Orders DB\npayments, ledger', x: 0.47, y: 0.76, w: 320, h: 104 },
        { id: 'j', label: 'No cross-DB joins\njoin in app code', x: 0.80, y: 0.5, w: 330, h: 110, tone: 'warn' },
      ],
      edges: [
        { from: 'app', to: 'u' }, { from: 'app', to: 'p' }, { from: 'app', to: 'o' },
        { from: 'u', to: 'j', dashed: true }, { from: 'o', to: 'j', dashed: true },
      ],
      caption: 'Each function gets its own database and scaling story. Cross-domain queries move into application code.',
      dur: 21,
    },
    {
      kind: 'diagram', kicker: 'Partitioning', title: 'Sharding: each DB owns a subset of the rows',
      nodes: [
        { id: 'r', label: 'Shard router\nhash(user_id)', x: 0.16, y: 0.5, w: 320, h: 110, tone: 'accent' },
        { id: 's1', label: 'Shard 1\nusers 0–24M', x: 0.46, y: 0.24, w: 300, h: 100 },
        { id: 's2', label: 'Shard 2\nusers 25–49M', x: 0.46, y: 0.5, w: 300, h: 100 },
        { id: 's3', label: 'Shard 3\nusers 50–74M', x: 0.46, y: 0.76, w: 300, h: 100 },
        { id: 's4', label: 'Shard 4\nusers 75–99M', x: 0.72, y: 0.5, w: 300, h: 100 },
        { id: 'x', label: 'Scatter-gather\nfor analytics', x: 0.92, y: 0.5, w: 0, h: 0 },
      ],
      edges: [
        { from: 'r', to: 's1' }, { from: 'r', to: 's2' }, { from: 'r', to: 's3' }, { from: 'r', to: 's4' },
      ],
      caption: 'Pick a shard key with high cardinality and even spread. Celebrity keys become HOT shards — plan for them.',
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Sharding', title: 'Sharding pitfalls — say these before the interviewer does',
      bullets: [
        { text: 'Application logic must understand shards — complex SQL breaks', sub: 'Joins, transactions, and aggregations now span databases' },
        { text: 'Uneven data or celebrity keys create hot, overloaded shards', sub: 'Split hot keys, replicate hot rows, or re-key deliberately' },
        { text: 'Resharding is a migration project: dual-write, verify, cut over', sub: 'Consistent hashing limits movement — it does not eliminate the project' },
        { text: 'Replicate shards too — or a lost shard is lost data', sub: 'Sharding multiplies capacity AND the number of things that can fail' },
      ],
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Schema design', title: 'Trade writes for reads — on purpose',
      bullets: [
        { text: 'Denormalization: precompute joins into redundant copies', sub: 'A feed row carries the author name — one read instead of two' },
        { text: 'Materialized views and counter tables for hot aggregates', sub: 'Follower counts, sales ranks: write-time work, read-time speed' },
        { text: 'Cost: every write now updates N copies — atomically if you are lucky', sub: 'Stale copies, failed fan-out, and repair jobs are the bill' },
        { text: 'Normalize until it hurts, denormalize until it works', sub: 'Start clean; denormalize only with measured read pain as evidence' },
      ],
      dur: 20,
    },
    {
      kind: 'bullets', kicker: 'SQL performance', title: 'Benchmark and profile first — then tighten the schema',
      bullets: [
        { text: 'EXPLAIN every hot query; fix full table scans before buying hardware', sub: 'Measure buffer hits, sequential scans, and sort spills' },
        { text: 'Tighten the schema: right types, NOT NULL, narrow rows', sub: 'CHAR vs VARCHAR, INT vs BIGINT — bytes × billions of rows matter' },
        { text: 'Good defaults: InnoDB/Postgres, UTC timestamps, surrogate keys', sub: 'Store money as integers, never floats' },
        { text: 'Archive cold data; partition huge tables by time', sub: 'Yesterday’s rows should not slow down today’s queries' },
      ],
      dur: 20,
    },
    {
      kind: 'compare', kicker: 'SQL performance', title: 'Indexes: the double-edged sword',
      left: { head: 'Index it', items: ['Turns O(n) scans into O(log n) seeks', 'Composite indexes serve multi-column filters', 'Covering indexes answer without touching the heap'] },
      right: { head: 'Every index bills you', items: ['Each write updates every index on the table', 'Storage + memory pressure on the buffer pool', 'The optimizer can pick the WRONG index — verify'] },
      caption: 'Index the queries you measured, not the columns you guessed. Drop indexes that never earn their writes.',
      dur: 20,
    },
    {
      kind: 'flow', kicker: 'Capstone', title: 'The relational scaling ladder — climb it in order',
      steps: ['Tune one box', 'Read replicas', 'Federation', 'Sharding', 'Offload to NoSQL / cache'],
      caption: 'Each rung trades simplicity for capacity. Most systems never need the top — say so, and say what WOULD force the climb.',
      dur: 18,
    },
  ],
};
