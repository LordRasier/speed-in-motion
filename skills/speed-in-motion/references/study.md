# How to check the 21 panels

Use this checklist when matching [Daniel Davis’s animated speed study](https://lnkd.in/p/dqAuU93s). Each row describes a visual test. Follow the [combined recipes](combined.md) for the example settings. For unrelated references, repeat the analysis with their own timing and cues.

The reference loop used here contains 240 frames at 20 ms each. Numbers below start at zero. A source panel is its position in the grid. A technique ID is the number in this skill. Keep both labels when describing the study.

| Panel | Technique ID and name | What to check | Useful source frames |
| ---: | --- | --- | --- |
| 01 | 01 Stretch | The silhouette widens, stands taller during braking and returns to rest. Follow the ground contact on the slope. | 80, 100, 120, 145 |
| 02 | 02 Motion blur | The tail shortens as the body slows. Compare the dark center with the faint outer edge. | 80, 96, 110 |
| 03 | 03 Secondary motion | The antenna tip trails, swings past vertical and settles. Measure tip motion relative to the root. | 90, 100, 110 |
| 04 | 04 Dust trail | A cloud appears at the rear contact and dissipates. Distinguish fine haze from heavier flecks. | 90, 104, 120 |
| 05 | 05 Rotational smearing | A sharp rim encloses smeared spokes that resolve into four bars at rest. | 80, 96, 110 |
| 06 | 06 Foreground motion | Near stripes cross the frame faster than the small ground marks. Track both while the hero stays in view. | 10, 12, 14 |
| 07 | 07 Object wake | Loose shapes are visible before the pass. Track one through its lift and spin. | 140, 150, 160 |
| 08 | 08 Momentum & skidding | The cube continues across the image under braking and kicks up dust. Check the moving ground before inferring physical slip. | 70, 87, 102 |
| 09 | Combined 2D | Separate the silhouette, tail, antenna, cloud, near layer and braking motion. | 80, 100, 130, 145, 215 |
| 10 | 09 Low camera | At speed the roof almost vanishes. It becomes visible as the view recovers. Compare the lane edges too. | 0, 80, 110 |
| 11 | 10 Dynamic FOV | The cube changes size while staying at nearly the same vertical position. Check the framing of distant features. | 80, 98, 110 |
| 12 | 11 Camera lag | The cube changes both size and position as the view catches up. Compare against panel 11 at matching times. | 80, 98, 110 |
| 13 | 12 Progressive spacing | Watch pairs of transverse marks arrive. To verify actual spacing, measure pass intervals at known constant speed. | 0, 3, 5 |
| 14 | 13 Radial streaks | Thin peripheral lines lengthen on launch. The center stays readable. | 120, 160, 230 |
| 15 | 14 Dynamic camera shake | Track a road corner and the cube over adjacent frames. Both move rapidly, then settle. | 10, 14, 18, 120 |
| 16 | 15 Camera banking | Cube edges and road tilt together in opposite directions through successive bends. | 0, 25, 75 |
| 17 | 16 Peripheral blur | Moving posts soften toward the perimeter while the hero stays sharp. Compare the same edges at rest. | 90, 100, 120 |
| 18 | 17 Environmental compression | The corridor closes around the route and opens out. Player size remains nearly constant. | 15, 45, 80 |
| 19 | 18 Relative velocity | Compare the gap between two same-direction subjects as one gains ground. Ignore shared camera motion. | 200, 218, 235 |
| 20 | 19 Oncoming traffic | The opposing object expands rapidly and passes beside the hero. Check the time available to steer. | 25, 30, 35 |
| 21 | Combined 3D | Inspect size, vertical drift, slow roll, quick vibration, tapered lines and soft posts separately. | 0–79, 110–130, 150, 220 |

## Combined 2D evidence

To separate deformation from blur, measure contiguous runs through the center of the dark body. Exclude the antenna, dust, ground and near rail. Repeat with multiple brightness thresholds. In the 351 px wide reference tile, approximate dark widths are 39 px at frame 130, 50 px at 145 and 56 px at 215. The corresponding heights are roughly 41, 35 and 32 px. At frame 100 the body narrows to about 36 px and rises to about 44 px. Slope, edge smoothing and the chosen threshold affect the numbers.

From frames 75 to 105 the body center moves from about x = 152 to 276 in panel 09. Panel 08 moves from about 166 to 286 over that interval. This supports a similar braking presentation. A screen track alone cannot establish friction, world speed or extra stopping distance.

## Combined 3D evidence

Compare frames 0–79 while apparent size remains nearly stable. The lower edge of the cube tilts in the same rhythm as panel 16 with a smaller amplitude. Fast vertical movement follows panel 15. In this interval, approximate correlations against those controls are 0.91 for tilt and 0.92 for vertical position. The vertical jitter settles at frames 110–130. These comparisons support including subtle roll and vibration in the reconstruction.

Across the slowdown the dark cube grows from about 33 to 49 px in height and its center moves down. A wider lens plus extra follow distance is one way to reproduce that framing. The source cannot establish the exact lens, camera path or noise settings. The roof stays visible at speed, so keep the low-camera recipe separate unless the target calls for it. Avoid adding traffic, a narrowing corridor or a separate wheel without evidence.

## When checking a new reference

1. Find launch, cruise, braking, rest and any reversal in each panel. Inspect more than one acceleration. Keep each frame’s actual duration.
2. Track the solid subject, attachments, contact point, one ground mark, a far feature and a near feature independently. Measure width and height together and check the subject's local axes on slopes.
3. Compare against the closest single-effect examples at matching times. Test competing explanations by disabling one layer at its peak. Inspect the full composite after restoring it.
4. Report observed cues, plausible mechanisms, chosen settings and any untested constraints separately. Only claim an engine implementation was tested when it actually ran there.
