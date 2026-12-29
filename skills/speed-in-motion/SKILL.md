---
name: speed-in-motion
description: "Trigger: perceived speed, acceleration cues, braking, skids, landing compression, 01B Impact Absorption or the 21-panel study. Apply 2D and 3D visual effects."
license: MIT
metadata:
  author: LordRasier
  version: "1.0.0"
---

# Speed in Motion

## Activation Contract

Analyze or change apparent motion. Read resolved gameplay. For mechanical changes, tune the controller first.

## Hard Rules

- Preserve trajectory, contacts, colliders, control timing, aim and stopping distance. Respect accessibility and locked views.
- `movement-physics` owns acceleration, grip, drift, bounce (35) and lockout (36). Consume events from `dash-mechanics` and `traversal-mechanics`. Supply offsets to `camera-techniques` once. Avoid duplicate effects.
- For gallery briefs reuse the original gray PlayerArt cube. Keep the project's own art in games.

## Decision Gates

Open the matching recipe only. Prefer names. Panel 09 differs from technique 09.

| Request | Guide |
| --- | --- |
| Stretch 01, secondary 03, rotation 05, skid 08 | [Body](references/body.md) |
| Landing 01B, formerly 34 | [Impact](references/impact.md) |
| Blur 02/16, dust 04, wake 07, streaks 13 | [Effects](references/effects.md) |
| Foreground 06, spacing 12, compression 17, relative/oncoming 18–19 | [World](references/world.md) |
| Low 09, FOV 10, lag 11, shake 14, bank 15 | [Camera](references/camera.md) |
| Full combination | [09 Combined 2D](references/side.md) or [21 Combined 3D](references/chase.md) |
| Panel lookup or all 19 + 2 | [Map](references/combined.md) · [Evidence](references/study.md) |

## Execution Steps

1. Identify projection, constraints and peak. Distinguish observation, inference and proposed settings. Stills cannot establish timing.
2. Honor named layers. Otherwise choose the smallest readable cue. Bind it to measured motion.
3. Replay identical input untreated, isolated and combined. Toggle each layer at its trigger. Check rest, cuts and reversal.

## Output Contract

Report drivers, adaptation, omissions, checks and gaps. Without a project propose keys or pseudocode. Stop after analysis if requested.

## References

[Ambiguous footage, engine bindings, signals and validation](references/execution.md)
