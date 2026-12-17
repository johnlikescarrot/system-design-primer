import type { Chapter } from '../types.js';

/* ========================================================================
   BLOCK 1 — FOUNDATIONS
   Ch 01 · Why this masterclass   Ch 02 · Interview operating system
   Ch 03 · Requirements & back-of-envelope math
   ======================================================================== */

const ch01: Chapter = {
  id: 1,
  slug: 'opener',
  name: 'The Definitive Masterclass',
  filename: 'ch01-opener.mp4',
  scenes: [
    {
      kind: 'chapter',
      part: '01',
      title: 'The Definitive Masterclass',
      contents: [
        'What this film covers',
        'How to watch it',
        'The universal design loop',
        'From first principles to production',
      ],
      dur: 16,
    },
    {
      kind: 'quote',
      text: 'Learn how to design large-scale systems. Prep for the system design interview.',
      attrib: 'THE SYSTEM DESIGN PRIMER — the source this entire masterclass is built on',
      dur: 11,
    },
    {
      kind: 'bullets',
      kicker: 'The promise',
      title: 'One film. The entire discipline.',
      bullets: [
        { text: 'Requirements, estimation, architecture, edge, caching, data, async, reliability', sub: 'Every building block of every large-scale system — with the trade-offs spelled out' },
        { text: 'Networking, APIs, security, observability', sub: 'The production surface interviewers expect you to reason about' },
        { text: 'Eight full case studies + rapid-fire drills', sub: 'URL shortener, feed, crawler, rate limiter, notifications, chat, IDs, payments' },
        { text: 'OOD, the question bank, and a 4-week study plan', sub: 'Everything needed to walk into ANY system design interview prepared' },
        { text: 'Animations on every second, a continuous score underneath', sub: 'Designed to keep your eyes and your ears locked on the material' },
      ],
      caption: 'Every number, pattern, and case study comes straight from the System Design Primer and its solutions library.',
      dur: 24,
    },
    {
      kind: 'stats',
      kicker: 'By the end',
      title: 'What you will be able to do',
      stats: [
        { value: 'ANY', label: 'design any large-scale system from a blank whiteboard' },
        { value: '4-step', label: 'run the interview method on autopilot' },
        { value: '±20%', label: 'estimate capacity with confident back-of-envelope math' },
        { value: 'ALL', label: 'handle every common interview format and question bank' },
      ],
      caption: 'Breadth first, then depth — exactly how the interviewer wants you to build the answer.',
      dur: 18,
    },
    {
      kind: 'bullets',
      kicker: 'How to watch',
      title: 'Get the most from the masterclass',
      bullets: [
        { text: 'Watch actively — pause at every drill and answer out loud', sub: 'The drills are real interview questions with a timing ring' },
        { text: 'Re-run chapters as needed — each one stands alone', sub: 'Chapter cards list exactly what is inside' },
        { text: 'Keep the primer README open alongside', sub: 'This film is the guided tour; the repo is the deep reference' },
        { text: 'After each chapter, sketch the diagram from memory', sub: 'Retrieval practice beats re-watching' },
      ],
      dur: 20,
    },
    {
      kind: 'flow',
      kicker: 'Structure',
      title: 'The film’s three acts',
      steps: [
        'FOUNDATIONS — method, math, mental models',
        'MECHANICS — every building block of scale',
        'MASTERY — case studies, drills, study plan',
      ],
      caption: 'Twelve chapters. One continuous journey from first principles to production.',
      dur: 16,
    },
  ],
};

const ch02: Chapter = {
  id: 2,
  slug: 'interview-os',
  name: 'The Interview Operating System',
  filename: 'ch02-interview-os.mp4',
  scenes: [
    {
      kind: 'chapter',
      part: '02',
      title: 'The Interview Operating System',
      contents: [
        'Anatomy of a 45-minute interview',
        'The 4-step method',
        'Failure modes that sink candidates',
        'What interviewers actually score',
        'Drill: how do you start?',
      ],
      dur: 16,
    },
    {
      kind: 'timeline',
      kicker: 'The clock',
      title: 'Anatomy of a 45-minute interview',
      items: [
        { when: '0–5 min', what: 'Clarify scope: use cases, constraints, assumptions — never start drawing blind' },
        { when: '5–10 min', what: 'Back-of-envelope estimation: QPS, storage, bandwidth — get the scale right' },
        { when: '10–30 min', what: 'High-level design, then deep-dive the core components you are judged on' },
        { when: '30–40 min', what: 'Scale it: bottlenecks, failures, consistency, the trade-offs that matter' },
        { when: '40–45 min', what: 'Wrap: recap the design, name the trade-offs, mention what you would do next' },
      ],
      dur: 21,
    },
    {
      kind: 'flow',
      kicker: 'The method',
      title: 'How to approach any system design question',
      steps: [
        'Outline use cases, constraints & assumptions',
        'Create a high-level design',
        'Design the core components',
        'Scale the design',
      ],
      caption: 'The interview is an open-ended conversation — YOU lead it with these four steps.',
      dur: 19,
    },
    {
      kind: 'bullets',
      kicker: 'Step 1',
      title: 'Clarify before you draw',
      bullets: [
        { text: 'Functional requirements — what must the system DO?', sub: '“Post and follow users” vs “search people” — the use cases drive the schema' },
        { text: 'Non-functional requirements — how well must it do it?', sub: 'Scale (DAU, QPS), consistency, latency, availability, durability' },
        { text: 'Constraints and assumptions — write them on the board', sub: '“Assume 100M DAU, read-heavy, 200ms p99” — you may revisit them later' },
        { text: 'Ask questions — two minutes of questions saves twenty of redesign', sub: 'Interviewers reward scoping; they penalize guessing silently' },
      ],
      dur: 21,
    },
    {
      kind: 'bullets',
      kicker: 'Anti-patterns',
      title: 'Failure modes that sink candidates',
      bullets: [
        { text: 'Drawing components before defining requirements', sub: 'The diagram grows randomly and never converges' },
        { text: 'Presenting one design with no alternatives', sub: 'No trade-offs named = no evidence of judgment' },
        { text: 'Ignoring the numbers — “millions of users” with no math', sub: 'Capacity decides cache, queue, or database — do the arithmetic' },
        { text: 'Freezing when the interviewer challenges you', sub: 'Pushback is a gift: defend, adjust, or concede with reasons' },
        { text: 'Going silent while you think', sub: 'Out-loud reasoning is the interview — silence scores nothing' },
      ],
      dur: 22,
    },
    {
      kind: 'compare',
      kicker: 'Depth check',
      title: 'Junior vs senior answers',
      left: {
        head: 'Junior answer',
        items: [
          'Names technologies: “use Redis, use Kafka”',
          'Draws boxes, moves on',
          'Defends the first idea that appears',
          'Treats requirements as fixed',
        ],
      },
      right: {
        head: 'Senior answer',
        items: [
          'Starts from requirements and scale numbers',
          'Names at least two options per decision',
          'Quantifies: QPS, bytes, replicas, lag',
          'Names failure modes and how the design absorbs them',
        ],
      },
      caption: 'Interviewers grade judgment — the trade-offs you see, not the acronyms you know.',
      dur: 20,
    },
    {
      kind: 'drill',
      kicker: 'interview drill',
      title: 'Drill: how do you open?',
      question: 'The interviewer says: “Design Twitter.” You have 45 minutes. What is your first sentence?',
      hints: [
        'Do not draw yet — your first move is scoping questions',
        'Cover: who posts, who reads, what is public vs followers-only?',
        'Ask for scale: DAU? tweets per day? read-to-write ratio?',
        'Confirm the latency target for the home timeline',
      ],
      answer: [
        '“Let me start with the core use cases and a few assumptions.”',
        'Post a tweet · follow users · read a personalized timeline',
        'Assume 300M DAU, 10:1 read:write, timeline p99 < 200ms',
        'I’ll design the write path first, then the feed, then scale it.',
      ],
      dur: 30,
    },
    {
      kind: 'bullets',
      kicker: 'Communication',
      title: 'Tell a story, not a diagram',
      bullets: [
        { text: 'Narrate every decision: “I’m choosing X because Y”', sub: 'The reasoning is what gets evaluated — the arrows are just notes' },
        { text: 'Quantify as you go: “100 QPS × 200 bytes = 20 MB/s”', sub: 'Numbers turn opinions into engineering' },
        { text: 'Revisit your assumptions when new information arrives', sub: '“If reads are actually 100:1, I’d add a cache here”' },
        { text: 'Own mistakes instantly and correct on the board', sub: 'Catching your own error is a strong positive signal' },
      ],
      dur: 20,
    },
    {
      kind: 'compare',
      kicker: 'Scoring',
      title: 'What interviewers actually score',
      left: {
        head: 'They score',
        items: [
          'Requirements clarity before design',
          'Correct high-level architecture',
          'Depth on the components YOU pick',
          'Trade-offs and failure reasoning',
          'Communication and collaboration',
        ],
      },
      right: {
        head: 'They don’t score',
        items: [
          'Knowing every database by name',
          'Drawing the most boxes',
          'Memorized diagrams from blogs',
          'Perfect jargon without reasoning',
          'A single “correct” architecture',
        ],
      },
      dur: 20,
    },
  ],
};

const ch03: Chapter = {
  id: 3,
  slug: 'estimation',
  name: 'Requirements & Back-of-Envelope',
  filename: 'ch03-estimation.mp4',
  scenes: [
    {
      kind: 'chapter',
      part: '03',
      title: 'Requirements & Back-of-Envelope',
      contents: [
        'Functional vs non-functional requirements',
        'The 5-move estimation routine',
        'Powers of two & latency numbers',
        'Worked example: 10M DAU',
        'Drill: estimate tweet volume',
      ],
      dur: 16,
    },
    {
      kind: 'bullets',
      kicker: 'Step 1 · requirements',
      title: 'Functional vs non-functional',
      bullets: [
        { text: 'Functional — the use cases the system must support', sub: '“Users can post, follow, and read a timeline”' },
        { text: 'Non-functional — how well it must support them', sub: 'Availability 99.99%, p99 < 200ms, eventual consistency OK for feeds' },
        { text: 'Non-functional requirements drive the architecture', sub: 'Same feature set + different scale = different system' },
        { text: 'Explicitly ask: which requirements are hard constraints?', sub: 'A payments ledger and a like counter have opposite consistency needs' },
      ],
      dur: 22,
    },
    {
      kind: 'flow',
      kicker: 'Estimation',
      title: 'The 5-move back-of-envelope routine',
      steps: [
        'ASSUME — round numbers, write them down',
        'QPS — average and peak (×3–5)',
        'STORAGE — per day, per year, growth',
        'BANDWIDTH & MEMORY — hot path working set',
        'SANITY — does it fit the latency budget?',
      ],
      caption: 'Ten minutes, order-of-magnitude answers. Precision is not the point — proportion is.',
      dur: 20,
    },
    {
      kind: 'table',
      kicker: 'Reference',
      title: 'Powers of two — internalize them',
      headers: ['Power', 'Exact', 'Round', 'Fits in…'],
      rows: [
        ['2^10', '1,024', '~1 K', 'a KB of pointers'],
        ['2^20', '1,048,576', '~1 M', 'a million rows'],
        ['2^30', '1,073,741,824', '~1 G', 'a GB of RAM'],
        ['2^40', '~1.1 T', '~1 T', 'a TB of disk'],
        ['2^48', '~281 T', '~256 T', 'a /64 IPv6 block'],
      ],
      caption: 'Estimate in powers of two, present in round numbers — 10× errors are the ones that matter.',
      dur: 21,
    },
    {
      kind: 'table',
      kicker: 'Reference',
      title: 'Latency numbers every engineer should know',
      headers: ['Operation', 'Time', 'Scale check'],
      rows: [
        ['L1 cache reference', '1 ns', 'fastest thing you have'],
        ['L2 cache reference', '10 ns', '10× L1'],
        ['Main memory reference', '100 ns', '1,000× L1'],
        ['Compress 1 KB (Zippy)', '3 μs', 'CPU work is cheap'],
        ['Send 1 KB over 1 Gbps', '10 μs', 'network < memory? no — see below'],
        ['Read 4 KB from SSD', '150 μs', 'random disk I/O'],
        ['Round trip in one datacenter', '500 μs', 'every RPC pays this'],
        ['CA → NL → CA packet', '150 ms', 'the whole internet is slow'],
      ],
      caption: 'Cache hits beat DB reads by 1,000×. One cross-geo round trip can blow your entire latency budget.',
      dur: 26,
    },
    {
      kind: 'chart',
      kicker: 'Worked example',
      title: 'Capacity sketch: 10M DAU',
      bars: [
        { label: 'Avg read QPS', value: 115, note: 'reads ×10' },
        { label: 'Peak read QPS', value: 460, note: 'peak ×4' },
        { label: 'Avg write QPS', value: 12, note: 'writes ×1' },
        { label: 'Peak write QPS', value: 50, note: 'peak ×4' },
      ],
      unit: 'QPS',
      caption: '10M DAU ÷ 86.4k s ≈ 115 avg QPS. Writes: 10M × 2 events/day × 500 B ≈ 10 GB/day ≈ 3.6 TB/year.',
      dur: 24,
    },
    {
      kind: 'stats',
      kicker: 'Anchors',
      title: 'Sanity anchors to memorize',
      stats: [
        { value: '~10', label: 'QPS per 1M DAU (read-heavy app, average)' },
        { value: '×3–5', label: 'peak over average — provision for the peak' },
        { value: '~1 KB', label: 'typical API response size after compression' },
        { value: '~50 B', label: 'one row / event at rest, ×indexes on write' },
      ],
      caption: 'If your number is off by 100×, the architecture you pick will be wrong by 100×.',
      dur: 18,
    },
    {
      kind: 'drill',
      title: 'Drill: estimate Twitter’s write load',
      question: 'Twitter has ~300M DAU and users post ~2 tweets/day. Estimate tweets/day, storage/year, and write QPS.',
      hints: [
        'Start with round numbers — 300M × 2 = 600M tweets/day',
        'Each tweet: text + IDs + metadata ≈ 500 bytes at rest',
        'Spread writes across the day with a ×4 peak factor',
        'Fan-out matters more than the raw write count',
      ],
      answer: [
        '600M tweets/day ≈ 7K tweets/s average write QPS',
        '600M × 500 B ≈ 300 GB/day ≈ 110 TB/year (before indexes/replicas)',
        'Peak ≈ 25–30K write QPS — queue it, then fan out async',
        'Reads dominate: a 10:1 read ratio puts timeline reads in the millions QPS',
      ],
      dur: 30,
    },
    {
      kind: 'bullets',
      kicker: 'Discipline',
      title: 'Estimation hygiene',
      bullets: [
        { text: 'Write every assumption on the board — then use it consistently', sub: 'Mixed assumptions produce contradictory designs' },
        { text: 'Estimate the BOTTLENECK, not the average', sub: 'Peak QPS, largest table, hottest key, fattest fan-out' },
        { text: 'Convert between units out loud', sub: 'DAU → QPS → bytes/s → disks → replicas — each step is a design input' },
        { text: 'Re-estimate when requirements change mid-interview', sub: '“If DAU is 10×, this cache becomes a sharded cache tier”' },
      ],
      dur: 22,
    },
  ],
};

export const block1: Chapter[] = [ch01, ch02, ch03];
