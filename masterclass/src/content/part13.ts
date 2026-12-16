import type { Part } from './types.js';

export const part13: Part = {
  part: 13,
  slug: 'worked-designs-social-graph-query-cache-sales-rank-aws',
  title: 'Worked Designs II: Social Graph, Query Cache, Sales Rank, AWS Scaling',
  subtitle: 'Four more complete designs — and what each one teaches about scale.',
  file: 'part13-worked-designs-ii',
  scenes: [
    {
      id: 'p13-01-chapter',
      kind: 'chapter',
      chapterNo: '13',
      chapter: 'Part 13 · Worked designs',
      title: 'Worked Designs II',
      deck: 'Social graph · Query cache · Sales rank · Scaling on AWS.',
      narration: [
        'Part thirteen continues the worked designs with four more: a social graph, a query cache, a sales-rank service, and scaling a web application on AWS.',
        'Each one stresses a different axis: relationships, caching, read-heavy aggregation, and infrastructure scale-out.',
      ],
    },
    {
      id: 'p13-02-social-graph',
      chapter: 'Part 13 · Worked designs',
      title: 'Design a social graph',
      deck: 'Who follows whom — at billions of edges and lookups.',
      narration: [
        'A social graph stores who follows whom. One hundred million users with fifty friends each is five billion edges. If the service handles one billion requests a month, that is about four hundred requests per second.',
        'Use an adjacency list — a row per edge, indexed on both sides — or a specialized graph store. For celebrity accounts, keep a hybrid model: do not fan out billions of edges to one node; store the edge once and assemble at read time.',
        'Reads are lookups by user id, so shard by user id. Caching the friend list of hot users is the biggest win; the graph is read-heavy and write-light.',
        'Estimating: a few hundred bytes per edge, five billion edges, is a terabyte-class dataset that fits comfortably on a sharded SQL or wide-column store.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '100M users × 50 friends = 5B edges', sub: '1B requests/month ≈ 400 req/s.' },
          { text: 'Adjacency list indexed on both sides', sub: 'Shard by user id; read-heavy, write-light.' },
          { text: 'Hybrid model for celebrity nodes', sub: 'Assemble their followers at read time.' },
          { text: 'Cache friend lists of hot users', sub: 'A terabyte-class dataset, not a petabyte.' },
        ],
        diagram: {
          kind: 'graph',
          nodes: [
            { id: 'a', label: 'You', x: 0.5, y: 0.5, tone: 'amber' },
            { id: 'b', label: 'Alice', x: 0.1, y: 0.1, tone: 'ice' },
            { id: 'c', label: 'Bob', x: 0.9, y: 0.14, tone: 'ice' },
            { id: 'd', label: 'Carol', x: 0.08, y: 0.88, tone: 'mint' },
            { id: 'e', label: 'Celebrity', x: 0.9, y: 0.84, tone: 'rose' },
          ],
          edges: [['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'e'], ['a', 'e'], ['d', 'c']],
        },
      },
    },
    {
      id: 'p13-03-query-cache',
      chapter: 'Part 13 · Worked designs',
      title: 'Design a query cache',
      deck: 'Cache results of expensive queries with LRU eviction and low latency.',
      narration: [
        'A query cache takes a query, returns a cached result if there is one, and otherwise runs the query and stores the result. Assume ten billion queries a month — about four thousand per second — with results of roughly one kilobyte each: that is ten terabytes a month of result data, so two point seven terabytes for the ninety-day window the primer uses.',
        'The core data structure is an LRU cache keyed by the query text. A miss runs the query against the database, stores the result, and returns it.',
        'When the cache is full, evict the least recently used entry. Use a consistent hash ring to distribute cache nodes, and add a write-through or invalidation hook so updated tables expire the affected keys.',
        'Latency budget: a cache hit should be a single memory lookup; the database only ever sees the misses, which is where the capacity win comes from.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '10B queries/month ≈ 4,000 req/s', sub: '1 KB results → ~10 TB/month, ~2.7 TB for 90 days.' },
          { text: 'LRU keyed by query text', sub: 'Hit: a single memory lookup. Miss: run, store, return.' },
          { text: 'Consistent hashing across cache nodes', sub: 'Add nodes without reshuffling every key.' },
          { text: 'Invalidation on write', sub: 'A write to a table expires its dependent queries.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Query', tone: 'neutral' },
            { label: 'LRU cache', sub: 'key = query text', tone: 'amber' },
            { label: 'Database', sub: 'on miss only', tone: 'ice' },
            { label: 'Evict LRU', sub: 'when full', tone: 'mint' },
          ],
        },
      },
    },
    {
      id: 'p13-04-sales-rank',
      chapter: 'Part 13 · Worked designs',
      title: 'Design a sales rank',
      deck: 'Hundreds of billions of reads over a small, hot dataset.',
      narration: [
        'A sales-rank service reports the best-selling products by category. Ten million products, a thousand categories, a billion transactions a month, and a hundred billion reads a month — a hundred to one read-to-write ratio, at about forty thousand reads per second.',
        'The data is small: ten million products with rank and metadata is a few gigabytes, which fits in memory. The read path is a cache or in-memory store of sorted sets per category.',
        'Ranks change on an interval — hourly for the primer — so recompute them in a batch job, then atomically swap the published rank table. Serving the batch result means the read path never touches the write path.',
        'This is the classic pattern: heavy write aggregation, tiny read latency, and a batch boundary between them.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: '10M products · 1,000 categories', sub: '1B tx/month writes · 100B reads/month (100:1).' },
          { text: '≈ 40,000 reads/s — but tiny working set', sub: 'A few GB of ranks fits in memory.' },
          { text: 'Hourly batch recompute of ranks', sub: 'Sorted sets per category, swapped atomically.' },
          { text: 'Read path never touches write path', sub: 'Aggregate offline, serve from cache.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Transaction log', sub: '1B events/month', tone: 'amber' },
            { label: 'Batch job', sub: 'hourly rank compute', tone: 'ice' },
            { label: 'Rank snapshot', sub: 'sorted sets per category', tone: 'mint' },
            { label: 'Read cache', sub: '40k req/s', tone: 'violet' },
          ],
        },
      },
    },
    {
      id: 'p13-05-scaling-aws',
      chapter: 'Part 13 · Worked designs',
      title: 'Scale a web app on AWS to millions of users',
      deck: 'Ten million users, a billion writes a month, a hundred billion reads.',
      narration: [
        'The scenario: take a web application hosted on AWS from a single server to servicing millions of users — ten million users, a billion writes a month and a hundred billion reads a month, a one terabyte dataset growing thirty-six terabytes over three years.',
        'A billion writes a month is about four hundred writes per second; a hundred billion reads a month is about forty thousand reads per second. The read-to-write ratio is one hundred to one, so the architecture is all about serving reads.',
        'Start with a single server and DNS pointing at an elastic IP — the classic wrong upgrade is vertical scaling only. Then split the database off the web server, add read replicas, then a load balancer across web servers, and a CDN and cache for hot reads.',
        'Beyond a single database: shard or federate, move static assets to object storage served by a CDN, queue async work, and automate the infrastructure with autoscaling groups so capacity follows traffic.',
      ],
      visual: {
        kind: 'steps',
        orientation: 'v',
        steps: [
          { title: 'Start with a single server', body: 'DNS points at an elastic IP. The database runs on the same box. Simple and functional.', tone: 'amber' },
          { title: 'Separate the database', body: 'Move the DB to its own host; add read replicas as reads grow 100:1 over writes.', tone: 'ice' },
          { title: 'Load balancer + multiple web servers', body: 'Make web servers stateless; move sessions to Redis; autoscale behind the LB.', tone: 'mint' },
          { title: 'CDN, cache, and object storage', body: 'Static assets and media in S3 behind CloudFront; hot data in Redis/Memcached.', tone: 'violet' },
          { title: 'Shard the database', body: 'Federation or sharding when a single primary fills; then queues and async workers for spikes.', tone: 'rose' },
        ],
      },
    },
    {
      id: 'p13-06-recap',
      chapter: 'Part 13 · Worked designs',
      title: 'Recap: four more designs',
      deck: 'Relationships, cache, batch aggregation, and infrastructure scale-out.',
      narration: [
        'To recap: the social graph is about relationships and adjacency indexes; the query cache is about eviction and invalidation; the sales-rank service is about batch aggregation and a tiny read path.',
        'Scaling on AWS follows the same sequence every time: separate tiers, replicate the database, load balance the stateless web tier, put static content on a CDN, and shard when the primary fills.',
        'In each case, the arithmetic from part eleven told us which tier was the bottleneck before we drew a single box.',
        'The final part moves from systems to objects: six object-oriented design problems, plus the study guide and flash cards.',
      ],
      visual: {
        kind: 'table',
        columns: ['Design', 'Bottleneck', 'Key technique'],
        colWeights: [1.2, 1.6, 3.0],
        highlightCol: 0,
        rows: [
          ['Social graph', 'Hot reads, huge edges', 'Adjacency list, shard by user, cache'],
          ['Query cache', 'DB load on misses', 'LRU + consistent hashing + invalidation'],
          ['Sales rank', 'Read volume (100:1)', 'Hourly batch, in-memory sorted sets'],
          ['AWS scaling', 'Single primary + web tier', 'Separate tiers, replicas, CDN, shard'],
        ],
      },
      keyIdea: 'Next: object-oriented design and the study guide.',
      hold: 0.8,
    },
  ],
};
