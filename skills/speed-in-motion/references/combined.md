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

**Read** On launch, the solid body widens and flattens before the long smear appears. It becomes narrower and taller under braking. The antenna moves separately, dust lingers and a near rail passes quickly. The body travels forward in the frame during the stop. Compare [panel 09 with the individual studies](study.md#combined-2d-evidence) before tuning.

**Build** Use a body width W, a positive acceleration scale A and a local forward axis. Let a be forward acceleration divided by A and clamped to ±1. For the test ramp, use A = referenceSpeed × pi / 1.6 seconds. Start with identical body, attachment and track geometry. Measure W before deformation. Positive a means speeding up. During braking, keep the forward direction until the sign of travel is established again.

1. **[01 Stretch](body.md#01-stretch)** In local axes, set `sx = 1 + 0.14*u + 0.26*max(a,0) - 0.19*max(-a,0)` and `sy = 1 - 0.05*u - 0.12*a`. Apply to the visual child at the ground pivot, never the collider. These independent factors emulate the illustrated silhouette. For strict area preservation use `sy = 1/sx`. The body settles to its authored size at rest.
2. **[03 Secondary motion](body.md#03-secondary-motion)** Anchor the antenna to the *deformed* roof. Filter its horizontal tip offset toward `W * clamp(-0.68*u - 0.62*a, -0.92, 0.65)` with a 0.065 s half-life. Keep its length near W. It trails on launch and swings forward on braking.
3. **[08 Momentum & skidding](body.md#08-momentum--skidding)** On a grounded brake, follow the recorded stopping path. In the example the camera temporarily follows 56% of the remaining displacement. Cap the visible lead at 1.7 W and ease the camera back over 0.4 s after the stop. Keep marks pinned to the track. With a locked camera, retain only existing slide, posture and surface cues. Use `movement-physics` for changes to grip or stopping distance before applying visual cues.
4. **[04 Dust trail](effects.md#04-dust-trail)** On dusty ground, emit every 0.19 W traveled. Interpolate the deformed rear contact at the emission time. Leave puffs in world space. Lift and fade fines over 0.44 s and drop grains on a 0.22 s arc. Brake dust shares this emitter. Stop new emission in the air or at rest.
5. **[06 Foreground motion](world.md#06-foreground-motion)** Scroll the near rail at twice the camera-relative ground displacement. Include brake follow and recovery once. Keep the rail below the contact line. For physical perspective, use actual near geometry.
6. **[02 Motion blur](effects.md#02-motion-blur)** Draw a fading smear up to `0.72 * W * u` from the deformed rear edge at the current body height. Then draw the sharp body. If existing blur already reads, avoid a second trail.

**Adapt** Use a sprite pivot and world-space particles in 2D. In side-on 3D use a visual bone or mesh, an independent antenna and a contact emitter. For a rigid hull use suspension motion in place of scaling. In a fixed shot, let the actor pass the props. Reverse the trail with travel and leave old dust in place.

**Verify** At half speed and peak positive acceleration the example gives about 1.33 W × 0.855 H. At the same speed under peak braking it gives 0.88 W × 1.095 H. Pause both. Hide blur to verify the dark core still changes shape. Disable stretch to check that the original silhouette returns under the same blur. Check the roof joint, bottom pivot and world-space stop. The camera may move the mark and actor together. For reduced motion, remove camera drift, extra parallax and smear first.

## Combined 3D

**Read** The cube appears smaller and shifts vertically. The road leans with the turn and a smaller, quicker vibration sits on that movement. Posts soften near the edges and thin lines fan outward. See [panel 21 evidence](study.md#combined-3d-evidence). Test lens change and camera lag separately because either can shrink the subject.

**Build** Read the current horizontal field of view F and the positive base chase distance B each frame. Store only the offsets. Respect camera collision, aim, player comfort and existing limits.

1. **[10 Dynamic FOV](camera.md#10-dynamic-fov)** Keep the rig fixed for the first test. Set `lensOffset = follow(lensOffset, 9 degrees * u, 0.09)` and use `F + lensOffset`. For a vertical-FOV API use `vertical = 2 * atan(tan(horizontal/2) / aspect)` with consistent angle units.
2. **[11 Camera lag](camera.md#11-camera-lag)** Test with the lens locked, then combine. Set `gap = follow(gap, 0.20 * B * u, 0.12)`. Move the chase eye back by the bounded gap along its boom. Resolve obstruction before rendering. The gap persists during cruise and closes on braking. Restore zero when the residual is negligible.
3. **[15 Camera banking](camera.md#15-camera-banking)** Derive signed turn rate from the travel heading, excluding camera shake. Smooth it, normalize by a reference turn rate and clamp to ±1. Multiply by u and a 4.5° limit. Roll the full view into the bend and level it on exit. Check handedness. On an authored track use its signed curvature to drive the same envelope.
4. **[14 Dynamic camera shake](camera.md#14-dynamic-camera-shake)** Add a small independent vibration to the view, after the follow calculation. Start at 1% of view height per axis times `u² * comfort`. The sample uses different horizontal and vertical frequencies of 5.25 and 6.5 Hz. Preserve aim and draw the interface after this pass. Disable vibration on a cut or under reduced motion.
5. **[16 Peripheral blur](effects.md#16-peripheral-blur)** Mask moving scenery by distance from the center. Start at 30% of the half-width and reach full strength at 70%. Scale by u and local screen motion. Sample along the post’s projected path. Protect the player, road targets and interface. Without a shader, blend a few fading copies of nearby posts along the same path.
6. **[13 Radial streaks](effects.md#13-radial-streaks)** Project the travel direction into the current view. Draw thin tapered strokes away from that point in the outer half of the frame. Grow length with speed up to 16% of the shorter side. Keep the central steering area clear. Fade out if forward travel stops or the projection is invalid.

**Adapt** For a locked camera keep the allowed edge cues only. In an orthographic chase view, widen the visible span by `tan((F + offset)/2) / tan(F/2)` using a chosen reference angle if zoom is allowed. Follow with a bounded screen offset. This preserves framing changes but cannot create perspective parallax. In a flat side view use Combined 2D unless the request explicitly calls for a chase effect.

**Verify** With only the lens active, near and distant features should resize together. With only lag active, check the camera-to-player gap. Freeze the bank and look for fast residual vibration. Freeze vibration and check that the road and cube roll together through the turn. During a turn the next lane marker and player must stay sharp. At rest compare against the untreated view. In reduced-motion mode keep the preferred camera pose and lens, remove streaks and blur, and use existing track markers.

## Review

Replay the baseline, each isolated cue and the combination. Test at 30 and 60 fps where possible. Inspect one launch, one braking event and a cancellation. Report the active layers, omissions, measured position or timing differences and any untested engine behavior. A stronger sense of speed is a viewer judgment.
