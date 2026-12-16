# Designing for scale

[MP4](Designing-for-scale.mp4) · [Time codes](chapters.md)

Silent, self-paced interview workshop. Pause at the workbench prompts and sketch an answer before moving on. The final mock includes a suggested 45-minute independent exercise outside the running time.

Adapted from [Donne Martin’s System Design Primer](https://github.com/johnlikescarrot/system-design-primer), copyright 2017, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lessons condense and extend the original with new scenarios and calculations. Video and lesson text shared under CC BY 4.0.

## Rebuild from this directory

Use Node 22.22, DejaVu Sans and FFmpeg with libx264. The renderer reads design tokens from Open Design's Swiss User Research video template, not its desktop application. Set FFMPEG to override the executable. Edit lessons.txt using section headings and pipe-separated title, focal line, explanation and prompt. Three arrow-separated labels generate a flow diagram.

```sh
npm ci
export OPEN_DESIGN=$(mktemp -d)
git clone https://github.com/nexu-io/open-design "$OPEN_DESIGN"
git -C "$OPEN_DESIGN" checkout a23b2a34d55db8ffc1159d877993c630c1f55f5f
npm run render
ffmpeg -v error -i Designing-for-scale.mp4 -f null -
```
