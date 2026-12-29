# Scene layout and relative movement

Keep authored layout fixed during each pass. Values are examples.

## 06 Foreground motion

The near layer crosses faster than ground around a tracked subject. Use `nearDelta = groundScreenDelta * k`, k > 1, including camera displacement once. A static world under a fixed camera stays put during a dash.

**2D** Repeat a layer against camera travel or scale the existing scroll once. **3D** Use actual perspective on occasional posts, rails or foliage. In orthographic views animate layers separately.

**Check** k = 1.5 gives 30 px for 20 px of ground travel. Reverse and stop. Check seams, direction, settling and hazard visibility.

## 12 Progressive spacing

Faster crossings may come from acceleration. Along route distance a, step each marker by a positive decreasing `gap(a) = lerp(initialGap, finalGap, progress)`. At locally constant speed, interval = gap / speed.

**2D** Place stripes or posts on the scrolling layer. Measure at one line and conceal any loop reset. **3D** Place ground-fixed pairs of decals or thin meshes by arc length around curves, independent of control point density.

**Check** At 10 units/s, gaps of 8, 6 and 4 give 0.8, 0.6 and 0.4 s. Compare equal gaps. Perspective alone can crowd distant marks without changing the beat. Avoid flicker.

## 17 Environmental compression

Near structures close and release around a subject of nearly constant size. Interpolate visible half-width by route progress through a gradual entrance, short squeeze and release. Keep playable clearances and collision fixed.

**2D** Bring verges inward from above or lower a canopy or frame with beams from the side. Distinguish decorative and solid edges. **3D** Approach walls or columns from open space. Check camera collision separately to exclude an automatic push-in.

**Check** Try 20% narrowing over several body lengths. Compare the same path in both layouts for obstacle visibility, readable solids and camera clearance.

## 18 Relative velocity

Measure gaining and falling behind with `gainRate = dot(heroVelocity - referenceVelocity, forward)`. Positive values grow the lead. Use distance along a common route on bends.

**2D** Separate lanes visually. Advance both runners on one track coordinate and subtract camera travel once. **3D** Compare path progress or project velocities onto one tangent. Let transforms produce the pass. Near objects can look faster at equal speed.

**Check** Begin at equal speeds and pan with a constant world gap. At 12 vs 9 units/s the lead grows by 3 per second. Swap leaders and verify reversal.

## 19 Oncoming traffic

Look for rapid off-axis expansion. For a positive longitudinal gap on straight parallel lanes, `closing = dot(heroVelocity - otherVelocity, forward)`. Predict equal depth at `gap / closing` only for positive closing and compatible paths. Check lateral separation and body extents independently.

**2D** Use an opposing lane. In drawn perspective scale by inverse depth, offset laterally and retire before depth reaches zero. **3D** Give traffic a separate path of known clearance. Let perspective expand it. Sweep interactive movement and keep decoration out of play.

**Check** With opposing speeds 12 and 8 units/s, 30 units close in 1.5 s. Compare a near miss and collision risk at maximum speed and minimum frame rate. Confirm enough time to steer.
