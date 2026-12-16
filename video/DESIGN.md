# DESIGN.md — The System Design Primer (OpenDesign HyperFrames Visual Identity)

This visual identity follows OpenDesign's HyperFrames authoring contract (`nexu-io/open-design`, `design-templates/hyperframes/house-style.md`, `motion-principles.md`, `typography.md`).

## Style Prompt

An authoritative, architectural monograph brought to life as crisp broadcast motion graphics. Think an archival engineering treatise printed in warm parchment ink and brushed brass over deep slate-obsidian drafting vellum — calm, spacious, geometrically rigorous, and engineered for instant readability at 1920×1080. Every architectural diagram reads like a precision schematic with subtle radial depth, hairline rules, and oversized ghosted structural typography anchored to frame edges rather than centered stacks.

## Colors

| Role | Hex / Value | Usage |
|---|---|---|
| Canvas (Primary BG) | `#0B111B` | Deep slate-obsidian drafting background (tinted cool, never pure `#000`) |
| Surface (Subtle) | `#111A28` | Recessed panels, diagram frames, table alternating rows |
| Surface (Elevated) | `#172334` | Code containers, callout panels, active diagram nodes |
| Hairline Border | `#26364D` | Crisp 1px/1.5px structural rules and panel dividers |
| Foreground (Primary) | `#F0EBD8` | Warm parchment ink for headlines and primary text (contrast ~15.4:1 on `#0B111B`) |
| Foreground (Secondary) | `#C6C3B6` | Body copy and diagram descriptions (contrast ~10.2:1) |
| Foreground (Muted) | `#8D97A8` | Chapter metadata, labels, captions footer (contrast ~6.1:1, WCAG AA+) |
| Accent (Primary) | `#E8A435` | Architectural amber / brass — focal indicators, active highlights, primary hairlines |
| Accent (Soft Tint) | `rgba(232, 164, 53, 0.14)` | Highlight pill fills and active node glows |
| Semantic — Read / Pro / Hit | `#63B38E` | Muted editorial sage for positive tradeoffs, read paths, cache hits |
| Semantic — Write / Con / Risk | `#D96B52` | Muted terracotta for bottlenecks, tradeoffs, write/alert paths |
| Semantic — Network / Secondary | `#6B9BD2` | Muted drafting steel-blue for caches, queues, secondary tiers |

## Typography

Paired across the serif / sans / monospace boundary to create deliberate tension between editorial authority and engineering precision (zero banned defaults):

- **Display / Headlines**: `Newsreader` (600–700, optical italic for thesis emphasis, tight tracking `-0.025em`) — 56px to 108px on canvas.
- **Body / UI / Labels**: `IBM Plex Sans` (300, 400, 500, 600) — minimum 20px body, 16px+ micro-labels/badges.
- **Data / Code / Specs / Metrics**: `IBM Plex Mono` (400, 500, 600) — tabular numerals, latency numbers, SQL schemas, REST calls, Python snippets.

## Motion Principles

- **Layout Before Animation**: Every `.scene-content` fills `100% × 100%` with flex + padding so nothing overflows at the hero frame; GSAP animates with `gsap.from()` into CSS ground truth.
- **OpenDesign Single-Clock Contract**: Every chapter emits `<meta name="od-motion-output" content="video">`, `window.__timelines["main"] = gsap.timeline({ paused: true })`, `timeScale === 1`, `repeat === 0`, `delay === 0`, and a full-duration clock tween matching `data-duration` exactly.
- **Build → Breathe → Resolve**: Staggered entrances begin at `+0.10s–0.22s` (never hard `t=0`), mixing eases (`expo.out`, `power3.out`, `quart.out`, `circ.out`, `back.out(1.25)`) and directions; intentional stillness anchors comprehension during dense architectural explanations, with progressive mid-scene step highlights synced to spoken narration; decisive crisp exits.

## What NOT to Do

- No pure `#000000` backgrounds or pure `#FFFFFF` text.
- No gradient text (`background-clip: text`) or purple-to-blue / neon-cyan-on-dark defaults.
- No left-edge colored accent stripes slapped onto cards.
- No banned fonts (`Inter`, `Roboto`, `Open Sans`, `Poppins`, `Playfair Display`, `Syne`, etc.).
- No repetitive identical card grids on every slide — alternate split frames, full-bleed schematics, timelines, data charts, matrix tables, code-plus-diagram layouts, and bold editorial statement cards.
