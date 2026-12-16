import type { Chapter } from "../types.ts";

/**
 * Chapter 03 — Scaling & Load Balancing
 * From the primer: Load balancer (active-passive/active-active, L4/L7,
 * horizontal scaling), Reverse proxy, Redundancy, Sessions.
 */
export const chapter: Chapter = {
  id: "ch03",
  num: 3,
  slug: "scaling-load-balancing",
  title: "Scaling & Load Balancing",
  subtitle: "Scale up or out, and where to put the traffic",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 03 · The toolbox",
      title: "Scale out, then let the<br><em>load balancer</em> sort it out.",
      lead: "Vertical scaling hits a ceiling. Horizontal scaling plus load balancing is how real systems grow.",
      chips: ["Scale up vs scale out", "L4 vs L7", "Reverse proxies"],
    },
    {
      kind: "split",
      dur: 12,
      eyebrow: "Scaling",
      title: "Vertical vs horizontal scaling",
      left: {
        title: "Vertical (scale-up)",
        items: [
          "Bigger CPU, RAM, disk on <b>one</b> machine",
          "Simple — no code changes, no sharding",
          "<b>Hard ceiling</b>: hardware has limits",
          "Single point of failure while you upgrade",
        ],
      },
      right: {
        title: "Horizontal (scale-out)",
        items: [
          "Add <b>more machines</b> behind a balancer",
          "Nearly limitless, failures stay small",
          "Requires <b>statelessness</b> and shared data",
          "The default answer at large scale",
        ],
      },
      note: "Start vertical for simplicity; go horizontal when one box stops being enough.",
    },
    {
      kind: "diagram",
      dur: 16,
      eyebrow: "Load balancer",
      title: "One address in front of many servers",
      nodes: [
        { id: "client", x: 40, y: 250, w: 260, h: 130, label: "Clients", sub: "web · mobile · API", kind: "client" },
        { id: "lb", x: 520, y: 240, w: 300, h: 150, label: "Load balancer", sub: "health checks · routing", kind: "lb" },
        { id: "s1", x: 1120, y: 40, w: 300, h: 130, label: "App server 1", kind: "service" },
        { id: "s2", x: 1120, y: 255, w: 300, h: 130, label: "App server 2", kind: "service" },
        { id: "s3", x: 1120, y: 470, w: 300, h: 130, label: "App server 3", kind: "service" },
      ],
      edges: [
        { from: "client", to: "lb", label: "requests", color: "cool" },
        { from: "lb", to: "s1", label: "distribute", color: "warm" },
        { from: "lb", to: "s2", color: "warm" },
        { from: "lb", to: "s3", color: "warm" },
      ],
      note: "Active-passive: heartbeats + failover. Active-active: all nodes take traffic.",
    },
    {
      kind: "split",
      dur: 13,
      eyebrow: "Layers",
      title: "Layer 4 vs Layer 7 balancing",
      left: {
        title: "Layer 4 — transport",
        items: [
          "Routes on <b>TCP</b> + IP header info only",
          "Fast, dumb, cheap — bytes in, bytes out",
          "No inspection of HTTP content",
          "Great for raw throughput and DB traffic",
        ],
      },
      right: {
        title: "Layer 7 — application",
        items: [
          "Routes on <b>HTTP</b>: URL, headers, cookies",
          "Can do SSL termination, caching, rewrites",
          "Content-aware: API vs web vs images",
          "More overhead, far more flexibility",
        ],
      },
      note: "L4 for speed, L7 for intelligence — most web stacks use both, stacked.",
    },
    {
      kind: "cards",
      dur: 13,
      eyebrow: "Around the balancer",
      title: "The supporting cast",
      cards: [
        {
          title: "Reverse proxy",
          body: "The web server (Nginx, HAProxy) fronts app servers: SSL termination, caching, static files, compression.",
          tag: "Edge",
          tone: "cool",
        },
        {
          title: "Redundancy",
          body: "Duplicate every critical component. No single box whose death takes the service down with it.",
          tag: "No SPOF",
          tone: "good",
        },
        {
          title: "Sessions",
          body: "Keep login state in a shared store (Redis, DB) so any server can serve any user — no sticky magic.",
          tag: "Stateless",
          tone: "warm",
        },
      ],
      note: "Load balancer vs reverse proxy: one spreads load, the other fronts one service — often the same box.",
    },
    {
      kind: "bullets",
      dur: 16,
      eyebrow: "Trade-offs",
      title: "What load balancers cost you",
      items: [
        { t: "More hardware and more complexity", sub: "Health checks, failover logic, config everywhere" },
        { t: "Potential data loss on failover", sub: "Active system dies before writes replicate" },
        { t: "A new single point if misconfigured", sub: "The balancer itself needs redundancy (keepalived, VIP)" },
        { t: "Sticky sessions fight horizontal scaling", sub: "Prefer shared session state over affinity" },
      ],
      note: "Everything is a trade-off — name the cost out loud in the interview.",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 03 recap",
      recap: [
        "Scale out: more machines behind a balancer",
        "L4 routes on TCP, L7 routes on HTTP",
        "Redundancy + shared sessions = stateless apps",
        "Failover and hardware are the price",
      ],
      next: "Chapter 04 · Databases: SQL, NoSQL & Scaling",
    },
  ],
};
