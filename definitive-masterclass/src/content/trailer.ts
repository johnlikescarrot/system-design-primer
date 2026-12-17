import type { Part } from '../types.js';

/**
 * Proof trailer for the Definitive Edition engine: one scene of every
 * major kind, each with continuous motion, narration and the soundtrack
 * underneath. Render with `npm run render -- --trailer`, then
 * `npm run verify -- out/trailer.mp4`.
 */
export const trailer: Part = {
  id: 0,
  slug: 'trailer',
  name: 'Definitive Edition — Proof Trailer',
  filename: 'trailer.mp4',
  scenes: [
    {
      kind: 'chapter',
      part: 'V2',
      title: 'The Definitive Edition',
      contents: [
        'Motion in every second, verified frame by frame',
        'An original soundtrack from the first second to the last',
        'The complete System Design Primer curriculum, redesigned',
      ],
      dur: 10,
      say: 'Welcome to the Definitive Edition of the System Design Masterclass. In this course, every second is animated, and an original soundtrack plays from the first second to the last.',
    },
    {
      kind: 'bullets',
      kicker: 'What changed',
      title: 'Built from the audit of all 36 videos',
      bullets: [
        { text: 'Existing editions are static for 75 to 95 percent of seconds', sub: 'Measured at one frame per second across every MP4 in the repository' },
        { text: 'No existing file combines motion, music and the full curriculum', sub: 'Silent slideshows, narrated stills, or music without narration' },
        { text: 'This edition closes all three gaps at once', sub: 'Constant 30 fps motion, a continuous score, and fresh narration' },
      ],
      dur: 12,
      say: 'We audited every video in the repository. Most seconds are completely static, and no existing file combines motion, music, and the full curriculum. This edition closes all three gaps at once.',
    },
    {
      kind: 'diagram',
      kicker: 'Continuous motion',
      title: 'Packets flow along every edge, always',
      nodes: [
        { id: 'client', label: 'Client', x: 0.08, y: 0.5, w: 200, h: 84, tone: 'accent' },
        { id: 'cdn', label: 'CDN edge cache', x: 0.36, y: 0.5, w: 270, h: 84 },
        { id: 'api', label: 'API service', x: 0.63, y: 0.5, w: 270, h: 84, tone: 'accent' },
        { id: 'db', label: 'Database', x: 0.9, y: 0.5, w: 230, h: 84 },
      ],
      edges: [
        { from: 'client', to: 'cdn', label: 'static assets' },
        { from: 'cdn', to: 'api', label: 'cache miss' },
        { from: 'api', to: 'db', label: 'query' },
      ],
      caption: 'Watch the edges: packets travel continuously, even long after the diagram has appeared.',
      dur: 12,
      say: 'Watch the edges of this diagram. Packets of light travel along every connection, continuously, long after the diagram has appeared. Motion never stops.',
    },
    {
      kind: 'code',
      kicker: 'Code, alive',
      title: 'A rate limiter that respects its budget',
      code: [
        'class TokenBucket:',
        '    def __init__(self, rate, capacity):',
        '        self.rate = rate',
        '        self.capacity = capacity',
        '    def allow(self, now):',
        '        self.tokens = min(self.capacity,',
        '            self.tokens + (now - self.last) * self.rate)',
        '        return self.tokens >= 1',
      ],
      caption: 'The highlight sweeps the lines and the caret keeps blinking — the scene is alive while you read.',
      dur: 12,
      say: 'Even code scenes stay alive. The highlight sweeps through the lines while the caret keeps blinking, so the picture never freezes while you read.',
    },
    {
      kind: 'stats',
      kicker: 'Numbers that breathe',
      title: 'Latency numbers every interviewer expects',
      stats: [
        { value: '0.5 ns', label: 'L1 cache reference' },
        { value: '100 ns', label: 'main memory reference' },
        { value: '150 µs', label: 'random SSD read, 4 KB' },
        { value: '500 µs', label: 'same-datacenter round trip' },
      ],
      caption: 'From cache to continent: fifteen orders of magnitude separate the fastest and slowest waits.',
      dur: 11,
      say: 'From in-cache reads at half a nanosecond, to a datacenter round trip at five hundred microseconds: orders of magnitude that decide real designs.',
    },
    {
      kind: 'quote',
      text: 'Everything is a trade-off.',
      attrib: 'The motto of the System Design Primer — say it out loud, in every interview',
      dur: 8,
      say: 'Everything is a trade-off. The picture keeps moving, and the music keeps playing, until the very last second.',
    },
  ],
};
