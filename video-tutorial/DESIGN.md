# DESIGN.md — System Design Primer Masterclass (OpenDesign Visual Identity)

> Required by OpenDesign HyperFrames Visual Identity Gate. Every slide, diagram,
> and HyperFrames composition in this project traces back to this file.

## Style Prompt

Swiss Pulse (Josef Müller-Brockmann) meets dark-premium: clinical, precise,
grid-locked engineering diagrams on a deep navy-black canvas. Numbers and
trade-off tables dominate. Hard cuts, no decorative transitions. The viewer
should feel like they are reading a precision instrument panel for distributed
systems — calm, exact, and authoritative.

## Colors

| Role | Hex | Usage |
|---|---|---|
| Canvas | `#0B0F19` | Slide background (deep navy-black) |
| Panel | `#131A2A` | Cards, diagram boxes |
| Panel border | `#2A3550` | 1px strokes |
| Text primary | `#F2F5FF` | Headlines, body |
| Text muted | `#9AA7C7` | Labels, footers |
| Accent warm | `#FFB300` | Highlights, numbers, CTAs |
| Accent cool | `#7DA4FF` | Links, secondary highlights, arrows |
| Accent teal | `#2DD4BF` | Success / available / cache-hit |
| Danger | `#FF6B6B` | Warnings, bottlenecks, CP trade-offs |

## Typography

- Headlines: Inter Bold / DejaVu Sans Bold, 64–96px, tight leading
- Body: Inter Regular / DejaVu Sans, 32–40px
- Labels / captions: 24–28px, uppercase, letter-spacing 0.08em
- Numbers: 80–120px for back-of-envelope stats
- Fallback chain: `Inter, DejaVu Sans, sans-serif` (sandbox has DejaVu only)

## Layout

- 1920×1080 master, encoded to 1280×720 H.264
- 12-column grid, 96px outer padding, 32px gutters
- Header: chapter eyebrow (28px, amber) + title (72px) + subtitle (36px, muted)
- Body: bullets left (55% width), diagram right (45%) OR full-width table
- Footer: progress bar + "System Design Primer — Masterclass" + slide number
- `.scene-content` fills 100%×100% with padding — never absolute-positioned
  content containers (HyperFrames house-style rule)

## Motion (HyperFrames / ffmpeg)

- GSAP signature: `expo.out`, `power4.out` — fast snap, no float
- ffmpeg: hard cuts between slides, 0.4s crossfade on chapter boundaries,
  subtle Ken Burns zoom (1.00→1.04) on diagram slides
- No decorative transitions. Precision over flair.

## What NOT to Do

1. No generic `#333` / `#3b82f6` / Roboto defaults — use the palette above.
2. No centered single-column walls of text — always grid + diagram or table.
3. No more than 6 bullets per slide; split dense topics across two slides.
4. No stock photos or gradients — flat panels + line diagrams only.
5. No slide without a key takeaway footer or a trade-off callout.

## OpenDesign Workflow

`brief → plugin (video-shortform + hyperframes) → direction (this DESIGN.md)
→ artifact (TypeScript SVG→PNG→MP4 + hyperframes/index.html) → export MP4`

- Plugin: `video-shortform` (shot planning) + `hyperframes` (HTML composition)
- Skill: `remotion` pattern (programmatic video) implemented in TypeScript
- Export: `output/system-design-primer-masterclass.mp4` (H.264, yuv420p)
