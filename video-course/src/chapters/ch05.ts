import type { Chapter } from "../types.ts";

/**
 * Chapter 05 — Caching: The Fastest Layer
 * From the primer: Cache (client, CDN, web server, database,
 * application), when to update the cache (cache-aside, write-through,
 * write-behind, refresh-ahead), cache invalidation.
 */
export const chapter: Chapter = {
  id: "ch05",
  num: 5,
  slug: "caching",
  title: "Caching",
  subtitle: "Where caches live and how to keep them honest",
  scenes: [
    {
      kind: "title",
      dur: 7,
      eyebrow: "Chapter 05 · The toolbox",
      title: "Caching: storing the answer<br>before anyone <em>asks</em>.",
      lead: "The single highest-leverage optimization in system design — and the two hardest words in CS.",
      chips: ["Cache-aside", "Write-through", "Invalidation"],
    },
    {
      kind: "diagram",
      dur: 15,
      eyebrow: "Where to cache",
      title: "Five layers between user and disk",
      nodes: [
        { id: "user", x: 40, y: 250, w: 230, h: 130, label: "User", kind: "client" },
        { id: "client", x: 350, y: 250, w: 250, h: 130, label: "Client cache", sub: "browser · app", kind: "service" },
        { id: "cdn", x: 680, y: 60, w: 250, h: 130, label: "CDN", sub: "static at the edge", kind: "cache" },
        { id: "web", x: 680, y: 250, w: 250, h: 130, label: "Web server", sub: "Nginx · Varnish", kind: "cache" },
        { id: "app", x: 680, y: 440, w: 250, h: 130, label: "App cache", sub: "Redis · Memcached", kind: "cache" },
        { id: "db", x: 1120, y: 250, w: 300, h: 150, label: "Database", sub: "source of truth", kind: "db" },
      ],
      edges: [
        { from: "user", to: "client", label: "hit?", color: "cool" },
        { from: "client", to: "cdn", label: "miss", color: "warm" },
        { from: "client", to: "web", color: "warm" },
        { from: "client", to: "app", color: "warm" },
        { from: "web", to: "db", label: "origin", color: "muted", kind: "dashed" },
        { from: "app", to: "db", color: "muted", kind: "dashed" },
      ],
      note: "Every layer adds a TTL — expire early, expire often, serve stale when allowed.",
    },
    {
      kind: "diagram",
      dur: 16,
      eyebrow: "Read path",
      title: "Cache-aside: lazy loading",
      nodes: [
        { id: "app", x: 40, y: 230, w: 260, h: 150, label: "Application", sub: "get_user(id)", kind: "service" },
        { id: "cache", x: 560, y: 60, w: 320, h: 150, label: "Cache", sub: "user.{id} → value", kind: "cache" },
        { id: "db", x: 560, y: 420, w: 320, h: 150, label: "Database", sub: "SELECT * FROM users", kind: "db" },
        { id: "out", x: 1180, y: 230, w: 300, h: 150, label: "Return", sub: "and fill the cache", kind: "hl" },
      ],
      edges: [
        { from: "app", to: "cache", label: "1 · lookup", color: "warm" },
        { from: "cache", to: "db", label: "2 · miss → load", color: "cool" },
        { from: "db", to: "app", label: "3 · row", color: "muted" },
        { from: "app", to: "out", label: "4 · set + answer", color: "warm" },
      ],
      note: "Only requested data gets cached — but each miss costs three trips.",
    },
    {
      kind: "cards",
      dur: 15,
      eyebrow: "Write paths",
      title: "Three ways to update the cache",
      cards: [
        { title: "Write-through", body: "App writes cache → cache synchronously writes DB. Reads right after writes are fast; writes pay the toll.", tag: "Sync", tone: "good" },
        { title: "Write-behind", body: "App writes cache → DB updated asynchronously. Blazing writes — but the cache can die with unsaved data.", tag: "Async", tone: "warm" },
        { title: "Refresh-ahead", body: "Cache refreshes hot entries before they expire. Big wins if you can predict what's wanted next.", tag: "Predict", tone: "cool" },
      ],
      note: "Cache-aside + write-through together fix each other's cold-start problem.",
    },
    {
      kind: "bullets",
      dur: 14,
      eyebrow: "Invalidation",
      title: "Keeping caches honest",
      items: [
        { t: "TTL: expire every entry after a fixed window", sub: "Simplest correctness bound — stale for at most N seconds" },
        { t: "Invalidate on write when correctness demands it", sub: "Delete the key the moment the row changes" },
        { t: "Redis vs Memcached", sub: "Redis: data structures, persistence, pub-sub · Memcached: dead simple, multithreaded" },
        { t: "Watch the cold start", sub: "A restarted cache node means a thundering herd of misses" },
      ],
      note: "Cache invalidation is hard because consistency between cache and truth is hard.",
    },
    {
      kind: "quote",
      dur: 8,
      text: "There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.",
      by: "Classic programmer humor",
    },
    {
      kind: "outro",
      dur: 8,
      title: "Chapter 05 recap",
      recap: [
        "Client → CDN → web → app → database: cache everywhere",
        "Cache-aside = lazy loading, the default pattern",
        "Write-through for correctness, write-behind for speed",
        "TTLs bound staleness; invalidation is the hard part",
      ],
      next: "Chapter 06 · Asynchronous Messaging & Microservices",
    },
  ],
};
