# 01B Impact Absorption


**Read** The shell compresses on landing while the foot trajectory and support remain unchanged. This companion to 01 Stretch was originally Movement Physics 34. Use `movement-physics` 35 for an actual rebound or 36 for a delay before control returns.

**Drive** Trigger once on the transition to supported. Measure the incoming normal speed relative to the support before collision resolution. Map that speed to a bounded amplitude. Measure elapsed time t since touchdown in seconds. Set the visual height ratio to `1 − amplitude × sin(π × clamp(t / 0.42, 0, 1)) × exp(−1.8 × t)`. Reset to one after recovery.

**2D** Use a visual child with a bottom-center pivot. Shorten along the contact normal and widen slightly around the planted foot. Do not scale the collider.

**3D** Align a visual pivot with the support frame. For approximate constant volume, use a lateral scale of `1 / sqrt(heightRatio)` on both planar axes. Keep root motion independent of the squash. The side-view example widens only the visible axis.

**Tune** The paired example uses an amplitude of 0.38 for a 3.2 H drop. Start lower for subtle impacts. Disable deformation for a rigid shell or reduced-motion setting.

**Verify** Compare foot positions, collider extents and control recovery with the effect toggled. Both lanes land on frame 37 at 30 fps. The lower shell compresses near frame 42 and recovers by frame 50.


For a moving or rotating support, project relative velocity at the actual contact onto the outward normal. Use only positive approach speed. Equal normal velocities produce no pulse. Trigger once per landing, reset on cut, interruption or disable and never add rebound. Leave an existing landing effect in charge or replace its visual contribution once.
