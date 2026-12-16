# Reading notes: what changed in this adaptation

These notes document the content review of the **139-file input tree at `ae9bbd7b02d90b9866215de185217d33f39ab733`**. They are not an upstream bug-fix PR, an exhaustive formal proof, or an independent native-speaker translation certification. The original files are left unchanged. The film teaches the concepts with the qualifications below instead of reading the repository verbatim.

## Review boundary and evidence

- Read the English README and all eight full English case studies, including their scope, estimates, implementation sketches, scaling discussion, and appendices.
- Read all nonempty Python implementations. Decode all 30 notebook cells, read the requirements, and compare every notebook's code with its paired Python file. Do not execute the original notebooks or skeletons.
- Decode all 56 Anki fronts **and backs**. The decks contain six OO exercises, eight full system-design exercises, and 42 concept notes. Their three `media` manifests are empty; referenced remote images are not hidden additional archive members.
- Decode all 59 checked-in PNG/JPEG files and visually inspect them. Decode all 17 OmniGraffle documents and read their labels, comparing the editable diagrams with their raster copies.
- Read the Japanese, Simplified Chinese, and Traditional Chinese README editions, and all eight Simplified Chinese case studies, as parallel versions. They are not additional independently verified solutions.
- Read the license, contribution and translation documents, pull-request template, EPUB metadata/generator, and Git metadata files. Empty Python package markers have no additional teaching content.
- `content/source-inventory.json` records exact byte counts and SHA-256 hashes. `content/source-review.json` separately records the semantic-review status. Neither a hash nor an extraction count, by itself, proves comprehension.

The boundary is the supplied commit's files. External articles, videos, linked repositories, Git history, issues, and pull requests are references, not material claimed to have been read or watched in full.

## Conceptual qualifications

| Source area | Qualification used in the course |
|---|---|
| CAP and availability | CAP concerns the consistency/availability conflict when required communication is partitioned. It is not a permanent “choose any two” product menu. Error responses do not satisfy CAP availability merely because a server responded. |
| Consistency patterns | Synchronous replication alone does not prove linearizability. A relational or NoSQL brand does not determine transaction isolation, replica freshness, or partition behavior. Eventual convergence is not a millisecond latency guarantee. |
| ACID | ACID consistency is invariant preservation; it is not the same property as CAP consistency. Serializable isolation is stronger than several common database defaults. |
| SQL tuning | Index maintenance, plans, data types, storage engine/version, and measured workload matter. Historical `CHAR`, `NULL`, `VARCHAR(255)`, query-cache, and single-primary throughput rules are not universal modern advice. An index does not guarantee that all useful data fits in RAM. |
| NoSQL and graph stores | “NoSQL” does not mean “no transactions” or necessarily “eventually consistent.” GraphQL is an API query language, not a graph database or a shortest-path algorithm. Wide-column storage is not simply analytical columnar storage. |
| Caching | Eviction, expiration, and invalidation solve different problems. Write-through requires a defined failure/ordering protocol; it does not magically exclude every stale read. Query keys must include authorization and version scope. |
| Networking | TCP is an ordered byte-stream abstraction while a connection works, not guaranteed application completion. UDP alone lacks TCP's recovery/congestion mechanisms; QUIC adds its own. Ordinary HTTP crawling cannot switch to arbitrary UDP and keep the same protocol. |
| REST and RPC | Idempotency concerns the intended effect, not identical response bytes. Cacheability is declared by protocol semantics/directives, not a requirement that every response be cacheable. HATEOAS describes application-state links, not merely browser reachability. Protobuf alone is a serialization format, not an entire RPC transport. |
| Capacity and latency | Decimal GB and binary GiB differ. The Primer approximates a month as 2.5 million seconds; the course states a 30-day denominator when recalculating. Historical latency tables are intuition, not present-day benchmarks. Tail amplification assumes the stated dependence/independence model. |
| Security | Input validation, parameterized SQL, context-aware output encoding, authorization, SSRF protections, key rotation, privacy deletion, and safe operational logging are distinct controls. Security is not optional simply because an interview is short. |

## Worked-design findings

| Case | Finding and treatment |
|---|---|
| Pastebin / short links | Base62 is reversible encoding. Truncated MD5 is neither a security control nor a collision guarantee; a large namespace still needs collision handling. The uniqueness check must be enforced atomically, not as a racy “check then insert.” Content storage and metadata publication need a recoverable protocol. Expiration is enforced on reads, not only by a cleanup scan. |
| Timeline / search | Author timeline, home feed, hydration, search indexing, and notifications have different ownership and freshness. Fanout is durable, chunked, and retryable; celebrity posts may be merged on read. Privacy and deletion must reach derived projections. Historical assumptions are not statements of today's Twitter/X architecture. |
| Web crawler | Emitting only URLs with frequency one **discards** a repeated URL rather than deduplicating it. Emit each distinct key once. A content signature normally requires fetched content; URL deduplication and content similarity are separate. One implementation extracts a frontier item twice. The adaptation uses a host-aware leased scheduler, bounded fetching, robots/politeness controls, recrawl policy, and SSRF protection. |
| Financial aggregation | A bank-password hash cannot authenticate to the bank. Prefer supported delegated, revocable access tokens. Imports require stable provider identities, reconciliation, currency/provenance, and manual-override precedence. Source snippets contain inconsistent categorizer argument types, constructor fields, unparsed numeric amounts, and a reducer that consumes its iterator twice. No money movement is implied by account aggregation. |
| Social graph | 100 million users × 50 neighbors gives five billion adjacency entries, or 2.5 billion undirected friendships if each is stored twice. Some skeletons confuse object identity with key equality, shadow `people()` with an attribute, return a list where a person is expected, or have inconsistent method arguments/fields. BFS visited and predecessor state belongs to the request. Bidirectional search must preserve level/meeting correctness; heuristics must not silently destroy the shortest-path contract. |
| Query cache | The skeletons mix missing keys with misses, reverse `set` argument order, omit linked-list operations, and in one version reference a missing map. The film separates LRU recency, TTL freshness, invalidation versions, single-flight fills, and bounded origin concurrency. The separate TypeScript LRU has tests and invariants. |
| Sales ranking | Parse quantities numerically before aggregation. Sort totals descending with deterministic ties, define window/refund/late-event semantics, and publish a coherent generation. The source's reducer/formal parameter names are inconsistent. Raw-data-shard local top-k is not generally enough to find the global winner. |
| Scaling on AWS | Measure → profile → address one constraint → repeat. User counts are not capacity limits. Replicas, caches, queues, partitioning, and autoscaling each add failure modes and operational cost. Managed-service examples are not current-price or benchmark claims. |

## Object-model and notebook findings

- **Hash map:** chaining illustrates collisions, but expected constant-time behavior requires reasonable distribution/load. Zero capacity and invalid keys need a stated contract; the original exercise deliberately omits resizing.
- **LRU:** the Python `Node` assigns the built-in `next` in one copy and omits a key needed for reverse-map eviction. Notebook/export variants contain a missing colon and incomplete linked-list bodies. Capacity zero, updates, cached `undefined`, and head/tail consistency are tested in the separate TypeScript model.
- **Call center:** some constructors omit the required `call_center`, use the wrong `super` class, or write `level` when dispatch reads `rank`. Completion must release ownership. The notebook raises `NotImplemented` rather than `NotImplementedError` and contains comment-only method bodies.
- **Deck of cards:** `Hand.score` iterates an undefined local in one version; notebook `deal_card` omits `self`, `remaining_cards` omits `self.deal_index`, and `sys.MAXSIZE` is not Python's `sys.maxsize`. Ace scoring, legal card identities, unbiased shuffle, and no double dealing are explicit model obligations, not finished upstream implementations.
- **Parking lot:** notebook/Python variants disagree on assignment/import/field names. Some use undefined enum names or `levels`, and `spot.size` does not match stored fields. A bus needs an atomically allocated set of five compatible consecutive spaces in one row; release must restore exactly its owned spaces.
- **Chat:** notebook omits the `Enum` import; `PrivateChat` fails to pass `chat_id` to the parent. The tutorial focuses on legal friendship-request transitions, conversation membership, and authenticated message authorship, rather than presenting the skeleton as a deployable distributed chat.
- **Circular array:** the README lists it as an unsolved contribution prompt, not a checked-in seventh complete OO solution. The course labels its additional explanation accordingly and distinguishes a rotating view from a producer/consumer ring buffer.

## Parallel-edition and flashcard drift

Concrete examples explain why copies are cross-checked rather than counted as new correctness authorities:

- The Simplified Chinese Mint case labels a 10:1 ratio in the wrong direction, swaps the later 2,000-write/200-read rates, describes 50 bytes as bits in one multiplication, and renders the historic 250 **microseconds** as milliseconds. Its seller-dictionary bound also changes “less than” to “not less than.” The film derives units from the assumptions instead.
- The Simplified Chinese social-graph constraints say ten million users while the later multiplication uses one hundred million. The film explicitly states the latter assumption and distinguishes adjacency from undirected edge counts.
- The translated Twitter case says fanout five while retaining totals that correspond to ten. The exercise deck and English case are separate snapshots. The course treats fanout as an explicit workload variable.
- Both Chinese top-level “under development” lists label scatter/gather as direct memory access; those are different concepts. Chapter 13 teaches distributed scatter/gather rather than treating that translation as a new hardware requirement.
- The Traditional Chinese OO table omits the online-chat row even though the implementation exists. Coverage is determined from the entire tree, not a single table of contents.
- The exercise-deck Mint back retains swapped scaling rates and older syntax/constructor mistakes that differ from the English Markdown. The OO deck similarly retains older notebook errors. Concept cards repeat simplified CAP, transport, caching, and storage claims that need the qualifications above.

These observations are examples, not a promise that every translation defect has been identified. The tutorial remains English-only, and the original-language resources retain their upstream credit.

## What “comprehensive” means here

The film covers the repository's instructional concepts, all eight full cases, six implemented OO exercises, the unsolved circular-array prompt, study method, capacity reasoning, operational trade-offs, and clearly marked extensions. Supporting repository metadata, duplicate translations, reference lists, and repeated flashcard answers are studied but not recited verbatim. No finite course guarantees every architecture, every interview outcome, or production correctness without workload-specific design and testing.
