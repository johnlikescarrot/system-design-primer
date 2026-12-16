import type { Part } from './types.js';

export const part12: Part = {
  part: 12,
  slug: 'worked-designs-pastebin-twitter-crawler-mint',
  title: 'Worked Designs I: Pastebin, Twitter, Crawler, Mint',
  subtitle: 'Four complete designs, from requirements to capacity math to the box diagram.',
  file: 'part12-worked-designs-i',
  scenes: [
    {
      id: 'p12-01-chapter',
      kind: 'chapter',
      chapterNo: '12',
      chapter: 'Part 12 · Worked designs',
      title: 'Worked Designs I',
      deck: 'Pastebin · Twitter · Web crawler · Mint — the method applied end to end.',
      narration: [
        'Part twelve is the first set of worked designs: Pastebin, Twitter, a web crawler, and Mint.',
        'Watch how each design follows the same rhythm: scope the problem, estimate with numbers, sketch the boxes, then drill into the bottleneck.',
      ],
    },
    {
      id: 'p12-02-pastebin',
      chapter: 'Part 12 · Worked designs',
      title: 'Design Pastebin.com',
      deck: 'Store plain text by key, expire it later, scale reads ten to one.',
      narration: [
        'Pastebin lets users store plain text by a unique key, with an expiry. Assume ten million users, ten million writes a month and a hundred million reads a month — a ten to one read ratio.',
        'Ten million writes a month is about four writes per second; a hundred million reads a month is about forty reads per second. At three hundred and fifty gigabytes per year of raw text, three years of data is roughly four hundred and fifty gigabytes.',
        'The object store holds the blobs; a SQL database holds the key to the object location and metadata. Reads hit a cache first: most keys are hot for a short time after creation.',
        'To scale: shard the metadata store by key, cache hot objects, expire data with a background job, and use a CDN for the read-only paste pages.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '10M writes/month ≈ 4 writes/s', sub: '100M reads/month ≈ 40 reads/s (10:1).' },
          { text: '~450 GB of text over 3 years', sub: 'Object store for blobs, SQL for metadata.' },
          { text: 'Cache hot keys and paste pages', sub: 'Most traffic lands shortly after creation.' },
          { text: 'Shard metadata by key; expire with a job', sub: 'Read-only pages served from a CDN.' },
        ],
        diagram: {
          kind: 'arch',
          tiers: [
            { label: 'EDGE', tone: 'amber', nodes: [{ label: 'CDN', sub: 'read-only paste pages', tone: 'amber' }] },
            { label: 'APP', tone: 'ice', nodes: [{ label: 'API servers', sub: 'key generation, expiry', tone: 'ice' }, { label: 'Expiry worker', sub: 'background sweep', tone: 'ice' }] },
            { label: 'DATA', tone: 'mint', nodes: [{ label: 'Metadata DB', sub: 'key → object path', tone: 'mint' }, { label: 'Object store', sub: 'text blobs', tone: 'mint' }, { label: 'Cache', sub: 'hot objects', tone: 'mint' }] },
          ],
        },
      },
    },
    {
      id: 'p12-03-twitter',
      chapter: 'Part 12 · Worked designs',
      title: 'Design Twitter',
      deck: 'Fan-out on write, served from cached timelines.',
      narration: [
        'Twitter: one hundred million active users, five hundred million tweets a day, and a hundred thousand read requests per second.',
        'The key design decision is fan-out. On write, each tweet is pushed into the timelines of the author’s followers — fan-out on write — so reading a timeline is a single cache lookup. Alternatives include fan-out on read, where the timeline is assembled at read time, and a hybrid for celebrities.',
        'Six thousand tweets per second, at about three hundred bytes of metadata each before fan-out magnification, is about one hundred and fifty three hundred gigabytes a month — call it five and a half petabytes over three years.',
        'Use a cache for each user’s timeline, a feed cache, a graph database or a sharded adjacency list for follows, and a queue between the tweet store and the fan-out workers.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '100M active users · 500M tweets/day', sub: '≈ 6k tweets/s average · 100k reads/s.' },
          { text: 'Fan-out on write, hybrid for celebrities', sub: 'Timeline is a cache lookup at read time.' },
          { text: '~150 GB/day of tweet data', sub: '≈ 5.4 PB over 3 years including indexes.' },
          { text: 'Queue decouples tweet store from fan-out', sub: 'Workers push tweets into follower timelines.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Tweet API', sub: 'write path', tone: 'amber' },
            { label: 'Tweet store', sub: 'sharded by user', tone: 'ice' },
            { label: 'Fan-out queue', sub: 'workers', tone: 'mint' },
            { label: 'Timeline cache', sub: 'per-user feed', tone: 'violet' },
          ],
        },
      },
      keyIdea: 'Fan-out is a trade: pay on write to make reads a single lookup.',
    },
    {
      id: 'p12-04-web-crawler',
      chapter: 'Part 12 · Worked designs',
      title: 'Design a web crawler',
      deck: 'Polite, breadth-first, deduplicated, and distributed.',
      narration: [
        'A web crawler starts with a set of seed URLs and expands breadth-first. One billion links refreshed in a week is about four billion crawls a month; at five hundred kilobytes per page that is two petabytes a month, and seventy-two petabytes over three years.',
        'The crawl frontier is a priority queue of URLs. A URL-seen set deduplicates, and a distributed queue partitions the frontier across workers so you can scale horizontally.',
        'Be polite: respect robots.txt, rate-limit per host, and add jitter so you do not hammer a single site. Use the sitemap and last-modified headers to prioritize recrawls.',
        'Storage is split: an object store for page content, an index for search, and a graph or link table for the crawl frontier and dedupe.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '1B links/week → 4B crawls/month', sub: '500 KB/page → 2 PB/month, 72 PB over 3 years.' },
          { text: 'Frontier queue + seen set dedupe', sub: 'Partition the frontier to scale workers.' },
          { text: 'Politeness: robots.txt, per-host limits', sub: 'Jitter and backoff per host.' },
          { text: 'Split storage by purpose', sub: 'Blobs in object store, index, link graph.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Seeds', tone: 'neutral' },
            { label: 'Frontier queue', sub: 'priority by domain', tone: 'amber' },
            { label: 'Crawler workers', sub: 'fetch + parse', tone: 'ice' },
            { label: 'Dedupe + store', sub: 'seen set, blobs, index', tone: 'mint' },
          ],
        },
      },
    },
    {
      id: 'p12-05-mint',
      chapter: 'Part 12 · Worked designs',
      title: 'Design Mint.com',
      deck: 'Aggregate banking data on a schedule, then serve analytics.',
      narration: [
        'Mint aggregates personal finance data from banks. Ten million users, thirty million accounts, five billion transactions a month — about two thousand transactions per second on the write side, and two hundred reads per second on the analytics side.',
        'A scheduled crawler on the consumer side pulls transactions from banking APIs, per-account, with rate limits and retries. Nine terabytes per year of transaction history is a realistic storage estimate.',
        'The write path is an append-heavy ingest; the read path is analytics: monthly spending by category, budgets, trends. Use a SQL store for accuracy and transactions, and an aggregation or columnar store for the analytics queries.',
        'Shard by user, deduplicate transactions, and make the ingest idempotent — a retried bank sync must not double-count spending.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '10M users · 30M accounts · 5B tx/month', sub: '≈ 2,000 tx/s writes · 200 reads/s analytics.' },
          { text: 'Scheduled bank crawlers', sub: 'Per-account queue, rate limits, retries.' },
          { text: '~9 TB/year of transaction history', sub: 'SQL for accurate money, columnar for reports.' },
          { text: 'Idempotent ingest, shard by user', sub: 'A retried sync must not double-count.' },
        ],
        diagram: {
          kind: 'arch',
          tiers: [
            { label: 'INGEST', tone: 'amber', nodes: [{ label: 'Bank crawlers', sub: 'per-account queue', tone: 'amber' }, { label: 'Normalizer', sub: 'dedupe + idempotency keys', tone: 'amber' }] },
            { label: 'SERVE', tone: 'ice', nodes: [{ label: 'API', sub: 'web + mobile', tone: 'ice' }, { label: 'Analytics', sub: 'budgets, trends', tone: 'ice' }] },
            { label: 'DATA', tone: 'mint', nodes: [{ label: 'Transaction DB', sub: 'sharded by user', tone: 'mint' }, { label: 'Analytics store', sub: 'precomputed reports', tone: 'mint' }] },
          ],
        },
      },
    },
    {
      id: 'p12-06-recap',
      chapter: 'Part 12 · Worked designs',
      title: 'Recap: four designs, one method',
      deck: 'Scope, estimate, sketch, then drill into the bottleneck.',
      narration: [
        'Notice the same method in every design: scope the problem with numbers, estimate reads, writes and storage, sketch the main components, then drill into the bottleneck.',
        'Pastebin is a storage-plus-cache problem. Twitter is a fan-out problem. The crawler is a frontier-and-dedupe problem. Mint is an idempotent ingest-plus-analytics problem.',
        'Each one also has a clear place where you would scale next if traffic increased by ten.',
        'In the next part we do four more: a social graph, a query cache, a sales-rank service, and scaling a web app on AWS.',
      ],
      visual: {
        kind: 'cards',
        cols: 4,
        cards: [
          { tag: 'PASTEBIN', title: 'Storage + cache', body: 'Shard by key, CDN on reads, expire with a worker.', tone: 'amber' },
          { tag: 'TWITTER', title: 'Fan-out', body: 'Push timelines on write; hybrid for celebrities.', tone: 'ice' },
          { tag: 'CRAWLER', title: 'Frontier + dedupe', body: 'Priority queue, seen set, politeness per host.', tone: 'mint' },
          { tag: 'MINT', title: 'Idempotent ingest', body: 'Bank sync at 2k tx/s; analytics on the side.', tone: 'violet' },
        ],
      },
      keyIdea: 'Next: four more worked designs.',
      hold: 0.8,
    },
  ],
};
