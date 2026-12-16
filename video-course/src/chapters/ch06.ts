import type { Chapter } from "../types.ts";

/**
 * Chapter 06 — Asynchronous Messaging & Microservices
 * From the primer: Asynchronism (message queues, task queues,
 * back pressure), Application layer (microservices).
 */
export const chapter: Chapter = {
  id: "ch06",
  num: 6,
  slug: "asynchronous-messaging",
  title: "Async Messaging",
  subtitle: "Queues, back pressure, and microservices that survive load",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 06 · The toolbox",
      title: "Make the user wait <em>less</em> —<br>do the work later.",
      lead: "Queues decouple producers from consumers so slow work never takes down the fast path.",
      chips: ["Message queues", "Task queues", "Back pressure"],
    },
    {
      kind: "diagram",
      dur: 14,
      eyebrow: "Why async",
      title: "Synchronous calls block. Queues don't.",
      nodes: [
        { id: "user", x: 40, y: 80, w: 240, h: 130, label: "User", sub: "POST /orders", kind: "client" },
        { id: "api", x: 360, y: 80, w: 300, h: 130, label: "API", sub: "validate · accept", kind: "service" },
        { id: "slow", x: 760, y: 80, w: 340, h: 130, label: "Slow work", sub: "email · OCR · ML", kind: "service" },
        { id: "q", x: 360, y: 380, w: 340, h: 150, label: "Queue", sub: "jobs waiting safely", kind: "queue" },
        { id: "w", x: 840, y: 380, w: 300, h: 150, label: "Workers", sub: "scale with backlog", kind: "hl" },
      ],
      edges: [
        { from: "user", to: "api", label: "sync: 200 OK", color: "warm" },
        { from: "api", to: "slow", label: "blocks!", color: "bad" },
        { from: "api", to: "q", label: "enqueue: instant", color: "good" },
        { from: "q", to: "w", label: "pull", color: "cool" },
      ],
      note: "Return in milliseconds, finish in the background — that's the whole trick.",
    },
    {
      kind: "split",
      dur: 13,
      eyebrow: "Two queue flavors",
      title: "Message queues vs task queues",
      left: {
        title: "Message queue",
        items: [
          "Broadcast <b>events</b> to many consumers",
          "Kafka, RabbitMQ, SNS/SQS",
          "One message, many subscribers",
          "Decouples services: order placed → fan-out",
        ],
      },
      right: {
        title: "Task queue",
        items: [
          "Hand <b>jobs</b> to whichever worker is free",
          "Celery, Sidekiq, SQS + workers",
          "One job, exactly one executor",
          "Parallelize: thumbnails, exports, crawls",
        ],
      },
      note: "Same plumbing, different contract: notify everyone vs assign someone.",
    },
    {
      kind: "diagram",
      dur: 14,
      eyebrow: "Overload",
      title: "Back pressure keeps the system alive",
      nodes: [
        { id: "p", x: 40, y: 240, w: 260, h: 150, label: "Producers", sub: "traffic spike", kind: "client" },
        { id: "q", x: 520, y: 230, w: 360, h: 170, label: "Queue", sub: "bounded buffer", kind: "queue" },
        { id: "c", x: 1140, y: 90, w: 320, h: 140, label: "Consumer", sub: "keeps pace", kind: "service" },
        { id: "drop", x: 1140, y: 400, w: 320, h: 140, label: "Reject / shed", sub: "429 · retry later", kind: "hl" },
      ],
      edges: [
        { from: "p", to: "q", label: "push", color: "cool" },
        { from: "q", to: "c", label: "consume at capacity", color: "warm" },
        { from: "q", to: "drop", label: "queue full → shed", color: "bad", kind: "dashed" },
      ],
      note: "A bounded queue forces a decision: wait, shed, or degrade — never fall over.",
    },
    {
      kind: "cards",
      dur: 13,
      eyebrow: "Architecture",
      title: "Microservices: split by capability",
      cards: [
        { title: "Independent services", body: "Each owns one job — checkout, catalog, recommendations. Deploy, scale, and fail on its own.", tag: "Split", tone: "cool" },
        { title: "Service discovery", body: "Instances register themselves; clients ask the registry where to go. DNS or a registry like Consul.", tag: "Locate", tone: "warm" },
        { title: "The cost", body: "Network calls replace function calls: retries, partial failures, distributed tracing, version skew.", tag: "Trade-off", tone: "bad" },
      ],
      note: "Microservices are an organizational scaling tool before they are a technical one.",
    },
    {
      kind: "bullets",
      dur: 12,
      eyebrow: "When to go async",
      title: "Good candidates for the queue",
      items: [
        { t: "Work the user doesn't need to watch finish", sub: "Emails, exports, report generation" },
        { t: "Spiky work that must not share the API's fate", sub: "Seasonal bursts absorbed by the backlog" },
        { t: "Fan-out to many downstream systems", sub: "One event, N independent subscribers" },
        { t: "Retry-able, idempotent operations", sub: "At-least-once delivery requires idempotent handlers" },
      ],
      note: "If it can be redone, it belongs in a queue.",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 06 recap",
      recap: [
        "Accept fast, finish later — enqueue in milliseconds",
        "Message queues broadcast, task queues assign",
        "Bounded queues + back pressure = survival",
        "Microservices buy scale, sell simplicity",
      ],
      next: "Chapter 07 · Networking & the Web Layer",
    },
  ],
};
