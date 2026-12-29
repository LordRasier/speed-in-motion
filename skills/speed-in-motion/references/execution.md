# Execution across engines

## Identify the cause

Compare ground, actor and solid silhouette at onset, peak and recovery using actual timestamps. Track edges, contact, attachment, ground, foreground, lens, follow distance, roll and vibration separately. Remove blur at launch and brake. Use body widths, viewport fractions and seconds. Mark cuts, loops and missing frames. Isolate grid cells at matching times.

Stable travel with changing core suggests deformation. Tip lag with a fixed joint suggests secondary motion. On a tracked actor inspect background before adding blur. Screen speed alone cannot establish world speed. Compare near and far landmarks, lens, distance and scale to explain apparent size. Test stripe timing at constant speed. State uncertainty and propose the smallest distinguishing test.

## Bind the target

Inspect engine version, APIs, scene owner, simulation tick, render order, handedness, units, projection, camera and comfort. Confirm with the project or matching docs. Use native tools. Preserve explicit exclusions. For unavailable mechanisms explain what the substitute preserves and loses.

| Capability | Bind or substitute |
| --- | --- |
| Actor | Read resolved motion and contacts on a visual child after movement or sample a recorded path. |
| Camera | Submit offsets after target motion. Respect locks. Use allowed framing or foreground depth instead. |
| Materials | Mask motion vectors by depth or substitute local cards, sprites, poses or meshes. |
| Particles | Pool contact emissions and sweep nearby props or trigger authored clips by path position. |
| Offline | Bake by timestamp or key explicit poses and inspect in-betweens at delivery speed. |

## Use the right signal

Use consistent units and seconds. Hold at zero dt. On respawn, cut or teleport replace history, clear particles and offsets and skip derivatives and trails for that step.

```text
v = actorVelocity - velocityAtSupportContact
u = clamp((length(v) - onset)/(full - onset), 0, 1)  # full > onset
forwardAccel = dot((v - previousV)/dt, pathTangent)
filtered += (target - filtered) * (1 - 2^(-dt/h))    # half-life h > 0
```

Use one velocity frame throughout. For surface cues use tangent motion relative to the moving or rotating support. Keep last valid direction through reversal until travel resolves. Use shortest angular difference over actual elapsed seconds for turn rate. For timed dashes prefer the existing event and normalized progress. At steady speed acceleration may be zero. See [fixed-camera dash](dash.md).

Compose from the live base each tick. Never feed previous shake, roll or deformation into that base. Leave static layouts fixed. Clear offsets on completion, cancel and disable. Preserve aim, accessibility and clearance. Draw UI last.

## Validation

Replay identical input at normal speed and frame by frame. Compare trajectory within simulation tolerance, distances, drift, contacts, hit timing, controls and first readable target. Check at low and high rates. Vary direction, aspect, pause, cancellation, respawn and comfort. Check layer count and frame cost where relevant. Remove clutter after isolation. Distinguish measured signals from subjective speed. Never label a dry run as an engine playtest.

## Example request

[Fixed-camera dash example](dash.md)
