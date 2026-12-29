# Combining speed cues

## Panel map

The [original speed study by Daniel Davis](https://lnkd.in/p/dqAuU93s) mixes individual techniques and composites. Read its grid left to right, top to bottom.

| Source panel | Skill entry |
| --- | --- |
| 01–08 | Individual technique with the same number |
| 09 | Combined 2D |
| 10–20 | Individual technique numbered one less than the panel. Panel 10 is 09 Low camera. Panel 20 is 19 Oncoming traffic. |
| 21 | Combined 3D |

“Technique 09” means Low camera. “Panel 09” means Combined 2D. Prefer an explicit name over an ambiguous number. Keep the two sets of numbers distinct in review notes.

## Shared playback

Start from a recorded input or authored path. Give the untreated and treated views the **same** timestamps, player pose, collisions and track. Compute effects after movement. Draw the interface last. For the 3D example the camera may move independently, so compare player positions in world space.

Use the [execution guide](execution.md#use-the-right-signal) for the measured signals. The values below are portable starting points for these examples. The source does not reveal its engine settings.

```text
u = clamp(speed / referenceSpeed, 0, 1)        # positive referenceSpeed
follow(x, target, h) = x + (target - x) * (1 - 2^(-dt/h))
```

Use seconds, a positive half-life h and one persistent state per filtered value. Pause at zero delta. Clear history, particles and camera offsets on a cut or teleport. On disable, restore the current base pose, lens and follow distance. If a layer is unavailable, identify it and show the closest permitted alternative.

For a reproducible four-second test, hold still to 0.4 s, accelerate to full speed by 1.2 s, cruise to 2.8 s, brake to rest by 3.6 s, then hold. On each ramp use half a cosine, `ease(p) = (1 - cos(pi*p)) / 2`, with progress clamped to 0–1. Integrate once for both views. At 96 km/h peak speed the path is 64 m. Use this test only when the project lacks a suitable recording.

## Combined 2D

[Panel 09, six side-view layers](side.md)

## Combined 3D

[Panel 21, six perspective layers](chase.md)

For the complete study deliver 19 individual cues and both composites as separate examples. Keep 01B outside those 21 panels. Retain panel numbers and technique IDs. Compare with [the original checklist](study.md).

## Review

Replay the baseline, each isolated cue and the combination. Test at 30 and 60 fps where possible. Inspect one launch, one braking event and a cancellation. Report the active layers, omissions, measured position or timing differences and any untested engine behavior. A stronger sense of speed is a viewer judgment.
