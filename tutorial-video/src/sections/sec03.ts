import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets, codeBlock,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Data';

/* ---------- 1. RDBMS & ACID ---------- */
const rdbms: SceneModel = {
  id: 'rdbms', section: K, kicker: 'Databases', title: 'Relational databases and ACID',
  duration: 20,
  captions: caps(
    0.4, 'A relational database like SQL is a collection of data items organized in tables.',
    5.6, 'ACID is the set of properties of relational transactions. Atomicity: all or nothing.',
    10.4, 'Consistency: any transaction moves the database from one valid state to another. Isolation: concurrent transactions behave as if run serially. Durability: once committed, it stays committed.',
    16.8, 'To scale a relational database we have six levers: replication, federation, sharding, denormalization and SQL tuning — and choosing the right storage engine.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'RDBMS', title: 'Relational databases and ACID', deck: 'Tables, transactions, and the four properties that make a transaction trustworthy.' });
    // table visual
    const tx = 100;
    const ty = y + 24;
    const cols = ['user_id', 'created_at', 'seller', 'amount'];
    const rows = [
      ['1234', '2026-01-04', 'Coffee Co.', '4.50'],
      ['1234', '2026-01-05', 'Grocery', '52.10'],
      ['9876', '2026-01-05', 'Coffee Co.', '3.75'],
    ];
    const e = ent(t, 0.35, { dir: 'up', dist: 24, dur: 0.5 });
    if (e.a > 0) {
      withEnt(ctx, e, 0, 0, () => {
        panel(ctx, tx, ty, 840, 240, { r: 14, fill: P.bgDeep, stroke: P.hair2, lw: 1.4 });
        const cw = 200;
        cols.forEach((c, i) => {
          text(ctx, c, tx + 24 + i * cw, ty + 40 + e.dy, { font: mono(17, 700), color: P.amber });
        });
        line(ctx, tx + 16, ty + 54 + e.dy, tx + 824, ty + 54 + e.dy, P.hair2, 1.2);
        rows.forEach((r, ri) => {
          r.forEach((cell, ci) => {
            text(ctx, cell, tx + 24 + ci * cw, ty + 92 + ri * 52 + e.dy, { font: mono(18, 500), color: P.fg });
          });
        });
      });
    }
    // ACID cards
    const acids = [
      { k: 'A', name: 'Atomicity', d: 'Each transaction is all or nothing', c: P.cyan },
      { k: 'C', name: 'Consistency', d: 'Any transaction moves between valid states', c: P.green },
      { k: 'I', name: 'Isolation', d: 'Concurrent transactions act as if serial', c: P.violet },
      { k: 'D', name: 'Durability', d: 'Once committed, it remains so', c: P.amber },
    ];
    acids.forEach((a, i) => {
      const ce = ent(t, 1.1 + i * 0.35, { dir: 'up', dist: 24, dur: 0.45 });
      if (ce.a <= 0) return;
      const x = 100 + i * 435;
      const yy = 560 + ce.dy;
      ctx.save();
      ctx.globalAlpha *= ce.a;
      panel(ctx, x, yy, 400, 172, { r: 16, fill: P.panel, stroke: rgba(a.c, 0.5), lw: 1.4 });
      roundRect(ctx, x + 24, yy + 22, 44, 44, 10);
      ctx.fillStyle = rgba(a.c, 0.18);
      ctx.fill();
      text(ctx, a.k, x + 46, yy + 52, { font: mono(24, 700), color: a.c, align: 'center' });
      text(ctx, a.name, x + 84, yy + 54, { font: sans(27, 700), color: P.fg });
      text(ctx, a.d, x + 24, yy + 116, { font: sans(21, 400), color: P.fgDim, maxW: 350 });
      ctx.restore();
    });
    // scaling levers
    chips(ctx, t, ['Master–slave replication', 'Master–master replication', 'Federation', 'Sharding', 'Denormalization', 'SQL tuning'], {
      x: 100, y: 800, t0: 2.8, stagger: 0.16, color: P.cyan, size: 20,
    });
    callout(ctx, t, {
      text: 'There are many techniques to scale a relational database — we cover each of them next.',
      x: 100, y: 858, w: 1720, t0: 4.0, color: P.amber, icon: '\u2192', size: 23, h: 66,
    });
  },
};

/* ---------- 2. Replication ---------- */
const replication: SceneModel = {
  id: 'replication', section: K, kicker: 'Databases', title: 'Master–slave vs master–master replication',
  duration: 24,
  captions: caps(
    0.4, 'In master–slave replication, the master serves reads and writes and replicates writes to slaves, which serve only reads.',
    6.4, 'Slaves can replicate to further slaves in a tree. If the master goes offline, the system can keep serving reads until a slave is promoted.',
    12.8, 'In master–master, both masters serve reads and writes and coordinate on writes. If either goes down, the system continues to read and write.',
    18.8, 'Trade-offs: writes are replayed on replicas; more slaves means more lag; and both patterns add hardware and complexity — plus the risk of losing writes not yet replicated.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'REPLICATION', title: 'Master–slave vs master–master', deck: 'Copy data to survive failure and spread reads — and accept that replication has a cost.' });

    // ---- master-slave (left)
    const lx = 100;
    const ly = y + 20;
    const e1 = ent(t, 0.35, { dir: 'up', dist: 24, dur: 0.5 });
    if (e1.a > 0) {
      withEnt(ctx, e1, lx + 420, ly + 240, () => {
        panel(ctx, lx, ly, 840, 470, { r: 20, fill: rgba(P.panel, 0.7), stroke: rgba(P.cyan, 0.35), lw: 1.4 });
        text(ctx, 'MASTER–SLAVE', lx + 32, ly + 48, { font: mono(21, 700), color: P.cyan, ls: 2.4 });
        // master
        panel(ctx, lx + 320, ly + 76, 200, 82, { r: 14, fill: rg01(P.cyan), stroke: rgba(P.cyan, 0.7), lw: 1.6, glow: rgba(P.cyan, 0.2) });
        text(ctx, 'Master', lx + 420, ly + 112, { font: sans(24, 700), color: P.fg, align: 'center' });
        text(ctx, 'reads + writes', lx + 420, ly + 140, { font: mono(15, 700), color: P.cyan, align: 'center' });
        // slaves
        const slaves = [
          { x: lx + 110, y: ly + 250, l: 'Slave' },
          { x: lx + 530, y: ly + 250, l: 'Slave' },
          { x: lx + 320, y: ly + 360, l: 'Slave (tree)' },
        ];
        slaves.forEach((s, i) => {
          arrow(ctx, lx + 420, ly + 162, s.x + 95, s.y - 4, rgba(P.cyan, 0.55), { lw: 2.2, head: 10 });
          const ph = ((t * 0.5 + i * 0.3) % 1 + 1) % 1;
          packet(ctx, lx + 420, ly + 162, s.x + 95, s.y - 4, ph, P.amber, 5.5);
          panel(ctx, s.x, s.y, 190, 68, { r: 12, fill: P.panel2, stroke: rgba(P.green, 0.55), lw: 1.4 });
          text(ctx, s.l, s.x + 95, s.y + 28, { font: sans(21, 700), color: P.fg, align: 'center' });
          text(ctx, 'reads only', s.x + 95, s.y + 52, { font: mono(14, 700), color: P.green, align: 'center' });
        });
        text(ctx, 'Promote a slave if the master fails.', lx + 32, ly + 448, { font: sans(20, 400), color: P.fgDim });
      });
    }
    // ---- master-master (right)
    const rx = 980;
    const e2 = ent(t, 1.4, { dir: 'up', dist: 24, dur: 0.5 });
    if (e2.a > 0) {
      withEnt(ctx, e2, rx + 420, ly + 240, () => {
        panel(ctx, rx, ly, 840, 470, { r: 20, fill: rgba(P.panel, 0.7), stroke: rgba(P.pink, 0.35), lw: 1.4 });
        text(ctx, 'MASTER–MASTER', rx + 32, ly + 48, { font: mono(21, 700), color: P.pink, ls: 2.4 });
        const masters = [
          { x: rx + 120, y: ly + 116, c: P.pink },
          { x: rx + 520, y: ly + 116, c: P.violet },
        ];
        masters.forEach((m) => {
          panel(ctx, m.x, m.y, 200, 92, { r: 14, fill: P.panel2, stroke: rgba(m.c, 0.7), lw: 1.6, glow: rgba(m.c, 0.2) });
          text(ctx, 'Master', m.x + 100, m.y + 42, { font: sans(24, 700), color: P.fg, align: 'center' });
          text(ctx, 'reads + writes', m.x + 100, m.y + 70, { font: mono(15, 700), color: m.c, align: 'center' });
        });
        // sync arrows both ways
        arrow(ctx, rx + 322, ly + 146, rx + 518, ly + 146, rgba(P.violet, 0.7), { lw: 2.2, head: 10 });
        arrow(ctx, rx + 518, ly + 186, rx + 322, ly + 186, rgba(P.pink, 0.7), { lw: 2.2, head: 10 });
        for (let k = 0; k < 2; k++) {
          const ph = ((t * 0.55 + k * 0.5) % 1 + 1) % 1;
          packet(ctx, rx + 322, ly + 146, rx + 518, ly + 146, ph, P.violet, 5.5);
          packet(ctx, rx + 518, ly + 186, rx + 322, ly + 186, ph, P.pink, 5.5);
        }
        // three trade-off notes
        const notes = [
          'Load balancer or app logic picks where to write',
          'Loosely consistent, or slower to stay in sync',
          'Conflict resolution grows with more write nodes',
        ];
        notes.forEach((n, i) => {
          ctx.beginPath();
          ctx.arc(rx + 42, ly + 286 + i * 44, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = P.pink;
          ctx.fill();
          text(ctx, n, rx + 62, ly + 293 + i * 44, { font: sans(21, 400), color: P.fgDim, maxW: 740 });
        });
        text(ctx, 'Both patterns: replication lag, replay cost, more hardware.', rx + 32, ly + 448, { font: sans(20, 500), color: P.amber, maxW: 780 });
      });
    }
    callout(ctx, t, {
      text: 'Disadvantage: data can be lost if the master fails before a newly written value is replicated.',
      x: 100, y: 896, w: 1720, t0: 4.6, color: P.red, icon: '!', size: 22, h: 60,
    });
  },
};

function rg01(c: string) {
  return rgba(c, 0.12);
}

/* ---------- 3. Federation ---------- */
const federation: SceneModel = {
  id: 'federation', section: K, kicker: 'Databases', title: 'Federation (functional partitioning)',
  duration: 20,
  captions: caps(
    0.4, 'Federation splits databases by function — instead of one monolithic database, separate ones for users, forums, and products.',
    7.6, 'Each database sees less read and write traffic, so replication lag drops. Smaller databases fit more data in memory, which improves cache locality and hit rates. With no central master, writes run in parallel.',
    15.6, 'But federation fails when your schema needs huge tables, you must change application logic to pick a database, and joins across databases get harder.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'FEDERATION', title: 'Split the database by function', deck: 'One monolith becomes one database per domain — less traffic each, parallel writes.' });
    // before
    const e1 = ent(t, 0.35, { dir: 'up', dist: 24, dur: 0.5 });
    if (e1.a > 0) {
      withEnt(ctx, e1, 0, 0, () => {
        panel(ctx, 100, y + 40, 360, 300, { r: 18, fill: P.panel, stroke: rgba(P.red, 0.45), lw: 1.5 });
        text(ctx, 'BEFORE', 124, y + 78, { font: mono(19, 700), color: P.red, ls: 2 });
        roundRect(ctx, 132, y + 104, 296, 200, 14);
        ctx.fillStyle = rgba(P.red, 0.08);
        ctx.fill();
        ctx.strokeStyle = rgba(P.red, 0.5);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        text(ctx, 'monolithic', 280, y + 186, { font: sans(26, 700), color: P.fg, align: 'center' });
        text(ctx, 'database', 280, y + 222, { font: sans(26, 700), color: P.fg, align: 'center' });
        text(ctx, 'all reads + all writes', 280, y + 266, { font: mono(15, 700), color: P.red, align: 'center' });
        // massive arrow
        arrow(ctx, 490, y + 190, 620, y + 190, P.amber, { lw: 4, head: 18 });
      });
    }
    // after: 3 dbs
    const dbs = [
      { name: 'Forums DB', c: P.cyan },
      { name: 'Users DB', c: P.green },
      { name: 'Products DB', c: P.violet },
    ];
    dbs.forEach((d, i) => {
      const e = ent(t, 1.1 + i * 0.35, { dir: 'up', dist: 24, dur: 0.5 });
      if (e.a <= 0) return;
      const x = 660 + i * 400;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, y + 80 + e.dy, 360, 180, { r: 18, fill: P.panel2, stroke: rgba(d.c, 0.65), lw: 1.6, glow: rgba(d.c, 0.15) });
      roundRect(ctx, x + 28, y + 108 + e.dy, 304, 40, 10);
      ctx.fillStyle = rgba(d.c, 0.14);
      ctx.fill();
      text(ctx, d.name, x + 180, y + 135 + e.dy, { font: sans(25, 700), color: P.fg, align: 'center' });
      text(ctx, 'less traffic', x + 42, y + 190 + e.dy, { font: mono(16, 700), color: d.c });
      text(ctx, 'fits memory', x + 42, y + 220 + e.dy, { font: mono(16, 700), color: d.c });
      ctx.restore();
    });
    // gains + costs
    columns(ctx, t, [
      {
        title: 'What you gain', accent: P.green, icon: '+',
        items: [
          'Less read and write traffic per database',
          'Less replication lag',
          'Smaller databases fit in memory \u2192 better cache hit rate',
          'Writes run in parallel: no single master',
        ],
      },
      {
        title: 'What it costs', accent: P.red, icon: '\u2212',
        items: [
          'Not effective with huge tables or functions',
          'Application logic must route to the right database',
          'Joins across databases need server links',
          'More hardware and more complexity',
        ],
      },
    ], { x: 100, y: y + 330, w: 1720, h: 300, gap: 30, t0: 2.4, size: 21, stagger: 0.2 });
  },
};

/* ---------- 4. Sharding ---------- */
const sharding: SceneModel = {
  id: 'sharding', section: K, kicker: 'Databases', title: 'Sharding',
  duration: 22,
  captions: caps(
    0.4, 'Sharding distributes data across different databases so each one manages only a subset. As users grow, you add shards to the cluster.',
    6.8, 'Like federation, each shard sees less traffic and less replication, and cache hits improve. Indexes shrink, so queries get faster. If one shard fails, the others keep working — though you will want replication to avoid data loss.',
    15.0, 'The costs: application logic must work with shards, data can become lopsided, and joins across shards get complex. A sharding function based on consistent hashing reduces data movement.',
    21.0, 'Common shard keys for users: last-name initial, or geographic location.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'SHARDING', title: 'Sharding: split one table across databases', deck: 'Each shard holds a subset of rows — more throughput, more complexity.' });
    // query -> router -> shards
    const qa = clamp(prog(t, 0.35, 0.5));
    if (qa > 0) {
      ctx.save();
      ctx.globalAlpha *= qa;
      panel(ctx, 100, y + 130, 240, 86, { r: 14, fill: P.panel2, stroke: rgba(P.amber, 0.6), lw: 1.5 });
      text(ctx, 'Query', 220, y + 170, { font: sans(25, 700), color: P.fg, align: 'center' });
      text(ctx, 'WHERE user_id = ?', 220, y + 198, { font: mono(15, 700), color: P.amber, align: 'center' });
      arrow(ctx, 344, y + 172, 500, y + 172, rgba(P.amber, 0.6), { lw: 2.4, head: 12 });
      panel(ctx, 500, y + 118, 280, 110, { r: 16, fill: rgba(P.cyan, 0.1), stroke: rgba(P.cyan, 0.7), lw: 1.8 });
      text(ctx, 'Sharding layer', 640, y + 162, { font: sans(25, 700), color: P.fg, align: 'center' });
      text(ctx, 'shard = hash(user_id) % N', 640, y + 196, { font: mono(16, 700), color: P.cyan, align: 'center' });
      const shards = [
        { x: 900, y: y + 24, label: 'Shard 1', keys: 'users A\u2013H', c: P.cyan },
        { x: 900, y: y + 148, label: 'Shard 2', keys: 'users I\u2013P', c: P.violet },
        { x: 900, y: y + 272, label: 'Shard 3', keys: 'users Q\u2013Z', c: P.green },
        { x: 900, y: y + 396, label: 'Shard 4', keys: 'add more as you grow', c: P.pink },
      ];
      shards.forEach((s, i) => {
        arrow(ctx, 784, y + 172, s.x - 8, s.y + 40, rgba(s.c, 0.55), { lw: 2, head: 10 });
        panel(ctx, s.x, s.y, 280, 80, { r: 14, fill: P.panel2, stroke: rgba(s.c, 0.6), lw: 1.4 });
        roundRect(ctx, s.x, s.y, 6, 80, 3);
        ctx.fillStyle = s.c;
        ctx.fill();
        text(ctx, s.label, s.x + 26, s.y + 38, { font: sans(23, 700), color: P.fg });
        text(ctx, s.keys, s.x + 26, s.y + 62, { font: mono(15, 500), color: s.c });
        const ph = ((t * 0.55 + i * 0.25) % 1 + 1) % 1;
        packet(ctx, 784, y + 172, s.x - 8, s.y + 40, ph, s.c, 5.5);
      });
      ctx.restore();
    }
    // right column notes: gains/costs
    const notes = [
      { c: P.green, h: 'Less traffic, less replication' },
      { c: P.green, h: 'Smaller indexes \u2192 faster queries' },
      { c: P.green, h: 'One shard down: others keep serving' },
      { c: P.red, h: 'Lopsided data and rebalancing' },
      { c: P.red, h: 'Cross-shard joins get complex' },
      { c: P.amber, h: 'Consistent hashing limits rebalancing' },
    ];
    notes.forEach((n, i) => {
      const e = ent(t, 2.2 + i * 0.26, { dir: 'right', dist: 24, dur: 0.45 });
      if (e.a <= 0) return;
      const yy = y + 50 + i * 76;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 1300, yy, 520, 60, { r: 12, fill: P.panel, stroke: rgba(n.c, 0.4), lw: 1.3 });
      ctx.beginPath();
      ctx.arc(1330, yy + 30, 6, 0, Math.PI * 2);
      ctx.fillStyle = n.c;
      ctx.fill();
      text(ctx, n.h, 1352, yy + 37, { font: sans(21, 500), color: P.fg, maxW: 460 });
      ctx.restore();
    });
  },
};

/* ---------- 5. Denormalization & SQL tuning ---------- */
const denorm: SceneModel = {
  id: 'sql-tuning', section: K, kicker: 'Databases', title: 'Denormalization and SQL tuning',
  duration: 24,
  captions: caps(
    0.4, 'Denormalization improves read performance at the expense of write performance. Redundant copies avoid expensive joins — and reads can outnumber writes one hundred or a thousand to one.',
    8.4, 'SQL tuning starts with benchmarking and profiling. Then: tighten the schema, add good indices, avoid expensive joins, partition tables, and tune the query cache.',
    15.6, 'Use CHAR for fixed-length fields, INT for larger numbers, DECIMAL for currency, TEXT for large blocks, and avoid storing large BLOBs — store where to find them instead.',
    21.2, 'Indices make SELECT, GROUP BY, ORDER BY and JOIN faster — at the cost of space and slower writes.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'SQL TUNING', title: 'Denormalize, index, and tune', deck: 'Trade write speed for read speed — then measure before you optimize.' });
    columns(ctx, t, [
      {
        title: 'Denormalization', accent: P.cyan, icon: 'D',
        items: [
          'Redundant copies avoid expensive joins',
          'Reads can outnumber writes 100:1 or 1000:1',
          'Materialized views store redundant data',
          'Cost: data is duplicated; heavy writes get slower',
        ],
      },
      {
        title: 'Tighten the schema', accent: P.violet, icon: 'S',
        items: [
          'CHAR for fixed-length fields; TEXT for large blocks',
          'INT for numbers up to 4 billion; DECIMAL for currency',
          'Avoid large BLOBs — store their location',
          'NOT NULL where applicable improves search',
        ],
      },
      {
        title: 'Use good indices', accent: P.green, icon: 'I',
        items: [
          'Index SELECT, GROUP BY, ORDER BY, JOIN columns',
          'Self-balancing B-trees: logarithmic lookups',
          'Cost: more space and slower writes',
          'Bulk load: disable indices, load, rebuild',
        ],
      },
    ], { y: y + 10, h: 330, w: 1720, gap: 28, t0: 0.4, size: 21 });
    codeBlock(ctx, [
      '-- benchmark and profile first: EXPLAIN ANALYZE the slow query',
      'EXPLAIN ANALYZE SELECT * FROM transactions WHERE user_id = 1234 ORDER BY created_at DESC LIMIT 50;',
      '-- then index the columns you filter and sort on',
      'CREATE INDEX idx_tx_user_created ON transactions (user_id, created_at);',
    ], 100, 728, { w: 1720, size: 19, title: 'sql tuning', lh: 1.42, alpha: clamp(prog(t, 2.6, 0.5)) });
  },
};

/* ---------- 6. NoSQL ---------- */
const nosql: SceneModel = {
  id: 'nosql', section: K, kicker: 'Databases', title: 'NoSQL: four families',
  duration: 22,
  captions: caps(
    0.4, 'NoSQL is a collection of data items represented in a key-value store, document store, wide column store, or graph database. Data is denormalized, and joins happen in application code.',
    8.4, 'Most NoSQL stores lack true ACID transactions and favor eventual consistency. BASE describes them: basically available, soft state, eventual consistency.',
    14.6, 'Key-value stores are like hash tables with O(1) reads and writes. Document stores hold documents as values. Wide column stores are nested maps with timestamps. Graph databases are built for complex relationships.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'NOSQL', title: 'Four families of NoSQL stores', deck: 'Denormalized data, joins in application code, BASE over ACID.' });
    const fams = [
      { name: 'Key-value', abs: 'hash table', d: 'O(1) reads and writes; often memory or SSD backed; keys can be ordered', ex: ['Redis', 'Memcached', 'DynamoDB'], c: P.cyan, icon: 'KV' },
      { name: 'Document', abs: 'key-value with documents', d: 'XML, JSON, binary; flexible fields; query by internal structure', ex: ['MongoDB', 'CouchDB', 'Elasticsearch'], c: P.amber, icon: '{}' },
      { name: 'Wide column', abs: 'nested map with timestamps', d: 'Column families, row keys, per-value timestamps; huge datasets', ex: ['Bigtable', 'HBase', 'Cassandra'], c: P.violet, icon: '||' },
      { name: 'Graph', abs: 'graph', d: 'Nodes and arcs; optimized for many-to-many relationships', ex: ['Neo4j', 'FlockDB'], c: P.green, icon: 'G' },
    ];
    fams.forEach((f, i) => {
      const e = ent(t, 0.4 + i * 0.3, { dir: 'up', dist: 26, dur: 0.5 });
      if (e.a <= 0) return;
      const x = 100 + (i % 2) * 880;
      const yy = y + 16 + Math.floor(i / 2) * 256;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, yy + e.dy, 840, 232, { r: 18, fill: P.panel, stroke: rgba(f.c, 0.45), lw: 1.4 });
      roundRect(ctx, x + 24, yy + 24 + e.dy, 56, 56, 12);
      ctx.fillStyle = rgba(f.c, 0.16);
      ctx.fill();
      text(ctx, f.icon, x + 52, yy + 58 + e.dy, { font: mono(20, 700), color: f.c, align: 'center' });
      text(ctx, f.name, x + 98, yy + 60 + e.dy, { font: sans(29, 700), color: P.fg });
      text(ctx, `abstraction: ${f.abs}`, x + 98, yy + 90 + e.dy, { font: mono(16, 700), color: f.c });
      text(ctx, f.d, x + 28, yy + 142 + e.dy, { font: sans(21, 400), color: P.fgDim, maxW: 780 });
      let ex = x + 28;
      f.ex.forEach((exm) => {
        const w = measure(ctx, exm, mono(16, 700)) + 24;
        roundRect(ctx, ex, yy + 168 + e.dy, w, 30, 8);
        ctx.fillStyle = rgba(f.c, 0.12);
        ctx.fill();
        text(ctx, exm, ex + 12, yy + 188 + e.dy, { font: mono(16, 700), color: P.fg });
        ex += w + 8;
      });
      ctx.restore();
    });
    // BASE strip
    chips(ctx, t, ['BASE: Basically available', 'Soft state', 'Eventual consistency'], {
      x: 100, y: 916, t0: 2.6, stagger: 0.18, color: P.amber, size: 20,
    });
  },
};

/* ---------- 7. SQL or NoSQL ---------- */
const sqlOrNosql: SceneModel = {
  id: 'sql-vs-nosql', section: K, kicker: 'Databases', title: 'SQL or NoSQL?',
  duration: 20,
  captions: caps(
    0.4, 'Reasons for SQL: structured data, strict schema, relational data, complex joins, transactions, clear scaling patterns, and a mature ecosystem. Index lookups are very fast.',
    8.4, 'Reasons for NoSQL: semi-structured or flexible data, no complex joins, terabytes to petabytes, very high throughput for IOPS.',
    13.6, 'NoSQL fits clickstream and log ingestion, leaderboards, temporary data like a shopping cart, hot tables, and metadata or lookup tables.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'SQL OR NOSQL', title: 'Choose by the shape of the workload', deck: 'There is no default answer — state the property you need, then name the price.' });
    columns(ctx, t, [
      {
        title: 'Reasons for SQL', accent: P.cyan, icon: 'S',
        items: [
          'Structured data, strict schema',
          'Relational data and complex joins',
          'Transactions (ACID)',
          'Clear, well-understood scaling patterns',
          'Mature ecosystem: developers, tools, community',
          'Index lookups are very fast',
        ],
      },
      {
        title: 'Reasons for NoSQL', accent: P.violet, icon: 'N',
        items: [
          'Semi-structured, dynamic or flexible schema',
          'Non-relational; no complex joins needed',
          'Store many TB or PB of data',
          'Very data-intensive workloads',
          'Very high throughput for IOPS',
        ],
      },
    ], { y: y + 10, h: 450, w: 1720, gap: 34, t0: 0.4, size: 23 });
    // sample data
    const sx = 100;
    const sy = y + 490;
    const sa = clamp(prog(t, 2.6, 0.5));
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha *= sa;
      panel(ctx, sx, sy, 1720, 150, { r: 18, fill: rgba(P.green, 0.07), stroke: rgba(P.green, 0.4), lw: 1.4 });
      text(ctx, 'DATA WELL SUITED TO NOSQL', sx + 32, sy + 44, { font: mono(19, 700), color: P.green, ls: 2.2 });
      const items = ['Rapid ingest of clickstream and log data', 'Leaderboard or scoring data', 'Temporary data: a shopping cart', 'Frequently accessed hot tables', 'Metadata / lookup tables'];
      let cx = sx + 32;
      let cy = sy + 78;
      items.forEach((it, i) => {
        const w = measure(ctx, it, sans(20, 500)) + 20;
        if (cx + w > sx + 1690) {
          cx = sx + 32;
          cy += 44;
        }
        roundRect(ctx, cx, cy, w, 34, 9);
        ctx.fillStyle = rgba(P.green, 0.12);
        ctx.fill();
        text(ctx, it, cx + 12, cy + 24, { font: sans(20, 500), color: P.fg });
        cx += w + 10;
      });
      ctx.restore();
    }
  },
};

export const SEC_DATA: SceneModel[] = [rdbms, replication, federation, sharding, denorm, nosql, sqlOrNosql];
