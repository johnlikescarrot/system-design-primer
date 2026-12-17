# Design notes — System Design Masterclass v2

## Intent

The previous cut of this film was 231 seconds of silent 720p slides. This edition
is a 15-minute instrument panel: a dark control-room surface, a mint signal
accent, monospaced telemetry, and diagrams that behave like live systems. The
goal is that a viewer can pause on any frame and learn something, while never
feeling that the picture has frozen.

## Visual system

| Token | Value | Use |
|---|---|---|
| `ink` | `#05080E` | Base surface |
| `surface` | `#0B1220` | Panels |
| `text` | `#F3F7FB` | Headlines and body |
| `dim` | `#9DB0C6` | Secondary copy |
| `faint` | `#6B7F97` | HUD, captions, metadata |
| `mint` | `#4FE3C1` | Primary signal / act 00–01, 07, 12 |
| `blue` | `#7AA2FF` | Infrastructure / act 03, 08 |
| `amber` | `#FFC46B` | Estimation and risk / act 02, 06, 11 |
| `violet` | `#B79CFF` | Data and worked designs / act 04, 09, 10 |
| `rose` | `#FF7B94` | Correctness and failure / act 05 |

Type is Space Grotesk for display and JetBrains Mono for anything a machine would
print: kickers, timestamps, node sub-labels, chart values, code. All numerals are
monospaced so ticking values do not jitter.

Grid: 1920×1080, 104 px outer margin, 92 px HUD rule, content band 170–872,
takeaway ribbon 890–968, act rail at 1018.

## Composition grammar

* **Thesis** — one sentence, 104 px, a self-drawing rule, a travelling spark, and
  instrument rings in the free half of the frame.
* **List** — headline plus staggered bullets, each with a rotating diamond marker
  and an accent rule; a flight-plan panel fills the right column on text-only
  beats so the frame never feels half-empty.
* **Diagram** — nodes resolve in screen space (not design space) so labels stay
  legible at any panel width; every edge carries travelling packets.
* **Stats** — four cards with animated sparklines, oversized values, and a
  caption that makes the abstraction concrete.
* **Compare** — two or three columns with per-option colour and staggered lines.
* **Steps** — six cards with a moving active state and a progress underline.
* **Matrix** — hairline table with a scan highlight that travels down the rows.
* **Code** — typewriter reveal, line numbers, a blinking caret, and a caption.
* **Case** — a worked design: requirements on the left, the request path on the
  right, and the deciding number in the takeaway.

## Motion inventory

1. Aurora blobs on Lissajous paths (three fields, independent periods).
2. Blueprint grid translating at 15 px/s horizontally, 10 px/s vertically.
3. 220 particles drifting with parallax plus 13 slow orbs with halos.
4. A scan band sweeping the frame every 7.5 s.
5. A diagonal light pass every 9 s.
6. Two data ribbons with travelling dashes and a wandering packet.
7. Orbit rings and 72 rotating tick marks behind content.
8. Headline gradient sheen whose phase advances at 0.11 Hz.
9. Staggered element entrances (ease-out cubic, 0.16 s apart).
10. Rotating diamond bullet markers; bullet rules that grow with the reveal.
11. Diagram edge dashes with negative line-dash offsets and flowing packets.
12. Chart tips with halos; sparklines oscillating per card.
13. Quorum overlap ring pulsing with a sliding dashed border.
14. Heat-map cells breathing on a per-cell phase.
15. Matrix row scan highlight.
16. Typewriter code with a caret blinking at 0.5 Hz.
17. Panel corner brackets and header status dots pulsing.
18. HUD clock, progress rail, playhead halo, audio meter, flight-plan progress.
19. Crossfade plus diagonal wipe on every cut.
20. Closing fade to black with the score resolving.

Because layers 1–7 and 18 are global, every one of the ~26,900 frames contains
motion regardless of the beat's content.

## Audio design

A single continuous cue, 84 BPM, in four synthesised voices (pad, bass, pluck,
bells) plus three percussive voices (kick, snare, hat) and a riser at act
boundaries. Harmony is a four-chord cycle per act, transposed to the act's key;
intensity ramps from 0.16 in the cold open to 0.82 in the worked designs, then
settles for the playbook. Routing: pads and plucks to a 310 ms ping-pong delay,
drums dry, master high-passed at 38 Hz and soft-clipped, then loudness-normalised
to −18 LUFS with a −1.5 dBTP ceiling at mux.

## Verification

`src/validate.ts` is part of the build, not an afterthought. It checks:

* container and stream facts (codec, resolution, frame rate, channels, chapters,
  subtitle stream, duration);
* per-second motion at 320×180 / 10 Hz, reporting mean difference and the share
  of changed pixels for **every** second (the film fails the build if any second
  falls below 1.5 % changed pixels and 0.15 mean difference);
* per-second RMS level of the decoded audio to prove the score never drops out
  before the intentional closing fade.
