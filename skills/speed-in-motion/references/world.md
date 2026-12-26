# Scene layout and relative movement

Read the matching entry. All tuning values are starting points. Use seconds for time and treat u as speed normalized between chosen onset and full strength.

## 06 Foreground motion

**Read** A close layer crosses the screen much faster than the ground while the tracked subject barely moves.

**Drive** Use camera-relative translation once. In a scrolling view use `nearDelta = groundScreenDelta * k` with k > 1. For a fixed viewpoint in a static world, let the actor pass fixed objects. A dash alone should not make a stationary background move.

**2D** Move a repeating foreground layer opposite the camera displacement. Make it faster than the ground. If the scene scrolls under a fixed camera, use the scroll distance once.

**3D** In perspective, place occasional posts, rails or foliage beside the route. Let projection produce the speed difference. Under orthographic projection, animate separate layers explicitly.

**Tune** Test a foreground multiplier of 1.5 against a ground multiplier of 1.0. With a 20 px scroll, the near layer travels 30 px.

**Verify** Reverse direction, then stop. Layer motion must reverse and stop too. Check for seams and frames that hide the next hazard.

## 12 Progressive spacing

**Read** Repeated track or roadside marks pass more often. Perspective foreshortening by itself does not prove a change in placement.

**Drive** Place marks along route distance a. Choose `gap(a) = lerp(initialGap, finalGap, progress)` with positive decreasing gaps. Step by that gap for each mark. Keep the pattern fixed in world space. The crossing interval is gap divided by speed for locally constant speed.

**2D** Place posts or stripes at decreasing intervals on the scrolling layer. Measure crossings at one fixed reference line. For a looping track, hide the return to the initial interval.

**3D** Place pairs of decals or thin meshes by distance along the path. Keep them attached to the ground. Use arc length around curves so uneven control points do not create false beats.

**Tune** At 10 units/s, gaps of 8, 6 and 4 units yield 0.8, 0.6 and 0.4 s between crossings. Compare with equal gaps at the same speed.

**Verify** Log intervals at constant speed. A receding perspective view can crowd distant marks while the beat stays even. Avoid dense flicker.

## 17 Environmental compression

**Read** Near structures close in briefly and then open out while the subject keeps nearly the same size. Confirm that camera collision did not force a zoom.

**Drive** Use route progress to place a gradual entrance, a short tight section and a release. Interpolate the visible half-width between open and tight values. Respect collision volumes and existing clearances. Keep geometry fixed while the actor passes.

**2D** In a top-down view, bring verge details inward. In side view, frame the route with foreground beams or a lower canopy. Use distinct artwork for decorative and solid boundaries.

**3D** Build a transition from an open space to close walls or columns, then release it. Check the camera collision volume separately so an automatic push-in does not become the real effect.

**Tune** Try reducing the visible gap by 20% over several body lengths. Keep the traversable path fixed for a visual-only comparison.

**Verify** Replay the same route in both layouts. Check that obstacles remain visible, the camera stays clear and the player can tell which surfaces are solid.

## 18 Relative velocity

**Read** A second moving subject establishes whether the hero is gaining or falling behind. Ignore apparent size differences from unequal depth.

**Drive** On a shared straight use `gainRate = dot(heroVelocity - referenceVelocity, forward)`. A positive value grows the hero's lead. On bends compare distance along the same route. Let world transforms produce the visible pass and account for camera motion once.

**2D** Advance two runners along a shared track coordinate, then subtract camera travel once. Offset their lanes so the silhouettes stay separate as one passes the other.

**3D** Measure progress along the route or project both velocities onto a common tangent. Avoid using apparent size alone. Nearer objects can move faster on screen at equal world speed.

**Tune** At 12 and 9 units/s along one straight, the lead grows by 3 units each second. Start with equal speeds as a control.

**Verify** Pan the camera while the pair travels together. A steady world gap should remain steady in the log. Swap which runner leads and confirm the cue reverses.

## 19 Oncoming traffic

**Read** An approaching object expands rapidly and passes off-axis. Side clearance distinguishes a near miss from a collision.

**Drive** For a straight route, use a positive longitudinal gap and `closing = dot(heroVelocity - otherVelocity, forward)`. When closing is positive, `timeToPass = gap / closing`. With diverging paths or nonpositive closing, skip that prediction. Test lateral separation and body extents independently.

**2D** In side view, move an opposing silhouette in a separate lane. For drawn perspective, increase size with inverse depth, position it off-axis and retire it before depth reaches zero.

**3D** Use a second path with known separation. Let perspective produce the expansion. Sweep movement between steps for interactive traffic. Keep decorative traffic out of the playable lane.

**Tune** At 12 and 8 units/s in opposite directions, a 30-unit longitudinal gap closes in 1.5 s. This predicts equal depth on straight parallel lanes.

**Verify** Compare a pass and a potential collision. Players should be able to tell which needs input in time to act. Check the fastest approach at the lowest frame rate.
