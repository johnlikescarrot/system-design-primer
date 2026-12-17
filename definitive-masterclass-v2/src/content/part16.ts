import type { Part } from '../types.js';

/** PART 16 — Extended Cases II + Interview Lab: recommendations, collaboration, location, ads, timed mock interview, OO rapid-fire, study system. New in the Definitive Edition. */
export const part16: Part = {
  id: 16,
  slug: 'interview-lab',
  name: 'Extended Cases II & The Interview Lab',
  filename: 'part-16-interview-lab.mp4',
  scenes: [
    {
      kind: 'chapter', part: '16', title: 'Recommendations to the mock interview',
      contents: ['Recommendations and trends', 'Collaborative editing', 'Location and dispatch', 'Ads and experimentation', 'The timed mock-interview lab'],
      dur: 10,
      say: 'Part sixteen: recommendations, collaborative editing, location dispatch, ads and experimentation, and finally the timed mock-interview lab with object-oriented rapid-fire and your closing checklist.',
    },
    {
      kind: 'bullets', kicker: 'Recommendations', title: 'Recommend: candidates, rank, feedback',
      bullets: [
        { text: 'Candidate generation: collaborative filtering + content signals', sub: 'Retrieve hundreds cheaply; rank dozens carefully' },
        { text: 'Ranking blends relevance, freshness, diversity, business rules', sub: 'Every blend weight is a product decision — say so' },
        { text: 'Feedback loop: impressions, clicks, conversions retrain nightly', sub: 'Log position bias or you will learn your own UI' },
        { text: 'Explore vs exploit: epsilon-random slots keep learning alive', sub: 'Pure exploitation locks in early winners forever' },
      ],
      dur: 14,
      say: 'Recommendation systems have three stages. Generate candidates cheaply from collaborative and content signals, rank dozens carefully with explainable blends, and close the feedback loop with logged impressions, guarding position bias and reserving exploration slots.',
    },
    {
      kind: 'bullets', kicker: 'Collaboration', title: 'Collaborative editing: order the operations',
      bullets: [
        { text: 'OT transforms concurrent ops against each other', sub: 'Server sequences; clients transform then apply' },
        { text: 'CRDTs merge without a center: commutative by construction', sub: 'Offline-first wins; metadata size is the price' },
        { text: 'Presence and cursors ride a separate ephemeral channel', sub: 'Never let cursor traffic contend with document ops' },
        { text: 'Snapshots + op log: clients resync from checkpoints', sub: 'Journal compaction is a storage design decision' },
      ],
      dur: 14,
      say: 'Collaborative editing means ordering concurrent operations. Operational transformation transforms them against a server sequence. Conflict-free replicated data types merge commutatively without a center. Either way, presence rides a separate channel and snapshots bound the log.',
    },
    {
      kind: 'bullets', kicker: 'Location', title: 'Location and dispatch: index space, match markets',
      bullets: [
        { text: 'Grid the earth: geohashes / cells turn 2-D search into key ranges', sub: 'Cell size trades precision against boundary results' },
        { text: 'Dispatch is matching under time pressure: ETA + supply balance', sub: 'Surge pricing is market clearing, not price gouging — frame it' },
        { text: 'Rider/driver location streams: TTL heartbeats, lossy updates', sub: 'Stale positions within seconds are acceptable; design for it' },
        { text: 'Cold-start markets need incentives before algorithms', sub: 'Liquidity is the product in two-sided marketplaces' },
      ],
      dur: 14,
      say: 'Location systems grid the earth into cells so two-dimensional search becomes key ranges. Dispatch is matching under time pressure, balancing ETA and supply. Location streams are lossy by design, and cold-start markets need liquidity before algorithms.',
    },
    {
      kind: 'bullets', kicker: 'Ads & experiments', title: 'Ads and experiments: auctions meet statistics',
      bullets: [
        { text: 'Ad auction ranks by bid × quality (pCTR × pCVR), not bid alone', sub: 'Quality weighting keeps users from seeing junk winners' },
        { text: 'Frequency capping and pacing spread budgets smoothly', sub: 'A budget exhausted by noon is a design bug' },
        { text: 'Feature flags gate risky change; experiments need power math', sub: 'Sample size from baseline + effect you must detect' },
        { text: 'Guardrail metrics veto wins that break trust or revenue', sub: 'Latency, complaints, retention — predeclared, not vibes' },
      ],
      dur: 14,
      say: 'Ad systems rank by bid times quality, so junk winners do not degrade the user experience. Frequency capping and pacing smooth budgets. And experiments need sample-size math plus predeclared guardrail metrics that veto harmful wins.',
    },
    {
      kind: 'timeline', kicker: 'Interview lab', title: 'Your 45 minutes, minute by minute',
      items: [
        { when: '0–5 min', what: 'Clarify users, scale, and the 2–3 must-not-fail invariants' },
        { when: '5–12 min', what: 'Back-of-envelope numbers on the board; sketch the happy path' },
        { when: '12–28 min', what: 'Deep-dive the core component: schema, API, algorithm choice' },
        { when: '28–38 min', what: 'Scale the bottleneck you measured; name the next bottleneck' },
        { when: '38–45 min', what: 'Failure modes, trade-offs recap, and your 60-second close' },
      ],
      dur: 14,
      say: 'Run the forty-five minutes in five acts: clarify invariants, put numbers on the board and sketch, deep-dive the core component, scale the measured bottleneck, and close with failure modes and trade-offs. The clock is a design tool; use it out loud.',
    },
    {
      kind: 'bullets', kicker: 'Interview lab', title: 'Follow-ups the interviewer is really asking',
      bullets: [
        { text: '"What fails first?" → name the bottleneck and your shed policy', sub: 'They probe whether you measured or guessed' },
        { text: '"A celebrity breaks it" → hot-partition and fan-out answers', sub: 'Replication, caching, hybrid fan-out, precomputation' },
        { text: '"How consistent?" → walk the spectrum per data type', sub: 'Strong where money moves, eventual where feeds scroll' },
        { text: '"Cost?" → unit economics and the tier you would cut first', sub: 'Senior candidates volunteer costs unprompted' },
      ],
      dur: 14,
      say: 'Decode the follow-ups. What fails first probes measurement versus guessing. A celebrity breaking the system probes hot partitions and fan-out. How consistent probes whether you can walk the spectrum per data type. Cost probes seniority.',
    },
    {
      kind: 'code', kicker: 'OO rapid-fire', title: 'LRU cache: hash map plus doubly linked list',
      code: [
        'class LRUCache:',
        '    def __init__(self, cap):',
        '        self.cap = cap',
        '        self.map = {}        # key -> node',
        '        self.head, self.tail = Node(0), Node(0)',
        '    def get(self, key):',
        '        node = self.map.get(key)',
        '        if node: self.move(node)',
        '        return node.val if node else -1',
        '    def put(self, key, val):',
        '        if key in self.map: update + move',
        '        elif full: evict tail.next; insert head',
      ],
      caption: 'O(1) get/put comes from the map; recency order lives in the list. Say the invariant before the code.',
      dur: 14,
      say: 'For the LRU cache, state the invariant first: a hash map gives O one lookups, and a doubly linked list maintains recency order. Gets and puts move the node to the head; eviction removes the tail.',
    },
    {
      kind: 'bullets', kicker: 'OO rapid-fire', title: 'Model behavior first, data second',
      bullets: [
        { text: 'Parking lot: states (available/occupied), vehicle sizes, spot allocation policy', sub: 'Enum the states; the methods fall out' },
        { text: 'Call center: escalation chain of responsibility by rank and availability', sub: 'Handlers decide or pass up; no god-object dispatcher' },
        { text: 'Deck of cards: composition over inheritance; shuffle/deal as operations', sub: 'Hands and decks own cards; suits/ranks are value types' },
        { text: 'Hash map: buckets, load factor, resizing, collision strategy', sub: 'Rehash triggers are observable behavior — specify them' },
      ],
      dur: 14,
      say: 'In object-oriented design, model behavior first and data second. Enumerate parking spot states, chain call-center escalation by rank, compose decks from cards, and specify hash-map resizing and collision policy as observable behavior.',
    },
    {
      kind: 'timeline', kicker: 'Study system', title: 'Pick your runway and rehearse accordingly',
      items: [
        { when: '2 weeks', what: 'Breadth sprint: method + numbers + 8 case sketches, one mock' },
        { when: '4 weeks', what: 'Case depth: two deep-dives per day, timed, recorded, reviewed' },
        { when: '8 weeks', what: 'Specialize: production depth parts, distributed correctness, mocks weekly' },
        { when: 'Daily', what: 'One estimation drill + one failure drill, out loud, on a timer' },
      ],
      dur: 13,
      say: 'Pick your runway. Two weeks is a breadth sprint with one mock. Four weeks adds daily timed deep-dives. Eight weeks specializes into production depth and weekly mocks. Either way, rehearse estimation and failure drills daily, out loud.',
    },
    {
      kind: 'bullets', kicker: 'The close', title: 'Your 60-second close, every time',
      bullets: [
        { text: 'Restate the invariants you protected and where', sub: 'Money, privacy, durability — name the mechanisms' },
        { text: 'Quote the numbers that shaped the design', sub: 'QPS, storage, latency budget — one line each' },
        { text: 'Name the top failure mode and your first response', sub: 'Shed, fail over, or degrade — in that order of preference' },
        { text: 'End with the trade-off you consciously accepted', sub: '"We paid latency for consistency because…" scores' },
      ],
      dur: 14,
      say: 'Close every interview the same way: restate the invariants and their mechanisms, quote the numbers that shaped the design, name the top failure mode and first response, and end with the trade-off you consciously accepted.',
    },
    {
      kind: 'quote', text: 'Design is a conversation with constraints.', attrib: 'The Interview Lab — lead it, quantify it, close it', dur: 9,
      say: 'Design is a conversation with constraints. Lead it, quantify it, and close it. You now have the complete method, the numbers, the patterns, and the rehearsal plan. Go build, and good luck in the room.',
    },
  ],
};
