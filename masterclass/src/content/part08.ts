import type { Part } from './types.js';

export const part08: Part = {
  part: 8,
  slug: 'asynchronism',
  title: 'Asynchronism',
  subtitle: 'Queues, task queues, back pressure and exponential backoff — how to do work later, safely.',
  file: 'part08-asynchronism',
  scenes: [
    {
      id: 'p8-01-chapter',
      kind: 'chapter',
      chapterNo: '08',
      chapter: 'Part 08 · Asynchronism',
      title: 'Asynchronism',
      deck: 'Do the request now; do the work soon.',
      narration: [
        'Part eight is asynchronism — the set of techniques that let a system respond now and do the heavy work later.',
        'Queues, task queues, back pressure, and exponential backoff are how large systems absorb spikes without dropping a single request.',
      ],
    },
    {
      id: 'p8-02-why-async',
      chapter: 'Part 08 · Asynchronism',
      title: 'Why asynchronous processing?',
      deck: 'Move slow, non-essential work off the request path.',
      narration: [
        'Asynchronous workflows help reduce request times for expensive operations that would otherwise be performed in-line. They can also help by doing time-consuming work in advance to defer processing until a user needs it.',
        'If a request is too slow, we can do the work asynchronously and notify the user when it is done. Sending email, encoding video, and generating reports are classic examples.',
        'An asynchronous workflow also absorbs load spikes: the queue buffers the burst while workers drain it at a steady rate.',
        'The cost is complexity: you need idempotency, retries, and a place to store state, because the caller no longer waits for the result.',
      ],
      visual: {
        kind: 'split',
        bullets: [
          { text: 'Non-blocking: respond immediately', sub: 'Notification, video encoding, report generation.' },
          { text: 'Absorb spikes: the queue is a buffer', sub: 'Workers drain at a steady rate.' },
          { text: 'Do work in advance', sub: 'Precompute results before the user asks.' },
          { text: 'Cost: idempotency and retries', sub: 'The caller no longer waits for the result.' },
        ],
        diagram: {
          kind: 'flow',
          nodes: [
            { label: 'Request', sub: 'returns fast', tone: 'neutral' },
            { label: 'Queue', sub: 'buffer + retry', tone: 'amber' },
            { label: 'Workers', sub: 'drain the backlog', tone: 'ice' },
            { label: 'Result', sub: 'notify / store', tone: 'mint' },
          ],
        },
      },
    },
    {
      id: 'p8-03-message-queues',
      chapter: 'Part 08 · Asynchronism',
      title: 'Message queues',
      deck: 'Decouple producers from consumers and buffer bursts.',
      narration: [
        'Message queues receive, hold, and deliver messages. If an operation is too slow to perform inline, use a queue: the producer pushes a message and a consumer later pulls it.',
        'A queue decouples the producer from the consumer and buffers spikes. Redis Lists, RabbitMQ, Amazon SQS, and Kafka are common choices.',
        'Redis is a fast in-memory store with list, set, and sorted-set commands that make a simple queue easy. RabbitMQ is a dedicated broker with routing, exchanges, and delivery guarantees. Amazon SQS is managed and scales automatically.',
        'Queues make delivery at-least-once the default — so consumers must be idempotent, dedupe by message id, and retry dead letters deliberately.',
      ],
      visual: {
        kind: 'cards',
        cols: 3,
        cards: [
          { tag: 'REDIS', title: 'Redis Lists', body: 'In-memory, very fast. Simple lists, sets, sorted sets; easy queueing.', tone: 'amber' },
          { tag: 'BROKER', title: 'RabbitMQ', body: 'AMQP exchanges, routing keys, acknowledgements, dead-letter queues.', tone: 'ice' },
          { tag: 'MANAGED', title: 'Amazon SQS', body: 'Fully managed, elastic, visibility timeouts, at-least-once delivery.', tone: 'mint' },
        ],
        note: 'At-least-once is the default: design consumers to be idempotent and deduplicate by message id.',
      },
    },
    {
      id: 'p8-04-task-queues',
      chapter: 'Part 08 · Asynchronism',
      title: 'Task queues',
      deck: 'Hand off slow work to workers — and keep the result somewhere.',
      narration: [
        'Tasks queues receive tasks and their related data, run them, and deliver results. They can support scheduling and can run computationally intensive jobs in the background.',
        'Celery supports scheduling and is a common choice with Python. Other options include Gearman, RQ, and Sidekiq in Ruby.',
        'A task queue needs a broker — Redis or RabbitMQ — plus a result backend where the outcome is stored, and a UI or API for the caller to poll or be notified.',
        'Watch for the classic failure: a poison task that crashes its worker over and over. Detect retries, move it to a dead-letter queue, and alert.',
      ],
      visual: {
        kind: 'flow',
        nodes: [
          { label: 'API', sub: 'enqueue task + args', tone: 'amber' },
          { label: 'Broker', sub: 'Redis / RabbitMQ', tone: 'ice' },
          { label: 'Workers', sub: 'Celery, Sidekiq, Gearman', tone: 'mint' },
          { label: 'Result backend', sub: 'store result / notify', tone: 'violet' },
        ],
        note: 'Poison tasks: cap retries, move to a dead-letter queue, and alert.',
      },
    },
    {
      id: 'p8-05-back-pressure',
      chapter: 'Part 08 · Asynchronism',
      title: 'Back pressure',
      deck: 'When consumers fall behind, limit how much work producers can push.',
      narration: [
        'Back pressure means limiting the rate of incoming work when downstream consumers cannot keep up.',
        'Without it, an unbounded queue grows without limit, memory fills, latency grows for everyone, and the eventual failure is sudden and total.',
        'Techniques include bounded queues, load shedding, rate limiting, and signaling upstream to slow down — for example, returning 429 too many requests or using consumer-driven flow control.',
        'The goal is graceful degradation: under overload, preserve the critical path and shed the least important work, rather than collapsing entirely.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'No back pressure',
          tone: 'rose',
          items: [
            { text: 'Unbounded queue grows forever', sub: 'Memory and latency increase together.' },
            { text: 'Failure is sudden', sub: 'When the queue or the disk fills, everything stops.' },
            { text: 'Everyone pays the price', sub: 'Slow requests block the whole system.' },
          ],
        },
        right: {
          title: 'With back pressure',
          tone: 'mint',
          items: [
            { text: 'Bounded queues shed excess work', sub: 'Return 429 or drop low-priority jobs.' },
            { text: 'Rate limits protect downstream', sub: 'Consumers signal their capacity.' },
            { text: 'Graceful degradation', sub: 'Critical path survives overload.' },
          ],
        },
        verdict: 'Overload happens. Decide in advance what you drop.',
      },
    },
    {
      id: 'p8-06-retry-backoff',
      chapter: 'Part 08 · Asynchronism',
      title: 'Retries and exponential backoff',
      deck: 'Failures are normal: back off, add jitter, and cap.',
      narration: [
        'Network calls fail. A good retry strategy is essential for both availability and performance.',
        'A common strategy is exponential backoff, with retries delayed by increasing amounts. An example pattern is retry three times with delays of one second, four seconds, and sixteen seconds, or one, two, four, eight.',
        'Add jitter so that thousands of clients do not retry in lockstep, creating a synchronized thundering herd. Cap the maximum delay and the total attempts.',
        'Use a circuit breaker to fail fast when a dependency is unhealthy, and be sure retries are safe — idempotent operations only.',
      ],
      visual: {
        kind: 'bars',
        bars: [
          { label: 'try 1', value: 1, display: '1 s', tone: 'amber' },
          { label: 'try 2', value: 2, display: '2 s', tone: 'amber' },
          { label: 'try 3', value: 4, display: '4 s', tone: 'ice' },
          { label: 'try 4', value: 8, display: '8 s', tone: 'ice' },
          { label: 'try 5', value: 16, display: '16 s', tone: 'mint' },
        ],
        note: 'Exponential backoff + jitter + a max: never let retries synchronize into a thundering herd.',
      },
    },
    {
      id: 'p8-07-queue-patterns',
      chapter: 'Part 08 · Asynchronism',
      title: 'Choosing a queue: throughput, ordering, retention',
      deck: 'Not every queue is the same kind of tool.',
      narration: [
        'When choosing a queue, ask about throughput, ordering, delivery guarantees, retention, and replay.',
        'A work queue — SQS, RabbitMQ, Redis — distributes jobs so each message is handled once. A log-based stream — Kafka, Kinesis — retains an ordered log that many consumers can read at their own offset.',
        'Streams give you replay and fan-out; work queues give you simple per-message routing and retry. Some systems need both, side by side.',
        'Also define what happens on failure: retries, dead-letter queue, and alerting. A message you never look at again is a message you lost.',
      ],
      visual: {
        kind: 'compare',
        left: {
          title: 'Work queue',
          tone: 'amber',
          items: [
            { text: 'Each message handled once', sub: 'SQS, RabbitMQ, Redis lists.' },
            { text: 'Per-message ack, retry, dead-letter', sub: 'Simple routing and backoff per job.' },
            { text: 'No replay', sub: 'Consumed is gone.' },
          ],
        },
        right: {
          title: 'Log-based stream',
          tone: 'ice',
          items: [
            { text: 'Ordered, retained log', sub: 'Kafka, Kinesis.' },
            { text: 'Many consumers at their own offset', sub: 'Fan-out for analytics and services.' },
            { text: 'Replay from any offset', sub: 'Rebuild a view or a cache.' },
          ],
        },
        verdict: 'Define the failure path: retries, dead-letter queue, alerting.',
      },
    },
    {
      id: 'p8-08-recap',
      chapter: 'Part 08 · Asynchronism',
      title: 'Recap: asynchronism',
      deck: 'Move slow work off the request path — and protect what is left.',
      narration: [
        'To recap: asynchronism moves slow or non-essential work off the request path, absorbs spikes with queues, and precomputes results.',
        'Message queues decouple producers from consumers; task queues add scheduling and result backends; at-least-once delivery means consumers must be idempotent.',
        'Back pressure bounds the queue and sheds excess work; exponential backoff with jitter and a circuit breaker handles the failures that will happen.',
        'Next: communication — HTTP, TCP and UDP, REST, RPC, and how to choose between them.',
      ],
      visual: {
        kind: 'bullets',
        accent: 'amber',
        items: [
          { text: 'Queues decouple and buffer', sub: 'Redis, RabbitMQ, SQS; streams add replay.' },
          { text: 'Task queues run slow jobs', sub: 'Celery, Sidekiq; broker + result backend.' },
          { text: 'Back pressure sheds load gracefully', sub: 'Bounded queues, 429s, rate limits.' },
          { text: 'Retries need backoff, jitter, and caps', sub: 'Plus circuit breakers and idempotency.' },
        ],
      },
      keyIdea: 'Next: communication protocols.',
      hold: 0.8,
    },
  ],
};
