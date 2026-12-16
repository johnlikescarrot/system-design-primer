import type { Chapter } from "../types.ts";

/**
 * Chapter 10 — Interview Day Playbook & Cheat Sheet
 * From the primer: Additional system design interview questions,
 * Powers of two table, Latency numbers every programmer should know,
 * the 4-step approach, and the study-guide practice ladder.
 */
export const chapter: Chapter = {
  id: "ch10",
  num: 10,
  slug: "interview-playbook",
  title: "Interview Day Playbook",
  subtitle: "The question bank, the cheat sheets, the checklist",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 10 · Playbook",
      title: "Interview day:<br>know the <em>playbook</em>.",
      lead: "The questions they ask, the numbers you quote, and the checklist you run every single time.",
      chips: ["Question bank", "Latency cheat sheet", "Final checklist"],
    },
    {
      kind: "cards",
      dur: 14,
      eyebrow: "The question bank",
      title: "Practice these — in this order",
      cards: [
        { title: "Core seven", body: "Pastebin · Twitter timeline & search · Web crawler · Mint.com · Social graph · Key-value store · Sales ranking", tag: "Solved here", tone: "warm" },
        { title: "The expansion", body: "Dropbox · Google search · Google Docs · Redis · Memcached · Recommendations · TinyURL · Uber · Pinterest", tag: "40+ more", tone: "cool" },
        { title: "How many?", body: "Short timeline: some · Medium: many · Long: most. Breadth first, then depth in your stack.", tag: "Ladder", tone: "good" },
      ],
      note: "Same 4-step method every time — the content changes, the process doesn't.",
    },
    {
      kind: "bars",
      dur: 17,
      eyebrow: "Cheat sheet · latency",
      title: "Latency numbers every programmer should know",
      bars: [
        { l: "L1 cache reference", v: 0.02, label: "0.5 ns", tone: "cool" },
        { l: "Main memory reference", v: 0.06, label: "100 ns", tone: "cool" },
        { l: "Round trip in same DC", v: 0.28, label: "500 µs", tone: "warm" },
        { l: "Read 1 MB from SSD", v: 0.5, label: "1 ms", tone: "warm" },
        { l: "HDD seek", v: 0.75, label: "10 ms", tone: "muted" },
        { l: "CA → Netherlands → CA", v: 1.0, label: "150 ms", tone: "muted" },
      ],
      note: "2,000 round trips/sec in a datacenter — but only 6–7 worldwide. Geography is a feature.",
    },
    {
      kind: "stats",
      dur: 12,
      eyebrow: "Cheat sheet · powers of two",
      title: "Back-of-the-envelope building blocks",
      stats: [
        { v: "2²⁰ = 1M", l: "≈ 1 million", sub: "1 MB = 2²⁰ bytes" },
        { v: "2³⁰ = 1B", l: "≈ 1 billion", sub: "1 GB = 2³⁰ bytes" },
        { v: "2⁴⁰ = 1T", l: "≈ 1 trillion", sub: "1 TB = 2⁴⁰ bytes" },
      ],
      note: "1 req/sec ≈ 2.5M reqs/month — the two conversions that carry every estimate.",
    },
    {
      kind: "steps",
      dur: 14,
      eyebrow: "The checklist",
      title: "Run this every single time",
      steps: [
        { n: "01", t: "Clarify", d: "Use cases, constraints, assumptions, read:write ratio" },
        { n: "02", t: "Estimate", d: "QPS, storage, bandwidth — show the math" },
        { n: "03", t: "Design", d: "High-level boxes → core components → APIs" },
        { n: "04", t: "Scale", d: "Bottlenecks → LB, cache, sharding → trade-offs" },
      ],
      note: "Talk through trade-offs constantly — everything is a trade-off, and they're grading the reasoning.",
    },
    {
      kind: "quote",
      dur: 8,
      text: "Lead the conversation. Estimate out loud. Name the trade-off before they ask for it.",
      by: "System design interview, distilled",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Course complete",
      recap: [
        "10 chapters: concepts → toolbox → examples → playbook",
        "Rebuild any video from the TypeScript sources in this repo",
        "Practice some, many, most — depending on your timeline",
        "Everything is a trade-off. Now go design something.",
      ],
    },
  ],
};
