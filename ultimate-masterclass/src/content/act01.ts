import type { Act } from '../types.js';

/** ACT 01 — The Method: interview mastery + estimation math. */
export const act01: Act = {
  id: 1,
  slug: 'the-method',
  name: 'The Method',
  kicker: 'ACT 01 / INTERVIEW MASTERY',
  energy: 0.55,
  roots: [0, -4, 3, -2],
  filename: 'ultimate-act-01-the-method.mp4',
  scenes: [
    {
      kind: 'chapter', part: '01', title: 'The Method',
      contents: [
        'How to use this masterclass', 'The study guide: short, medium, long',
        'The 4-step interview method', 'Clarify: use cases, constraints, SLOs',
        'High-level design, core components, scale', 'Estimation anchors & powers of two',
        'Latency numbers you must know cold', 'Throughput metrics that sanity-check anything',
      ],
      dur: 16,
    },
    {
      kind: 'quote', dur: 10,
      text: 'Learn how to design large-scale systems. Prep for the system design interview.',
      attrib: 'The System Design Primer — the guide this entire masterclass is built on',
    },
    {
      kind: 'bullets', kicker: 'How this masterclass works', title: 'One course. Every topic in the primer — and beyond.',
      bullets: [
        { text: 'Built from the complete primer: README + the full solutions library', sub: 'Every number, trade-off, and case study is sourced from the repository' },
        { text: 'Acts 01–02: the interview method, estimation, and core trade-offs', sub: 'The vocabulary and math every interviewer expects you to use' },
        { text: 'Acts 03–07: edge, traffic, data, caching, async, APIs, security, operations', sub: 'The technical depth that separates senior answers from junior ones' },
        { text: 'Act 08: every worked case study + modern drills + the interview playbook', sub: 'Practice the exact questions asked at top tech companies' },
        { text: 'Everything is a trade-off — every scene shows the costs too', sub: 'Interviewers grade judgment, not memorized diagrams' },
      ],
      dur: 24,
    },
    {
      kind: 'timeline', kicker: 'Study guide', title: 'Plan by your interview timeline',
      items: [
        { when: 'Short timeline', what: 'Aim for breadth. Review the topics, solve SOME interview questions.' },
        { when: 'Medium timeline', what: 'Breadth + some depth. Work through MANY interview questions.' },
        { when: 'Long timeline', what: 'Breadth + more depth. Work through MOST interview questions.' },
        { when: 'All timelines', what: 'Read company engineering blogs and real-world architectures for your targets.' },
      ],
      dur: 19,
    },
    {
      kind: 'flow', kicker: 'The method', title: 'How to approach any system design question',
      steps: ['Outline use cases, constraints & assumptions', 'Create a high-level design', 'Design the core components', 'Scale the design'],
      caption: 'The interview is an open-ended conversation — YOU are expected to lead it with these four steps.',
      dur: 18,
    },
    {
      kind: 'bullets', kicker: 'Step 1 — clarify', title: 'Outline use cases, constraints, and assumptions',
      bullets: [
        { text: 'Ask questions to clarify use cases and constraints — then discuss assumptions', sub: 'Who uses it? How do they use it? How many users?' },
        { text: 'Define what the system does: the inputs and outputs', sub: 'Functional requirements first — features, reads, writes, deletes' },
        { text: 'Quantify the workload: data, requests/sec, read-to-write ratio', sub: 'Non-functional: latency, availability, durability, retention, geography' },
        { text: 'Name what is OUT of scope and write constraints on the board', sub: 'Scope creep is the #1 time-killer in interviews' },
      ],
      dur: 21,
    },
    {
      kind: 'bullets', kicker: 'Steps 2–4', title: 'High-level design → core components → scale',
      bullets: [
        { text: 'Step 2: sketch the main components and connections — justify each idea', sub: 'URL shortener: users, web tier, hash service, database' },
        { text: 'Step 3: dive into the core components that make the problem interesting', sub: 'Generate & store a hash (MD5, Base62), handle collisions, pick SQL or NoSQL, define the schema' },
        { text: 'Step 3 cont.: design the APIs and the read path too', sub: 'Translate the hashed URL back with a database lookup; define interfaces' },
        { text: 'Step 4: identify bottlenecks and scale with explicit trade-offs', sub: 'Load balancer · horizontal scaling · caching · database sharding' },
      ],
      dur: 22,
    },
    {
      kind: 'metric', kicker: 'Estimation anchor', title: 'Back-of-the-envelope math is a tool',
      big: '2.5M', points: [
        '≈ 2.5 million seconds per month — the only constant you need',
        '1 request/sec ≈ 2.5M requests/month',
        '400 requests/sec ≈ 1 billion requests/month',
        'State a peak factor separately — averages hide spikes',
      ],
      caption: '100B reads/month ≈ 40,000 reads/sec · 1 KB × 1B writes ≈ 1 TB/month, ~36 TB in 3 years before replication.',
      dur: 22,
    },
    {
      kind: 'stats', kicker: 'Back of the envelope', title: 'Powers of two — memorize these',
      stats: [
        { value: '2^10', label: '1,024 ≈ 1 thousand = 1 KB' },
        { value: '2^20', label: '1,048,576 ≈ 1 million = 1 MB' },
        { value: '2^30', label: '1,073,741,824 ≈ 1 billion = 1 GB' },
        { value: '2^40', label: '1,099,511,627,776 ≈ 1 trillion = 1 TB' },
      ],
      caption: 'Also: 2^7 = 128 · 2^8 = 256 · 2^16 = 65,536 (64 KB) · 2^32 ≈ 4.3 billion (4 GB).',
      dur: 17,
    },
    {
      kind: 'table', kicker: 'Back of the envelope', title: 'Latency numbers every programmer should know',
      headers: ['Operation', 'Latency', 'Notes'],
      rows: [
        ['L1 cache reference', '0.5 ns', ''],
        ['Main memory reference', '100 ns', '20× L2 · 200× L1'],
        ['Read 4 KB randomly from SSD', '150 µs', '~1 GB/sec SSD'],
        ['Round trip within same datacenter', '500 µs', '2,000 RTTs per second'],
        ['HDD seek', '10 ms', '20× datacenter roundtrip'],
        ['Send packet CA → Netherlands → CA', '150 ms', '6–7 worldwide RTTs/sec'],
      ],
      caption: 'Zippy-compress 1 KB: 10 µs · Send 1 KB over 1 Gbps: 10 µs · Read 1 MB sequentially from memory: 250 µs.',
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Back of the envelope', title: 'Handy throughput metrics',
      bullets: [
        { text: 'Sequential reads: HDD 30 MB/s · Ethernet 100 MB/s · SSD 1 GB/s · memory 4 GB/s' },
        { text: '2,000 round trips per second within a data center' },
        { text: '6–7 worldwide round trips per second' },
        { text: 'Use these to sanity-check any capacity estimate out loud', sub: '"100 thumbnails/sec × 100 KB ≈ 10 MB/s — a single disk can do that"' },
      ],
      dur: 18,
    },
    {
      kind: 'quote', dur: 10,
      text: 'Everything is a trade-off.',
      attrib: 'The motto of the entire primer — say it out loud in every interview',
    },
  ],
};
