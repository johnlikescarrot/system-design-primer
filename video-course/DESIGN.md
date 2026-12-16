# System Design / Field Manual — visual identity

## Style prompt
An editorial engineering field manual: midnight navy canvas, a bright warm amber signal, cool cyan for data, precise type and ruled grids. Large, legible 16:9 compositions; restrained, purposeful motion; no stock imagery or decorative clutter. Diagrams are the primary visual language. The visual system is designed for a technical classroom, not a sales presentation.

## Colors
- Midnight `#0B1220`: canvas and negative space.
- Panel `#111D30`: diagram surfaces and cards.
- Rule `#23364C`: separators and grid lines.
- Paper `#F2F5F8`: primary type.
- Muted `#A8BAD0`: labels and secondary information.
- Amber `#FFB76B`: primary accent, interview cues and warnings.
- Cyan `#65E1E3`: data flow, confirmations and healthy systems.
- Violet `#B7A1FF`: secondary diagrams and alternatives.

## Typography
- Display and UI: Space Grotesk, with Inter as fallback.
- Body: Inter, with system sans-serif fallback.
- Code, formulas and labels: IBM Plex Mono, with monospace fallback.
- Minimum normal slide text 29 px at a 1920×1080 design size; captions 36–42 px.

## Motion
- Layout is authored statically before animation.
- GSAP entrances: 0.42–0.62 seconds, `power2.out`; 12–24 px movement.
- No infinite animation, flashing, full-screen zooms, or gratuitous 3D.
- Flow arrows and comparison cards enter in a clear reading order.
- Captions remain separate from composition animation and never obscure content.

## What not to do
- No generic blue gradients, neon overload, particles or stock photos.
- No illegible tiny diagram labels or dense walls of text.
- No animation that is necessary to understand the information.
- No claims that a diagram is a real company’s current architecture unless explicitly labeled as such.
