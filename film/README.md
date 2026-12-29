# Switchback

The nine-second tracking shot and the 22 four-second studies use the [same source mesh](player.json) and [facial rig](pilot.cjs). The 13 pieces were exported from 28_PlayerArt in Camera Techniques. Check front, three-quarter, side and rear views in the [turnaround](../media/player-reference.png). The runtime skill contains no renderer or mesh dependency.

## The shot

| Seconds | Frame at 60 fps¹ | Action |
| ---: | ---: | --- |
| 0.00 | 0 | A smile, a glance down the causeway and a turn on the start stripe. |
| 1.10 | 66 | The pilot launches. The camera pulls back and the view widens. |
| 2.30 | 138 | At 96 km/h the frame banks with the road. White strokes and blur stay near the edges. |
| 3.90 | 234 | A one-second ballistic arc starts after a brief windup. |
| 4.40 | 264 | The pilot collects the gold relay 2.05 m above the road. |
| 4.90 | 294 | The contact point lands. The shell compresses and dust expands from the deck. |
| 6.50 | 390 | Braking begins. The pilot turns toward the viewer as the camera closes the gap. |
| 7.70 | 462 | The motion stops on the next checker stripe, 144 m from the start. |
| 8.47 | 508 | Look for the wink. The last pose returns to the opening stance. |

¹ Frames are zero-based. The encoded shot ends at frame 539. The starting frame supplies the loop boundary.

The road follows the [distance integral](motion.cjs) through a sampled arc-length curve. The jump, traffic and collection are scripted. The softened edges use five scaled samples around the projected vanishing point. This approximates radial motion on the causeway. A production renderer with access to per-pixel velocities can use the [motion vector approach](../skills/speed-in-motion/references/effects.md#02-motion-blur).

## Comparisons

The paired films share each time sample, course, foot path and acting. Only the right view enables the selected effects. Speed and distance appear above the image. The separate 01B study reports the height ratio from a fixed 3.2 m drop. Contact occurs at 1.20 s. The shell reaches about 73% height and returns to 100% by 1.62 s.

The side view uses a delayed gaze and body lean for secondary motion, preserving the unmodified silhouette. The old Blender study uses an antenna to illustrate the same principle. For cue 05 the spokes rotate through a trailing arc inside a fixed rim. Cues 12 and 17–19 use a straight 48 km/h pass. The others reach 96 km/h on the shared four-second ramp.

## Rebuild from the repository root

Use the locked Node dependencies, Node 24, Chrome, Python 3.11+ and FFmpeg with libx264. The checks run on local assets. Rendering commands replace their own generated media. The visual check compares each enabled cue with a frame sampled at the identical time with effects off.

```sh
npm ci
node film/test.cjs
node film/reference.cjs
node film/check.cjs
node film/render.cjs run run
node film/render.cjs pairs side chase impact
node film/render.cjs single 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19
python film/previews.py
python film/verify.py
```

The MP4 files run at 60 fps. The README uses lighter GIFs at 15 fps for Switchback and 20 fps for the studies, with the same running times. Open the MP4 to judge fine vibration, exposure and contact timing.
