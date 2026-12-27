---
name: speed-in-motion
description: "Design visual cues for perceived speed, braking, skids and landing compression in games. Use for the 21-panel study, combined views or 01B Impact Absorption."
license: "MIT"
metadata:
  author: "Unspecified"
  version: "0.4"
---

# Speed in Motion

## Activation Contract

Use for a motion reference, a named speed technique or a request to make travel, acceleration, turning or braking feel different. Read movement as input. Route changes to acceleration, friction, braking distance, lateral drift, rebound or launch velocity to `movement-physics`. If both are requested, tune the controller first and replay the resulting path for the visual treatment.

## Hard Rules

- Keep timing, hitboxes, travel, aim and stopping distance intact when applying or removing the cue. Respect reduced-motion preferences and existing camera ownership.
- Separate visible evidence from inferred causes and proposed settings. A still cannot establish timing.
- Choose by projection and available controls. A 3D scene can use an orthographic camera.

## Decision Gates

The original study has **21 panels**. The companion [01B Impact Absorption](references/body.md#01b-impact-absorption) is a landing variation of 01 Stretch, formerly Movement Physics 34. Keep it separate from the original panel count. Keep the 19 individual technique IDs stable. For a panel number, use the [panel map](references/combined.md#panel-map) before opening a recipe. Treat a named combination as a request for its full layered example unless constraints rule out a layer.

| What to change | Open only the relevant recipes |
| --- | --- |
| Body or inertia | [01 Stretch, 03 Secondary motion, 05 Rotational smearing, 08 Momentum & skidding](references/body.md) |
| Trails and detail | [02 Motion blur, 04 Dust trail, 07 Object wake, 13 Radial streaks, 16 Peripheral blur](references/effects.md) |
| View or follow | [09 Low camera, 10 Dynamic FOV, 11 Camera lag, 14 Dynamic camera shake, 15 Camera banking](references/camera.md) |
| Pace and depth | [06 Foreground motion, 12 Progressive spacing, 17 Environmental compression, 18 Relative velocity, 19 Oncoming traffic](references/world.md) |
| Combined 2D · panel 09 | [Side view · stretch, smear, antenna, dust, foreground and skid](references/combined.md#combined-2d) |
| Combined 3D · panel 21 | [Chase view · lens, follow distance, banking, shake, peripheral blur and streaks](references/combined.md#combined-3d) |

## Execution Steps

1. Identify the intended sensation, the moment it should peak and what must stay fixed. For footage, compare the subject, background and contact point before, during and after the event. Check the leading and trailing edges, attachments, ground, foreground, lens, follow offset, roll and vibration independently. Recheck the launch and brake frames without the blurred fringe. Use the [21-panel checklist](references/study.md) for the original study.
2. Honor named techniques. Otherwise select the smallest useful combination. If the camera locks onto the hero, check the background before increasing blur.
3. For analysis, explain the evidence and stop. For implementation, inspect the target and use the execution guide below. Bind each cue to a measured signal, tune its onset and recovery, then build it using the project's native tools.
4. Compare against the untreated motion. For a combo, replay one input with each layer isolated and with the full stack. Disable each layer once at its trigger. Check rest, cuts and reversal. For an all-panel request, deliver both composites as separate examples alongside the 19 individual cues.

## Output Contract

Report the cue, its driver, the 2D or 3D adaptation and the verification result. Identify untested behavior. With no project, provide portable pseudocode or keyframes and label them as proposed.

## References

Read [Execution across engines](references/execution.md) to identify ambiguous cues or translate them into code, animation curves or tests.
