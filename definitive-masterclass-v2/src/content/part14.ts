import type { Part } from '../types.js';

/** PART 14 — Production Depth II: evolution & migrations, distributed correctness, multi-region, cost. New in the Definitive Edition. */
export const part14: Part = {
  id: 14,
  slug: 'production-depth-2',
  name: 'Production Depth II: Evolution, Correctness, Regions & Cost',
  filename: 'part-14-production-depth-2.mp4',
  scenes: [
    {
      kind: 'chapter', part: '14', title: 'Evolve safely, stay correct, pay knowingly',
      contents: ['Expand-contract migrations', 'Outbox, idempotency, sagas', 'Consensus, quorums, clocks', 'Multi-region strategies', 'Cost engineering'],
      dur: 10,
      say: 'Part fourteen: evolution and correctness. Zero-downtime migrations, reliable side effects with the outbox pattern, consensus and quorums, multi-region strategies, and cost engineering.',
    },
    {
      kind: 'flow', kicker: 'Migrations', title: 'Expand, migrate, contract — in that order',
      steps: ['Expand: add new schema', 'Dual-write + backfill', 'Cut reads to new', 'Contract: drop old'],
      caption: 'Old and new code coexist at every step; each step is reversible until contract finally drops the old shape.',
      dur: 13,
      say: 'Zero-downtime migration follows expand, migrate, contract. Add the new schema alongside the old, dual-write and backfill with checkpoints, cut reads over, and only then contract by dropping the old shape. Every step before contract is reversible.',
    },
    {
      kind: 'bullets', kicker: 'Migrations', title: 'Backfills are production jobs, safely',
      bullets: [
        { text: 'Backfill in small batches with checkpoints and idempotent writes', sub: 'Crash-safe: resume from last key, never restart from zero' },
        { text: 'Throttle to a latency budget; pause during peak', sub: 'Replication lag is your backpressure signal' },
        { text: 'Verify with sampled comparisons before cutover', sub: 'Counts + checksums + shadow reads, in that order' },
        { text: 'Write the rollback trigger before the migration, not during', sub: 'Lag > X for Y minutes → stop, fall back, investigate' },
      ],
      dur: 14,
      say: 'Treat backfills as production jobs: small batches, checkpoints, idempotent writes, throttled to a latency budget. Verify with counts, checksums, and shadow reads before cutover, and write the rollback trigger down in advance.',
    },
    {
      kind: 'diagram', kicker: 'Reliable side effects', title: 'The outbox makes database + message atomic',
      nodes: [
        { id: 'api', label: 'API\ntx: state + outbox', x: 0.14, y: 0.5, w: 300, h: 92, tone: 'accent' },
        { id: 'relay', label: 'Relay\npolls outbox', x: 0.42, y: 0.5, w: 260, h: 92 },
        { id: 'q', label: 'Message queue', x: 0.66, y: 0.5, w: 260, h: 92 },
        { id: 'consumer', label: 'Consumer\nidempotent', x: 0.9, y: 0.5, w: 260, h: 92, tone: 'accent' },
      ],
      edges: [
        { from: 'api', to: 'relay', label: 'same transaction' },
        { from: 'relay', to: 'q', label: 'publish + mark sent' },
        { from: 'q', to: 'consumer', label: 'at-least-once' },
      ],
      caption: 'The state change and the event commit together — no dual-write window where money moves but nobody hears.',
      dur: 13,
      say: 'The outbox pattern writes the business state and the event in one database transaction. A relay publishes marked rows to the queue, and consumers stay idempotent, because delivery is at-least-once. This removes the dual-write window entirely.',
    },
    {
      kind: 'bullets', kicker: 'Idempotency', title: 'Exactly-once is a property you build, not buy',
      bullets: [
        { text: 'Networks retry; duplicates are certain, not exceptional', sub: 'Timeouts hide outcomes — retryers cannot know' },
        { text: 'Idempotency key per logical operation, stored with its result', sub: 'Same key + same payload → replay stored result' },
        { text: 'Dedup by business key where available (payment intent, event id)', sub: 'Unique constraints are dedup you cannot forget' },
        { text: 'At-least-once delivery + idempotent handling ≈ effectively once', sub: 'That sentence, calmly stated, wins distributed-systems interviews' },
      ],
      dur: 14,
      say: 'Exactly-once delivery across a network is not a product feature, it is a property you build. Clients retry with an idempotency key per logical operation, you store the key with its result, and at-least-once delivery plus idempotent handling gives you effectively once.',
    },
    {
      kind: 'compare', kicker: 'Transactions', title: '2PC vs sagas: block everyone, or compensate',
      left: { head: 'Two-phase commit (2PC)', items: ['Coordinator asks all: prepared?', 'Atomic across participants', 'Holds locks; coordinator failure blocks all', 'Best inside one trusted database family'] },
      right: { head: 'Saga', items: ['Sequence of local transactions', 'Each step has a compensating action', 'Partial progress visible; design for it', 'Best across services and companies'] },
      caption: 'Choose 2PC inside a database, sagas across services — and design compensations like refunds, not rollbacks.',
      dur: 13,
      say: 'Two-phase commit gives atomicity across participants but blocks everyone while locks are held, and coordinator failure blocks the world. Sagas instead run local transactions with compensating actions like refunds, which fits across services.',
    },
    {
      kind: 'diagram', kicker: 'Sagas', title: 'Choreographed saga: order, pay, reserve, notify',
      nodes: [
        { id: 'order', label: 'Order\nplaced', x: 0.12, y: 0.5, w: 220, h: 84, tone: 'accent' },
        { id: 'pay', label: 'Payment\nauthorized', x: 0.38, y: 0.5, w: 240, h: 84 },
        { id: 'inv', label: 'Inventory\nreserved', x: 0.64, y: 0.5, w: 240, h: 84 },
        { id: 'notify', label: 'Notify\ncustomer', x: 0.88, y: 0.5, w: 220, h: 84, tone: 'accent' },
      ],
      edges: [
        { from: 'order', to: 'pay', label: 'charge' },
        { from: 'pay', to: 'inv', label: 'reserve' },
        { from: 'inv', to: 'notify', label: 'confirm' },
        { from: 'pay', to: 'order', label: 'refund on fail', dashed: true },
      ],
      caption: 'Each arrow can fail: draw the compensation (dashed) before the happy path impresses anyone.',
      dur: 13,
      say: 'In a choreographed saga, each service reacts to events and publishes the next. The interview move is drawing the compensations before the happy path: if reservation fails, refund the payment; if payment fails, cancel the order.',
    },
    {
      kind: 'stats', kicker: 'Quorums', title: 'Quorum arithmetic guards every decision',
      stats: [
        { value: '2f + 1', label: 'nodes tolerate f failures' },
        { value: '3 → 1', label: 'node cluster survives 1 loss' },
        { value: '5 → 2', label: 'node cluster survives 2 losses' },
        { value: 'R + W > N', label: 'reads and writes overlap' },
      ],
      caption: 'Majority intersection is the whole trick: any two majorities share a node that remembers.',
      dur: 12,
      say: 'Quorum arithmetic: two f plus one nodes tolerate f failures. Three nodes survive one loss, five survive two. And whenever reads plus writes exceed the replica count, the quorums overlap at a node that remembers the latest write.',
    },
    {
      kind: 'bullets', kicker: 'Consensus & clocks', title: 'Terms, leaders, and why wall clocks lie',
      bullets: [
        { text: 'Raft/Paxos: leaders serve terms; only majority-committed entries survive', sub: 'Election safety comes from quorum intersection' },
        { text: 'Split-brain needs two majorities — impossible with one cluster config', sub: 'Two configs (old/new) are where partitions actually bite' },
        { text: 'Wall clocks skew by milliseconds to seconds across machines', sub: 'Never order events by wall clock alone' },
        { text: 'Lamport / hybrid logical clocks order by causality', sub: 'If A could cause B, B\'s stamp follows A\'s' },
      ],
      dur: 14,
      say: 'Consensus protocols elect a leader per term, and only majority-committed entries survive, because any two majorities intersect. Wall clocks skew across machines, so ordering must follow causality with logical or hybrid logical clocks.',
    },
    {
      kind: 'compare', kicker: 'Multi-region', title: 'Active-active vs active-passive',
      left: { head: 'Active-passive', items: ['One writer region; others standby', 'Simpler consistency, clear failover', 'Failover minutes; idle capacity cost', 'Best for strong consistency needs'] },
      right: { head: 'Active-active', items: ['Writers in every region', 'Local latency wins; conflicts to merge', 'Geo-partitioning or CRDTs required', 'Best for global users, partitionable data'] },
      caption: 'Multi-region is a data-ownership design first and a deployment topology second.',
      dur: 13,
      say: 'Active-passive keeps one writer region and simple failover. Active-active serves local latency everywhere but forces you to solve conflicts, usually by geo-partitioning ownership or merging with conflict-free replicated data types.',
    },
    {
      kind: 'bullets', kicker: 'Cost', title: 'Cost engineering is design, not accounting',
      bullets: [
        { text: 'Quote unit economics: cost per 1,000 requests, per GB, per MAU', sub: 'Interviewers probe: who pays for your hot path?' },
        { text: 'Lifecycle tiers: hot → warm → cold → archive, with deletion dates', sub: 'Data you keep forever is a bill with no owner' },
        { text: 'Egress and cross-region traffic often dominate at scale', sub: 'Cache and compress near the user; move compute to data' },
        { text: 'Batch, spot, and off-peak shifting buy 30–70% on flexible work', sub: 'Not user-facing latency: backfills, transcoding, training' },
      ],
      dur: 14,
      say: 'Cost engineering is design. Quote unit economics, like cost per thousand requests. Tier storage by lifecycle with deletion dates. Watch egress, which often dominates at scale, and shift flexible work to batch and spot capacity.',
    },
    {
      kind: 'quote', text: 'Migrations are a product feature.', attrib: 'Production Depth II — reversible steps, explicit compensations, known costs', dur: 9,
      say: 'Migrations are a product feature. Ship reversible steps, explicit compensations, and known costs, and your system can evolve for years without a heroic rewrite.',
    },
  ],
};
