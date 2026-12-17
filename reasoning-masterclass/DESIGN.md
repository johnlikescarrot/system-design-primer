# Visual identity and production choices

## Style

A restrained technical classroom: dark navy canvas, high-contrast off-white typography, amber teaching highlights and cool blue system boundaries. Diagrams prioritize readable relationships over decorative animation. No stock imagery or flashy transitions. A quiet original ambient score and a fine animated network motif add energy without competing with the lesson.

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

The authored scenes retain three staged states per lesson: initial focus, expanded reasoning/architecture, and recap. The motion-and-music mastering pass converts the slide-led 5 fps source to a 24 fps H.264 master and adds a seamless 12-second edge animation: traveling signal packets, subtly lit corner routes, and a slow border scan. Motion stays in the 18-pixel frame margin, with no rapid flashing or moving content over text. Narration remains foreground; a procedural, original ambient score is synthesized locally by TypeScript and mixed continuously beneath it, with a short fade at the program boundaries. This offline FFmpeg pass is intentionally not represented as a native OpenDesign daemon capture.

Narration has a 0.4s lead-in and at least 1.2s review space. Scene lengths follow the generated audio, not an arbitrary fixed slide timer. Captions are optional soft subtitles plus SRT/VTT companions. They are approximately word-timed, not speech-aligned.

## Audio and access

- The voice remains synthetic English; the music is a locally generated, instrumental ambient bed, not a studio score.
- English subtitle/caption timing is still approximate and word-proportional, not forced-aligned.
- The looped animation is subtle by design; it does not replace scene-specific movement or explain every architecture flow.

## Avoid

- Do not add tiny dense source diagrams as unreadable screenshots.
- Do not imply conceptual diagrams show every replica, network route or error path.
- Do not label synthetic narration as a human or studio performance.
- Do not assume a successful format lint proves a native renderer was executed.
- Do not market this broad course as proof of universal interview readiness.
