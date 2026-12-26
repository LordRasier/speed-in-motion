# Projection and camera motion

Read the matching entry. All tuning values are starting points. Use seconds for time and treat u as speed normalized between chosen onset and full strength.

## 09 Low camera

**Read** The near surface occupies more of the image and little of the top of the subject is visible. Compare the roof and near markings both at speed and at rest. The viewpoint may lower only during a burst.

**Drive** Choose a target eye height above the local ground. Ease toward it while retaining forward visibility. Compare with the same lens. Skip the height change in locked shots. Avoid reactions to tiny surface bumps. A higher viewpoint can reveal more ground texture.

**2D** In side view give near ground details more screen space and faster parallax. For a drawn perspective road lower the eye height in the ground projection. A flat camera translation alone only reframes the scene.

**3D** In a perspective chase rig, lower the camera pivot and retarget a point ahead. Hold the lens fixed for the comparison. Sweep the rig against crests and barriers to prevent clipping.

**Tune** Compare normal height with 75% of that height. Record when the first obstacle becomes visible. A higher view can win on a textured track.

**Verify** Test a crest, a tight bend and a low obstacle. Reject the lower view if it hides the first usable steering cue, even when it looks dramatic.

## 10 Dynamic FOV

**Read** Framing widens on a burst, then returns to the previous view. Compare apparent size and center position separately. A smaller subject alone cannot distinguish a lens change from increased camera distance.

**Drive** Read the user's current base lens. Drive `targetAngle = baseAngle + maxDelta*u` on one specified axis and damp the offset in seconds. Suspend it during precise aiming or a lens override. For an orthographic camera, vary visible span instead. Restore the base on exit.

**2D** In an orthographic view, increase the visible world span slightly or scale the playfield about a stable anchor. This mimics the framing change but cannot add perspective depth. Keep the HUD separate.

**3D** Use one consistent field-of-view axis. Add a bounded speed offset to the preferred lens setting. Respect aim, cutscenes and user limits. Avoid compensating with a camera move during calibration.

**Tune** Try +5° on a 60° vertical lens. For a similar change in framing, multiply the orthographic span by tan(32.5°)/tan(30°), about 1.10.

**Verify** Freeze the camera pose and replay the burst. Check aiming, edge distortion and the exact return to the user’s baseline at rest.

## 11 Camera lag

**Read** The subject pulls away and the camera catches up after it changes speed. Look for a changing frame position as well as apparent size.

**Drive** Filter the follow target with a half-life and cap the world or screen gap. Resolve obstacles and map bounds with the existing camera system. Remember the corrected pose. For a scripted catch-up at sustained speed, animate a decaying offset behind the base rig, since a pure follow filter retains a steady gap.

**2D** Filter the follow anchor along the main travel axis. Leave enough space ahead for obstacles. A bounded dead zone can keep small movements from dragging the view back and forth.

**3D** Filter the desired boom position after the target moves. Resolve collision before displaying the camera. Keep aim responsive and reset the filter on a teleport or abrupt camera cut.

**Tune** For half-life h in seconds, move a fraction `1 - 2^(-dt/h)` of the remaining gap per update. Try h = 0.08 s. Test a gap smaller than the cap.

**Verify** Step the target to a fixed point. One half-life later the gap should halve. Compare 30 and 120 fps, then test an immediate reversal.

## 14 Dynamic camera shake

**Read** The world and subject vibrate together. Track rapid translation separately from slower roll over the same turn. Check if the stimulus is rough ground, high speed or a single impulse. A buzz in one attachment belongs to secondary motion.

**Drive** Sample continuous zero-centered noise at elapsed time times a frequency. Use `offset = noise * peak * u² * roughness * comfort` for travel. Give separate impacts their own decaying envelope. Sum only within the allowed amplitude. As the amplitude approaches zero, restore the exact base pose.

**2D** Offset a world layer or the camera in screen units. Hold the HUD still. Reserve a small border beyond the viewport so motion never exposes the edge of the scene.

**3D** Use small rotations on a child camera, or a collision-safe translation. Sample separate noise channels for each axis. Keep authoritative aim and the displayed impact point aligned.

**Tune** Try amplitude = 0.001 × viewport height × speed fraction squared. That is about 1 px at 1080p. Use smooth noise and make zero a supported setting.

**Verify** Record on a smooth surface, rough surface and at rest. The effect should settle without drift. Disable it and verify identical movement and hit results.

## 15 Camera banking

**Read** The horizon tips through a bend and levels on exit. If only the vehicle tips, animate its visual pivot instead.

**Drive** Use the signed turn rate about local up, filtered and gated by travel speed. Try `rollTarget = clamp(gain*turnRate, -limit, limit)*u`. Check sign and angle units. Blend from the neutral roll without doubling existing track bank. Return to neutral at rest.

**2D** Use a subtle rotation of the world layer around the subject. In a platformer, lean the sprite or background instead if a tilted horizon would make landing points hard to judge.

**3D** Apply roll around the viewing axis after aiming the camera. Use the route’s up vector as the neutral reference. Account for any roll already inherited from the vehicle or track.

**Tune** Start with a maximum of 2° and a return half-life of 0.12 s. Check the sign visually. View and world rotations appear opposite on screen.

**Verify** Drive left, right and straight. Confirm a smooth return to level and a stable image with roll disabled. On fixed views, verify that only the subject leans.
