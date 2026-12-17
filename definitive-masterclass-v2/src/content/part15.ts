import type { Part } from '../types.js';

/** PART 15 — Extended Case Studies I: chat & notifications, media pipeline, payments & reservations, search. New in the Definitive Edition. */
export const part15: Part = {
  id: 15,
  slug: 'extended-cases-1',
  name: 'Extended Cases I: Chat, Media, Payments & Search',
  filename: 'part-15-extended-cases-1.mp4',
  scenes: [
    {
      kind: 'chapter', part: '15', title: 'Chat, media, payments, and search',
      contents: ['Messaging: sequencing and presence', 'Notifications: fan-out with manners', 'Media pipelines: upload to renditions', 'Payments: ledgers and holds', 'Search: inverted indexes'],
      dur: 10,
      say: 'Part fifteen: extended case studies. Chat with per-conversation sequencing, notifications with manners, media upload pipelines, payment ledgers with idempotency, and search indexes.',
    },
    {
      kind: 'bullets', kicker: 'Chat', title: 'Messages need order inside the conversation',
      bullets: [
        { text: 'Sequence numbers per conversation, assigned by one writer', sub: 'Global order is unnecessary and unscalable — scope it' },
        { text: 'Presence is ephemeral: TTL heartbeats, lossy by design', sub: 'Never let presence semantics block message delivery' },
        { text: 'Read state is per-user cursor, not per-message flags', sub: 'One watermark per user per conversation scales' },
        { text: 'Fan-out on write for small groups, fan-out on read for celebrities', sub: 'Same hybrid rule as timelines — reuse the pattern' },
      ],
      dur: 14,
      say: 'Design chat around per-conversation sequence numbers from a single writer. Presence is ephemeral and lossy by design. Read state is a per-user cursor. And fan-out choices follow the familiar hybrid rule from timelines.',
    },
    {
      kind: 'diagram', kicker: 'Chat', title: 'Chat path: socket, sequencer, store, push',
      nodes: [
        { id: 'ws', label: 'WS gateway\nconnections', x: 0.12, y: 0.5, w: 260, h: 92, tone: 'accent' },
        { id: 'seq', label: 'Sequencer\nper-conversation', x: 0.4, y: 0.5, w: 280, h: 92 },
        { id: 'store', label: 'Message store\nappend-only', x: 0.66, y: 0.5, w: 280, h: 92 },
        { id: 'push', label: 'Fan-out + push\noffline queue', x: 0.9, y: 0.5, w: 270, h: 92, tone: 'accent' },
      ],
      edges: [
        { from: 'ws', to: 'seq', label: 'assign seq' },
        { from: 'seq', to: 'store', label: 'persist' },
        { from: 'store', to: 'push', label: 'deliver / notify' },
      ],
      caption: 'Persist before pushing: a push is a hint, the store is the truth clients resync from.',
      dur: 13,
      say: 'The chat path runs from persistent socket gateways through a per-conversation sequencer to an append-only store, then fan-out and push. Persist before pushing, because the store is the truth that clients resync from.',
    },
    {
      kind: 'bullets', kicker: 'Notifications', title: 'Notifications: fan-out with manners',
      bullets: [
        { text: 'Channels multiply volume: email, push, SMS — budget each', sub: 'SMS costs money and trust; reserve it for critical' },
        { text: 'Preferences, quiet hours, and digests are core logic', sub: 'A muted user is a retained user' },
        { text: 'Throttle per user and per event type; coalesce bursts', sub: '100 likes → 1 digest beats 100 pushes' },
        { text: 'Every send idempotent; every provider callback reconciled', sub: 'Send ledgers prevent double-spend of attention' },
      ],
      dur: 14,
      say: 'Notifications need manners. Each channel multiplies volume and cost, so budget them. Preferences, quiet hours, and digests are core logic. Throttle and coalesce bursts, and make every send idempotent with a reconciled ledger.',
    },
    {
      kind: 'diagram', kicker: 'Media', title: 'Upload once, derive many renditions',
      nodes: [
        { id: 'up', label: 'Presigned upload\ndirect to object store', x: 0.14, y: 0.5, w: 320, h: 92, tone: 'accent' },
        { id: 'q', label: 'Transcode queue', x: 0.42, y: 0.5, w: 260, h: 92 },
        { id: 'workers', label: 'Workers\nrenditions + thumbs', x: 0.68, y: 0.5, w: 300, h: 92 },
        { id: 'cdn', label: 'CDN\nadaptive streaming', x: 0.9, y: 0.5, w: 260, h: 92, tone: 'accent' },
      ],
      edges: [
        { from: 'up', to: 'q', label: 'on-complete event' },
        { from: 'q', to: 'workers', label: 'jobs' },
        { from: 'workers', to: 'cdn', label: 'publish renditions' },
      ],
      caption: 'Bytes bypass your servers (presigned URLs); your fleet only orchestrates derivatives.',
      dur: 13,
      say: 'Media pipelines upload heavy bytes directly to object storage with presigned URLs, so your servers never carry the payload. Workers then derive renditions and thumbnails asynchronously, and the CDN serves adaptive streaming.',
    },
    {
      kind: 'bullets', kicker: 'Payments', title: 'Payments: invariants before features',
      bullets: [
        { text: 'Double-entry ledger: every cent has a debit and a credit', sub: 'Balances are derived views, never edited in place' },
        { text: 'Idempotency key per charge attempt, stored with result', sub: 'Retries must replay, never double-charge' },
        { text: 'Money states are explicit: authorized → captured → settled → refunded', sub: 'Illegal transitions are rejected by the state machine' },
        { text: 'Webhooks are signals, not truth: reconcile against provider API', sub: 'Signed webhooks + polling reconciliation + ledger diff' },
      ],
      dur: 14,
      say: 'Payments design starts with invariants. A double-entry ledger where every cent has a debit and a credit. An idempotency key per charge. An explicit money state machine. And webhooks treated as signals to reconcile, never as truth.',
    },
    {
      kind: 'flow', kicker: 'Payments', title: 'Hold generously, capture carefully',
      steps: ['Authorize / hold', 'Capture on fulfilment', 'Settle in batches', 'Refund = reversal entry'],
      caption: 'Reservations reuse the same shape: a TTL hold (seats, stock) that converts or expires — oversell is a state bug.',
      dur: 13,
      say: 'Authorize and hold first, capture on fulfilment, settle in batches, and record refunds as reversal entries, never edits. Reservations reuse this shape: a time-to-live hold on seats or stock that converts or expires.',
    },
    {
      kind: 'bullets', kicker: 'Search', title: 'Search is an inverted index plus ranking',
      bullets: [
        { text: 'Inverted index: term → posting list of documents', sub: 'Analyzer consistency between index and query is critical' },
        { text: 'Shard by document id range or hashing; replicate for reads', sub: 'Hot shards are usually popular terms, not documents' },
        { text: 'Ranking blends relevance signals you can explain', sub: 'BM25/text score + freshness + quality + personalization' },
        { text: 'Log zero-result and abandoned queries: tomorrow\'s index fixes', sub: 'Search quality is a feedback loop, not a launch' },
      ],
      dur: 14,
      say: 'Search is an inverted index from term to posting lists, sharded and replicated, with ranking that blends explainable signals. Analyzer consistency between indexing and querying is critical, and zero-result logs drive the improvements.',
    },
    {
      kind: 'quote', text: 'Scale the pattern, not the special case.', attrib: 'Extended Cases I — chats, media, payments and search reuse the same five moves', dur: 9,
      say: 'Scale the pattern, not the special case. Sequencing, fan-out, idempotency, holds, and indexes recur across every extended case study in this course.',
    },
  ],
};
