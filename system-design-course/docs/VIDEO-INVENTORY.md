# Repository video inventory

The machine-readable [inventory](../output/video-inventory.json) records the 36 MP4s tracked in this checkout, sorted by descending byte size, including codecs, dimensions, durations and audio streams. It was produced using ffprobe, not by watching or listening to the films. Twelve files have at least one audio stream; a stream alone does not establish whether it contains narration, music or silence. Chapter files and their compiled films overlap, so summed duration is not unique instructional material. Release assets are not tracked files and are not included.

To regenerate from the repository root:

```sh
cd system-design-course
npm ci
npm run inventory:videos
```

The script uses `git ls-files` and the installed ffprobe (or `FFPROBE_PATH`). It fails if a tracked file is missing or cannot be probed. Results reflect the working-tree media at execution time; untracked files, GitHub release assets and historical versions are outside its scope.

## Review boundaries and next steps

The existing published masterclass is a separate 243,451,055-byte release asset. Its checked-in [verification](../output/verification.json) documents narration and sparse variable-rate capture, but does not establish continuous background music or animation in every second. Its [transcript](../output/transcript.md), [chapters](../output/chapters.json), and [study guide](../output/study-guide.md) are useful starting points for a substantive editorial review. The release MP4 itself must be obtained and reviewed separately; metadata and transcripts cannot replace a full audiovisual review.

Before publishing a redesigned film, review the actual videos and curriculum, render the full revised film, and validate decoded motion and the soundtrack throughout, narration intelligibility, accessibility, timing, rights and final playback. An MP4 with an audio stream is not proof of a continuous soundtrack, and a frame rate is not proof of animation. Larger files alone do not improve quality. A pull request changes repository files, not an existing release asset; publication requires a separate verified release operation. Avoid claiming universal coverage or guaranteed interview success.
