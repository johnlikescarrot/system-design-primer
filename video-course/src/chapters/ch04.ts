import type { Chapter } from "../types.ts";

/**
 * Chapter 04 — Databases: SQL, NoSQL & Scaling
 * From the primer: RDBMS (master-slave, master-master, federation,
 * sharding, denormalization, SQL tuning), NoSQL (KV, document,
 * wide-column, graph), SQL or NoSQL.
 */
export const chapter: Chapter = {
  id: "ch04",
  num: 4,
  slug: "databases",
  title: "Databases",
  subtitle: "Relational engines, replication, sharding, and the NoSQL family",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 04 · The toolbox",
      title: "Databases: the <em>system of record</em><br>everything else orbits.",
      lead: "How relational databases scale out — and when the NoSQL family earns its place.",
      chips: ["Replication", "Sharding", "SQL vs NoSQL"],
    },
    {
      kind: "diagram",
      dur: 16,
      eyebrow: "Replication",
      title: "Master-slave, then master-master",
      nodes: [
        { id: "app", x: 40, y: 250, w: 250, h: 130, label: "Application", sub: "writes → master", kind: "service" },
        { id: "m", x: 520, y: 240, w: 300, h: 150, label: "Master", sub: "accepts writes", kind: "hl" },
        { id: "s1", x: 1140, y: 70, w: 300, h: 130, label: "Slave 1", sub: "reads · backup", kind: "db" },
        { id: "s2", x: 1140, y: 430, w: 300, h: 130, label: "Slave 2", sub: "reads · analytics", kind: "db" },
      ],
      edges: [
        { from: "app", to: "m", label: "write", color: "warm" },
        { from: "m", to: "s1", label: "replicate", color: "cool" },
        { from: "m", to: "s2", color: "cool" },
        { from: "s1", to: "app", label: "read", color: "muted", kind: "dashed" },
      ],
      note: "Master-master = two masters replicating both ways: higher availability, conflict resolution required.",
    },
    {
      kind: "cards",
      dur: 14,
      eyebrow: "Scaling techniques",
      title: "Four moves on the RDBMS chessboard",
      cards: [
        { title: "Federation", body: "Split into smaller, self-contained databases by function — users here, orders there. Less single-db load.", tag: "Split", tone: "cool" },
        { title: "Sharding", body: "Partition rows across machines by key. Massive scale, but joins and integrity get harder.", tag: "Partition", tone: "warm" },
        { title: "Denormalization", body: "Duplicate data so reads avoid expensive joins. Faster reads, trickier writes.", tag: "Reads", tone: "good" },
        { title: "SQL tuning", body: "Indexes, query plans, better schemas — the free performance before any architecture change.", tag: "First", tone: "neutral" },
      ],
      note: "Order of operations: tune the query before you shard the world.",
    },
    {
      kind: "cards",
      dur: 16,
      eyebrow: "NoSQL",
      title: "Four shapes of non-relational data",
      cards: [
        { title: "Key-value store", body: "Hash of key → value. Redis, Memcached. Simplest possible lookup; perfect for caches and sessions.", tag: "KV", tone: "warm" },
        { title: "Document store", body: "JSON/BSON documents, schema-flexible. MongoDB, Couchbase. Evolve the model without migrations.", tag: "Docs", tone: "cool" },
        { title: "Wide column store", body: "Column families tuned for huge write throughput. Cassandra, HBase. Time-series and event logs.", tag: "Columns", tone: "good" },
        { title: "Graph database", body: "Nodes and edges first-class. Neo4j. Friends-of-friends, recommendations, fraud rings.", tag: "Graph", tone: "neutral" },
      ],
      note: "Each shape optimizes one access pattern — match the engine to your queries.",
    },
    {
      kind: "split",
      dur: 14,
      eyebrow: "The decision",
      title: "SQL or NoSQL?",
      left: {
        title: "Relational (SQL)",
        items: [
          "<b>ACID</b> transactions, guaranteed integrity",
          "Fixed schema, real <b>joins</b>, mature tooling",
          "Vertical scaling first, then replicas",
          "Default choice — start here",
        ],
      },
      right: {
        title: "Non-relational (NoSQL)",
        items: [
          "Horizontal scale and flexible schemas",
          "Built for specific <b>query patterns</b>",
          "Weaker consistency in exchange for availability",
          "Reach for it when SQL genuinely bends",
        ],
      },
      note: "Most systems end up polyglot: relational for money, KV for cache, search for text.",
    },
    {
      kind: "quote",
      dur: 8,
      text: "You don't need to pick a winner in advance — you need a path from one to the other.",
      by: "The primer on SQL or NoSQL",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 04 recap",
      recap: [
        "Replicate for reads and redundancy, shard for capacity",
        "Federation → sharding → denormalization → tuning",
        "KV, document, wide-column, graph — one pattern each",
        "Default to SQL; adopt NoSQL for a proven need",
      ],
      next: "Chapter 05 · Caching: The Fastest Layer",
    },
  ],
};
