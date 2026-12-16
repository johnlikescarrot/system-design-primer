import type { Part } from './types.js';

export const part10: Part = {
  part: 10,
  slug: 'security',
  title: 'Security',
  subtitle: 'Encryption in transit and at rest, XSS, injection, and the principle of least privilege.',
  file: 'part10-security',
  scenes: [
    {
      id: 'p10-01-chapter',
      kind: 'chapter',
      chapterNo: '10',
      chapter: 'Part 10 · Security',
      title: 'Security',
      deck: 'The design is not finished until you can say who can do what, and what happens when they try.',
      narration: [
        'Part ten is security. In a system design interview you do not need to be a penetration tester, but you do need to reason about trust boundaries.',
        'We cover encryption in transit and at rest, cross-site scripting, injection, and the principle of least privilege.',
      ],
    },
    {
      id: 'p10-02-in-transit',
      chapter: 'Part 10 · Security',
      title: 'Encryption in transit',
      deck: 'Protect data moving between clients and servers.',
      narration: [
        'Encryption in transit protects data as it moves across the network. Every connection that carries credentials, personal data, or payment details must be encrypted.',
        'TLS is the standard. Terminate TLS at the edge for the client connection, and re-encrypt — or use a private network — behind the load balancer, so traffic is protected inside your own data center too.',
        'Use HSTS so browsers refuse to downgrade to plain HTTP, and use mutual TLS when services must authenticate each other.',
        'Certificates should be short-lived and rotated automatically. Expired certificates are one of the most common and most avoidable outages.',
      ],
      visual: {
        kind: 'cards',
        cols: 2,
        cards: [
          { tag: 'TLS', title: 'Encrypt every hop', body: 'Browser → edge with TLS; re-encrypt or use a private network behind the load balancer.', tone: 'mint' },
          { tag: 'HSTS', title: 'No downgrade', body: 'Browsers refuse plain HTTP once they have seen the header.', tone: 'ice' },
          { tag: 'mTLS', title: 'Service identity', body: 'Both sides present a certificate; used in zero-trust networks.', tone: 'amber' },
          { tag: 'CERTS', title: 'Rotate automatically', body: 'Short-lived certificates; expiry is a classic outage.', tone: 'violet' },
        ],
        note: 'Credentials in transit are never an afterthought — they are the first thing an attacker looks for.',
      },
    },
    {
      id: 'p10-03-at-rest',
      chapter: 'Part 10 · Security',
      title: 'Encryption at rest',
      deck: 'If a disk walks out, the data should not walk with it.',
      narration: [
        'Encryption at rest protects data stored on disk: database files, object storage, backups, and log archives.',
        'Encrypt with keys managed by a key management service, not with keys committed in code. Separate keys per tenant or per data class so a single compromise is limited in scope.',
        'Hash passwords with an adaptive algorithm such as bcrypt, scrypt, or Argon2 and a per-user salt. Never store reversible passwords, and never log them.',
        'Also think about deletion: if you cannot delete a user’s data from every replica, backup, and cache, your privacy story is incomplete.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'Disk, object storage, backups, logs', sub: 'All of it is data at rest.' },
          { text: 'Keys in a KMS, not in code', sub: 'Separate keys per tenant or data class.' },
          { text: 'Hash passwords with salt', sub: 'bcrypt, scrypt, or Argon2.' },
          { text: 'Deletion is a security requirement', sub: 'Replicas, backups, caches, and search indexes.' },
        ],
        diagram: {
          kind: 'flow',
          direction: 'v',
          nodes: [
            { label: 'Application', sub: 'requests data key', tone: 'amber' },
            { label: 'Key management service', sub: 'KMS / HSM', tone: 'ice' },
            { label: 'Encrypted storage', sub: 'disk, object store, backups', tone: 'mint' },
          ],
        },
      },
    },
    {
      id: 'p10-04-xss',
      chapter: 'Part 10 · Security',
      title: 'Cross-site scripting (XSS)',
      deck: 'Never trust user input when you render HTML.',
      narration: [
        'Cross-site scripting is a kind of injection attack where malicious client-side code is executed on another user’s browser.',
        'XSS can happen when untrusted user input is injected into a page without escaping. It can steal cookies, hijack sessions, or deface the application.',
        'Prevent it by escaping output by default, using a templating engine that escapes automatically, validating and sanitizing input, and setting a Content-Security-Policy header that limits where scripts can load from.',
        'Mark session cookies HttpOnly and SameSite so a script cannot read them or ride them cross-site.',
      ],
      visual: {
        kind: 'cards',
        cols: 2,
        cards: [
          { tag: 'WHAT', title: 'Malicious client-side code', body: 'Untrusted input rendered into a page executes in another user’s browser.', tone: 'rose' },
          { tag: 'ESCAPE', title: 'Escape output by default', body: 'Templating engines auto-escape; never concatenate raw HTML.', tone: 'mint' },
          { tag: 'CSP', title: 'Content-Security-Policy', body: 'Restrict where scripts can load from; block inline script.', tone: 'ice' },
          { tag: 'COOKIES', title: 'HttpOnly + SameSite', body: 'Scripts cannot read the session cookie or ride it cross-site.', tone: 'amber' },
        ],
        note: 'Validate input for correctness — escape output for safety.',
      },
    },
    {
      id: 'p10-05-sql-injection',
      chapter: 'Part 10 · Security',
      title: 'SQL injection and parameterized queries',
      deck: 'The query and the data must never share a channel.',
      narration: [
        'SQL injection happens when user input is concatenated into a query string. The attacker closes the quote and writes their own SQL — often reading or deleting the whole table.',
        'Parameterized queries, also called prepared statements, keep the query structure separate from the values, so input can never become code.',
        'ORM query builders that bind parameters are fine. String concatenation is not, no matter how well you think you filtered the input.',
        'Apply least privilege to the database user as well: the web application should not be able to drop tables or read tables it has no business reading.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'Vulnerable',
          tone: 'rose',
          items: [
            { text: 'Input concatenated into SQL', sub: '“SELECT * FROM users WHERE name = ” + input' },
            { text: 'Attacker closes the quote', sub: 'Input becomes code: OR 1=1 --' },
            { text: 'Reads or deletes everything', sub: 'A single form field can own the database.' },
          ],
        },
        right: {
          title: 'Safe',
          tone: 'mint',
          items: [
            { text: 'Parameterized query', sub: 'SELECT * FROM users WHERE name = $1' },
            { text: 'Structure and data are separate', sub: 'Input can never become code.' },
            { text: 'Least-privilege DB user', sub: 'The app cannot DROP or read what it should not.' },
          ],
        },
        verdict: 'Bind parameters. Always. Even when you think you escaped the input.',
      },
    },
    {
      id: 'p10-06-least-privilege',
      chapter: 'Part 10 · Security',
      title: 'Principle of least privilege',
      deck: 'Give every component the minimum access it needs, and nothing more.',
      narration: [
        'The principle of least privilege says each process, user, and service should have only the access required to do its job.',
        'That means separate credentials per service, scoped tokens with short lifetimes, read-only replicas for read paths, and a strict role-based access model for internal tools.',
        'It also means segmenting the network: the web tier does not talk directly to the database, and workloads are isolated from each other.',
        'Least privilege limits blast radius. When a component is compromised, the question is how far the attacker can move — and the answer should be: not far.',
      ],
      visual: {
        kind: 'arch',
        tiers: [
          { label: 'IDENTITY', tone: 'amber', nodes: [{ label: 'Short-lived tokens', sub: 'per service, scoped', tone: 'amber' }, { label: 'RBAC', sub: 'roles, not shared accounts', tone: 'amber' }] },
          { label: 'NETWORK', tone: 'ice', nodes: [{ label: 'Web tier', sub: 'no direct DB access', tone: 'ice' }, { label: 'App tier', sub: 'scoped DB user', tone: 'ice' }] },
          { label: 'DATA', tone: 'mint', nodes: [{ label: 'Read replica', sub: 'read-only creds', tone: 'mint' }, { label: 'Primary', sub: 'write path only', tone: 'mint' }, { label: 'Secrets store', sub: 'audited, rotated', tone: 'mint' }] },
        ],
        note: 'Least privilege limits the blast radius of any single compromise.',
      },
    },
    {
      id: 'p10-07-abuse-and-dos',
      chapter: 'Part 10 · Security',
      title: 'Abuse, rate limits, and denial of service',
      deck: 'Design so that one bad actor cannot take down everyone else.',
      narration: [
        'A denial of service attack aims to make a service unavailable to legitimate users. DDoS attacks can be simple volume floods or complicated attacks on specific applications.',
        'Mitigations include a cloud provider with a large capacity footprint and an edge network that absorbs and scrubs traffic before it reaches your origin.',
        'Application-level protections matter as much: rate limiting per user and per IP, request size limits, authentication before expensive work, and caching for hot endpoints.',
        'Put abuse detection and alerting in place, and make sure your on-call runbook says who to call when traffic spikes.',
      ],
      visual: {
        kind: 'cards',
        cols: 3,
        cards: [
          { tag: 'ABSORB', title: 'Edge scrubbing', body: 'Cloud DDoS protection and a global edge absorb volumetric attacks.', tone: 'amber' },
          { tag: 'LIMIT', title: 'Rate limits', body: 'Per user, per IP, per API key; cap request size and body depth.', tone: 'ice' },
          { tag: 'CACHE', title: 'Cache hot endpoints', body: 'A cached response costs the origin nothing.', tone: 'mint' },
          { tag: 'AUTH', title: 'Authenticate early', body: 'Do not spend CPU on anonymous expensive work.', tone: 'violet' },
          { tag: 'QUEUE', title: 'Back pressure', body: 'Bounded queues and 429s preserve the critical path.', tone: 'rose' },
          { tag: 'ALERT', title: 'Abuse detection', body: 'Alert on traffic anomalies; have a runbook.', tone: 'amber' },
        ],
      },
    },
    {
      id: 'p10-08-recap',
      chapter: 'Part 10 · Security',
      title: 'Recap: security',
      deck: 'Encrypt, escape, bind, and minimize.',
      narration: [
        'To recap: encrypt data in transit with TLS and at rest with managed keys, and hash passwords with an adaptive algorithm.',
        'Escape output to prevent cross-site scripting, and bind parameters to prevent SQL injection.',
        'Apply least privilege everywhere — credentials, database users, and network paths — so one compromise stays small.',
        'Next: the appendix of latency numbers and back-of-the-envelope estimation.',
      ],
      visual: {
        kind: 'bullets',
        accent: 'mint',
        items: [
          { text: 'Encrypt in transit and at rest', sub: 'TLS, HSTS, mTLS, KMS-managed keys, hashed passwords.' },
          { text: 'Escape output, validate input', sub: 'CSP, HttpOnly and SameSite cookies.' },
          { text: 'Bind parameters in every query', sub: 'Structure and data stay separate.' },
          { text: 'Least privilege limits the blast radius', sub: 'Scoped tokens, read-only replicas, network segmentation.' },
        ],
      },
      keyIdea: 'Next: latency numbers and estimation.',
      hold: 0.8,
    },
  ],
};
