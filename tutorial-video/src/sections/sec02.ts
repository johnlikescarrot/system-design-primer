import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Networking';

/* ---------- 1. DNS ---------- */
const dns: SceneModel = {
  id: 'dns', section: K, kicker: 'Building blocks', title: 'Domain name system (DNS)',
  duration: 24,
  captions: caps(
    0.4, 'DNS translates a domain name like www.example.com into an IP address. It is hierarchical, with authoritative servers at the top.',
    7.0, 'Your router or ISP tells you which resolver to ask. Lower-level DNS servers cache mappings, which can go stale due to propagation delays — and so can your browser or OS, for the duration of the time to live.',
    15.0, 'Records: NS for name servers, MX for mail, A for address, and CNAME for an alias.',
    20.0, 'Managed DNS can route traffic by weight, latency, or geolocation — that makes DNS part of your load-balancing toolkit.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'BUILDING BLOCK', title: 'Domain name system (DNS)', deck: 'Name \u2192 address, resolved through a hierarchy and cached at every layer.' });
    // resolution chain
    const chain = [
      { label: 'Browser / OS cache', sub: 'TTL-bound', color: P.amber, icon: 'B' },
      { label: 'Resolver (ISP / router)', sub: 'recursive lookup', color: P.cyan, icon: 'R' },
      { label: 'Root servers', sub: 'who serves .com?', color: P.violet, icon: '.' },
      { label: 'TLD servers', sub: '.com \u2192 NS record', color: P.violet, icon: 'T' },
      { label: 'Authoritative NS', sub: 'A record \u2192 IP', color: P.green, icon: 'A' },
    ];
    flowRow(ctx, t, chain, {
      x: 90, y: y + 40, w: 1740, gap: 30, h: 112, t0: 0.35, stagger: 0.45, size: 22,
      packets: [{ color: P.amber, speed: 0.5, count: 2, every: 0.5 }],
    });
    // record types
    const recs = [
      { k: 'NS', d: 'nameservers for the domain', c: P.cyan },
      { k: 'MX', d: 'mail servers accepting mail', c: P.amber },
      { k: 'A', d: 'name \u2192 IP address', c: P.green },
      { k: 'CNAME', d: 'alias \u2192 another name', c: P.violet },
    ];
    const ry = y + 250;
    recs.forEach((r, i) => {
      const e = ent(t, 1.0 + i * 0.28, { dir: 'up', dist: 22, dur: 0.45 });
      if (e.a <= 0) return;
      const x = 100 + i * 430;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, ry + e.dy, 400, 112, { r: 14, fill: P.panel, stroke: rgba(r.c, 0.5), lw: 1.4 });
      text(ctx, r.k, x + 24, ry + e.dy + 50, { font: mono(30, 700), color: r.c });
      text(ctx, r.d, x + 24, ry + e.dy + 86, { font: sans(21, 400), color: P.fgDim, maxW: 350 });
      ctx.restore();
    });
    // routing methods
    const route = ['Weighted round robin', 'Latency-based', 'Geolocation-based'];
    chips(ctx, t, route, { x: 100, y: ry + 160, t0: 2.4, stagger: 0.2, color: P.cyan, size: 20 });
    // caveats
    callout(ctx, t, {
      text: 'Disadvantages: lookup adds a small delay (caching mitigates it) · DNS is managed by others · DNS itself has been DDoSed.',
      x: 100, y: 880, w: 1720, t0: 3.6, color: P.red, icon: '!', size: 22, h: 70,
    });
  },
};

/* ---------- 2. CDN ---------- */
const cdn: SceneModel = {
  id: 'cdn', section: K, kicker: 'Building blocks', title: 'Content delivery network (CDN)',
  duration: 22,
  captions: caps(
    0.4, 'A CDN is a globally distributed network of proxy servers that serve content from locations closer to the user. Most commonly it carries static files: HTML, CSS, JS, photos, and video.',
    9.2, 'Push CDNs receive new content whenever it changes on your server. You upload directly to the CDN and rewrite URLs \u2014 good for low traffic or rarely changing content.',
    15.6, 'Pull CDNs grab new content the first time a user requests it, cache it for the TTL, and expire it. Good for heavy traffic; the first request is slower.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'BUILDING BLOCK', title: 'Content delivery network (CDN)', deck: 'Serve bytes from a datacenter near the user \u2014 and take load off your origin.' });
    const oy = y + 4;
    const ox = 960;
    const originA = clamp(prog(t, 0.35, 0.5));
    if (originA > 0) {
      ctx.save();
      ctx.globalAlpha *= originA;
      panel(ctx, ox - 190, oy, 380, 88, { r: 16, fill: P.panel2, stroke: rgba(P.green, 0.65), lw: 1.6 });
      text(ctx, 'Origin server', ox, oy + 38, { font: sans(26, 700), color: P.fg, align: 'center' });
      text(ctx, 'your datacenter', ox, oy + 64, { font: mono(16, 500), color: P.green, align: 'center' });
      ctx.restore();
    }
    const pops = [
      { x: 130, label: 'Edge PoP \u00b7 US-East', delay: 0 },
      { x: 770, label: 'Edge PoP \u00b7 EU-West', delay: 1 },
      { x: 1410, label: 'Edge PoP \u00b7 AP-South', delay: 2 },
    ];
    const py = oy + 176;
    pops.forEach((pop, i) => {
      const e = ent(t, 0.8 + i * 0.22, { dir: 'scale', dist: 0, dur: 0.42 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      const cx = pop.x + 190;
      // dashed link origin -> pop
      line(ctx, ox, oy + 92, cx, py - 4, rgba(P.cyan, 0.3), 2, [6, 8]);
      panel(ctx, pop.x, py, 380, 74, { r: 14, fill: P.panel, stroke: rgba(P.cyan, 0.65), lw: 1.5, glow: rgba(P.cyan, 0.14) });
      text(ctx, pop.label, cx, py + 46, { font: mono(19, 700), color: P.cyan, align: 'center' });
      // user below
      ctx.beginPath();
      ctx.arc(cx, py + 112, 8, 0, Math.PI * 2);
      ctx.fillStyle = P.amber;
      ctx.fill();
      text(ctx, 'user nearby', cx, py + 142, { font: mono(15, 700), color: P.amber, align: 'center' });
      ctx.restore();
      // packets: origin -> pop (cache fill) and pop -> user (serve)
      const ph = ((t * 0.45 + i * 0.3) % 1 + 1) % 1;
      packet(ctx, ox, oy + 92, cx, py - 4, ph, P.green, 6);
      const ph2 = ((t * 0.9 + i * 0.3) % 1 + 1) % 1;
      packet(ctx, cx, py + 78, cx, py + 100, ph2, P.amber, 5.5);
    });

    // push vs pull cards
    const cards = [
      {
        title: 'Push CDN', color: P.amber, icon: 'P', x: 100,
        items: [
          'Upload new content straight to the CDN',
          'Rewrite URLs to point at the CDN',
          'You decide when content expires and updates',
          'Upload only on change: less traffic, more storage',
          'Good for low traffic or rarely-updated content',
        ],
      },
      {
        title: 'Pull CDN', color: P.cyan, icon: 'L', x: 980,
        items: [
          'CDN fetches from origin on the first request',
          'Content stays on your server; URLs point at the CDN',
          'TTL decides how long the CDN caches content',
          'First request is slower; storage is minimized',
          'Good for heavy traffic, evenly spread',
        ],
      },
    ];
    cards.forEach((c, ci) => {
      const e = ent(t, 1.9 + ci * 0.3, { dir: 'up', dist: 24, dur: 0.5 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      const cy = y + 356;
      panel(ctx, c.x, cy + e.dy, 840, 300, { r: 18, fill: P.panel, stroke: rgba(c.color, 0.45), lw: 1.4 });
      roundRect(ctx, c.x + 28, cy + e.dy, 84, 6, 3);
      ctx.fillStyle = c.color;
      ctx.fill();
      text(ctx, c.title, c.x + 28, cy + 58 + e.dy, { font: sans(32, 700), color: P.fg });
      c.items.forEach((it, i) => {
        const yy = cy + 102 + i * 40 + e.dy;
        ctx.beginPath();
        ctx.arc(c.x + 40, yy - 7, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = c.color;
        ctx.fill();
        text(ctx, it, c.x + 60, yy, { font: sans(21, 400), color: P.fgDim, maxW: 750 });
      });
      ctx.restore();
    });
  },
};

/* ---------- 3. Load balancer ---------- */
const loadBalancer: SceneModel = {
  id: 'lb', section: K, kicker: 'Building blocks', title: 'Load balancer',
  duration: 22,
  captions: caps(
    0.4, 'Load balancers distribute incoming requests across computing resources, and return each response to the right client.',
    6.6, 'They prevent requests from reaching unhealthy servers, prevent overloading, and eliminate single points of failure. They can also terminate SSL and persist sessions.',
    13.6, 'Common routing metrics: random, least loaded, session or cookie, round robin and weighted round robin, layer 4, and layer 7.',
    19.0, 'Layer 4 looks at the transport layer; layer 7 reads the application message — headers, cookies, content.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'BUILDING BLOCK', title: 'Load balancer', deck: 'Spread requests across servers that do the same job — and stop sending to the unhealthy ones.' });
    // LB diagram
    const dy = y + 30;
    const lbx = 860;
    const lby = dy + 170;
    const na = clamp(prog(t, 0.35, 0.5));
    if (na > 0) {
      ctx.save();
      ctx.globalAlpha *= na;
      // clients
      for (let i = 0; i < 3; i++) {
        const cy = dy + 60 + i * 100;
        panel(ctx, 140, cy - 34, 210, 68, { r: 12, fill: P.panel2, stroke: rgba(P.amber, 0.55), lw: 1.4 });
        text(ctx, `Client ${i + 1}`, 245, cy + 7, { font: sans(21, 700), color: P.fg, align: 'center' });
        arrow(ctx, 360, cy, lbx - 12, lby + 22, rgba(P.amber, 0.45), { lw: 2, head: 10 });
        const ph = ((t * 0.6 + i * 0.33) % 1 + 1) % 1;
        packet(ctx, 360, cy, lbx - 12, lby + 22, ph, P.amber, 5.5);
      }
      // LB box
      panel(ctx, lbx - 130, lby - 62, 260, 124, { r: 18, fill: rgba(P.cyan, 0.1), stroke: rgba(P.cyan, 0.75), lw: 2, glow: rgba(P.cyan, 0.3), glowBlur: 30 });
      text(ctx, 'LOAD', lbx, lby - 8, { font: sans(30, 700), color: P.fg, align: 'center' });
      text(ctx, 'BALANCER', lbx, lby + 28, { font: sans(30, 700), color: P.cyan, align: 'center' });
      // servers
      const servers = [
        { y: dy + 24, label: 'App 1', up: true },
        { y: dy + 136, label: 'App 2', up: true },
        { y: dy + 248, label: 'App 3', up: false },
        { y: dy + 360, label: 'App 4', up: true },
      ];
      servers.forEach((s, i) => {
        const sx = 1400;
        const col = s.up ? P.green : P.red;
        arrow(ctx, lbx + 134, lby, sx - 8, s.y + 34, rgba(s.up ? P.cyan : P.hair2, 0.55), { lw: 2, head: 10 });
        panel(ctx, sx, s.y, 230, 68, { r: 12, fill: P.panel2, stroke: rgba(col, 0.6), lw: 1.4 });
        text(ctx, s.label, sx + 30, s.y + 32, { font: sans(21, 700), color: P.fg });
        text(ctx, s.up ? 'healthy' : 'failed', sx + 30, s.y + 56, { font: mono(15, 700), color: col });
        if (s.up) {
          const ph = ((t * 0.65 + i * 0.21) % 1 + 1) % 1;
          packet(ctx, lbx + 134, lby, sx - 8, s.y + 34, ph, P.green, 5);
        } else {
          // X
          line(ctx, sx + 180, s.y + 22, sx + 206, s.y + 48, P.red, 3);
          line(ctx, sx + 206, s.y + 22, sx + 180, s.y + 48, P.red, 3);
        }
      });
      ctx.restore();
    }
    // algorithms chips
    chips(ctx, t, ['Random', 'Least loaded', 'Session / cookie', 'Round robin', 'Weighted RR', 'Layer 4', 'Layer 7'], {
      x: 100, y: 838, t0: 2.2, stagger: 0.14, color: P.cyan, size: 19,
    });
    callout(ctx, t, {
      text: 'Also: SSL termination · session persistence · multiple LBs in active-passive or active-active to avoid a single point of failure.',
      x: 100, y: 892, w: 1720, t0: 3.4, color: P.green, icon: '+', size: 21, h: 64,
    });
  },
};

/* ---------- 4. Layer 4 vs Layer 7 + horizontal scaling ---------- */
const layers: SceneModel = {
  id: 'l4-l7', section: K, kicker: 'Building blocks', title: 'Layer 4 vs layer 7 · horizontal scaling',
  duration: 22,
  captions: caps(
    0.4, 'A layer 4 load balancer decides using transport-layer information: source and destination IP addresses and ports — but not the contents of the packet.',
    7.0, 'A layer 7 load balancer terminates the connection, reads the message, decides, and opens a new connection to the chosen server — so it can route video to video servers and billing to security-hardened ones.',
    14.6, 'Horizontal scaling adds commodity machines behind a load balancer. It is more cost-efficient and more available than scaling up — but servers must be stateless.',
    19.6, 'Keep sessions in a database or a persistent cache such as Redis or Memcached.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'LOAD BALANCING', title: 'Layer 4 vs layer 7', deck: 'How much of the request the balancer is allowed to read before it decides.' });
    columns(ctx, t, [
      {
        title: 'Layer 4', accent: P.cyan, icon: '4',
        items: [
          'Transport layer: source/dest IP and port',
          'Does not inspect packet contents',
          'Forwards packets with NAT',
          'Faster; uses fewer computing resources',
          'Cannot route by URL, header, or cookie',
        ],
        verdict: 'Fast, blind to content',
      },
      {
        title: 'Layer 7', accent: P.violet, icon: '7',
        items: [
          'Application layer: headers, message, cookies',
          'Terminates traffic, reads the message, decides',
          'Opens a new connection to the chosen server',
          'Route /video to video servers, /billing to hardened ones',
          'More flexible; more expensive per request',
        ],
        verdict: 'Slower, content-aware',
      },
    ], { y: y + 10, h: 400, w: 1720, gap: 34, t0: 0.4, size: 23 });

    // horizontal scaling strip
    const hy = y + 470;
    const e = ent(t, 2.2, { dir: 'up', dist: 24, dur: 0.5 });
    if (e.a > 0) {
      withEnt(ctx, e, 0, 0, () => {
        text(ctx, 'HORIZONTAL SCALING', 100, hy + e.dy, { font: mono(20, 700), color: P.green, ls: 2.5 });
        // LB + clones
        panel(ctx, 100, hy + 30 + e.dy, 180, 72, { r: 12, fill: P.panel2, stroke: rgba(P.cyan, 0.6), lw: 1.4 });
        text(ctx, 'Load balancer', 190, hy + 72 + e.dy, { font: sans(21, 700), color: P.fg, align: 'center' });
        for (let i = 0; i < 5; i++) {
          const cx = 380 + i * 190;
          arrow(ctx, 284, hy + 60 + e.dy, cx - 8, hy + 60 + e.dy, rgba(P.cyan, 0.45), { lw: 1.8, head: 9 });
          panel(ctx, cx, hy + 26 + e.dy, 150, 68, { r: 12, fill: P.panel2, stroke: rgba(P.green, 0.55), lw: 1.4 });
          text(ctx, 'clone', cx + 75, hy + 66 + e.dy, { font: mono(18, 700), color: P.green, align: 'center' });
          const ph = ((t * 0.6 + i * 0.2) % 1 + 1) % 1;
          packet(ctx, 284, hy + 60 + e.dy, cx - 8, hy + 60 + e.dy, ph, P.amber, 5);
        }
        // stateless note
        text(ctx, 'Servers stay stateless: sessions live in Redis, Memcached or SQL \u2014 not on the box.', 100, hy + 152 + e.dy, { font: sans(23, 500), color: P.fgDim });
      });
    }
  },
};

/* ---------- 5. Reverse proxy ---------- */
const reverseProxy: SceneModel = {
  id: 'reverse-proxy', section: K, kicker: 'Building blocks', title: 'Reverse proxy (web server)',
  duration: 20,
  captions: caps(
    0.4, 'A reverse proxy centralizes internal services and provides a unified interface to the public. Clients only ever see the reverse proxy.',
    6.8, 'It adds security, scalability and flexibility, SSL termination, compression, caching, and static content serving — even with just one backend server.',
    13.4, 'Load balancer or reverse proxy? Use a load balancer when you have multiple servers doing the same job. A reverse proxy is useful even with one server.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'BUILDING BLOCK', title: 'Reverse proxy (web server)', deck: 'One public face in front of every internal service.' });
    const dy = y + 20;
    const a = clamp(prog(t, 0.35, 0.5));
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      // clients
      for (let i = 0; i < 2; i++) {
        const cy = dy + 50 + i * 120;
        panel(ctx, 110, cy, 190, 70, { r: 12, fill: P.panel2, stroke: rgba(P.amber, 0.55), lw: 1.4 });
        text(ctx, 'Client', 205, cy + 44, { font: sans(22, 700), color: P.fg, align: 'center' });
        arrow(ctx, 304, cy + 35, 500, dy + 100, rgba(P.amber, 0.5), { lw: 2, head: 10 });
      }
      // reverse proxy
      panel(ctx, 500, dy + 10, 330, 200, {
        r: 18, fill: rgba(P.violet, 0.1), stroke: rgba(P.violet, 0.75), lw: 2, glow: rgba(P.violet, 0.25), glowBlur: 28,
      });
      text(ctx, 'Reverse proxy', 665, dy + 72, { font: sans(28, 700), color: P.fg, align: 'center' });
      const feats = ['TLS', 'cache', 'gzip', 'static'];
      feats.forEach((f, i) => {
        roundRect(ctx, 532 + i * 70, dy + 96, 62, 30, 8);
        ctx.fillStyle = rgba(P.violet, 0.18);
        ctx.fill();
        text(ctx, f, 563 + i * 70, dy + 117, { font: mono(15, 700), color: P.violet, align: 'center' });
      });
      text(ctx, 'one public interface', 665, dy + 172, { font: mono(16, 500), color: P.fgDim, align: 'center' });
      // backends (internal services)
      const svcs = ['Web app', 'API service', 'Static files'];
      svcs.forEach((s, i) => {
        const sy = dy + 10 + i * 74;
        arrow(ctx, 834, dy + 110, 1040, sy + 32, rgba(P.violet, 0.5), { lw: 2, head: 10 });
        panel(ctx, 1040, sy, 230, 64, { r: 12, fill: P.panel2, stroke: rgba(P.cyan, 0.55), lw: 1.4 });
        text(ctx, s, 1155, sy + 40, { font: sans(21, 700), color: P.fg, align: 'center' });
      });
      ctx.restore();
    }
    // comparison
    const bx = 1350;
    const ea = clamp(prog(t, 2.2, 0.5));
    if (ea > 0) {
      ctx.save();
      ctx.globalAlpha *= ea;
      panel(ctx, bx, dy + 10, 470, 210, { r: 16, fill: P.panel, stroke: rgba(P.amber, 0.45), lw: 1.4 });
      text(ctx, 'Reverse proxy', bx + 28, dy + 56, { font: sans(24, 700), color: P.amber });
      text(ctx, 'Useful with one server or many.', bx + 28, dy + 92, { font: sans(20, 400), color: P.fgDim, maxW: 410 });
      text(ctx, 'Security · flexibility · TLS · caching', bx + 28, dy + 128, { font: sans(20, 400), color: P.fgDim, maxW: 410 });
      text(ctx, 'A single proxy is a single point of failure.', bx + 28, dy + 176, { font: sans(20, 500), color: P.red, maxW: 420 });
      ctx.restore();
    }
    callout(ctx, t, {
      text: 'Load balancer = many servers doing the same job. Reverse proxy = one unified front for internal services.',
      x: 100, y: 878, w: 1720, t0: 3.4, color: P.cyan, icon: '=', size: 24,
    });
  },
};

/* ---------- 6. Application layer + microservices + service discovery ---------- */
const appLayer: SceneModel = {
  id: 'app-layer', section: K, kicker: 'Building blocks', title: 'Application layer · microservices · service discovery',
  duration: 22,
  captions: caps(
    0.4, 'Separating the web layer from the application layer lets you scale and configure both independently. Add an API and you add application servers without necessarily adding web servers.',
    8.6, 'The single responsibility principle favors small, autonomous services that work together — microservices. Pinterest, for example, could have services for profiles, followers, feed, search, and photo upload.',
    16.2, 'Service discovery tools like Consul, Etcd, and Zookeeper track registered names, addresses, and ports, and health-check services through HTTP endpoints.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'BUILDING BLOCK', title: 'The application layer', deck: 'Separate the web tier from the platform tier — then split the platform into services.' });
    flowRow(ctx, t, [
      { label: 'Clients', sub: 'web + mobile', color: P.amber, icon: 'C' },
      { label: 'Web tier', sub: 'TLS · cache · static', color: P.cyan, icon: 'W' },
      { label: 'App tier', sub: 'API servers, workers', color: P.green, icon: 'A' },
      { label: 'Services', sub: 'profile · feed · search', color: P.violet, icon: 'S' },
      { label: 'Data tier', sub: 'SQL · NoSQL · queue', color: P.pink, icon: 'D' },
    ], { x: 90, y: y + 40, w: 1740, gap: 38, h: 118, t0: 0.35, stagger: 0.5, size: 23,
         packets: [{ color: P.green, speed: 0.55, count: 2, every: 0.5 }] });

    // service discovery panel
    const dy = y + 250;
    const e = ent(t, 1.8, { dir: 'up', dist: 24, dur: 0.5 });
    if (e.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 100, dy + e.dy, 760, 190, { r: 18, fill: P.panel, stroke: rgba(P.violet, 0.45), lw: 1.4 });
      text(ctx, 'SERVICE DISCOVERY', 132, dy + e.dy + 44, { font: mono(19, 700), color: P.violet, ls: 2.2 });
      text(ctx, 'Names, addresses and ports are registered;', 132, dy + e.dy + 88, { font: sans(22, 400), color: P.fgDim, maxW: 700 });
      text(ctx, 'health checks verify each instance over HTTP.', 132, dy + e.dy + 122, { font: sans(22, 400), color: P.fgDim, maxW: 700 });
      chips(ctx, t, ['Consul', 'Etcd', 'Zookeeper'], { x: 132, y: dy + e.dy + 142, t0: 2.4, stagger: 0.16, color: P.violet, size: 19 });
      ctx.restore();
    }
    const ex = 920;
    const e2 = ent(t, 2.4, { dir: 'up', dist: 24, dur: 0.5 });
    if (e2.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e2.a;
      panel(ctx, ex, dy + e2.dy, 900, 190, { r: 18, fill: P.panel, stroke: rgba(P.cyan, 0.45), lw: 1.4 });
      text(ctx, 'MICROSERVICES \u2014 A PINTEREST-LIKE SPLIT', ex + 32, dy + e2.dy + 44, { font: mono(19, 700), color: P.cyan, ls: 2 });
      const m = ['user profile', 'follower', 'feed', 'search', 'photo upload', 'analytics'];
      m.forEach((svc, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const mx = ex + 32 + col * 280;
        const my = dy + e2.dy + 66 + row * 52;
        roundRect(ctx, mx, my, 252, 40, 10);
        ctx.fillStyle = rgba(P.cyan, 0.1);
        ctx.fill();
        ctx.strokeStyle = rgba(P.cyan, 0.4);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        text(ctx, svc, mx + 126, my + 27, { font: mono(17, 700), color: P.fg, align: 'center' });
      });
      ctx.restore();
    }
    callout(ctx, t, {
      text: 'Disadvantage: services need a different architecture, operations and process — microservices add deployment complexity.',
      x: 100, y: 892, w: 1720, t0: 4.2, color: P.amber, icon: '!', size: 21, h: 62,
    });
  },
};

export const SEC_NETWORKING: SceneModel[] = [dns, cdn, loadBalancer, layers, reverseProxy, appLayer];
