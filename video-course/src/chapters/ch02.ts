import type { Chapter } from "../types.ts";

/**
 * Chapter 02 — Core Concepts: Performance, Availability, Consistency
 * From the primer: Performance vs scalability, Latency vs throughput,
 * CAP theorem, Consistency patterns, Availability patterns & numbers.
 */
export const chapter: Chapter = {
  id: "ch02",
  num: 2,
  slug: "core-concepts",
  title: "Core Concepts",
  subtitle: "Performance, availability, consistency — and the CAP theorem",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 02 · Fundamentals",
      title: "Performance, availability,<br>and <em>consistency</em>.",
      lead: "The three questions behind every design decision — and the theorem that forces you to choose.",
      chips: ["CAP theorem", "Consistency patterns", "Availability math"],
    },
    {
      kind: "split",
      dur: 12,
      eyebrow: "Foundations",
      title: "Performance is not scalability",
      left: {
        title: "Performance",
        items: [
          "How fast a system completes <b>one</b> transaction",
          "Measured by response time and latency",
          "Can degrade as the system is <b>loaded</b>",
          "Optimize the hot path: queries, cache, code",
        ],
      },
      right: {
        title: "Scalability",
        items: [
          "How well a system <b>handles growing</b> work",
          "Add resources to keep performance steady",
          "Vertical scaling: bigger machine (scale-up)",
          "Horizontal scaling: more machines (scale-out)",
        ],
      },
      note: "A fast system can be unscalable, and a scalable system can feel slow. Measure both.",
    },
    {
      kind: "stats",
      dur: 13,
      eyebrow: "Two different meters",
      title: "Latency vs throughput",
      stats: [
        { v: "500 µs", l: "Latency", sub: "Round trip within the same datacenter — time for ONE request" },
        { v: "2,000/s", l: "Throughput", sub: "Round trips per second a datacenter can sustain" },
        { v: "6–7/s", l: "Worldwide", sub: "Round trips per second across the globe — geography wins" },
      ],
      note: "Optimize latency for feel, throughput for capacity — they are different levers.",
    },
    {
      kind: "diagram",
      dur: 14,
      eyebrow: "The theorem",
      title: "CAP theorem: you can only pick two",
      nodes: [
        { id: "c", x: 640, y: 30, w: 360, h: 120, label: "Consistency", sub: "Every read sees the latest write", kind: "service" },
        { id: "a", x: 140, y: 400, w: 360, h: 120, label: "Availability", sub: "Every request gets a response", kind: "service" },
        { id: "p", x: 1140, y: 400, w: 360, h: 120, label: "Partition tolerance", sub: "Survives network failures", kind: "hl" },
      ],
      edges: [
        { from: "c", to: "a", label: "pick 2", color: "warm" },
        { from: "c", to: "p", color: "muted" },
        { from: "a", to: "p", color: "muted" },
      ],
      note: "Networks aren't reliable — you must support partitions, so the real trade-off is C versus A.",
    },
    {
      kind: "split",
      dur: 13,
      eyebrow: "CP vs AP",
      title: "What you give up, and why",
      left: {
        title: "CP — consistency first",
        items: [
          "A partitioned node may <b>time out</b> instead of answering",
          "Right when reads and writes must be <b>atomic</b>",
          "Banking, ledgers, locking services",
          "Say no to some requests to stay correct",
        ],
      },
      right: {
        title: "AP — availability first",
        items: [
          "Answers with the <b>most readily available</b> version",
          "May not be the latest — writes propagate later",
          "Right for <b>eventual consistency</b> use cases",
          "Carts, DNS, feeds — stay up, reconcile later",
        ],
      },
      note: "Neither is 'better' — the business requirement decides.",
    },
    {
      kind: "cards",
      dur: 13,
      eyebrow: "Consistency patterns",
      title: "Three ways to synchronize copies",
      cards: [
        {
          title: "Weak",
          body: "After a write, reads may or may not see it — best effort. Great for VoIP, video chat, realtime games.",
          tag: "Best effort",
          tone: "bad",
        },
        {
          title: "Eventual",
          body: "After a write, reads will eventually see it — typically milliseconds. DNS, email, highly available systems.",
          tag: "Async",
          tone: "warm",
        },
        {
          title: "Strong",
          body: "After a write, reads will see it — synchronous replication. File systems, RDBMS, transactions.",
          tag: "Sync",
          tone: "good",
        },
      ],
      note: "Same data, three promises — choose the weakest one your use case can live with.",
    },
    {
      kind: "stats",
      dur: 15,
      eyebrow: "Availability in numbers",
      title: "What the nines actually cost you",
      stats: [
        { v: "8h 45m", l: "99.9% per year", sub: "Three nays — 1m 26s of downtime per day" },
        { v: "52m 35s", l: "99.99% per year", sub: "Four nines — 8.6s of downtime per day" },
        { v: "99.9999%", l: "Two 99.9% in parallel", sub: "Components in parallel multiply availability" },
      ],
      note: "In sequence availability multiplies down (99.9 × 99.9 = 99.8) — in parallel it multiplies up.",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 02 recap",
      recap: [
        "Performance ≠ scalability — measure both",
        "CAP: partitions are inevitable, trade C for A",
        "Weak / eventual / strong — pick the weakest that works",
        "Nines are expensive: design components in parallel",
      ],
      next: "Chapter 03 · Scaling & Load Balancing",
    },
  ],
};
