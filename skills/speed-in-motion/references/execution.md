# Execution across engines

## Identify the cause

For a clip, track a landmark fixed to the ground, a point on the actor and the edge of its silhouette. Use actual timestamps or frame durations. Record the onset, peak and return. Work in body widths, viewport fractions and seconds so the comparison survives a change in resolution. Mark cuts, loops and missing frames. Where the camera moves, actor pixels per second alone cannot establish world speed. For a grid of clips, isolate each panel, compare at matching timestamps and separate combined examples from individual effects.

- Same travel but a stronger silhouette change suggests deformation. A displaced attachment with a fixed root suggests secondary motion.
- A changing subject size can come from lens angle, travel, camera distance or scale. Compare near and far landmarks and inspect the lens and follow transforms before attributing it.
- An accelerating beat of stripes can come from spacing or real acceleration. Compare a run at constant speed.
- For a named effect, map it to the nearest available mechanism. Preserve explicit exclusions. Without enough evidence, name the uncertainty and propose the smallest experiment that separates the causes.

## Bind the target

Find the engine and version, scene or animation owner, simulation tick, render order, coordinate handedness, unit scale, projection, active camera and comfort settings. Verify API names against the project or its matching documentation. Work in the existing rendering path.

| Capability | Binding | If absent |
| --- | --- | --- |
| Actor events and transforms | Read resolved velocity and contact after movement. Draw on a child or skin pivot. | Sample the authored path at known times. Key a separate visual layer. |
| Dynamic camera | Update the existing follow target or lens after the target moves. Use its supported modifier stack. | Adjust animated framing or foreground parallax if allowed. Keep a required fixed camera fixed. |
| Custom materials or post-processing | Use per-object masks, depth and motion vectors where present. | Use local sprites, textured cards, stepped drawings or an alternate mesh. |
| Particles and queries | Emit from world contacts or sample nearby props along a swept segment. | Reuse a bounded pool of puffs or trigger authored prop clips by path position. |
| Offline animation | Evaluate or bake offsets at scene timestamps. | Set explicit pose keys, then inspect the in-betweens at delivery speed. |

If a mechanism is missing, state what the approximation preserves and what it loses. Keep the solution usable without a custom shader, editor extension or a specific engine plugin when a simpler option works.

## Use the right signal

These expressions are pseudocode. All times are seconds. Choose one consistent distance unit. A zero delta time holds the last sample. On a cut, teleport or respawn, replace the previous sample, reset accumulated offsets, and skip derivative and trail generation for that step.

```text
range01(x, low, high) = clamp((x - low) / (high - low), 0, 1)   # high > low
speed = length(actorVelocity - supportVelocity)
u = range01(speed, onsetSpeed, fullSpeed)
accel = (velocity - previousVelocity) / dt
forwardAccel = dot(accel, pathTangent)
gain(dt, h) = 1 - 2^(-dt / h)                                    # half-life h > 0
filtered = filtered + (target - filtered) * gain(dt, h)
```

Use velocity in one frame of reference throughout a difference. For surface effects, take the tangent component relative to the supporting surface. Allow for moving platforms and rotating supports. For a reversal use the last valid direction until the new one is defined. Obtain signed turn rate from the shortest angular difference and actual elapsed time. For timed dashes, prefer the controller's event and normalized progress. A constant-speed dash can have zero measured acceleration between the endpoints.

Compute one canonical base pose each update. Compose visual offsets from that pose and reset them on completion, cancellation and disable. If a cue is tied to static layout, keep its geometry stable. Avoid writing the previous camera shake, roll or deformation back into the base. Apply interface drawing after world effects. Preserve existing accessibility, aiming and collision constraints.

## Example request

“Make the dash read faster while keeping the camera fixed and the original dash distance.”

**Side view with a flexible sprite.** Use 01 for the launch. For a scene with a scrolling near layer, add 06 only if the silhouette alone is unclear. With a truly stationary scene, leave the scenery still. Use a short 02 silhouette trail if needed. A body passing four painted posts must still pass the same four posts.

**Perspective view with a rigid vehicle.** Leave the chassis and lens alone. Use 13 as a brief peripheral pulse if travel is toward the vanishing point. For lateral motion, align strokes with travel. Add 04 only on valid dusty ground. If peripheral motion is disabled, use the existing suspension or attachment animation.

```text
p = clamp(elapsed / dashDuration, 0, 1)                         # dashDuration > 0
pulse = linearKeys(p, [(0,0), (0.15,1), (0.55,0.35), (1,0)])
amount = pulse * allowedEffectStrength                          # 0 to 1
sideViewScale = 1 + 0.16 * amount
perspectiveStrokeLength = 0.055 * min(viewWidth, viewHeight) * amount
```

Apply just the selected output. Interpolate the keys piecewise. For a 200 ms dash the keys fall at 0, 30, 110 and 200 ms. Treat these as starting values. Shorten or simplify an accent that cannot be sampled at the delivery frame rate.

## Validation

- Record a baseline and replay the same input. Compare path, hit timing, endpoints, target visibility and control response. For a purely visual treatment, expect the same simulation within its existing tolerance.
- Inspect onset, peak and recovery at normal speed and frame by frame. Run at low and high frame rates where possible. Vary direction, aspect ratio, pause, interruption, respawn and accessibility settings as relevant. Check layer count and frame cost where performance matters.
- Disable each layer once. Remove any layer that adds clutter without helping the requested sensation. A faster impression is a perceptual judgment. Report what was observed and which checks remain unrun.
- For a combined request, establish the controller baseline with `movement-physics`. Switch off all visual cues and verify the same travel, braking, drift and contacts. Never report a proposed curve, numerical dry run or static inspection as an in-engine playtest.
