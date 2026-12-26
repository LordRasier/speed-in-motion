# Body motion and braking

Read the matching entry. All tuning values are starting points. Use seconds for time and treat u as speed normalized between chosen onset and full strength.

## 01 Stretch

**Read** A flexible body elongates along travel, compresses on the other axes and briefly recoils on a stop. Check its solid core at more than one acceleration. A soft tail alone is ambiguous. For rigid props, transfer the accent to a suspension or flexible part.

**Drive** Choose the ground tangent or launch direction. Use a short launch envelope E and a separate braking envelope B in [0,1]. Start with `s = clamp(1 + 0.20*E - 0.13*B, 0.8, 1.25)`. Return to 1. For sustained deformation, replace E with a limited speed fraction. Apply relative to authored scale.

**2D** Anchor the sprite at the contact point. Align one axis to the path. Scale along it by s and across it by 1/s to preserve area. A rigid vehicle can use suspension travel instead.

**3D** Deform a render-only mesh or bone in the direction of travel. To preserve volume, multiply both cross axes by 1/sqrt(s). Pin the feet or tire contact patches. A body without a deformable rig can use a small, grounded tilt of a separate visual pivot.

**Tune** Try s = 1.20 for launch, then settle over 0.12 s. For a stop, try 0.87. Treat these as separate pulses.

**Verify** Pause at the most distorted pose. The contact point and collision shape should still match the intended path.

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

**Read** Continued travel under braking, contact dust, marks, slipping feet or a leaning body can reveal inertia. Compare the actor with a ground mark before attributing screen drift to physics. Establish whether the actual ground-relative stop distance is meant to change.

**Drive** By default read existing braking and slip. Use a contact-gated pulse from entry speed that fades with remaining slip. Keep all decoration at the actual contact. Only when a physical slide is requested, drive signed ground speed toward zero by at most `b*dt` per step, where b is positive braking acceleration.

**2D** Show the remaining travel on the braking path. Pin marks or dust to world contacts. A tracked camera can briefly let the body move forward in the frame and then recenter. Keep fixed cameras fixed. For an authorized physical slide, use the controller's swept movement and stop at the first obstacle.

**3D** For wheels, compare signed ground speed with rolling speed (radius times angular velocity using a consistent sign). For a character, measure planted foot slip against the ground. Drive marks from slip and contact. Keep forces in the controller and tracks in the presentation layer.

**Tune** For an authorized constant-deceleration slide, `d = v²/(2*b)`. At b = 10 units/s², speeds of 5 and 10 units/s give 1.25 and 5 units. For visual skids, fit the pulse to the actual braking interval.

**Verify** Replay the same input with visuals off. The stop point must match in visual mode. Test walls and steering separately if the slide is physical.
