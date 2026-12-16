import type { Chapter } from "../types.ts";

/**
 * Chapter 01 — Orientation: The System Design Interview
 * Grounded in the primer's Motivation, Study guide, and
 * "How to approach a system design interview question" sections.
 */
export const chapter: Chapter = {
  id: "ch01",
  num: 1,
  slug: "orientation",
  title: "Orientation",
  subtitle: "The system design interview, how this course works, and the 4-step method",
  scenes: [
    {
      kind: "title",
      dur: 8,
      eyebrow: "The System Design Primer · Video Course",
      title: "Design <em>any</em> large-scale system.<br>Ace <em>every</em> system design interview.",
      lead: "A complete, visual course built from the open-source System Design Primer — fundamentals, worked examples, and the interview playbook.",
      chips: ["10 chapters", "Fundamentals → Worked examples → Playbook", "Everything is a trade-off"],
    },
    {
      kind: "cards",
      dur: 11,
      eyebrow: "Why this course",
      title: "Three goals. One resource.",
      cards: [
        {
          title: "Learn to design large-scale systems",
          body: "Understand the building blocks — scaling, databases, caching, messaging, networking — and how they fit together.",
          tag: "Design",
          tone: "warm",
        },
        {
          title: "Learn from the open source community",
          body: "Built on the System Design Primer: 100k+ stars of curated knowledge, diagrams, and interview solutions.",
          tag: "Open source",
          tone: "cool",
        },
        {
          title: "Prep for the interview",
          body: "A repeatable 4-step method, back-of-the-envelope math, and worked solutions to the most-asked questions.",
          tag: "Interview",
          tone: "good",
        },
      ],
      note: "Every section ends with links to go deeper. This course is your map.",
    },
    {
      kind: "steps",
      dur: 13,
      eyebrow: "The method",
      title: "How to approach any system design question",
      steps: [
        { n: "STEP 1", t: "Outline use cases, constraints, assumptions", d: "Ask clarifying questions. Who uses it? How much traffic? Read vs write ratio?" },
        { n: "STEP 2", t: "Create a high level design", d: "Sketch the main components and their connections. Justify each choice out loud." },
        { n: "STEP 3", t: "Design core components", d: "Dive into the pieces that carry the problem: hashes, schemas, APIs, queues." },
        { n: "STEP 4", t: "Scale the design", d: "Find bottlenecks. Add load balancers, caches, horizontal scaling, sharding — and name the trade-offs." },
      ],
      note: "The interview is an open-ended conversation — you are expected to lead it.",
    },
    {
      kind: "bullets",
      dur: 12,
      eyebrow: "Step 1 in practice",
      title: "Questions you should ask first",
      items: [
        { t: "Who is going to use it, and how?", sub: "Clients, browsers, mobile, internal services" },
        { t: "How many users? How many requests per second?", sub: "Drives every capacity decision downstream" },
        { t: "What are the inputs and outputs?", sub: "Defines your APIs and data model" },
        { t: "How much data do we expect to handle?", sub: "Storage size, growth rate, retention" },
        { t: "What is the expected read-to-write ratio?", sub: "Read-heavy? Write-heavy? Balanced?" },
      ],
      note: "Spend the first 3–5 minutes here. Wrong assumptions sink the whole design.",
    },
    {
      kind: "split",
      dur: 12,
      eyebrow: "Study guide",
      title: "Plan your prep around your timeline",
      left: {
        title: "Short timeline → breadth",
        items: [
          "Read the topics to get a <b>broad understanding</b> of how systems work",
          "Review the 4-step interview approach",
          "Work through <b>some</b> interview questions with solutions",
          "Skim real-world architectures and a few engineering blogs",
        ],
      },
      right: {
        title: "Medium & long → depth",
        items: [
          "Medium: breadth plus <b>some depth</b> — solve <b>many</b> questions",
          "Long: breadth plus <b>more depth</b> — solve <b>most</b> questions",
          "Adjust for your experience, role, and target companies",
          "Start broad, then go deeper in a few areas",
        ],
      },
      note: "You don't need to know everything — you need a little about a lot, and a lot about a few.",
    },
    {
      kind: "outro",
      dur: 9,
      title: "What this course covers",
      recap: [
        "Core concepts: performance, availability, consistency, CAP",
        "The toolbox: scaling, databases, caching, messaging, networking",
        "Worked examples: URL shortener, timeline, web crawler",
        "Interview day playbook + latency numbers cheat sheet",
      ],
      next: "Chapter 02 · Core Concepts: Performance, Availability, Consistency",
    },
  ],
};
