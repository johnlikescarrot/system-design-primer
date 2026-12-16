import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets, codeBlock,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Async & comms';

/* ---------- 1. Asynchronism: message & task queues ---------- */
const queues: SceneModel = {
  id: 'queues', section: K, kicker: 'Asynchronism', title: 'Message queues and task queues',
  duration: 22,
  captions: caps(
    0.4, 'Asynchronous workflows cut request time for expensive operations that would otherwise run in-line. The user is not blocked while the work happens in the background.',
    8.0, 'Workflow: the application publishes a job to a queue and tells the user it is accepted; a worker picks it up, processes it, and signals completion.',
    15.0, 'Message queues: Redis is a simple broker but can lose messages; RabbitMQ is popular but needs AMQP; SQS is hosted but has high latency and possible duplicates.',
    20.4, 'Task queues like Celery schedule and run compute-heavy jobs. And when queues grow, apply back pressure: limit queue size.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'ASYNCHRONISM', title: 'Message queues and task queues', deck: 'Take slow work off the request path. Publish a job, let a worker do it, tell the user it is in progress.' });
    // pipeline
    flowRow(ctx, t, [
      { label: 'Client', sub: 'POST /job', color: P.amber, icon: 'C' },
      { label: 'App server', sub: 'publishes job, returns 202', color: P.cyan, icon: 'A' },
      { label: 'Queue', sub: 'holds messages', color: P.violet, icon: 'Q' },
      { label: 'Workers', sub: 'process in the background', color: P.green, icon: 'W' },
      { label: 'Data store', sub: 'result lands here', color: P.pink, icon: 'D' },
    ], { x: 90, y: y + 34, w: 1740, gap: 38, h: 118, t0: 0.35, stagger: 0.5, size: 22,
         packets: [{ color: P.violet, speed: 0.55, count: 2, every: 0.5 }] });

    // back pressure visual
    const by = y + 250;
    const e = ent(t, 2.0, { dir: 'up', dist: 24, dur: 0.5 });
    if (e.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 100, by + e.dy, 900, 214, { r: 18, fill: P.panel, stroke: rgba(P.violet, 0.45), lw: 1.4 });
      text(ctx, 'BACK PRESSURE', 132, by + 44 + e.dy, { font: mono(19, 700), color: P.violet, ls: 2.2 });
      text(ctx, 'An unbounded queue will exceed memory: cache misses, disk reads, slower.', 132, by + 86 + e.dy, {
        font: sans(21, 400), color: P.fgDim, maxW: 840,
      });
      text(ctx, 'Cap the queue size, keep throughput high, and throttle new work.', 132, by + 118 + e.dy, {
        font: sans(21, 400), color: P.fgDim, maxW: 840,
      });
      // queue bar filling
      const fill = ease.outCubic(prog(t, 2.6, 1.6));
      const qx = 132;
      const qy = by + 160 + e.dy;
      roundRect(ctx, qx, qy, 700, 26, 13);
      ctx.fillStyle = rgba(P.hair2, 0.4);
      ctx.fill();
      const capX = qx + 560;
      roundRect(ctx, qx, qy, Math.min(700, 700 * fill), 26, 13);
      ctx.fillStyle = fill > 0.8 ? P.red : P.violet;
      ctx.fill();
      line(ctx, capX, qy - 12, capX, qy + 38, P.amber, 2.5);
      text(ctx, 'size limit', capX, qy + 56, { font: mono(15, 700), color: P.amber, align: 'center' });
      ctx.restore();
    }
    // broker comparison
    table(ctx, t, {
      x: 1060, y: by + 32, w: 760,
      cols: [
        { label: 'Broker', flex: 0.7 },
        { label: 'What to know', flex: 2.1 },
      ],
      rows: [
        ['Redis', 'Simple broker; messages can be lost'],
        ['RabbitMQ', 'Popular; AMQP protocol, manage your own nodes'],
        ['SQS', 'Hosted; high latency, possible duplicates'],
        ['Celery', 'Task queue with scheduling (Python)'],
      ],
      t0: 2.6, stagger: 0.3, rowH: 54, size: 20,
    });
    callout(ctx, t, {
      text: 'Disadvantage: queues add delay and complexity — cheap, in-line, realtime work is better synchronous.',
      x: 100, y: 900, w: 1720, t0: 4.2, color: P.amber, icon: '!', size: 22, h: 58,
    });
  },
};

/* ---------- 2. HTTP ---------- */
const http: SceneModel = {
  id: 'http', section: K, kicker: 'Communication', title: 'Hypertext transfer protocol (HTTP)',
  duration: 20,
  captions: caps(
    0.4, 'HTTP encodes and transports data between a client and a server. It is a request/response protocol; each message is self-contained, so it can flow through proxies, caches, and load balancers.',
    8.8, 'A request combines a verb with a resource. GET reads and is safe and cacheable. POST creates or triggers, and is neither idempotent nor safe. PUT creates or replaces and is idempotent. PATCH partially updates. DELETE removes.',
    17.0, 'HTTP is an application-layer protocol that runs over TCP or UDP.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'COMMUNICATION', title: 'HTTP: verbs, safety, and idempotency', deck: 'Self-contained request/response messages that flow through routers, caches and proxies.' });
    table(ctx, t, {
      x: 100, y: y + 20, w: 1720,
      cols: [
        { label: 'Verb', flex: 0.5 },
        { label: 'Description', flex: 2.1 },
        { label: 'Idempotent', flex: 0.7, align: 'center' },
        { label: 'Safe', flex: 0.6, align: 'center' },
        { label: 'Cacheable', flex: 1.1, align: 'center' },
      ],
      rows: [
        ['GET', 'Reads a resource', 'yes', 'yes', 'yes'],
        ['POST', 'Creates a resource or triggers a process', 'no', 'no', 'if freshness info'],
        ['PUT', 'Creates or replaces a resource', 'yes', 'no', 'no'],
        ['PATCH', 'Partially updates a resource', 'no', 'no', 'if freshness info'],
        ['DELETE', 'Deletes a resource', 'yes', 'no', 'no'],
      ],
      t0: 0.5, stagger: 0.35, rowH: 76, size: 23,
    });
    callout(ctx, t, {
      text: 'Idempotent = can be called many times without a different outcome.',
      x: 100, y: 720, w: 1720, t0: 3.2, color: P.cyan, icon: 'i', size: 23,
    });
    // request / response sample
    codeBlock(ctx, [
      'POST /paste HTTP/1.1',
      'Host: example.com',
      'Content-Type: text/plain',
      '',
      'HTTP/1.1 201 Created',
      'Location: /abc1234',
    ], 100, 800, { w: 1000, size: 19, title: 'a request and its response', lh: 1.4, alpha: clamp(prog(t, 2.0, 0.5)) });
  },
};

/* ---------- 3. TCP vs UDP ---------- */
const tcpUdp: SceneModel = {
  id: 'tcp-udp', section: K, kicker: 'Communication', title: 'TCP vs UDP',
  duration: 22,
  captions: caps(
    0.4, 'TCP is connection-oriented. It guarantees packets arrive in order and uncorrupted, using sequence numbers, checksums, acknowledgements, and retransmission.',
    7.8, 'Those guarantees cost delay — and many open connections cost memory, so use connection pooling. Choose TCP when you need every byte intact: web servers, databases, SMTP, FTP, SSH.',
    14.4, 'UDP is connectionless. Datagrams may arrive out of order or not at all, but it is more efficient and supports broadcast — ideal for VoIP, video chat, streaming, and realtime games where late data is worse than lost data.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'COMMUNICATION', title: 'TCP vs UDP', deck: 'Reliability with delay, or speed without guarantees. Pick the one your workload can live with.' });
    columns(ctx, t, [
      {
        title: 'TCP', accent: P.cyan, icon: 'T',
        items: [
          'Connection-oriented over IP',
          'Handshake to establish and terminate',
          'Sequence numbers and checksums per packet',
          'Acknowledgements + automatic retransmission',
          'Flow control and congestion control',
          'Use for: web, databases, SMTP, FTP, SSH',
        ],
        verdict: 'Every byte, in order',
      },
      {
        title: 'UDP', accent: P.amber, icon: 'U',
        items: [
          'Connectionless datagrams',
          'May arrive out of order, or not at all',
          'No congestion control \u2192 more efficient',
          'Supports broadcast (e.g. DHCP)',
          'Use for: VoIP, video chat, streaming, games',
        ],
        verdict: 'Lowest latency, loss tolerated',
      },
    ], { y: y + 6, h: 380, w: 1720, gap: 34, t0: 0.4, size: 21 });

    // packet animations
    const by = y + 404;
    const e1 = ent(t, 1.8, { dir: 'left', dist: 20, dur: 0.45 });
    if (e1.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e1.a;
      text(ctx, 'Reliable stream', 100, by + 10, { font: mono(17, 700), color: P.cyan });
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.55 + i * 0.16) % 1 + 1) % 1;
        packet(ctx, 300 + i * 230, by, 300 + (i + 1) * 230, by, p, P.cyan, 6.5);
        text(ctx, `${i + 1}`, 300 + i * 230 + 115, by + 32, { font: mono(15, 700), color: P.fgMute, align: 'center' });
      }
      text(ctx, 'ack \u2190', 1740, by + 32, { font: mono(15, 700), color: P.green, align: 'right' });
      ctx.restore();
    }
    const e2 = ent(t, 2.6, { dir: 'left', dist: 20, dur: 0.45 });
    if (e2.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e2.a;
      text(ctx, 'Best-effort datagrams', 100, by + 88, { font: mono(17, 700), color: P.amber });
      for (let i = 0; i < 12; i++) {
        const p = ((t * 0.7 + i * 0.083) % 1 + 1) % 1;
        const drop = i === 4 || i === 9;
        if (drop && p > 0.45 && p < 0.7) continue;
        const yy = by + 76 + Math.sin(i * 2.1 + t * 2) * 13;
        packet(ctx, 300 + i * 118, yy, 300 + (i + 1) * 118, yy, p, i % 3 === 0 ? P.red : P.amber, 5.5);
      }
      ctx.restore();
    }
    callout(ctx, t, {
      text: 'Need the lowest latency? Late data is worse than loss? Implement your own error correction? Then UDP.',
      x: 100, y: 904, w: 1720, t0: 4.2, color: P.amber, icon: '\u2192', size: 21, h: 52,
    });
  },
};

/* ---------- 4. RPC ---------- */
const rpc: SceneModel = {
  id: 'rpc', section: K, kicker: 'Communication', title: 'Remote procedure call (RPC)',
  duration: 20,
  captions: caps(
    0.4, 'In an RPC, a client causes a procedure to execute in another address space — usually a remote server — as if it were a local call.',
    7.2, 'The client stub marshals the procedure id and its arguments into a request message. The server stub unmarshals them, calls the matching procedure, and the response travels back in reverse.',
    15.0, 'RPC is focused on exposing behaviors. It suits performance-critical internal communication. But clients become tightly coupled, every new operation needs a new API, and debugging is harder.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'COMMUNICATION', title: 'Remote procedure call (RPC)', deck: 'Call a remote function as if it were local — the stubs hide the network.' });
    const flow = [
      { label: 'Client program', sub: 'calls client stub', color: P.amber, icon: 'C' },
      { label: 'Client stub', sub: 'marshals id + args', color: P.cyan, icon: 'M' },
      { label: 'Network', sub: 'OS sends the message', color: P.violet, icon: 'N' },
      { label: 'Server stub', sub: 'unmarshals, calls proc', color: P.cyan, icon: 'U' },
      { label: 'Server procedure', sub: 'executes, returns', color: P.green, icon: 'S' },
    ];
    flowRow(ctx, t, flow, {
      x: 90, y: y + 36, w: 1740, gap: 36, h: 124, t0: 0.35, stagger: 0.5, size: 22,
      packets: [{ color: P.cyan, speed: 0.55, count: 2, every: 0.5 }],
    });
    // sample call
    codeBlock(ctx, [
      'GET  /someoperation?data=anId',
      '',
      'POST /anotheroperation',
      '{',
      '  "data": "anId",',
      '  "anotherdata": "another value"',
      '}',
    ], 100, y + 270, { w: 800, size: 20, title: 'sample RPC calls', lh: 1.42, alpha: clamp(prog(t, 1.6, 0.5)) });

    const pts = [
      { c: P.green, t: 'Focused on exposing behaviors' },
      { c: P.green, t: 'Great for performance-critical internal calls' },
      { c: P.red, t: 'Clients become tightly coupled to the implementation' },
      { c: P.red, t: 'A new API for every new operation or use case' },
      { c: P.red, t: 'Harder to debug; caching must be added explicitly' },
    ];
    pts.forEach((p, i) => {
      const e = ent(t, 2.2 + i * 0.3, { dir: 'left', dist: 20, dur: 0.42 });
      if (e.a <= 0) return;
      const yy = y + 300 + i * 62;
      ctx.save();
      ctx.globalAlpha *= e.a;
      ctx.beginPath();
      ctx.arc(980, yy + e.dy, 6, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.fill();
      text(ctx, p.t, 1004, yy + 8 + e.dy, { font: sans(22, 500), color: P.fg, maxW: 820 });
      ctx.restore();
    });
  },
};

/* ---------- 5. REST ---------- */
const rest: SceneModel = {
  id: 'rest', section: K, kicker: 'Communication', title: 'Representational state transfer (REST)',
  duration: 22,
  captions: caps(
    0.4, 'REST is an architectural style: a client acts on a set of resources managed by a server, with stateless, cacheable communication.',
    6.6, 'Four qualities: identify resources with URIs; change them with HTTP verbs, headers and a body; describe errors with status codes; and HATEOAS — the service should be fully accessible in a browser.',
    14.8, 'REST focuses on exposing data, minimizing coupling — ideal for public APIs. But resources that do not fit a clean hierarchy, or operations that are not CRUD verbs, map awkwardly. And fetching nested resources can take multiple round trips.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'COMMUNICATION', title: 'REST: resources, verbs, and representations', deck: 'Expose data as resources. Use the uniform interface of HTTP instead of inventing operations.' });
    // four qualities as cards
    const quals = [
      { k: '1', t: 'Identify resources', d: 'Same URI in HTTP, regardless of the operation', c: P.cyan },
      { k: '2', t: 'Change with representations', d: 'Use HTTP verbs, headers, and body', c: P.amber },
      { k: '3', t: 'Self-descriptive errors', d: 'Use HTTP status codes — don\u2019t reinvent them', c: P.green },
      { k: '4', t: 'HATEOAS', d: 'An HTML interface: the service works in a browser', c: P.violet },
    ];
    quals.forEach((q, i) => {
      const e = ent(t, 0.4 + i * 0.3, { dir: 'up', dist: 24, dur: 0.48 });
      if (e.a <= 0) return;
      const x = 100 + i * 435;
      const yy = y + 16 + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, yy, 400, 168, { r: 16, fill: P.panel, stroke: rgba(q.c, 0.5), lw: 1.4 });
      roundRect(ctx, x + 24, yy + 22, 42, 42, 10);
      ctx.fillStyle = rgba(q.c, 0.18);
      ctx.fill();
      text(ctx, q.k, x + 45, yy + 51, { font: mono(22, 700), color: q.c, align: 'center' });
      text(ctx, q.t, x + 80, yy + 52, { font: sans(24, 700), color: P.fg, maxW: 300 });
      text(ctx, q.d, x + 24, yy + 104, { font: sans(20, 400), color: P.fgDim, maxW: 350, lh: 1.3 });
      ctx.restore();
    });
    // sample calls
    codeBlock(ctx, [
      'GET    /someresources/anId',
      'PUT    /someresources/anId',
      '       {"anotherdata": "another value"}',
      'DELETE /persons/1234',
      'GET    /persons/1234/items',
    ], 100, y + 250, { w: 860, size: 20, title: 'sample REST calls', lh: 1.42, alpha: clamp(prog(t, 1.8, 0.5)) });

    const pts = [
      { c: P.green, t: 'Exposes data; minimizes client/server coupling' },
      { c: P.green, t: 'Stateless \u2192 easy to cache and scale horizontally' },
      { c: P.red, t: 'Awkward when resources are not simple hierarchies' },
      { c: P.red, t: 'A few verbs do not fit every operation' },
      { c: P.red, t: 'Nested resources \u2192 multiple round trips for one view' },
    ];
    pts.forEach((p, i) => {
      const e = ent(t, 2.4 + i * 0.3, { dir: 'left', dist: 20, dur: 0.42 });
      if (e.a <= 0) return;
      const yy = y + 280 + i * 66;
      ctx.save();
      ctx.globalAlpha *= e.a;
      ctx.beginPath();
      ctx.arc(1040, yy + e.dy, 6, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.fill();
      text(ctx, p.t, 1064, yy + 8 + e.dy, { font: sans(22, 500), color: P.fg, maxW: 760 });
      ctx.restore();
    });
  },
};

export const SEC_ASYNC: SceneModel[] = [queues, http, tcpUdp, rpc, rest];
