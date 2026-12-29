# Changelog

## 1.0.0

### Using the skill

- Go straight to the [2D](skills/speed-in-motion/references/side.md), [3D](skills/speed-in-motion/references/chase.md), [landing](skills/speed-in-motion/references/impact.md) or [fixed-camera dash](skills/speed-in-motion/references/dash.md) recipe. The original 19 technique numbers and the 21-panel map remain available.
- Keep chase camera lag inside the available clearance so the view eases back after passing an obstacle.
- Coordinate motion, dash, traversal and camera feedback through one owner per effect. Keep existing control timing, collisions and stopping distance.

### Exploring the examples

- Watch [Switchback](media/Switchback.mp4), a continuous nine-second run, and compare the paired side, chase and landing studies. Each of the 19 individual studies includes a 60 fps film.
- The [offline Slipstream demo](demo/index.html) shares the original gray pilot with Camera Techniques. Disabling effects clears the extra lean from boosting and braking.

### Upgrading from 0.4

Save any local edits, then replace the entire [skill folder](skills/speed-in-motion) following the [installation guide](README.md#install). The package contains 14 files. The packager checks their names before writing the archive.
