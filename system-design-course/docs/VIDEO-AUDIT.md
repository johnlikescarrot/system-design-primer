# Video audit and redesign status

This is a **pre-production inventory**, not a claim that every film was watched or
that the linked release has been redesigned. `VIDEO-INVENTORY.json` records
FFprobe stream metadata for the 36 tracked MP4 files at the recorded commit.
It includes chapter files and their concatenated editions, so their durations
must not be added together as unique content. There are about 8.9 hours of
tracked files in total, including repeats. An audio stream is not proof of
music, narration, continuous audio, or audibility. Conversely, no audio stream
means that file has no embedded soundtrack.

Run `cd system-design-course && npm ci && npm run --silent inventory:videos > docs/VIDEO-INVENTORY.json`
to regenerate it on Linux x64. Set `FFPROBE_PATH` for another platform. Paths
are obtained from Git's tracked-file list with NUL delimiters. Failures to probe
are fatal rather than silently omitted. The JSON reports the commit of the
checkout; local modifications to video files are not separately fingerprinted.

## Linked release is a different asset

The 243,451,055-byte [release film](https://github.com/johnlikescarrot/system-design-primer/releases/tag/system-design-masterclass-v1-8bc64717)
is not one of the 36 tracked MP4s. The existing [production report](../README.md)
records 2:35:44, 203 lessons, 33 chapters, a synthetic narration track, and
sparse variable-frame-rate capture with deliberate static holds. The checked-in
production source at `src/` targets OpenDesign's HyperFrames surface. Those
reports are historical evidence, not an independent review of the release file.
The asset could not be downloaded in this environment because GitHub's release
redirect points to a host outside the available network allowlist.

## Work still needed before replacing the release

1. Obtain and checksum the actual release film; review it and all tracked films,
   including subjective content, visual pacing, audio and accessibility. Record
   reviewed time ranges and concrete findings, not just metadata.
2. Design and implement meaningful animation throughout the full duration in
   the TypeScript/HyperFrames source. Sparse static holds in the existing
   exporter cannot meet the every-second animation requirement. Assess motion
   readability and avoid flashing or unnecessary distraction.
3. Compose or license a continuous soundtrack, mix it below narration, verify
   rights, audibility, headroom, start/end coverage, and provide captions.
4. Render the complete course, validate every second of the actual encoded file
   (sampling alone cannot prove continuous animation), review audio and video,
   and verify chapters, subtitles, duration and checksums. High quality should
   be measured rather than equated with an artificially inflated file size.
5. Publish a new, verified release and synchronized companions. Do not overwrite
   the existing asset with a preview or leave its transcript, captions, reports
   or checksum describing a different film. Broad system-design coverage is a
   goal, not a guarantee of preparation for every interview or system.
