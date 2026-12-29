# Body motion and braking

Use seconds and author-relative visual transforms. Examples are starting points.

## 01 Stretch

Inspect the solid core at several accelerations. A tail can mimic launch stretch. Align the visual axis with the tangent or launch. For launch E and braking B in [0,1], use `s = clamp(1 + 0.20*E - 0.13*B, 0.8, 1.25)`. Substitute bounded speed for E for sustained stretch.

**2D** Pin the sprite at contact and scale by s along travel and 1/s across it. **3D** Scale an art mesh or bone by s along travel and 1/sqrt(s) across both transverse axes. Pin feet or tires. Use grounded tilt or suspension for rigid subjects.

**Check** Try 1.20 settling over 0.12 s and a separate 0.87 stop pulse. Freeze the peak. Verify the contact, path and unscaled collider.

## 01B Impact Absorption

[Landing compression](impact.md) is a companion to Stretch. Use movement-physics 35 for rebound, 36 for control delay.

## 03 Secondary motion

Compare base and tip peak times. Sustained bend suggests drag, overshoot suggests inertia. Drive a bounded target against acceleration plus optional airflow. Integrate `x'' = w²*(target-x) - 2*z*w*x'` with a stable solver or small fixed steps. Set w = 2π times frequency in Hz. Start at 3 Hz, damping ratio z = 0.65. Approach 1 to reduce oscillation. Tune drag separately and ease to neutral.

**2D** Pin the root to the sprite. Bend through a lagging midpoint toward the tip angle or key trail, overshoot and settle. **3D** Track the tip in one space. Rotate a short chain with fixed lengths, capped bend and body clearance or key local tip delay.

**Check** Brake through neutral, reverse, then teleport. Reset tip position and velocity on cuts.

## 05 Rotational smearing

Keep hub and rim sharp. Use unwrapped axle angle or signed angular velocity. Blend spoke samples back over `omega * exposureSeconds` radians. Crossfade to a disc near one spoke interval and restore detail as rotation slows.

**2D** Rotate spoke copies about the true hub under a fixed rim mask or use a drawn fan. **3D** Sample the wheel plane before projection. Use a spoke material or preblurred disc preserving hardware and occlusion.

**Check** 20 rad/s for 0.01 s spans 0.2 rad (11.5°). Spin in place, then slide with wheels locked. Only spin smears. Check false reversal at low rates.

## 08 Momentum & skidding

Track contact against a ground mark. Use grounded support-relative deceleration and tangential slip. Scale the pulse by entry speed and fade with remaining slip. For physical changes run `movement-physics` 01 Ground Acceleration, 02 Ground Friction, 03 Active Braking, 04 Lateral Drift or 37 Landing Brake first, then sample that trajectory once.

**2D** Lean a visual child. Place dust and marks at actual contacts. Allow brief lead and recenter only with tracking. Fit to braking duration and try contrast or lean before camera lag. **3D** Compare signed support-relative speed to wheel radius × angular speed or read foot slip. Lean accordingly. Pin marks in the support's local frame.

**Check** Toggle on straights, turns and against obstacles. Require identical velocity, lateral offset, stopping distance and contact ticks. Stop emission immediately on takeoff.
