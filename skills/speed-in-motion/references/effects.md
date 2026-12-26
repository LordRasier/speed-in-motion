# Visible trails and scene response

Read the matching entry. All tuning values are starting points. Use seconds for time and treat u as speed normalized between chosen onset and full strength.

## 02 Motion blur

**Read** Edges soften along the path. A long soft tail behind a tracked hero is often an authored effect because the hero barely moves across the image.

**Drive** Use `trailPx = min(maxPx, length(screenVelocity) * exposureSeconds)`. Sample backward along travel. For a stylized tracked subject, project a ground-relative travel vector through a single camera pose. Do not reapply camera motion. Set length to zero at rest and discard old samples on cuts.

**2D** Draw a few fading copies behind the current sprite, normalized so the result stays light. Keep a sharp leading edge. When shaders are unavailable, use a short hand-drawn smear.

**3D** Sample along per-pixel motion vectors with depth rejection. Include moving-object transforms. If tracking keeps the hero centered, add a masked local streak only where intentional. If vectors are unavailable, fade two or three material cards along the projected path.

**Tune** At 600 px/s and 0.01 s exposure, the smear spans 6 px. Start there and cap it below a quarter of the hero width.

**Verify** Track the actor and pan past a stationary one. Check where blur should come from in each shot. Clear history on cuts.

## 04 Dust trail

**Read** Fresh material appears at the surface. Fine haze hangs while heavy flecks drop. Use a wake for objects visible before contact.

**Drive** On suitable ground, accumulate tangential travel relative to the surface. For spacing D > 0, emit `floor((carry + distance)/D)` puffs at successive crossings, retaining the remainder. Stop on takeoff, clear the segment on landing and let the old cloud dissipate. Cap particles per update.

**2D** Place puffs along the segment between consecutive ground contacts. Leave them in world space as the sprite moves on. Fade and expand the fine layer. Give grit short falling arcs.

**3D** Sample the contact point, normal and surface type. Emit lifted particles with drag and a smaller ballistic layer. Use ground-aligned sprites or soft billboards if available. For a fixed emitter on a scrolling track, use the relative travel of the ground.

**Tune** Start with one puff per 0.4 body widths. Carry fractional distance forward. Try 0.45 s for haze and 0.16 s for grit.

**Verify** Drive the same distance at two frame rates. Puff counts should agree within one. No dust should follow the actor into the air.

## 07 Object wake

**Read** Leaves, water, grass or loose objects exist ahead of the actor and move after it passes. Separate the moving prop from newly emitted particles.

**Drive** Sweep from the previous position to the current position. Trigger once per pass for props within radius R. Weight the impulse by proximity and relative speed. Use the surface normal if the outward vector vanishes. Rearm when outside the zone and restore anchored props with damping.

**2D** In side view, lift a leaf and add a small spin. From above, push it away from the path. If the prop is decorative, play a short arc from its original position.

**3D** Query a swept capsule. Give decorative props a small rise, outward push and spin. For gameplay objects animate a visual proxy unless physical interaction is requested. For grass or water, displace vertices or a ripple field and let them recover.

**Tune** Try a radius R of one body width. Weight response by max(0, 1 - d/R)², where d is distance to the swept path.

**Verify** Cross the same leaf slowly, then in one large step. Both passes should register once. An object just outside the radius stays still.

## 13 Radial streaks

**Read** Thin lines lengthen at the perimeter while the center stays clear. Their direction suggests travel even against a plain background.

**Drive** Project travel to find the focus for forward travel. Lengthen tapered strokes with speed or boost phase. Multiply opacity by a soft perimeter mask and a comfort setting. Protect the subject, critical targets and HUD. Fade to zero when travel stops, the focus becomes undefined or the event ends.

**2D** Draw tapered lines on a layer below the interface. Recycle positions with staggered lifetimes. In a side-scroller, trail the sprite on the opposite side of its travel direction.

**3D** Project a point ahead onto the screen to locate the focus. Grow the streaks toward the edges. Fade them when the point moves behind the camera or tracking loses a stable direction.

**Tune** Start with the central 40% of the image width clear. Increase length before adding more lines. Keep the fade independent of display resolution.

**Verify** Turn sharply, reverse, then stop. Streaks should support the new path without sweeping through the aiming area or lingering after the burst.

## 16 Peripheral blur

**Read** Side scenery softens at speed while the actor and decision area stay sharp. Distinguish this selective treatment from a full-frame blur.

**Drive** Use `mask = smoothstep(inner, outer, edgeDistance) * (1 - protectedMask)` where edgeDistance grows from 0 at center to 1 at the edge. Multiply by the scenery's screen motion and comfort strength. Filter only the selected pixels. Restore sharpness as motion falls.

**2D** Split the layers. Draw scenery through a soft edge mask or substitute tapered copies of passing props. Draw the hero and any object the player must react to sharply on top.

**3D** Sample along scene motion vectors. Reject samples across depth jumps. Use a subject mask in addition to a screen radius, especially with an off-center camera. If post-processing is unavailable, use soft variants on peripheral props.

**Tune** Try a ramp that begins 60% of the way from center to edge. Limit sample length. Compare this pass alone with the global blur turned off.

**Verify** Move a hazard from the far edge toward the center. If its first readable moment comes later than in the clean image, reduce the mask or exclude it.
