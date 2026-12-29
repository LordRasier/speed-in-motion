# Fixed-camera dash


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
