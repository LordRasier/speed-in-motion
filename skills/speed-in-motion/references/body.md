# Body motion and braking

Read the matching entry. All tuning values are starting points. Use seconds for time and treat u as speed normalized between chosen onset and full strength.

## 01 Stretch

**Read** A flexible body elongates along travel, compresses on the other axes and briefly recoils on a stop. Check its solid core at more than one acceleration. A soft tail alone is ambiguous. For rigid props, transfer the accent to a suspension or flexible part.

**Drive** Choose the ground tangent or launch direction. Use a short launch envelope E and a separate braking envelope B in [0,1]. Start with `s = clamp(1 + 0.20*E - 0.13*B, 0.8, 1.25)`. Return to 1. For sustained deformation, replace E with a limited speed fraction. Apply relative to authored scale.

**2D** Anchor the sprite at the contact point. Align one axis to the path. Scale along it by s and across it by 1/s to preserve area. A rigid vehicle can use suspension travel instead.

**3D** Deform a render-only mesh or bone in the direction of travel. To preserve volume, multiply both cross axes by 1/sqrt(s). Pin the feet or tire contact patches. A body without a deformable rig can use a small, grounded tilt of a separate visual pivot.

**Tune** Try s = 1.20 for launch, then settle over 0.12 s. For a stop, try 0.87. Treat these as separate pulses.

**Verify** Pause at the most distorted pose. The contact point and collision shape should still match the intended path.

## 01B Impact Absorption

**Read** The shell compresses on landing while the foot trajectory and support remain unchanged. This companion to 01 Stretch was originally Movement Physics 34. Use `movement-physics` 35 for an actual rebound or 36 for a delay before control returns.

**Drive** Trigger once on the transition to supported. Measure the incoming normal speed relative to the support before collision resolution. Map that speed to a bounded amplitude. Measure elapsed time t since touchdown in seconds. Set the visual height ratio to `1 − amplitude × sin(π × clamp(t / 0.42, 0, 1)) × exp(−1.8 × t)`. Reset to one after recovery.

**2D** Use a visual child with a bottom-center pivot. Shorten along the contact normal and widen slightly around the planted foot. Do not scale the collider.

**3D** Align a visual pivot with the support frame. For approximate constant volume, use a lateral scale of `1 / sqrt(heightRatio)` on both planar axes. Keep root motion independent of the squash. The side-view example widens only the visible axis.

**Tune** The paired example uses an amplitude of 0.38 for a 3.2 H drop. Start lower for subtle impacts. Disable deformation for a rigid shell or reduced-motion setting.

**Verify** Compare foot positions, collider extents and control recovery with the effect toggled. Both lanes land on frame 37 at 30 fps. The lower shell compresses near frame 42 and recovers by frame 50.

## 03 Secondary motion

**Read** Watch for successive peaks at the base and tip. A bend that persists at constant speed may include drag. A brief forward overshoot on braking suggests inertia.

**Drive** Feed a bounded bend target with opposing acceleration and optional airflow. For a spring use `x'' = w²*(target-x) - 2*z*w*x'`, with `w = 2*pi*frequencyHz` and damping ratio z. Use a stable spring solver or small fixed substeps. At rest, ease the target to neutral. Reset tip velocity on cuts.

**2D** Pin the root to the sprite. Move the tip toward a target angle and draw a curve through a lagging midpoint. With keyframes, use a trailing pose, a small overshoot and a settle.

**3D** Simulate the tip in a consistent space, then rotate a short bone chain toward it. Preserve link lengths, cap the bend and keep the tip outside the body. If the rig has no simulation, key the delayed tip in local space.

**Tune** Try a 3 Hz spring with damping ratio 0.65. Increase damping toward 1 to reduce oscillation. Tune the drag bias separately from inertial overshoot.

**Verify** Brake, reverse, then teleport. The tip should cross the resting line on the brake, reverse naturally and reset on the cut.

## 05 Rotational smearing

**Read** The hub stays centered, the rim retains its outline and the spokes spread into arcs. A spinning wheel can have zero forward speed.

**Drive** Use unwrapped axle rotation or angular velocity. The signed angle over a short exposure is `omega * exposureSeconds` in radians. Blend angular samples back toward the current angle. Switch to a smooth disc as the arc approaches one spoke spacing, then restore the spokes as spin falls.

**2D** Separate rim, spokes and hub. Blend rotated copies of the spoke layer around its actual pivot, or crossfade to an illustrated fan. Keep the circular mask fixed.

**3D** Rotate samples in the local wheel plane before projection. Use a spoke material or a preblurred disc at high spin. Preserve the rim, brake hardware and occlusion.

**Tune** At 20 rad/s over 0.01 s, the arc is 0.2 rad, about 11.5°. Use axle speed even if the wheel is spinning in place.

**Verify** Spin in place, then lock the wheel while the vehicle slides. The smear should follow rotation alone. Inspect low frame rates for false reverse spin.

## 08 Momentum & skidding

**Read** Compare the contact point with a ground mark before inferring slip. Separate visible inertia from changes to ground-relative motion. The controller owns acceleration, friction, lateral drift and stopping distance.

**Drive** Read contact state, tangential slip and deceleration relative to the support. Scale a visual pulse by entry speed and fade it with remaining slip. For a requested mechanical change, use `movement-physics` 01 Ground Acceleration, 02 Ground Friction, 03 Active Braking, 04 Lateral Drift or 37 Landing Brake first. Sample the resulting trajectory once.

**2D** Lean a visual child and leave dust or marks at measured contacts. A tracking camera can let the pilot lead briefly before recentering. Keep a fixed camera fixed. Never offset the collider or extend the stopping path for the trail.

**3D** For wheels, compare signed ground speed with rolling speed using radius times angular velocity. For a character, use tangential foot slip relative to support. Drive visual lean and contact marks from that signal. For a moving platform, keep marks in its local frame.

**Tune** Fit the pulse to the measured braking interval. Increase trail contrast or lean before increasing camera lag. Cut emission when contact ends.

**Verify** Replay with and without effects. Compare velocity, lateral offset, stopping distance and contact ticks. Require the same results on a straight, in a turn and against an obstacle. Check airborne frames for stray ground marks.
