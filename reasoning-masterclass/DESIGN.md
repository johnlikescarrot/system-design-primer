# Visual identity and production choices

## Style

A restrained technical classroom: dark navy canvas, high-contrast off-white typography, amber teaching highlights and cool blue system boundaries. Diagrams prioritize readable relationships over decorative animation. No stock imagery or flashy transitions. A quiet, original four-tone synthesized ambient bed runs continuously beneath the narration; it is generated locally by FFmpeg and fades gently at course boundaries.

## Palette

- `#0b101b`: canvas
- `#edf3fa`: primary text
- `#97a8c1`: secondary labels
- `#81b4fc`: cool highlight / boundaries
- `#ffbd73`: warm highlight / takeaways
- `#172b45`: diagram cards

## Typography and layout

1280×720, DejaVu Sans, 48px safe margins. Main titles 39px, body 22px, takeaway 22px, architecture nodes 17px. Footer/source labels are supplementary rather than instructional content. Each lesson has four points and a four-step reasoning map. Eight case-study introductions switch to a full-width logical architecture map during their middle phase.

## Motion and pacing

Five-frame-per-second slide-led master, with staged states per lesson: initial focus, expanded reasoning/architecture, and recap. The offline render adds a gentle, continuously changing 3.5% Ken Burns drift (at five frames per second) over every scene, plus fades at lesson starts; no rapid flashing. Narration is mixed with a restrained four-tone ambient soundtrack generated locally, which is continuous within and across the lesson clips. The editable HyperFrames source adds short opacity entrances. This is intentionally not a claim of pixel-identical native OpenDesign capture.

Narration has a 0.4s lead-in and at least 1.2s review space. Scene lengths follow the generated audio, not an arbitrary fixed slide timer. Captions are optional soft subtitles plus SRT/VTT companions. They are approximately word-timed, not speech-aligned.

## Avoid

- Do not add tiny dense source diagrams as unreadable screenshots.
- Do not imply conceptual diagrams show every replica, network route or error path.
- Do not label synthetic narration as a human or studio performance.
- Do not assume a successful format lint proves a native renderer was executed.
- Do not market this broad course as proof of universal interview readiness.
