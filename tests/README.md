# Verification and packaging

Run these commands from the checkout root. Use Python 3.11 or newer, Node.js 24 with npm, Google Chrome and Blender 5.2.3 LTS. Set `BLENDER_BIN` to the executable if `blender` is outside your PATH.

```sh
python -m unittest discover -s tests -v
npm ci
npm test
npm run test:browser
python tests/run_blender.py
python tools/package_skill.py
```

## Film

The Node test checks the original PlayerArt digest and all 23 animation timelines. The browser suite checks for a visible change from each selected treatment on identical motion. Use [the film guide](../film/README.md) to rebuild the videos and run the complete FFmpeg decode check.

## Offline demo

[Simulation tests](demo/test.mjs) cover all 19 cues and both combined views. The [comparison](demo/compare.mjs) switches each cue on and off at a fixed moment and checks that the image changes while distance, speed and score stay the same. [Pixel checks](demo/pixels.mjs) cover the cube and wheel. [Play tests](demo/smoke.mjs) cover driving, controls and narrow layouts.

Edit the modules under `demo/` or the [HTML template](../demo/template.html). Run `npm run build` and include the regenerated [offline page](../demo/index.html) with the source changes. Chrome runs offline and saves diagnostic images under `test-results/`.

## Blender

[The runner](run_blender.py) creates each scene in a temporary folder, reopens it in a new background session and checks that a second build cannot overwrite an existing file. The builders use the original Windows fonts when available and Blender's built-in font elsewhere. Set `BLENDER_BUILTIN_FONTS=1` to exercise the fallback.

[The side study](blender/verify_side.py) checks 64 m of travel, a 96 km/h peak, body deformation, dust, antenna recovery and the scenery loop. [The combined study](blender/verify_combined.py) checks four 240-frame shots and compares baseline and effect trajectories. [Motion tests](blender/check_motion.py) isolate and remove each of the twelve layered cues at 30 and 60 fps.

[Pilot checks](blender/check_pilot.py) compare facial animation across paired shots and check the blink, wink, brows and roof markings. They measure the shell against the local track direction and check that its base stays flat on the road during launch, stretch and braking. They also verify the 19 isolated scenes, subject framing and distance traveled. The straight-road examples cover 53⅓ m in four seconds. The variable-speed examples cover 64 m in the same time.

Follow the [Blender commands](../README.md#blender-studies) to keep an editable copy. Inspect the camera framing, labels and motion at full speed after any visual change.

### Landing companion

Run the [impact builder](../tools/blender/impact/build.py) as shown in the main guide. Check the result with the following command.

```sh
blender -b --factory-startup -noaudio --python-exit-code 1 01B-Impact-Absorption.blend -P tests/blender/verify_impact.py
```

The [impact test](blender/verify_impact.py) checks the chart clock, identical foot motion, visual compression and recovery for all 120 frames.

## Standalone ZIP

[Release tests](test_release.py) check the guide links, animation previews, source files and archive contents. [The packager](../tools/package_skill.py) writes `dist/speed-in-motion.zip` from the skill instructions, license, agent metadata and eleven references. The 14-file manifest rejects both missing and unexpected files. It excludes the development tools, media, demo and tests.

The [workflow](../.github/workflows/verify.yml) checks the committed HTML against a fresh build and uploads the ZIP as a workflow artifact after the checks pass.
