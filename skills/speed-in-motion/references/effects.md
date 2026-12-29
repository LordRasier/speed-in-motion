# Visible trails and scene response

Use seconds and u from 0 at onset to 1 at full speed. All values are starting points.

## 02 Motion blur

Distinguish exposure softness from an authored tail on a tracked subject. Sample backward by `min(maxPx, length(screenVelocity) * exposureSeconds)`. For a tracked hero, project ground-relative travel through one camera pose. Avoid reapplying camera motion. Zero at rest and discard history on cuts.

**2D** Normalize fading copies behind a sharp lead edge or draw a short smear. **3D** Sample per-pixel vectors including object motion. Reject depth jumps. Mask intentional local streaks when tracking. Without vectors, fade two or three material cards along the projected path.

**Check** 600 px/s × 0.01 s gives 6 px. Cap below a quarter width initially. Track the actor, then pan past a stationary one. Check the correct source of blur and reset.

## 04 Dust trail

Fresh haze hangs and heavy flecks fall. Pre-existing loose props use 07. On suitable ground accumulate support-relative tangential travel. For D > 0 emit `floor((carry + distance)/D)` at successive crossings, keep the remainder and cap the update. Stop on takeoff. Clear the segment on landing while old dust dissipates.

**2D** Interpolate contacts along the segment. Leave puffs in world space. Expand and fade haze above falling grit. **3D** Sample surface type, normal and contact. Lift soft billboards or ground sprites with drag and add ballistic grains. A stationary emitter uses relative track travel.

**Check** Try spacing 0.4 body widths, 0.45 s haze and 0.16 s grit. Replay equal distances at two rates. Counts agree within one. No airborne emission.

## 07 Object wake

Existing leaves, grass, water or objects react after passage. Sweep the previous-to-current segment. Trigger once per pass within radius R, rearming outside. Weight by relative speed and `max(0, 1 - d/R)²` using distance to the sweep. If outward direction degenerates use the surface normal. Damp anchored props back.

**2D** Lift and spin a leaf from its original position or push outward from above. **3D** Sweep a capsule. Lift, push and spin decorative props. Displace and restore grass vertices or water ripples. Use visual proxies for gameplay objects unless physical interaction is requested.

**Check** Try R = one body width. Pass slowly and in one big step. Expect one response per pass and none just outside R.

## 13 Radial streaks

Thin tapered lines grow near the perimeter with speed or boost phase. Project forward travel to find the focus. Multiply opacity by a soft edge mask and comfort setting. Protect the subject, threats and HUD.

**2D** Stagger and recycle lines below the interface. Trail opposite lateral travel in a side view. **3D** Project a point ahead, fan outward and fade when it goes behind the eye, direction is unstable, travel stops or the event ends.

**Check** Keep the central 40% of width clear. Increase length before count. Use resolution-independent falloff. Turn sharply, reverse and stop. No lingering lines or sweeps through aim.

## 16 Peripheral blur

Keep moving scenery soft near edges and decisions sharp. From radial distance 0 at center to 1 at edge use `smoothstep(inner, outer, edgeDistance) * (1 - protectedMask)` times scenery screen motion and comfort. Restore clarity with falling motion.

**2D** Mask scenery or use tapered prop copies, then draw the sharp hero and hazards. **3D** Sample motion vectors with depth rejection. Protect off-center subjects separately. Substitute soft prop variants without post-processing.

**Check** Start falloff at 60% of center-to-edge distance. Cap sample length. Disable global blur. Move a hazard inward and reduce masking or exclude it if first recognition slips.
