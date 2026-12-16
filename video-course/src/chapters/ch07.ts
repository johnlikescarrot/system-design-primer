import type { Chapter } from "../types.ts";

/**
 * Chapter 07 — Networking & the Web Layer
 * From the primer: DNS, CDN (push/pull), HTTP, TCP, UDP, RPC, REST,
 * Security, Reverse proxy, Application layer.
 */
export const chapter: Chapter = {
  id: "ch07",
  num: 7,
  slug: "networking-web-layer",
  title: "Networking & Web Layer",
  subtitle: "DNS, CDNs, TCP vs UDP, REST vs RPC — and the edge stack",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 07 · The toolbox",
      title: "From a domain name to a<br>response — <em>every hop counts</em>.",
      lead: "The path a request travels, and the protocols, edges, and proxies that shape it.",
      chips: ["DNS", "CDN", "TCP · UDP · HTTPS", "REST vs RPC"],
    },
    {
      kind: "diagram",
      dur: 15,
      eyebrow: "Resolution",
      title: "DNS: the internet's phone book",
      nodes: [
        { id: "browser", x: 40, y: 250, w: 250, h: 130, label: "Browser", sub: "example.com?", kind: "client" },
        { id: "resolver", x: 370, y: 250, w: 270, h: 130, label: "Resolver", sub: "recursive lookup", kind: "service" },
        { id: "root", x: 740, y: 40, w: 250, h: 120, label: "Root DNS", kind: "service" },
        { id: "tld", x: 740, y: 250, w: 250, h: 120, label: "TLD .com", kind: "service" },
        { id: "auth", x: 740, y: 460, w: 250, h: 120, label: "Authoritative", kind: "service" },
        { id: "ip", x: 1150, y: 250, w: 320, h: 130, label: "IP address", sub: "203.0.113.7", kind: "hl" },
      ],
      edges: [
        { from: "browser", to: "resolver", label: "ask", color: "cool" },
        { from: "resolver", to: "root", label: "1", color: "muted" },
        { from: "root", to: "tld", label: "2", color: "muted" },
        { from: "tld", to: "auth", label: "3", color: "muted" },
        { from: "auth", to: "ip", label: "4 · A record", color: "warm" },
        { from: "ip", to: "browser", label: "cached by TTL", color: "good", kind: "dashed" },
      ],
      note: "Results are cached at every level — a wrong TTL haunts you for hours.",
    },
    {
      kind: "split",
      dur: 13,
      eyebrow: "Edge",
      title: "Push vs pull CDNs",
      left: {
        title: "Push CDN",
        items: [
          "You <b>upload content in advance</b>",
          "Great when you <b>control</b> the content",
          "Pick the CDN when you know distribution",
          "Predictable, ready before the first hit",
        ],
      },
      right: {
        title: "Pull CDN",
        items: [
          "CDN <b>fetches on first request</b>, then caches",
          "Lazy: content lands where demand is",
          "Set a sensible TTL and let it ride",
          "Simpler for huge, changing libraries",
        ],
      },
      note: "Both cut latency by serving bytes from a box near the user.",
    },
    {
      kind: "split",
      dur: 13,
      eyebrow: "Transport",
      title: "TCP vs UDP",
      left: {
        title: "TCP — reliable",
        items: [
          "Ordered, acknowledged, retransmitted",
          "Three-way handshake before data flows",
          "Web, APIs, databases, file transfer",
          "Overhead buys correctness",
        ],
      },
      right: {
        title: "UDP — fast",
        items: [
          "Fire and forget, no guarantees",
          "Minimal headers, minimal delay",
          "Video calls, gaming, DNS, live streams",
          "Speed where loss is tolerable",
        ],
      },
      note: "HTTPS = HTTP inside TLS — encryption, integrity, identity at the session layer.",
    },
    {
      kind: "cards",
      dur: 14,
      eyebrow: "API styles",
      title: "REST vs RPC",
      cards: [
        { title: "REST", body: "Resources and verbs over HTTP: GET /users/42. Cacheable, uniform, language-agnostic, human-readable.", tag: "Resources", tone: "cool" },
        { title: "RPC", body: "Call functions across the wire: GetUser(42). Efficient, typed contracts — gRPC, Thrift, protobuf.", tag: "Actions", tone: "warm" },
        { title: "How to choose", body: "REST for public, cacheable, CRUD-shaped APIs. RPC for internal, chatty, performance-critical calls.", tag: "Verdict", tone: "good" },
      ],
      note: "Both are tools: REST optimizes for the web, RPC optimizes for the call.",
    },
    {
      kind: "diagram",
      dur: 14,
      eyebrow: "The edge stack",
      title: "Where the web layer sits",
      nodes: [
        { id: "cdn", x: 40, y: 80, w: 240, h: 130, label: "CDN", sub: "static", kind: "cache" },
        { id: "lb", x: 40, y: 400, w: 240, h: 130, label: "Load balancer", kind: "lb" },
        { id: "proxy", x: 420, y: 240, w: 300, h: 150, label: "Reverse proxy", sub: "SSL · gzip · cache", kind: "service" },
        { id: "web", x: 840, y: 70, w: 300, h: 130, label: "Web servers", sub: "stateless · scale out", kind: "service" },
        { id: "svc", x: 840, y: 430, w: 300, h: 130, label: "Services", sub: "discovery · RPC", kind: "service" },
        { id: "db", x: 1280, y: 240, w: 280, h: 150, label: "Data layer", sub: "cache · DB", kind: "db" },
      ],
      edges: [
        { from: "cdn", to: "proxy", label: "miss", color: "warm", kind: "dashed" },
        { from: "lb", to: "proxy", label: "dynamic", color: "cool" },
        { from: "proxy", to: "web", color: "warm" },
        { from: "proxy", to: "svc", color: "warm" },
        { from: "web", to: "db", color: "muted" },
        { from: "svc", to: "db", color: "muted" },
      ],
      note: "Terminate SSL at the edge, keep app servers stateless, let discovery route the rest.",
    },
    {
      kind: "bullets",
      dur: 11,
      eyebrow: "Security",
      title: "Non-negotiables at the edge",
      items: [
        { t: "TLS everywhere: encrypt in transit", sub: "HTTPS only, HSTS, modern ciphers" },
        { t: "Rate limit and auth at the balancer", sub: "Stop floods before they reach an app server" },
        { t: "Validate input, least privilege, rotate secrets", sub: "The boring checklist that prevents incidents" },
      ],
      note: "Security is a layer, not a feature you bolt on at the end.",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 07 recap",
      recap: [
        "DNS walks root → TLD → authoritative, then caches",
        "Push when you control content, pull when demand does",
        "TCP for correctness, UDP for speed, TLS for trust",
        "REST outside, RPC inside, stateless everywhere",
      ],
      next: "Chapter 08 · Worked Example: Design a URL Shortener",
    },
  ],
};
