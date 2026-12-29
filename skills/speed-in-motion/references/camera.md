# Projection and camera motion

Use seconds and u in [0,1] from onset to full speed. Settings are examples. Read the live base every frame, supply one offset per channel and let the existing rig arbitrate aim, collision, limits and comfort.

## 09 Low camera

At speed compare roof visibility and near marks. Ease eye height relative to local ground. Ignore tiny bumps. Keep lens fixed and skip locked shots.

**2D** Give near terrain more space and parallax or lower the eye in a drawn perspective road. Translating a flat view just reframes it. **3D** Lower the chase pivot and retarget ahead. Sweep against crests and barriers.

**Check** Compare 100% and 75% height over a crest, tight bend and low obstacle. A higher view may reveal more texture. Reject any delay in the first steering cue.

## 10 Dynamic FOV

Track apparent size and center separately. Compare distance and lens in isolation. Damp a bounded angle offset in seconds toward `maxDelta*u`. Restore the current preferred lens on exit, precision aim, cutscene or override.

**2D** Scale around a stable anchor or widen orthographic span. Keep HUD independent. This adds no perspective depth. **3D** Specify the angle axis. Add the permitted offset to the live base with pose fixed during calibration.

**Check** Try +5° on a 60° vertical lens or multiply orthographic span by tan(32.5°)/tan(30°) ≈ 1.10. Replay and check aim, edge distortion and exact restoration.

## 11 Camera lag

Look for displacement as well as size changes. Filter the follow target by `1 - 2^(-dt/h)` each update, cap the gap and retain the pose corrected for obstacles and bounds. A steady velocity leaves a steady gap. For catch-up at cruise use a decaying scripted offset.

**2D** Filter along travel, retain warning distance and consider a bounded dead zone. **3D** Filter the desired boom after movement, resolve collision before display and preserve direct aim. Reset on cuts and teleports.

**Check** Step within the cap. At h = 0.08 s the gap should halve in 80 ms. Compare 30 and 120 fps and reverse abruptly.

## 14 Dynamic camera shake

Separate fast shared vibration from slow banking and isolated attachment motion. Distinguish terrain, speed and impact. Use continuous zero-mean noise at elapsed seconds × frequency per axis. Apply `noise * peak * u² * roughness * comfort` plus separately decaying impacts within the total limit. Restore the exact base at zero.

**2D** Offset the world or camera in screen units with border overscan and stationary HUD. **3D** Rotate a child slightly or translate within clearance. Keep the displayed impact aligned with authoritative aim.

**Check** Try peak = 0.001 viewport heights (about 1 px at 1080p) and support zero. Compare smooth, rough and rest. Check drift and identical movement and hits when disabled.

## 15 Camera banking

If only the subject tilts, lean its pivot. For horizon roll filter signed turn rate about local up and use `clamp(gain*turnRate, -limit, limit)*u`. Confirm angle units.

**2D** Rotate the world slightly around the subject. Prefer sprite or background lean where landing readability suffers. **3D** Roll about the view axis after aim. Use route up and subtract bank already inherited from vehicle or track.

**Check** Start with 2° maximum and 0.12 s return half-life. Test left, right, straight and rest. View and world rotate oppositely. Verify level recovery, zero roll when disabled and only subject lean on locked views.
