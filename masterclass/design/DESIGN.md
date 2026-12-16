# System Design Masterclass — Design System

This file is the visual contract for the video series, written before any frame
was rendered (OpenDesign's *Visual Identity Gate*). Every scene renderer in
`src/render/` traces its palette, type and motion back to this document.

## Style Prompt

A dark, editorial-technical lecture theatre: warm charcoal canvas, cream serif
display type, a single amber accent reserved for emphasis and attention, and
cool ice-blue for data and system diagrams. Motion is restrained and
confident — content arrives fast and settles; diagrams assemble in reading
order while the narrator explains them; nothing bounces or drifts for its own
sake. The feel is *premium engineering keynote*, not marketing sizzle: dense
with real substance, calibrated typography, generous but disciplined spacing.

## Palette

| Role | Hex | Use |
| --- | --- | --- |
| Background | `#0E1116` | Canvas base (deep warm charcoal, not pure black) |
| Deep panel | `#090C11` | Caption band, code blocks, vignette edges |
| Panel | `#151A22` | Cards, table rows, diagram nodes |
| Panel high | `#1B222D` | Hover/emphasis surfaces, header rows |
| Border | `#2B3442` | Hairlines, card strokes |
| Text | `#F3F0EA` | Headlines and primary copy (tinted cream, not `#fff`) |
| Muted | `#A7B1BF` | Body copy, deck lines, captions secondary |
| Dim | `#75808F` | Footnotes, chrome metadata |
| Accent — amber | `#F5A524` | One accent: emphasis, key numbers, the narrator's voice |
| Accent hi | `#FFC65C` | Amber highlights on dark |
| Data — ice | `#8FB8FF` | Diagram nodes, data marks, links |
| Positive — mint | `#5EE0B5` | "Good" side of trade-offs, availability math |
| Negative — rose | `#F47C7C` | "Cost" side of trade-offs, failure modes |
| Support — violet | `#B79CFF` | Third category in comparisons (used sparingly) |

No gradients across the full frame on dark (H.264 banding); glows are radial,
low-opacity and localized. Contrast: primary text ≥ 12:1, muted ≥ 5.5:1 on
canvas; on panels ≥ 4.5:1.

## Typography

Three registers, chosen for tension across axes (serif / geometric sans / mono):

- **Display — Fraunces (OFL)**, 600/700/900, tight tracking (-0.02em).
  Editorial authority for titles, chapter numbers and key-idea pull quotes.
- **Body — Space Grotesk (OFL)**, 400/500/600/700. Engineering clarity for
  deck lines, bullets, captions, diagram labels.
- **Data — JetBrains Mono (OFL)**, 400/500/600/700. Code, API paths, numbers,
  metrics, chrome metadata, formula terms.

Deliberately avoided: Inter, Roboto, Open Sans, Poppins and the other
"LLM-default" faces (see OpenDesign `references/typography.md`). Scale for
1920×1080 video: scene titles 68–78px, hero 120–168px, bullets 34–38px,
diagram labels 24–30px, captions 33px, chrome 18–20px. No body text under 22px.

## Motion

GSAP easing functions drive every transition (`gsap.parseEase`), applied to
deterministic, seekable per-element progress values (the same model as
OpenDesign's HyperFrames paused-timeline contract):

- Entrances: `power3.out` / `power2.out` (title, panels), `expo.out` (cards,
  nodes that *lock in*), `back.out(1.4)` sparingly for emphasis chips.
- Never tween everything with one ease; durations vary 0.35–0.8s.
- Elements reveal on **narration sentence boundaries** — the visual and the
  voice stay in step. First animation offsets ≥ 0.1s.
- Ambient life: slow breathing glow (sine, 9–14s cycle), advancing progress
  hairline. No infinite-loop surprises: every motion is a pure function of `t`.
- Scene transitions: 0.45s crossfade of the content layer (and a 0.25s dip of
  chrome metadata) — no jump cuts between scenes.

## Layout Grid

- Safe margins 96px; content column x ∈ [96, 1824]; header 0–300 (brand row
  y≈54, title baseline y≈196, deck y≈256, hairline y≈292); stage 316–880;
  caption band 896–1004; chrome footer y≈1046; progress bar 8px at the very
  bottom. Captions are a translucent deep panel with the active sentence in
  cream and the amber progress hairline above it.

## What NOT to Do

- No pure black `#000` / pure white `#fff`; no cyan-on-dark neon; no purple→blue
  gradient text; no left-edge accent stripes on every card; no identical
  repeated card grids without hierarchy; no full-frame linear gradients.
- No emoji, no stock clip art, no unreadable 12px labels, no walls of text.
- Never let a visual and the voice disagree: a node appears when it is named.
- Never claim the video replaces the Primer's linked sources or guarantees an
  interview outcome.
