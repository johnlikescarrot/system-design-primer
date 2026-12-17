import type { Act } from '../types.js';

/** ACT 08 — Cases & Playbook: every worked design + modern drills + the plan. */
export const act08: Act = {
  id: 8,
  slug: 'cases-playbook',
  name: 'Cases & Playbook',
  kicker: 'ACT 08 / INTERVIEW PLAYBOOK',
  energy: 0.92,
  roots: [-5, -2, 0, 3],
  filename: 'ultimate-act-08-cases-playbook.mp4',
  scenes: [
    {
      kind: 'chapter', part: '08', title: 'Cases & Playbook',
      contents: [
        'The 45-minute interview clock', 'Pastebin / TinyURL: IDs that never collide',
        'Twitter: fan-out and celebrity accounts', 'Web crawler: politeness at scale',
        'Mint · social graph · query cache · sales rank', 'YouTube: video pipeline drill',
        'WhatsApp: chat drill', 'Rate limiter drill', 'Scaling on AWS: the loop',
        'OOD questions + LRU in code', 'The 24-question bank', 'Your 4-week sprint',
      ],
      dur: 18,
    },
    {
      kind: 'flow', kicker: 'Time management', title: 'The 45-minute interview clock',
      steps: ['0–7 scope + SLOs', '7–15 APIs + sketch', '15–35 two deep dives', '35–45 failure + recap'],
      caption: 'Ask which TWO journeys matter most. Recommend the deep dive yourself. Reserve 10 minutes for failure and trade-offs.',
      dur: 19,
    },
    {
      kind: 'diagram', kicker: 'Case 1 · Pastebin / TinyURL', title: 'Short IDs that never collide',
      nodes: [
        { id: 'u', label: 'Users', x: 0.10, y: 0.5, w: 180, h: 96 },
        { id: 'api', label: 'API + app\nvalidate, auth', x: 0.30, y: 0.5, w: 280, h: 110, tone: 'accent' },
        { id: 'id', label: 'ID service\nBase62 counter', x: 0.55, y: 0.28, w: 300, h: 110, tone: 'warn' },
        { id: 'db', label: 'Metadata DB\nshort → target', x: 0.55, y: 0.72, w: 300, h: 110 },
        { id: 'c', label: 'Cache + CDN\n302 redirects', x: 0.82, y: 0.5, w: 300, h: 110, tone: 'accent' },
      ],
      edges: [
        { from: 'u', to: 'api' }, { from: 'api', to: 'id', label: 'mint' }, { from: 'api', to: 'db', label: 'store' }, { from: 'u', to: 'c', label: 'read' },
      ],
      caption: 'Counter+Base62 (ordered, short) vs hash+collision-check (distributed). Reads dwarf writes: cache + 302 at the edge.',
      dur: 24,
    },
    {
      kind: 'diagram', kicker: 'Case 2 · Twitter', title: 'Timeline: push, pull, and celebrity accounts',
      nodes: [
        { id: 'w', label: 'Write API\npost tweet', x: 0.14, y: 0.30, w: 260, h: 104, tone: 'accent' },
        { id: 'fan', label: 'Fan-out service\npush to followers', x: 0.42, y: 0.30, w: 300, h: 104, tone: 'warn' },
        { id: 'tl', label: 'Timeline cache\nper user', x: 0.70, y: 0.30, w: 280, h: 104 },
        { id: 'r', label: 'Read API\nmerge + rank', x: 0.70, y: 0.74, w: 280, h: 104 },
        { id: 'cel', label: 'Celebrities:\nPULL on read', x: 0.42, y: 0.74, w: 300, h: 104 },
        { id: 'med', label: 'Media → object\nstore + CDN', x: 0.14, y: 0.74, w: 260, h: 104 },
      ],
      edges: [
        { from: 'w', to: 'fan' }, { from: 'fan', to: 'tl', label: 'push' }, { from: 'tl', to: 'r' },
        { from: 'cel', to: 'r', label: 'merge', dashed: true }, { from: 'w', to: 'med', dashed: true },
      ],
      caption: 'Push for normal users (fast reads), pull-merge for celebrities (bounded writes). Search = inverted index over the firehose.',
      dur: 25,
    },
    {
      kind: 'diagram', kicker: 'Case 3 · Web crawler', title: 'Politeness at billion-page scale',
      nodes: [
        { id: 'f', label: 'URL frontier\npriority queue', x: 0.15, y: 0.5, w: 290, h: 110, tone: 'accent' },
        { id: 'fe', label: 'Fetchers × N\nrobots.txt + throttle', x: 0.42, y: 0.5, w: 320, h: 110, tone: 'warn' },
        { id: 'd', label: 'Dedupe\ncontent hash', x: 0.68, y: 0.30, w: 280, h: 104 },
        { id: 'ix', label: 'Indexer\ninverted index', x: 0.68, y: 0.72, w: 280, h: 104 },
        { id: 'ds', label: 'Doc store', x: 0.90, y: 0.5, w: 200, h: 100 },
      ],
      edges: [
        { from: 'f', to: 'fe' }, { from: 'fe', to: 'd' }, { from: 'd', to: 'ix' }, { from: 'ix', to: 'ds' },
      ],
      caption: 'One politeness queue PER HOST. Fingerprint content to dedupe; recrawl by change rate, not by hope.',
      dur: 23,
    },
    {
      kind: 'bullets', kicker: 'Cases 4–5', title: 'Mint + social graph: money and friendship',
      bullets: [
        { text: 'Mint: aggregate bank accounts WITHOUT storing credentials raw', sub: 'OAuth/vendor APIs, encrypted vault, scheduled sync workers, anomaly alerts' },
        { text: 'Money math: integer cents, idempotent imports, reconcile daily', sub: 'Double-entry thinking: every sync must balance or page someone' },
        { text: 'Social graph: users + edges — person, friend, follow, block', sub: 'Graph DB for traversals; adjacency in KV/wide-column at scale' },
        { text: 'Friend-of-friend, shortest path, suggestions: traversal queries', sub: 'Precompute hot 2-hop neighborhoods; shard by user with edge replication' },
      ],
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Cases 6–7', title: 'Query cache + sales rank: hot data, done right',
      bullets: [
        { text: 'Recent-query cache: LRU over (query → results) with TTL + size cap', sub: 'Hash map + doubly linked list — the SAME structure as the OOD LRU question' },
        { text: 'Amazon sales rank: rolling weekly aggregate per category', sub: 'Stream orders → windowed counts → rank tables; serve precomputed, refresh incrementally' },
        { text: '100:1 read/write shape: precompute at write, serve from cache', sub: 'Expire in weeks; partition order streams; incremental updates, never full recompute' },
        { text: 'Both cases reward ONE instinct: move work from read time to write time', sub: 'Say it explicitly — interviewers score the instinct, not just the boxes' },
      ],
      dur: 22,
    },
    {
      kind: 'diagram', kicker: 'Modern drill · YouTube', title: 'Video pipeline: upload once, watch everywhere',
      nodes: [
        { id: 'up', label: 'Resumable\nupload', x: 0.13, y: 0.5, w: 250, h: 110, tone: 'accent' },
        { id: 'tr', label: 'Transcode farm\nmulti-bitrate', x: 0.38, y: 0.5, w: 300, h: 110, tone: 'warn' },
        { id: 'ob', label: 'Object store\nsegments', x: 0.63, y: 0.5, w: 280, h: 110 },
        { id: 'cd', label: 'CDN\nHLS/DASH', x: 0.87, y: 0.5, w: 230, h: 110, tone: 'accent' },
        { id: 'md', label: 'Metadata + views\ncounters', x: 0.38, y: 0.82, w: 300, h: 90 },
      ],
      edges: [
        { from: 'up', to: 'tr' }, { from: 'tr', to: 'ob' }, { from: 'ob', to: 'cd' }, { from: 'up', to: 'md', dashed: true },
      ],
      caption: 'Chunked resumable upload → async transcode DAG → immutable segments on CDN. View counts: sharded counters, exact never.',
      dur: 23,
    },
    {
      kind: 'diagram', kicker: 'Modern drill · WhatsApp', title: 'Chat: presence, delivery, and history',
      nodes: [
        { id: 'a', label: 'Sender\napp', x: 0.11, y: 0.5, w: 200, h: 100 },
        { id: 'gw', label: 'WS gateway\nconnections', x: 0.33, y: 0.5, w: 290, h: 110, tone: 'accent' },
        { id: 'ms', label: 'Message service\nstore + forward', x: 0.60, y: 0.5, w: 300, h: 110, tone: 'warn' },
        { id: 'b', label: 'Recipient\napp / push', x: 0.86, y: 0.5, w: 240, h: 100 },
        { id: 'pr', label: 'Presence +\nreceipts', x: 0.60, y: 0.82, w: 280, h: 90 },
      ],
      edges: [
        { from: 'a', to: 'gw' }, { from: 'gw', to: 'ms' }, { from: 'ms', to: 'b', label: 'online? push:offline' }, { from: 'ms', to: 'pr', dashed: true },
      ],
      caption: 'Online: route live. Offline: persist + push-notify + sync on reconnect. Ids make retries safe; receipts are their own stream.',
      dur: 23,
    },
    {
      kind: 'diagram', kicker: 'Modern drill · Rate limiter', title: 'Token bucket at the gateway',
      nodes: [
        { id: 'c', label: 'Clients\nAPI keys', x: 0.12, y: 0.5, w: 230, h: 100 },
        { id: 'gw', label: 'Gateway\ncheck + count', x: 0.38, y: 0.5, w: 290, h: 110, tone: 'accent' },
        { id: 'rd', label: 'Redis\nbucket per key', x: 0.64, y: 0.5, w: 290, h: 110, tone: 'warn' },
        { id: 'ok', label: 'Allow / 429\n+ Retry-After', x: 0.89, y: 0.5, w: 230, h: 100 },
        { id: 'lx', label: 'Lua: refill +\nconsume atomic', x: 0.64, y: 0.82, w: 290, h: 90 },
      ],
      edges: [
        { from: 'c', to: 'gw' }, { from: 'gw', to: 'rd' }, { from: 'rd', to: 'ok' }, { from: 'rd', to: 'lx', dashed: true },
      ],
      caption: 'Refill rate = sustained; burst = bucket size. Fixed/sliding window for simplicity; token bucket for bursts. 429 honestly.',
      dur: 22,
    },
    {
      kind: 'flow', kicker: 'Case 8 · AWS', title: 'Scale to millions on AWS: the loop, not the diagram',
      steps: ['Benchmark', 'Profile', 'Fix ONE bottleneck', 'Repeat'],
      caption: 'Single EC2 → +RDS → +ELB + replicas → +ElastiCache → +CDN → multi-AZ. Every arrow needs a METRIC that forced it.',
      dur: 19,
    },
    {
      kind: 'bullets', kicker: 'OOD', title: 'Object-oriented questions — approach them like systems',
      bullets: [
        { text: 'Six exercises in the repo: deck of cards, parking lot, online chat, + more', sub: 'Clarify nouns, verbs, and constraints before writing a single class' },
        { text: 'Model state machines explicitly: spot states, friend-request lifecycle', sub: 'ALLOCATED → OCCUPIED → RELEASED beats boolean flags' },
        { text: 'Concurrency is the hidden rubric: allocate atomically, no double-booking', sub: 'Locks, CAS, or single-writer — name the race, then kill it' },
        { text: 'Then discuss persistence and scale IF the interviewer extends the prompt', sub: 'OOD first, distributed second — do not merge the two halves' },
      ],
      dur: 21,
    },
    {
      kind: 'code', kicker: 'OOD + systems', title: 'LRU cache: hash map + doubly linked list',
      code: [
        'class LRUCache:',
        '    # map: key -> node; list: MRU ... LRU',
        '    def get(self, key):',
        '        if key not in self.map: return -1',
        '        self.touch(key)   # move to front',
        '        return self.map[key].value',
        '',
        '    def put(self, key, value):',
        '        if key in self.map: self.touch(key)',
        '        else: self.prepend(key, value)',
        '        if len(self.map) > self.capacity:',
        '            self.evict_lru()  # drop the tail',
      ],
      caption: 'O(1) get AND put. The query-cache case study and this OOD question are the same idea — connect them out loud.',
      dur: 24,
    },
    {
      kind: 'bullets', kicker: 'Question bank', title: 'Additional prompts to drill before the interview',
      bullets: [
        { text: 'Systems: Dropbox sync · Google Docs collab · search engine · TinyURL', sub: 'Chunks + hashes + deltas · operations + ordering · crawl/index/rank/serve' },
        { text: 'Systems: Redis-like store · Memcached cache · recommendations · Uber matching', sub: 'Durability vs rebuildability · candidates + ranking · geoshard + dispatch' },
        { text: 'OOD: hash table · call center · parking lot · chat · circular array', sub: 'The circular array is an unfinished prompt — define YOUR policy explicitly' },
        { text: 'Drill method: 5 min scope, 10 min sketch, 15 min deep dive — timed, aloud', sub: 'Record yourself. Every "um" is a missing mental model — rewind to its act.' },
      ],
      dur: 23,
    },
    {
      kind: 'timeline', kicker: 'Study plan', title: 'Your 4-week interview sprint',
      items: [
        { when: 'Week 1', what: 'Acts 01–02 on repeat. Estimation + latency numbers from memory. Drill 2 easy cases aloud.' },
        { when: 'Week 2', what: 'Acts 03–05. Redraw every diagram without looking. Drill Pastebin + Twitter + crawler.' },
        { when: 'Week 3', what: 'Acts 06–07. Cache patterns + queue math + security checklist. Timed modern drills.' },
        { when: 'Week 4', what: 'Full mock interviews: 45-min clock, failure scenarios, trade-off recap. Sleep before the real one.' },
      ],
      dur: 22,
    },
    {
      kind: 'bullets', kicker: 'Playbook', title: 'The five moves of every strong answer',
      bullets: [
        { text: '1. Clarify: users, actions, scale, SLOs, out-of-scope — on the board', sub: 'Narrow ambiguity to a design you can finish in time' },
        { text: '2. Sketch the SIMPLEST system that works — then trace a read and a write', sub: 'Justify every box; name the source of truth' },
        { text: '3. Deep-dive where the interview points — IDs, fan-out, consistency, hot keys', sub: 'Recommend the dive yourself; show mechanism, not slogans' },
        { text: '4. Break it: kill each component and say what the user feels', sub: 'Timeouts, breakers, bulkheads, fallbacks, – and the runbook' },
        { text: '5. Recap the trade-offs in 60 seconds — costs included', sub: '"We chose X over Y because Z; we would revisit when W"' },
      ],
      dur: 25,
    },
    {
      kind: 'close', title: 'You can now design ANY large-scale system.',
      lines: [
        'Method · Estimation · Trade-offs · Edge · Data · Caching · Async · APIs · Security · Operations · Cases',
        'Redraw every diagram from memory. Drill every case aloud. Defend every trade-off.',
        'Built with TypeScript + the open-design video-hyperframes workflow — from the System Design Primer.',
      ],
      dur: 14,
    },
  ],
};
