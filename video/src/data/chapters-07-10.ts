import { ChapterDef } from '../types.ts';

export const CHAPTERS_07_10: ChapterDef[] = [
  // =========================================================================
  // CHAPTER 07 — CASE STUDIES II: WEB CRAWLER & MINT.COM (7 scenes)
  // =========================================================================
  {
    index: 7,
    slug: 'ch07-crawler-mint',
    shortTitle: 'Crawler & Mint',
    title: 'Case Studies: Web Crawler & Mint.com',
    description: 'Complete 4-step designs for a petabyte-scale Web Crawler and Mint.com personal finance aggregator.',
    scenes: [
      {
        id: '07-01',
        label: 'Intro',
        narration:
          'Chapter seven contrasts two workloads: a petabyte-scale web crawler avoiding loops, and Mint, a write-heavy financial aggregator.',
        layout: {
          kind: 'chapter',
          number: '07',
          eyebrow: 'Chapter Seven · Case Studies 04 & 05',
          title: 'Web Crawler & Mint.com',
          subtitle: 'Crawling seventy-two petabytes of web pages and categorizing five billion monthly transactions.',
          ghost: 'CRAWL',
          outline: [
            'Web Crawler — scope, constraints & 72 PB math',
            'Web Crawler — core loop, classes & deduplication',
            'Web Crawler — scaled architecture & DNS/socket tuning',
            'Mint.com — write-heavy scope & usage math',
            'Mint.com — async extraction, categorizer & budget',
            'Mint.com — scaled architecture & archival',
          ],
        },
      },
      {
        id: '07-02',
        label: 'Crawler Math',
        narration:
          'Build a web crawler from scratch without Solr or Nutch. One billion links refreshed weekly equal four billion crawls per month, or two petabytes monthly and seventy-two petabytes in three years, alongside forty thousand searches per second.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 04 · Design a Web Crawler',
          title: 'Requirements, Constraints & 72 PB Math',
          subtitle: 'Step 1 — Avoid infinite loops on cyclic web graphs; build reverse index and static titles/snippets.',
          ratio: '50-50',
          stats: [
            { value: '1B', label: 'Links', detail: '4B crawls / mo', tone: 'accent' },
            { value: '2 PB/mo', label: 'Stored pages', detail: '72 PB / 3 yr', tone: 'terracotta' },
            { value: '1,600 WPS', label: 'Crawl writes', detail: '500 KB / page', tone: 'slate' },
            { value: '40K RPS', label: 'Searches', detail: '100B / mo', tone: 'sage' },
          ],
          bullets: [
            { lead: 'In scope:', text: 'Crawl URLs → build reverse index + static titles/snippets · Search term → relevant pages · HA.', tone: 'sage' },
            { lead: 'Out of scope:', text: 'Search analytics, personalized results, PageRank.', tone: 'terracotta' },
            { lead: 'No Solr / Nutch:', text: 'Exercise traditional building blocks (NoSQL KV, Redis sorted sets, queues).' },
            { lead: 'Key assumptions:', text: 'Anonymous users · Skewed queries · Weekly avg refresh (faster for popular sites) · Must avoid graph cycles.' },
          ],
          diagram: {
            type: 'graph',
            viewBox: [640, 390],
            caption: 'Crawl & search high-level separation',
            nodes: [
              { id: 'c', label: 'Crawler Service', sublabel: '1,600 pages/s', kind: 'worker', x: 160, y: 120, w: 205, h: 72, tone: 'accent' },
              { id: 'db', label: 'NoSQL KV + Redis', sublabel: 'links_to_crawl\ncrawled_links', kind: 'nosql', x: 160, y: 290, w: 215, h: 78, tone: 'slate' },
              { id: 'ri', label: 'Reverse Index', sublabel: 'word → pages', kind: 'search', x: 475, y: 100, w: 195, h: 66, tone: 'sage' },
              { id: 'ds', label: 'Document Svc', sublabel: 'title + snippet', kind: 'object', x: 475, y: 205, w: 195, h: 66, tone: 'sage' },
              { id: 'q', label: 'Query API', sublabel: '40K RPS', kind: 'app', x: 475, y: 315, w: 195, h: 62, tone: 'accent' },
            ],
            edges: [
              { from: 'c', to: 'db', bidirectional: true },
              { from: 'c', to: 'ri', label: 'queue' },
              { from: 'c', to: 'ds', label: 'queue' },
              { from: 'q', to: 'ri', dashed: true },
              { from: 'q', to: 'ds', dashed: true },
            ],
          },
        },
      },
      {
        id: '07-03',
        label: 'Crawler Core',
        narration:
          'Store ranked links to crawl in a Redis sorted set and crawled links in NoSQL with page signatures. Lower priority on similar signatures to break cycles, dedup with MapReduce, compare via Jaccard or cosine, and obey robots.txt.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Case Study 04 · Core Loop & Deduplication',
          title: 'Crawler Classes, Cycle Guards & Freshness',
          subtitle: 'Seed with popular hub sites (e.g. Yahoo, DMOZ) if no initial ranked list exists.',
          ratio: '50-50',
          codes: [
            {
              title: 'web_crawler_snippets.py',
              language: 'python',
              compact: true,
              code: `class Crawler:
    def crawl(self):
        while (page := self.data_store.extract_max_priority_page()):
            if self.data_store.crawled_similar(page.signature):
                self.data_store.reduce_priority_link_to_crawl(page.url)
            else:
                self.crawl_page(page) # enqueue index & doc, save sig`,
            },
            {
              title: 'web_crawler_mapreduce.py — Deduplicate 1B URLs',
              language: 'python',
              compact: true,
              code: `class RemoveDuplicateUrls(MRJob):
    def mapper(self, _, line):
        yield line, 1
    def reducer(self, key, values):
        total = sum(values)
        if total == 1:
            yield key, total`,
            },
          ],
          bullets: [
            { lead: 'PagesDataStore:', text: 'add/remove/reduce_priority, extract_max_priority_page, insert_crawled_link, crawled_similar.' },
            { lead: 'Async indexing:', text: 'Enqueue jobs to Reverse Index Service queue and Document Service queue.' },
            { lead: 'Duplicate URLs:', text: 'Small list: `sort | uniq`. 1B URLs: MapReduce `RemoveDuplicateUrls`.' },
            { lead: 'Duplicate content:', text: 'Compare page signatures with Jaccard index or cosine similarity.', tone: 'accent' },
            { lead: 'Freshness & politeness:', text: 'Store `timestamp` (1-week default; mine mean update interval) + respect `Robots.txt`.', tone: 'sage' },
            { lead: 'Search API:', text: 'GET /api/v1/search?query=hello+world → parse/tokenize → Reverse Index rank → Doc titles/snippets.' },
          ],
        },
      },
      {
        id: '07-04',
        label: 'Crawler Scale',
        narration:
          'To scale, cache hot queries in RAM, shard and federate reverse index and document services, add a local DNS cache, pool connections, and size bandwidth generously.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 04 · Step 4',
          title: 'Web Crawler — Scaled Architecture',
          subtitle: 'Relieves 40K RPS skewed search traffic and removes crawler DNS/socket bottlenecks.',
          diagram: {
            type: 'graph',
            viewBox: [1200, 400],
            caption: 'Scaled Web Crawler & Search architecture',
            nodes: [
              { id: 'u', label: 'Client', kind: 'client', x: 75, y: 145, w: 112, h: 58, tone: 'accent' },
              { id: 'lb', label: 'LB + Web', sublabel: 'Reverse Proxy', kind: 'lb', x: 245, y: 145, w: 150, h: 64, tone: 'slate' },
              { id: 'qa', label: 'Query API', sublabel: '40K RPS', kind: 'app', x: 455, y: 145, w: 150, h: 64, tone: 'sage' },
              { id: 'mc', label: 'Memory Cache', sublabel: 'Hot queries', kind: 'cache', x: 685, y: 78, w: 168, h: 56, tone: 'accent' },
              { id: 'ri', label: 'Reverse Index', sublabel: 'Sharded / Fed', kind: 'search', x: 930, y: 95, w: 185, h: 64, tone: 'sage' },
              { id: 'ds', label: 'Document Svc', sublabel: 'Sharded / Fed', kind: 'object', x: 930, y: 205, w: 185, h: 64, tone: 'sage' },
              { id: 'iq', label: 'Index & Doc\nQueues', kind: 'queue', x: 685, y: 240, w: 160, h: 60, tone: 'accent' },
              { id: 'cw', label: 'Crawler Pool', sublabel: 'Conn pool · Local DNS', kind: 'worker', x: 420, y: 315, w: 205, h: 68, tone: 'terracotta' },
              { id: 'ns', label: 'NoSQL + Redis', sublabel: 'Frontier + Sigs', kind: 'nosql', x: 165, y: 315, w: 180, h: 64, tone: 'slate' },
              { id: 'www', label: 'The Web', sublabel: '1B URLs · Robots.txt', kind: 'dns', x: 1110, y: 315, w: 152, h: 64 },
            ],
            edges: [
              { from: 'u', to: 'lb' },
              { from: 'lb', to: 'qa' },
              { from: 'qa', to: 'mc', tone: 'accent' },
              { from: 'qa', to: 'ri', tone: 'sage' },
              { from: 'qa', to: 'ds', tone: 'sage' },
              { from: 'cw', to: 'ns', bidirectional: true },
              { from: 'cw', to: 'iq', tone: 'accent' },
              { from: 'iq', to: 'ri' },
              { from: 'iq', to: 'ds' },
              { from: 'cw', to: 'www', label: 'crawl', dashed: true, tone: 'terracotta' },
            ],
          },
          strip: [
            { label: 'Local DNS Cache', value: 'Crawler caches DNS lookups & refreshes periodically to avoid DNS bottlenecks.', tone: 'accent' },
            { label: 'Connections', value: 'Connection pooling cuts socket overhead & RAM (UDP option noted).', tone: 'slate' },
            { label: 'Sharding & Bandwidth', value: 'Heavily shard/federate Reverse Index & Doc Service; provision high bandwidth.', tone: 'sage' },
          ],
        },
      },
      {
        id: '07-05',
        label: 'Mint.com Math',
        narration:
          'Mint.com connects thirty million financial accounts for ten million users and is ten-to-one write-heavy: five billion transactions monthly equal two thousand writes and two hundred reads per second, totaling nine terabytes in three years.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 05 · Design Mint.com',
          title: 'Write-Heavy Requirements & Usage Math',
          subtitle: 'Step 1 — Users swipe cards daily, but check dashboards rarely (10:1 write-to-read ratio).',
          ratio: '50-50',
          stats: [
            { value: '10M', label: 'Users', detail: '30M accounts', tone: 'accent' },
            { value: '10:1', label: 'Write : Read', detail: '5B : 500M / mo', tone: 'terracotta' },
            { value: '2K WPS', label: 'Transactions/s', detail: '~50 B / tx', tone: 'terracotta' },
            { value: '200 RPS', label: 'Reads / sec', detail: '250 GB/mo · 9 TB/3y', tone: 'sage' },
          ],
          bullets: [
            { lead: 'In scope:', text: 'Link bank account · Daily tx extraction (active past 30d) · Auto-categorize + manual override · Monthly spending by category · Budget recommendations & alerts · HA.', tone: 'sage' },
            { lead: 'Out of scope:', text: 'Additional logging & analytics.', tone: 'terracotta' },
            { lead: 'Budget & sellers:', text: '10 categories/user = 100M budget items · 50,000 sellers (Housing, Food, Gas, Shopping).' },
            { lead: 'Tx size (~50 B):', text: 'user_id (8B) + created_at (5B) + seller (32B) + amount (5B).' },
          ],
          code: {
            title: 'Core SQL Tables (Mint.com — DECIMAL for money!)',
            language: 'sql',
            compact: true,
            code: `accounts (id PK, created_at, last_update, account_url VARCHAR(255),
          account_login VARCHAR(32), account_password_hash CHAR(64),
          user_id FK) -- idx: id, user_id, created_at

transactions (id PK, created_at, seller VARCHAR(32),
              amount DECIMAL, user_id FK)

monthly_spending (id PK, month_year DATE, category VARCHAR(32),
                  amount DECIMAL, user_id FK) -- + budget_overrides`,
          },
          diagram: {
            type: 'graph',
            viewBox: [580, 390],
            caption: 'Async transaction extraction triggers: first link, manual refresh, or daily (active 30d)',
            nodes: [
              { id: 'a', label: 'Accounts API', sublabel: 'POST /api/v1/account', kind: 'app', x: 150, y: 80, w: 210, h: 62, tone: 'accent' },
              { id: 'q', label: 'SQS / RabbitMQ', sublabel: 'Async extract job', kind: 'queue', x: 430, y: 80, w: 195, h: 62, tone: 'accent' },
              { id: 'ex', label: 'Tx Extraction', sublabel: 'Fetch bank → S3 raw', kind: 'worker', x: 290, y: 195, w: 225, h: 66, tone: 'slate' },
              { id: 'cat', label: 'Category Svc', sublabel: '50K map (12 MB) + heap', kind: 'service', x: 110, y: 315, w: 190, h: 64, tone: 'sage' },
              { id: 'bud', label: 'Budget Svc', sublabel: 'Monthly totals', kind: 'service', x: 315, y: 315, w: 175, h: 64, tone: 'sage' },
              { id: 'not', label: 'Notify Svc', sublabel: 'Budget alerts', kind: 'service', x: 495, y: 315, w: 145, h: 64, tone: 'terracotta' },
            ],
            edges: [
              { from: 'a', to: 'q' },
              { from: 'q', to: 'ex' },
              { from: 'ex', to: 'cat' },
              { from: 'ex', to: 'bud' },
              { from: 'bud', to: 'not', dashed: true },
            ],
          },
        },
      },
      {
        id: '07-06',
        label: 'Mint.com Core',
        narration:
          'Queue slow bank syncs asynchronously. A 50,000-seller dictionary fits in 12 MB of RAM, backed by a heap of user overrides. Income-tier templates avoid 100 million default budget rows.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Case Study 05 · Smart Memory & Storage Tricks',
          title: 'Categorizer, Budget Template & MapReduce',
          subtitle: 'Use DECIMAL for currency, keep only user overrides, and offload monthly aggregation via MapReduce.',
          ratio: '52-48',
          codes: [
            {
              title: 'mint_snippets.py — Categorizer & Budget',
              language: 'python',
              compact: true,
              code: `class Categorizer: # 50K sellers × 255B ≈ 12 MB RAM!
    def categorize(self, tx):
        if tx.seller in self.seller_map:
            return self.seller_map[tx.seller]
        if tx.seller in self.crowd_overrides: # O(1) top heap
            return self.crowd_overrides[tx.seller].peek_min()

class Budget: # Avoids storing 100M default rows!
    def create_template(self): # 40% housing, 20% food, 10% gas...
        return {HOUSING: self.income*.4, FOOD: self.income*.2, ...}`,
            },
            {
              title: 'mint_mapreduce.py — SpendingByCategory',
              language: 'python',
              compact: true,
              code: `class SpendingByCategory(MRJob):
    def mapper(self, _, line): # raw S3 TSV log
        uid, ts, seller, amt = line.split('\\t')
        if self.extract_ym(ts) == self.current_ym:
            yield (uid, self.current_ym, self.cat(seller)), amt
    def reducer(self, key, values):
        yield key, sum(values)`,
            },
          ],
          bullets: [
            { lead: '12 MB seller map:', text: '50,000 sellers × 255 bytes easily stays in RAM for O(1) lookups.', tone: 'sage' },
            { lead: 'Crowdsource heap:', text: 'Unknown sellers pick the most popular manual user override in O(1).' },
            { lead: 'No auto re-cat:', text: 'Manual user override stays pinned; no silent overwriting.' },
            { lead: 'Template + overrides:', text: 'Store only user edits in `budget_overrides` instead of 100M rows.', tone: 'accent' },
            { lead: 'MapReduce offload:', text: 'Analyze raw S3 transaction logs instead of hammering the SQL DB with 5B-row scans.' },
          ],
        },
      },
      {
        id: '07-07',
        label: 'Mint.com Scale',
        narration:
          'At scale, serve summaries via cache-aside. Keep one hot month in SQL, archive older logs to S3 and Redshift, and shard or federate for 2,000 writes per second.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 05 · Step 4',
          title: 'Mint.com — Scaled Architecture',
          subtitle: 'Cache-aside dashboards + 1-month hot OLTP retention + warehouse archival.',
          diagram: {
            type: 'graph',
            viewBox: [1200, 400],
            caption: 'Scaled Mint.com architecture (2K WPS writes · 200 RPS reads)',
            nodes: [
              { id: 'c', label: 'Client', kind: 'client', x: 74, y: 195, w: 112, h: 60, tone: 'accent' },
              { id: 'lb', label: 'LB + Web', kind: 'lb', x: 235, y: 195, w: 142, h: 64, tone: 'slate' },
              { id: 'aa', label: 'Accounts API', kind: 'app', x: 430, y: 110, w: 152, h: 58, tone: 'terracotta' },
              { id: 'ra', label: 'Read API', kind: 'app', x: 430, y: 280, w: 152, h: 58, tone: 'sage' },
              { id: 'q', label: 'Queue', sublabel: 'SQS / RabbitMQ', kind: 'queue', x: 640, y: 110, w: 155, h: 58, tone: 'accent' },
              { id: 'ex', label: 'Extract + Cat\n+ Budget', kind: 'worker', x: 865, y: 110, w: 175, h: 66, tone: 'slate' },
              { id: 'mc', label: 'Memory Cache', sublabel: 'Cache-aside', kind: 'cache', x: 640, y: 280, w: 158, h: 58, tone: 'accent' },
              { id: 'db', label: 'SQL M/S + RR', sublabel: '1-mo hot · sharded', kind: 'sql', x: 865, y: 280, w: 175, h: 64, tone: 'terracotta' },
              { id: 's3', label: 'Object Store', sublabel: '250 GB/mo raw', kind: 'object', x: 1100, y: 110, w: 162, h: 60, tone: 'sage' },
              { id: 'an', label: 'Analytics DB', sublabel: 'Redshift / BigQuery', kind: 'warehouse', x: 1100, y: 280, w: 168, h: 62, tone: 'slate' },
            ],
            edges: [
              { from: 'c', to: 'lb' },
              { from: 'lb', to: 'aa' },
              { from: 'lb', to: 'ra' },
              { from: 'aa', to: 'q' },
              { from: 'q', to: 'ex' },
              { from: 'ex', to: 's3', tone: 'sage' },
              { from: 'ex', to: 'db', tone: 'terracotta' },
              { from: 'ra', to: 'mc', tone: 'accent' },
              { from: 'ra', to: 'db', tone: 'sage' },
              { from: 's3', to: 'an', label: 'MapReduce', dashed: true },
            ],
          },
          strip: [
            { label: 'Hot / Cold Split', value: 'Keep only 1 month of transactions in SQL; archive rest in S3 & Redshift/BigQuery.', tone: 'slate' },
            { label: 'Write Scaling (2K WPS)', value: 'Heavy for 1 SQL master — apply federation, sharding, denormalization or NoSQL.', tone: 'terracotta' },
            { label: 'Read Cache-Aside', value: 'Cache sessions, category summaries & recent transactions in Redis/Memcached.', tone: 'sage' },
          ],
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 08 — SOCIAL GRAPH, QUERY CACHE & SALES RANK (7 scenes)
  // =========================================================================
  {
    index: 8,
    slug: 'ch08-graph-cache-rank',
    shortTitle: 'Graph, Cache & Rank',
    title: 'Social Graph, Query Cache & Sales Rank',
    description: 'Complete 4-step designs for distributed social network shortest path, search query LRU cache, and Amazon sales rank by category.',
    scenes: [
      {
        id: '08-01',
        label: 'Intro',
        narration:
          'Chapter eight finishes our eight solutions: social graph shortest path, a distributed query cache, and Amazon sales rank by category.',
        layout: {
          kind: 'chapter',
          number: '08',
          eyebrow: 'Chapter Eight · Case Studies 06, 07 & 08',
          title: 'Social Graph, Query Cache & Sales Rank',
          subtitle: 'Distributed BFS, sharded LRU caches, and two-step MapReduce distributed sorting.',
          ghost: 'GRAPH',
          outline: [
            'Social Graph — 5B edges & distributed BFS',
            'Social Graph — 7 optimizations & bidirectional BFS',
            'Query Cache — 2.7 TB/mo & O(1) LRU structure',
            'Query Cache — 3 cluster topologies & sharding',
            'Amazon Sales Rank — 2-step MapReduce sort',
            'Amazon Sales Rank — scaled architecture',
          ],
        },
      },
      {
        id: '08-02',
        label: 'Social Graph BFS',
        narration:
          'Find the shortest path across 100 million users and 5 billion edges without a graph DB. Shard users on Person Servers via a Lookup Service, tracking visited IDs externally in BFS.',
        layout: {
          kind: 'code-split',
          eyebrow: 'Case Study 06 · Social Network Data Structures',
          title: 'Scope & Distributed Breadth-First Search',
          subtitle: '100M users × 50 friends = 5B edges · 1B searches/mo (400 RPS) · No Neo4j or GraphQL.',
          ratio: '48-52',
          codes: [
            {
              title: 'social_graph_snippets.py',
              language: 'python',
              compact: true,
              code: `class UserGraphService:
    def person(self, person_id):
        srv = self.lookup.lookup_person_server(person_id)
        return srv.people([person_id])

    def _shortest_path(self, src_key, dst_key):
        q = deque([self.person(src_key)])
        prev = {src_key: None}
        visited = {src_key} # don't mutate remote nodes!
        while q:
            node = q.popleft()
            if node.id == dst_key: return prev
            for fid in node.friend_ids:
                if fid not in visited:
                    visited.add(fid); prev[fid] = node.id
                    q.append(self.person(fid))`,
            },
          ],
          diagram: {
            type: 'graph',
            viewBox: [640, 320],
            caption: 'GET /api/v1/friend_search?person_id=1234',
            nodes: [
              { id: 'sa', label: 'Search API', sublabel: '400 RPS', kind: 'app', x: 105, y: 160, w: 148, h: 60, tone: 'slate' },
              { id: 'ug', label: 'User Graph Svc', sublabel: 'BFS + visited_ids', kind: 'service', x: 300, y: 160, w: 170, h: 68, tone: 'accent' },
              { id: 'ls', label: 'Lookup Service', sublabel: 'id → shard', kind: 'dns', x: 300, y: 52, w: 170, h: 52 },
              { id: 'p1', label: 'Person Srv 1', kind: 'sql', x: 525, y: 75, w: 155, h: 52, tone: 'sage' },
              { id: 'p2', label: 'Person Srv 2', kind: 'sql', x: 525, y: 160, w: 155, h: 52, tone: 'sage' },
              { id: 'p3', label: 'Person Srv N', kind: 'sql', x: 525, y: 245, w: 155, h: 52, tone: 'sage' },
            ],
            edges: [
              { from: 'sa', to: 'ug' },
              { from: 'ug', to: 'ls', bidirectional: true, dashed: true },
              { from: 'ug', to: 'p1' },
              { from: 'ug', to: 'p2' },
              { from: 'ug', to: 'p3' },
            ],
          },
          bullets: [
            { lead: 'External `visited`:', text: 'Concurrent searches cannot mutate a `visit_state` flag on shared user records.' },
          ],
        },
      },
      {
        id: '08-03',
        label: 'Graph Scale',
        narration:
          'Avoid hopping machines per friend. Batch lookups per server, shard by geography, cache traversals, run bidirectional BFS, favor high-degree hubs, and cap hops or time.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Case Study 06 · Step 4 Optimizations',
          title: 'Social Graph — 7 Key Scaling Optimizations',
          subtitle: 'Plus place a Memory Cache (Redis/Memcached) in front of Person Servers for the 400 RPS read load.',
          cols: 4,
          dense: true,
          cards: [
            { index: '01', title: 'Cache Traversals', tone: 'accent', summary: 'Store complete or partial BFS paths in Memory Cache for repeated or popular lookups.' },
            { index: '02', title: 'Offline Batch BFS', tone: 'slate', summary: 'Pre-compute common paths offline and persist them in a NoSQL database.' },
            { index: '03', title: 'Batch RPC Lookups', tone: 'sage', summary: 'Group friend IDs hosted on the same Person Server to cut cross-machine network jumps.' },
            { index: '04', title: 'Shard by Location', tone: 'accent', summary: 'Friends typically live near each other — geo-sharding keeps edges local to one shard.' },
            { index: '05', title: 'Bidirectional BFS', tone: 'sage', summary: 'Search simultaneously from source AND destination, then merge where frontiers meet.' },
            { index: '06', title: 'High-Degree Hubs', tone: 'slate', summary: 'Expand well-connected users first to shrink degrees of separation quickly.' },
            { index: '07', title: 'Hop / Time Limits', tone: 'terracotta', summary: 'Bound BFS by max hops or elapsed time; prompt user before searching deeper.' },
            { index: 'ALT', title: 'Graph DB / GraphQL', tone: 'neutral', summary: 'If unconstrained by the prompt, use Neo4j or a graph-native query layer like GraphQL.' },
          ],
          callout: {
            label: 'Why Bidirectional BFS?',
            text: 'Expanding branching factor b=50: one-way depth 4 = 50⁴ (6.25M) vs two-way depth 2 = 2 × 50² (5,000) nodes!',
            tone: 'sage',
          },
        },
      },
      {
        id: '08-04',
        label: 'Query Cache LRU',
        narration:
          'Next, cache search queries for 10 million users at 4,000 reads per second. Ten billion monthly queries at 270 bytes take 2.7 TB, so build an O of 1 LRU cache with a hash map, doubly-linked list, and TTL.',
        layout: {
          kind: 'split',
          eyebrow: 'Case Study 07 · Search Engine Query Cache',
          title: 'Scope & O(1) LRU Cache Structure',
          subtitle: '10M users · 10B queries/mo (4,000 RPS) · 270 B/entry (50B query + 20B title + 200B snippet) = 2.7 TB/mo max.',
          ratio: '42-58',
          bullets: [
            { lead: 'Cache hit:', text: 'Query API checks Memory Cache → move node to head of LRU list → return results.', tone: 'sage' },
            { lead: 'Cache miss:', text: 'Parse query → Reverse Index + Document Service → insert at head; evict tail if at MAX_SIZE.', tone: 'accent' },
            { lead: 'Update triggers:', text: 'Page content changes, page added/removed, or page rank changes.' },
            { lead: 'Simplest expiry:', text: 'Attach a TTL to every cached entry (cache-aside pattern).', tone: 'slate' },
            { lead: 'Why both structures?', text: 'Hash map gives O(1) key lookup; doubly-linked list gives O(1) promote & tail eviction.' },
          ],
          diagram: {
            type: 'custom',
            id: 'lru-structure',
            caption: 'Hash Map + Doubly-Linked List backing O(1) get() and set()',
          },
        },
      },
      {
        id: '08-05',
        label: 'Cache Cluster',
        narration:
          'Across many machines, compare three options: per-node caches suffer low hits; full copies waste RAM; sharding with consistent hashing maximizes both hit rate and memory efficiency.',
        layout: {
          kind: 'compare',
          eyebrow: 'Case Study 07 · Step 4 Distributed Cache',
          title: 'Expanding the Memory Cache to Many Machines',
          subtitle: 'Three options to scale past one server’s RAM and 4,000 RPS (plus LB, Web, and Query API pools).',
          columns: [
            {
              eyebrow: 'Option 1',
              title: 'Own Cache per Node',
              subtitle: 'Independent local caches',
              tone: 'terracotta',
              bullets: [
                { lead: 'Pro:', text: 'Very simple to set up; zero cross-node routing.' },
                { lead: 'Con:', text: 'Same query hits different nodes → duplicated entries and low cache hit rate!', tone: 'terracotta' },
              ],
              footer: 'Verdict: Avoid for large clusters',
            },
            {
              eyebrow: 'Option 2',
              title: 'Full Copy per Node',
              subtitle: 'Replicated on every box',
              tone: 'slate',
              bullets: [
                { lead: 'Pro:', text: 'Simple reads; any node can answer any cached query.' },
                { lead: 'Con:', text: 'Very inefficient RAM usage — total capacity equals only 1 machine; costly invalidation.', tone: 'terracotta' },
              ],
              footer: 'Verdict: Only for tiny hot datasets',
            },
            {
              eyebrow: 'Option 3 · Winner',
              title: 'Sharded Cluster',
              subtitle: 'machine = hash(query)',
              tone: 'sage',
              bullets: [
                { lead: 'Pro:', text: 'Combines RAM across all machines and maximizes cache hit rate!', tone: 'sage' },
                { lead: 'Consistent hashing:', text: 'Minimizes key reshuffling when cache nodes are added or fail.' },
                { lead: 'Con:', text: 'Higher complexity and extra network hop to target shard.' },
              ],
              footer: 'Verdict: Recommended at scale',
            },
          ],
          callout: {
            label: 'Routing Formula',
            text: 'Query API hashes normalized query with consistent hashing to hit the owning cache shard directly.',
            formula: 'shard = consistent_hash(query)',
            tone: 'sage',
          },
        },
      },
      {
        id: '08-06',
        label: 'Sales Rank MR',
        narration:
          'Eighth, Amazon sales rank: 10 million products, 1,000 categories, 400 writes and 40,000 reads per second, hourly. A two-step MapReduce sums weekly sales, then moves quantity into the key for a free sort.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 08 · Amazon Sales Rank by Category',
          title: 'Scope & 2-Step MapReduce Distributed Sort',
          subtitle: '10M products · 1,000 categories · 1B tx/mo (400 WPS) · 100B reads/mo (40K RPS, 100:1) · 40 GB/mo (1.44 TB/3yr).',
          diagram: {
            type: 'custom',
            id: 'sales-rank-mr',
            caption: 'sales_rank_mapreduce.py — SalesRanker 2-step MRJob on S3 TSV logs (40 B/tx)',
          },
          strip: [
            { label: 'Constraints', value: 'Past week’s top products · Items can span multiple categories · No subcategories · Hourly update.', tone: 'accent' },
            { label: 'Step 1 (Aggregate)', value: 'mapper emits (category, product_id), qty · reducer sums total sold.', tone: 'slate' },
            { label: 'Step 2 (Sort)', value: 'mapper_sort emits (category, qty), product_id · shuffle/sort orders globally!', tone: 'sage' },
            { label: 'SQL Output', value: 'sales_rank (id PK, category_id, total_sold, product_id) — all 3 indexed.', tone: 'terracotta' },
          ],
        },
      },
      {
        id: '08-07',
        label: 'Sales Rank Scale',
        narration:
          'Write raw logs to S3 instead of running your own DFS, save ranks in indexed SQL plus Redshift, and serve 40,000 reads per second from memory cache.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'Case Study 08 · Step 4',
          title: 'Amazon Sales Rank — Scaled Architecture',
          subtitle: 'GET /api/v1/popular?category_id=1234 — reads are heavily skewed and hourly, making caching trivial and huge.',
          diagram: {
            type: 'graph',
            viewBox: [1180, 390],
            caption: 'Scaled Sales Rank architecture (40 GB/mo S3 logs · 40K RPS reads)',
            nodes: [
              { id: 'c', label: 'Client', kind: 'client', x: 74, y: 195, w: 112, h: 60, tone: 'accent' },
              { id: 'lb', label: 'LB + Web', sublabel: 'CDN for static', kind: 'lb', x: 235, y: 195, w: 145, h: 64, tone: 'slate' },
              { id: 'sa', label: 'Sales API', sublabel: '400 WPS logs', kind: 'app', x: 435, y: 110, w: 155, h: 60, tone: 'terracotta' },
              { id: 'ra', label: 'Read API', sublabel: '40K RPS', kind: 'app', x: 435, y: 280, w: 155, h: 60, tone: 'sage' },
              { id: 's3', label: 'Amazon S3', sublabel: 'Raw TSV · 40GB/mo', kind: 'object', x: 665, y: 110, w: 175, h: 60, tone: 'accent' },
              { id: 'mr', label: 'Sales Rank Svc', sublabel: 'Hourly MapReduce', kind: 'worker', x: 905, y: 110, w: 180, h: 64, tone: 'slate' },
              { id: 'mc', label: 'Memory Cache', sublabel: 'Top-K / category', kind: 'cache', x: 665, y: 280, w: 170, h: 60, tone: 'accent' },
              { id: 'db', label: 'SQL sales_rank', sublabel: 'M/S + Read Replicas', kind: 'sql', x: 905, y: 280, w: 185, h: 64, tone: 'sage' },
              { id: 'an', label: 'Analytics DB', sublabel: 'Redshift / BigQuery', kind: 'warehouse', x: 1105, y: 195, w: 148, h: 64, tone: 'slate' },
            ],
            edges: [
              { from: 'c', to: 'lb' },
              { from: 'lb', to: 'sa' },
              { from: 'lb', to: 'ra' },
              { from: 'sa', to: 's3', tone: 'terracotta' },
              { from: 's3', to: 'mr' },
              { from: 'mr', to: 'db', tone: 'sage' },
              { from: 'mr', to: 'an', dashed: true },
              { from: 'ra', to: 'mc', tone: 'accent' },
              { from: 'ra', to: 'db', tone: 'sage' },
            ],
          },
          strip: [
            { label: 'Why S3?', value: 'Managed object store handles 40 GB/mo without operating HDFS yourself.', tone: 'accent' },
            { label: 'Caching 40K RPS', value: 'Only 1,000 categories updated hourly — tiny hot footprint in RAM!', tone: 'sage' },
            { label: 'Write & Miss Scaling', value: 'Federation, sharding, denormalization, or NoSQL if peaks exceed SQL M/S.', tone: 'terracotta' },
          ],
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 09 — OBJECT-ORIENTED DESIGN: ALL 6 SOLUTIONS (7 scenes)
  // =========================================================================
  {
    index: 9,
    slug: 'ch09-ood-solutions',
    shortTitle: 'OO Design',
    title: 'Object-Oriented Design Solutions',
    description: 'All 6 complete OOD interview blueprints: Hash Map, LRU Cache, Call Center, Deck of Cards (Blackjack), Parking Lot, and Online Chat Server.',
    scenes: [
      {
        id: '09-01',
        label: 'Intro',
        narration:
          'Chapter nine covers all six object-oriented design solutions from the repository: Hash Map, LRU Cache, Call Center, Deck of Cards, Parking Lot, and Online Chat Server.',
        layout: {
          kind: 'chapter',
          number: '09',
          eyebrow: 'Chapter Nine · Low-Level Design (LLD)',
          title: 'Object-Oriented Design Interviews',
          subtitle: 'Clarify constraints first, pick clean enums and abstract base classes, and define minimal crisp responsibilities.',
          ghost: 'OOD',
          outline: [
            '01 · Hash Map (separate chaining)',
            '02 · LRU Cache (hash map + doubly-linked list)',
            '03 · Call Center (ranked escalation & deque)',
            '04 · Deck of Cards extended to Blackjack',
            '05 · Parking Lot (multi-level, vehicle spot fit)',
            '06 · Online Chat Server (+ Circular Array note)',
          ],
        },
      },
      {
        id: '09-02',
        label: 'Hash Map',
        narration:
          'For a hash map, clarify integer keys and separate chaining, ignoring resizing initially. Hash modulo table size into a bucket array of lists holding Item objects, supporting set, get, and remove in average constant time.',
        layout: {
          kind: 'code-split',
          eyebrow: 'OOD 01 · Design a Hash Map',
          title: 'HashTable with Separate Chaining',
          subtitle: 'Scope: integer keys, chaining collisions, ignore load factor/resizing, assume valid inputs & fits in RAM.',
          ratio: '46-54',
          codes: [
            {
              title: 'hash_map.py',
              language: 'python',
              compact: true,
              code: `class Item:
    def __init__(self, key, value):
        self.key, self.value = key, value

class HashTable:
    def __init__(self, size):
        self.size = size
        self.table = [[] for _ in range(size)]
    def _hash(self, key): return key % self.size
    def set(self, key, value):
        bucket = self.table[self._hash(key)]
        for it in bucket:
            if it.key == key: it.value = value; return
        bucket.append(Item(key, value))
    def get(self, key): # scan bucket else raise KeyError
    def remove(self, key): # del match else raise KeyError`,
            },
          ],
          diagram: { type: 'custom', id: 'hash-table-chaining' },
          bullets: [
            { lead: 'Complexity:', text: 'O(1) average set/get/remove; O(n) worst case if all keys collide.', tone: 'accent' },
            { lead: 'Follow-ups:', text: 'Discuss dynamic resizing when load factor > 0.75, generic hashable keys, and open addressing.', tone: 'sage' },
          ],
        },
      },
      {
        id: '09-03',
        label: 'LRU Cache',
        narration:
          'For an in-memory LRU cache, combine a dictionary mapping query keys to doubly-linked list nodes. Store the key inside each node alongside previous and next pointers so eviction removes the tail and its map entry in O of one.',
        layout: {
          kind: 'code-split',
          eyebrow: 'OOD 02 · Design an LRU Cache',
          title: 'Node, DoublyLinkedList & Cache',
          subtitle: 'Scope: cache web query results in memory; valid inputs; fixed MAX_SIZE capacity.',
          ratio: '50-50',
          codes: [
            {
              title: 'lru_cache.py (clean prev/next + key pointers)',
              language: 'python',
              compact: true,
              code: `class Node:
    def __init__(self, key, results):
        self.key, self.results = key, results
        self.prev = self.next = None

class Cache:
    def __init__(self, max_size):
        self.max_size, self.size = max_size, 0
        self.lookup = {}          # key -> Node
        self.list = LinkedList()  # head=MRU, tail=LRU

    def get(self, key):
        node = self.lookup.get(key)
        if node is None: return None
        self.list.move_to_front(node)
        return node.results

    def set(self, key, results):
        if key in self.lookup:
            n = self.lookup[key]; n.results = results
            self.list.move_to_front(n); return
        if self.size == self.max_size:
            self.lookup.pop(self.list.tail.key, None)
            self.list.remove_from_tail()
        else: self.size += 1
        node = Node(key, results)
        self.list.append_to_front(node)
        self.lookup[key] = node`,
            },
          ],
          diagram: { type: 'custom', id: 'lru-structure' },
          bullets: [
            { lead: 'Interview gotcha:', text: 'Store `key` on `Node` and keep `prev`/`next` initialized to `None` (fixes edge cases in minimal pseudocode).', tone: 'terracotta' },
            { lead: '3 LinkedList ops:', text: '`move_to_front`, `append_to_front`, `remove_from_tail` — all O(1).', tone: 'sage' },
          ],
        },
      },
      {
        id: '09-04',
        label: 'Call Center',
        narration:
          'The Call Center defines Rank and CallState enums, an abstract Employee subclassed by Operator, Supervisor, and Director, and a dispatcher that escalates upward or appends to a deque when every tier is busy.',
        layout: {
          kind: 'split',
          eyebrow: 'OOD 03 · Design a Call Center',
          title: 'Ranked Dispatch & Escalation Hierarchy',
          subtitle: 'Abstract base class Employee + CallCenter mediator + FIFO queued_calls deque.',
          ratio: '46-54',
          bullets: [
            { lead: 'Enums:', text: '`Rank` (OPERATOR=0, SUPERVISOR=1, DIRECTOR=2) · `CallState` (READY, IN_PROGRESS, COMPLETE).', tone: 'accent' },
            { lead: 'Abstract Employee:', text: 'Holds `employee_id`, `name`, `rank`, `call`, `call_center`. Implements `take_call`, `complete_call`, abstract `escalate_call`.', tone: 'slate' },
            { lead: 'Subclasses:', text: 'Operator → escalates to Supervisor · Supervisor → Director · Director → raises `NotImplementedError`.' },
            { lead: 'CallCenter:', text: '`dispatch_call` checks requested rank first, falls upward to higher free tiers, else appends to `queued_calls` deque.', tone: 'sage' },
            { lead: 'Callbacks:', text: '`notify_call_escalated`, `notify_call_completed`, `dispatch_queued_call_to_newly_freed_employee`.' },
            { lead: 'Python detail:', text: 'Pass `self`’s own subclass (e.g. `super().__init__(...)`) and `call_center` into constructors.', tone: 'terracotta' },
          ],
          diagram: {
            type: 'custom',
            id: 'call-center-ladder',
            caption: 'Call routing, escalation ladder & overflow queue',
          },
        },
      },
      {
        id: '09-05',
        label: 'Deck of Cards',
        narration:
          'Deck of Cards keeps Card, Hand, and Deck generic, then extends them into BlackJackCard and BlackJackHand. Face cards score ten, Aces evaluate flexibly across possible scores, and scoring picks the highest total at or under twenty-one.',
        layout: {
          kind: 'split',
          eyebrow: 'OOD 04 · Design a Generic Deck of Cards',
          title: 'Generic Deck Extended to Blackjack',
          subtitle: 'Scope: standard 52-card deck (2–10, J/Q/K, A) across 4 suits; extensible to poker or blackjack.',
          ratio: '44-56',
          bullets: [
            { lead: 'Suit enum:', text: 'HEART, DIAMOND, CLUBS, SPADE.' },
            { lead: 'Abstract Card:', text: 'Stores `suit`, `is_available`, and abstract `@property value` + setter.', tone: 'accent' },
            { lead: 'BlackJackCard:', text: '`is_ace()` (1), `is_face_card()` (11–13 → returns 10); setter validates `1 <= v <= 13`.', tone: 'slate' },
            { lead: 'Hand → BlackJackHand:', text: '`BLACKJACK = 21`; iterates `possible_scores()` (Aces as 1 or 11) returning `max_under` if any, else `min_over`.', tone: 'sage' },
            { lead: 'Deck:', text: 'Tracks `cards` + `deal_index`; provides `remaining_cards()`, `deal_card()` (marks unavailable), `shuffle()`.' },
          ],
          diagram: {
            type: 'graph',
            viewBox: [680, 400],
            caption: 'Class hierarchy & composition (Open/Closed Principle)',
            nodes: [
              { id: 'suit', label: '«enum» Suit', sublabel: 'H · D · C · S', x: 145, y: 72, w: 200, h: 62, tone: 'slate' },
              { id: 'card', label: '«abstract» Card', sublabel: 'value, suit, is_available', x: 175, y: 190, w: 240, h: 72, tone: 'accent' },
              { id: 'bjc', label: 'BlackJackCard', sublabel: 'is_ace() · is_face_card()', x: 175, y: 325, w: 240, h: 68, tone: 'sage' },
              { id: 'deck', label: 'Deck', sublabel: 'cards · deal_index\ndeal_card() · shuffle()', x: 500, y: 78, w: 225, h: 78, tone: 'slate' },
              { id: 'hand', label: 'Hand', sublabel: 'cards · add_card() · score()', x: 500, y: 195, w: 245, h: 68, tone: 'accent' },
              { id: 'bjh', label: 'BlackJackHand', sublabel: 'BLACKJACK=21\npossible_scores()', x: 500, y: 325, w: 245, h: 72, tone: 'sage' },
            ],
            edges: [
              { from: 'suit', to: 'card', label: 'uses', dashed: true },
              { from: 'bjc', to: 'card', label: 'extends', tone: 'sage' },
              { from: 'deck', to: 'card', label: 'holds 52', dashed: true },
              { from: 'hand', to: 'card', label: 'has-a', dashed: true },
              { from: 'bjh', to: 'hand', label: 'extends', tone: 'sage' },
            ],
          },
        },
      },
      {
        id: '09-06',
        label: 'Parking Lot',
        narration:
          'Parking Lot models levels, rows of ten spots, and an abstract Vehicle with Motorcycle, Car, and Bus subclasses. Each defines can fit in spot; buses need five consecutive large spots on one row.',
        layout: {
          kind: 'split',
          eyebrow: 'OOD 05 · Design a Parking Lot',
          title: 'Multi-Level Parking & Polymorphic Fit',
          subtitle: 'ParkingLot → Level (SPOTS_PER_ROW = 10) → ParkingSpot + abstract Vehicle hierarchy.',
          ratio: '42-58',
          bullets: [
            { lead: 'VehicleSize enum:', text: 'MOTORCYCLE = 0, COMPACT = 1, LARGE = 2.' },
            { lead: 'Abstract Vehicle:', text: '`vehicle_size`, `license_plate`, `spot_size`, `spots_taken`, `take_spot`, `clear_spots`, abstract `can_fit_in_spot`.', tone: 'accent' },
            { lead: 'ParkingLot:', text: 'Holds `levels`; `park_vehicle(v)` tries each level in order.', tone: 'slate' },
            { lead: 'Level:', text: 'Tracks `floor`, `num_spots`, `available_spots`; `_find_available_spot`, `_park_starting_at_spot`, `spot_freed`.', tone: 'sage' },
            { lead: 'ParkingSpot:', text: 'Tracks `level, row, spot_number, spot_size, vehicle`; `is_available`, `can_fit_vehicle`, `park_vehicle`, `remove_vehicle`.' },
          ],
          diagram: {
            type: 'custom',
            id: 'parking-lot-fit',
            caption: 'Vehicle-to-spot compatibility matrix (don’t span buses across rows!)',
          },
        },
      },
      {
        id: '09-07',
        label: 'Online Chat',
        narration:
          'Finally, Online Chat separates UserService, User, AddRequest with RequestStatus, Message, and an abstract Chat subclassed into PrivateChat and GroupChat. Note that Circular Array is also listed for extra practice.',
        layout: {
          kind: 'diagram-focus',
          eyebrow: 'OOD 06 · Design an Online Chat Server',
          title: 'Users, Friend Requests & Chat Hierarchy',
          subtitle: 'Separates user directory management from per-user state and polymorphic private/group chats.',
          diagram: {
            type: 'graph',
            viewBox: [1160, 400],
            caption: 'online_chat.py class structure & relationships',
            nodes: [
              { id: 'us', label: 'UserService', sublabel: 'users_by_id\nadd/remove/friend req', kind: 'service', x: 165, y: 125, w: 225, h: 86, tone: 'accent' },
              { id: 'u', label: 'User', sublabel: 'friends · private/group\nsent & recv requests', kind: 'client', x: 475, y: 125, w: 240, h: 88, tone: 'slate' },
              { id: 'ar', label: 'AddRequest', sublabel: 'from, to, status, ts', x: 165, y: 300, w: 215, h: 70, tone: 'slate' },
              { id: 'rs', label: '«enum» RequestStatus', sublabel: 'UNREAD·READ·ACC·REJ', x: 475, y: 300, w: 240, h: 66 },
              { id: 'ch', label: '«abstract» Chat', sublabel: 'chat_id · users · messages', x: 845, y: 125, w: 255, h: 80, tone: 'accent' },
              { id: 'pc', label: 'PrivateChat', sublabel: 'first_user, second_user', x: 725, y: 295, w: 215, h: 68, tone: 'sage' },
              { id: 'gc', label: 'GroupChat', sublabel: 'add/remove_user()', x: 975, y: 295, w: 210, h: 68, tone: 'sage' },
              { id: 'msg', label: 'Message', sublabel: 'id · text · ts', x: 1085, y: 125, w: 138, h: 72, tone: 'terracotta' },
            ],
            edges: [
              { from: 'us', to: 'u', label: 'manages' },
              { from: 'u', to: 'ar', label: 'sends/recvs', dashed: true },
              { from: 'ar', to: 'rs', label: 'status' },
              { from: 'u', to: 'ch', label: 'joins' },
              { from: 'pc', to: 'ch', label: 'extends', tone: 'sage' },
              { from: 'gc', to: 'ch', label: 'extends', tone: 'sage' },
              { from: 'ch', to: 'msg', label: '1..*', tone: 'terracotta' },
            ],
          },
          strip: [
            { label: 'Core OOD Tip', value: 'State assumptions first (memory fit, concurrency, persistence, offline queue).', tone: 'accent' },
            { label: 'Also in Repo', value: 'Design a Circular Array (open community exercise in README).', tone: 'slate' },
            { label: 'Spot Bugs Early', value: 'In interviews, double-check init args, edge cases & thread safety.', tone: 'sage' },
          ],
        },
      },
    ],
  },

  // =========================================================================
  // CHAPTER 10 — 23 EXTRA QUESTIONS, REAL-WORLD SYSTEMS & CLOSING (7 scenes)
  // =========================================================================
  {
    index: 10,
    slug: 'ch10-mastery-blueprint',
    shortTitle: 'Mastery Blueprint',
    title: 'All 23 Questions & Real-World Systems',
    description: 'Blueprints for all 23 additional system design questions, 17 foundational papers/systems, 23 company architectures, 40 engineering blogs, and the master interview checklist.',
    scenes: [
      {
        id: '10-01',
        label: 'Intro',
        narration:
          'Finally, synthesize the whole repo: blueprints for all 23 extra interview questions, real-world systems, and your interview-day checklist.',
        layout: {
          kind: 'chapter',
          number: '10',
          eyebrow: 'Chapter Ten · Complete Interview Coverage',
          title: 'All 23 Questions & Real-World Systems',
          subtitle: 'Every prompt in the appendix reduced to its winning architectural primitives and trade-offs.',
          ghost: 'MASTER',
          outline: [
            'Questions 01–06 · Storage, Search & Collaboration',
            'Questions 07–12 · Social, Media & Messaging',
            'Questions 13–18 · Streaming, IDs, CDN & Multi-DC',
            'Questions 19–23 · Recs, Rate Limiter, Exchange & CS',
            '17 Foundational Systems & 23 Company Architectures',
            'Master 8-Point Interview Checklist & Closing',
          ],
        },
      },
      {
        id: '10-02',
        label: 'Q01–06 Storage',
        narration:
          'Storage and search: Dropbox chunks and dedups files with a watcher and metadata DB; Google Search uses inverted indices and PageRank; Docs syncs via OT or CRDTs; Redis and Memcached pair RAM, LRU, and partitioning.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Additional Questions · 01 to 06 of 23',
          title: 'Storage, Search & Collaboration',
          subtitle: 'Apply the 4-step framework + these core domain primitives for each prompt.',
          cols: 3,
          cards: [
            { index: 'Q01', category: 'File Sync', title: 'Dropbox', tone: 'accent', summary: 'Split files into fixed/rolling chunks, hash for dedup & delta sync, S3 block store + SQL metadata DB + notification sync service.', tags: ['Chunking', 'Dedup', 'S3 + Meta DB'] },
            { index: 'Q02', category: 'Search', title: 'Google Search', tone: 'slate', summary: 'Distributed crawler → sharded inverted index → query parser + scatter-gather → PageRank & relevance scoring → snippet store.', tags: ['Inverted Index', 'PageRank', 'Scatter-Gather'] },
            { index: 'Q03', category: 'Crawling', title: 'Scalable Web Crawler', tone: 'sage', summary: 'URL frontier priority queues, politeness per host, robots.txt, local DNS cache, Bloom filter / signature dedup, retry queues.', tags: ['Frontier', 'Politeness', 'Dedup'] },
            { index: 'Q04', category: 'Collab', title: 'Google Docs', tone: 'accent', summary: 'Differential sync, Operational Transformation (OT) or CRDTs, append-only revision log, WebSockets for live cursor & ops.', tags: ['OT / CRDT', 'WebSockets', 'Diff Sync'] },
            { index: 'Q05', category: 'KV Store', title: 'Redis / Dynamo-like KV', tone: 'terracotta', summary: 'Consistent hashing ring, quorum R+W>N, vector clocks, sloppy quorum/hinted handoff, WAL + memtable/SSTable or RDB/AOF.', tags: ['Dynamo', 'Quorum', 'Consistent Hash'] },
            { index: 'Q06', category: 'Cache', title: 'Memcached-like Cache', tone: 'slate', summary: 'In-memory slab allocator (avoids fragmentation), hash table + LRU per slab, client-side consistent hashing, UDP gets at scale.', tags: ['Slab Alloc', 'LRU', 'UDP / TCP'] },
          ],
        },
      },
      {
        id: '10-03',
        label: 'Q07–12 Social',
        narration:
          'Social and messaging: Instagram serves S3 photos via CDN with sharded metadata; WhatsApp uses Erlang for millions of sockets; News Feed uses hybrid fanout; Timeline denormalizes; Graph Search indexes edges.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Additional Questions · 07 to 12 of 23',
          title: 'Social, Media & Messaging',
          subtitle: 'High fan-out, persistent sockets, and media-heavy storage optimization.',
          cols: 3,
          cards: [
            { index: 'Q07', category: 'Media', title: 'Instagram', tone: 'accent', summary: 'Separate upload & read services, async resize/CDN + S3 (or Haystack-style blobs), sharded DB by photo/user ID, Redis feed cache.', tags: ['S3 + CDN', 'Async Resize', 'Sharded IDs'] },
            { index: 'Q08', category: 'Chat', title: 'WhatsApp', tone: 'sage', summary: 'Erlang/BEAM lightweight processes, persistent TCP/WebSocket, Mnesia/store-and-forward queue for offline delivery, E2E encryption.', tags: ['Erlang', 'Persistent Conn', 'Store & Forward'] },
            { index: 'Q09', category: 'Chat', title: 'Facebook Chat', tone: 'slate', summary: 'Channel servers holding presence & connections, message sequence IDs, heartbeat presence, sharded inbox storage.', tags: ['Presence', 'Channel Srv', 'Sharded Inbox'] },
            { index: 'Q10', category: 'Feed', title: 'Facebook News Feed', tone: 'accent', summary: 'Hybrid fanout-on-write & pull for celebrities, ranking pipeline (affinity/weight/decay), paginated cursor reads from cache.', tags: ['Hybrid Fanout', 'Ranking', 'Cursor'] },
            { index: 'Q11', category: 'Profile', title: 'Facebook Timeline', tone: 'terracotta', summary: 'Power of denormalization — pre-aggregated time-ordered buckets for fast jump-to-year browsing across billions of stories.', tags: ['Denormalized', 'Time Buckets', 'Multiget'] },
            { index: 'Q12', category: 'Graph', title: 'Facebook Graph Search', tone: 'slate', summary: 'Natural-language grammar parser → TAO distributed social graph cache → inverted index intersecting nodes & edges (unicorn).', tags: ['TAO', 'Unicorn', 'NL Parser'] },
          ],
        },
      },
      {
        id: '10-04',
        label: 'Q13–18 Infra',
        narration:
          'Infrastructure and streaming: TinyURL uses Base62; Cloudflare pairs Anycast with edge cache; Trending Topics runs sliding windows; Snowflake packs timestamp, node, and sequence in 64 bits; Top-K uses Count-Min Sketch.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Additional Questions · 13 to 18 of 23',
          title: 'Streaming, IDs, CDN & Multi-DC',
          subtitle: 'Global routing, real-time heavy hitters, and coordination-free ID generation.',
          cols: 3,
          cards: [
            { index: 'Q13', category: 'URLs', title: 'TinyURL / Bit.ly', tone: 'accent', summary: 'Base62 + hash or pre-generated Key Generation Service (KGS), 301 vs 302 redirect (analytics), cache-aside + TTL expiry.', tags: ['Base62', 'KGS', '301 vs 302'] },
            { index: 'Q14', category: 'Edge', title: 'CloudFlare CDN', tone: 'slate', summary: 'Anycast BGP routing to nearest PoP, tiered edge caches, origin shield, TLS termination, DDoS/WAF scrubbing, fast cache purge.', tags: ['Anycast', 'PoP Tiering', 'Purge'] },
            { index: 'Q15', category: 'Stream', title: 'Twitter Trending Topics', tone: 'terracotta', summary: 'Storm/streaming spouts & bolts, sliding time windows, novelty/velocity scoring (not raw volume alone), geo bucketing.', tags: ['Storm', 'Sliding Window', 'Velocity'] },
            { index: 'Q16', category: 'IDs', title: 'Snowflake ID Generator', tone: 'sage', summary: '64-bit roughly time-sorted ID: 1b sign + 41b ms timestamp (69 yrs) + 10b datacenter/worker + 12b sequence (4,096/ms/node).', tags: ['64-bit', '41+10+12', 'No Coord'] },
            { index: 'Q17', category: 'Analytics', title: 'Top-K Requests in Window', tone: 'accent', summary: 'Kafka → Count-Min Sketch (approx counts, bounded RAM) + min-heap of size K, or partitioned hash aggregation per window.', tags: ['Count-Min Sketch', 'Min-Heap', 'Tumbling'] },
            { index: 'Q18', category: 'Global', title: 'Multi-Datacenter Serving', tone: 'slate', summary: 'GeoDNS / latency routing, async cross-region replication, conflict resolution (LWW/CRDT), active-active failover & chaos tests.', tags: ['GeoDNS', 'Active-Active', 'Replication'] },
          ],
        },
      },
      {
        id: '10-05',
        label: 'Q19–23 Core',
        narration:
          'Rounding out all 23: Recommendations use collaborative filtering; Rate Limiters use Redis token buckets; Stock Exchanges pair an in-memory order book with a sequencer; plus multiplayer games and garbage collectors.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Additional Questions · 19 to 23 of 23',
          title: 'Recommendations, APIs, Exchange & Core CS',
          subtitle: 'Every remaining appendix prompt covered with its exact architectural centerpiece.',
          cols: 3,
          cards: [
            { index: 'Q19', category: 'ML / Data', title: 'Amazon Recommendations', tone: 'accent', summary: 'Offline collaborative filtering (item-to-item / matrix factorization) + real-time session signals + candidate generation & ranking cache.', tags: ['Collab Filter', 'Offline + Online', 'Cache'] },
            { index: 'Q20', category: 'Gateway', title: 'API Rate Limiter', tone: 'sage', summary: 'Middleware / API gateway using Token Bucket, Leaky Bucket, or Sliding Window Log/Counter; atomic Redis Lua; return HTTP 429.', tags: ['Token Bucket', 'Redis Lua', 'HTTP 429'] },
            { index: 'Q21', category: 'Finance', title: 'Stock Exchange', tone: 'terracotta', summary: 'Client gateway → deterministic Sequencer → single-threaded in-memory Matching Engine (Limit Order Book, price-time FIFO) → market data publisher.', tags: ['Order Book', 'Sequencer', 'Ultra-Low Lat'] },
            { index: 'Q22', category: 'Gaming', title: 'Multiplayer Card Game', tone: 'slate', summary: 'Async turn-based (REST + DB state machine + push) vs real-time (authoritative server, WebSocket/UDP, anti-cheat state validation).', tags: ['State Machine', 'Authoritative', 'Anti-Cheat'] },
            { index: 'Q23', category: 'Runtime', title: 'Garbage Collector', tone: 'accent', summary: 'Reachability from roots: Mark-and-Sweep, Copying/Compacting, Generational (young/old), Tri-color concurrent marking to cut stop-the-world.', tags: ['Mark-Sweep', 'Generational', 'Tri-Color'] },
            { index: 'TIP', category: 'Synthesis', title: 'Any Unseen Prompt', tone: 'sage', summary: 'Decompose into: Edge (DNS/CDN/LB) · Compute (stateless/async) · Storage (SQL/NoSQL/S3) · Speed (cache/index) · Reliability (repl/shard).', tags: ['4 Steps', 'Trade-Offs', 'Iterate'] },
          ],
        },
      },
      {
        id: '10-06',
        label: 'Real-World',
        narration:
          'When studying the 17 foundational systems and 23 company stacks, skip trivia. Focus on shared patterns, what each component solves, where it breaks, and lessons learned.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Appendix · Real-World Architectures & Blogs',
          title: '17 Foundational Systems & 23 Company Stacks',
          subtitle: 'Study shared principles, failure modes, and lessons learned — then read the target company’s blog.',
          cols: 2,
          dense: true,
          cards: [
            { index: 'PROCESSING (3) & FILESYSTEMS (2)', title: 'Batch, Stream & Storage FS', tone: 'accent', summary: 'MapReduce (Google batch) · Spark (Databricks in-memory DAG) · Storm (Twitter realtime stream) · GFS (Google File System) · HDFS (open-source GFS).', tags: ['MapReduce', 'Spark', 'Storm', 'GFS', 'HDFS'] },
            { index: 'DATA STORES (8)', title: 'Production Databases & Caches', tone: 'sage', summary: 'Bigtable · HBase · Cassandra · DynamoDB · MongoDB · Spanner (global ACID) · Memcached · Redis (persistence + rich types).', tags: ['Bigtable', 'Cassandra', 'Spanner', 'Redis'] },
            { index: 'COORDINATION & STREAMING (4)', title: 'Locks, Tracing & Pub/Sub', tone: 'slate', summary: 'Chubby (Google lock service) · Dapper (distributed tracing) · Kafka (LinkedIn pub/sub log) · Zookeeper (centralized coordination).', tags: ['Chubby', 'Dapper', 'Kafka', 'Zookeeper'] },
            { index: '23 COMPANY ARCHITECTURES + 40 BLOGS', title: 'Read Before Your Loop', tone: 'terracotta', summary: 'Amazon, Google, Netflix, Uber (1K services), Facebook (TAO, Haystack, Memcached, Live), Twitter (300K QPS), Instagram, Dropbox, WhatsApp, Pinterest, YouTube, Flickr, Stack Overflow, Salesforce, Stripe, Airbnb, Slack, Jane Street + 22 more.', tags: ['High Scalability', '40 Eng Blogs', 'Domain Match'] },
          ],
        },
      },
      {
        id: '10-07',
        label: 'Master Checklist',
        narration:
          'Remember our eight-point checklist: clarify scope, run math, sketch the simple path, design APIs and schema, add cache and queues, scale iteratively, defend trade-offs, and cover security and monitoring. Thanks for watching.',
        layout: {
          kind: 'atlas',
          eyebrow: 'Final Summary · Interview Day Playbook',
          title: 'Master 8-Point System Design Checklist',
          subtitle: 'Everything is a trade-off. Lead the conversation with calm structure and concrete numbers.',
          ghost: 'FIN',
          cols: 4,
          dense: true,
          cards: [
            { index: '01', title: 'Clarify & Scope', tone: 'accent', summary: 'Confirm users, core flows, out-of-scope, skew, and read-to-write ratio.' },
            { index: '02', title: 'Estimate Scale', tone: 'slate', summary: 'Powers of 2, bytes/record, 2.5M s/mo → storage, bandwidth, RPS/WPS.' },
            { index: '03', title: 'Sketch Simple First', tone: 'sage', summary: 'Client → LB → Web → API → DB. Trace one clean read and write end to end.' },
            { index: '04', title: 'Schema & APIs', tone: 'accent', summary: 'SQL vs NoSQL, indices, DECIMAL/CHAR, public REST, internal RPC, clean OOD.' },
            { index: '05', title: 'Cache & Async', tone: 'slate', summary: '5 cache tiers, cache-aside + TTL, LRU, queues + back pressure (503).' },
            { index: '06', title: 'Scale Iteratively', tone: 'terracotta', summary: 'Benchmark → profile → replicas, federation, sharding, consistent hashing.' },
            { index: '07', title: 'Defend Trade-Offs', tone: 'sage', summary: 'CAP (CP vs AP), latency vs throughput, consistency vs availability, cost.' },
            { index: '08', title: 'Security & Ops', tone: 'accent', summary: 'TLS + at-rest encryption, parameterized SQL, least privilege, monitoring.' },
          ],
          callout: {
            label: 'Credits & Attribution',
            text: 'Content: The System Design Primer by Donne Martin (CC BY 4.0) · Engine: TypeScript + OpenDesign HyperFrames (nexu-io/open-design, Apache-2.0) + GSAP.',
            formula: '73 / 73 COMPLETE',
            tone: 'accent',
          },
        },
      },
    ],
  },
];
