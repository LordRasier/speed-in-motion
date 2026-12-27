# ![Speed in Motion by LordRasier](media/banner.png)

**A Codex skill for making movement feel faster, heavier or more responsive in 2D and 3D games.**

> Inspired by [**Daniel Davis’s animated study of speed in games**](https://lnkd.in/p/dqAuU93s). His side-by-side examples show how a single visual cue can change the feel of a movement.

**v0.4** · [21 original examples](#21-animated-examples) · [Landing study](#01b-impact-absorption) · [Play Slipstream](#interactive-demo) · [Blender](#blender-studies) · [Install](#install) · [Try a prompt](#try-a-prompt) · [Acknowledgments](#acknowledgments) · [MIT License](LICENSE)

### What changes in this skill

Speed in Motion uses recorded movement to convey speed, inertia and impact. The controller keeps the same path, contact times and stopping distance. For mechanical tuning, use **Movement Physics** for 01 Ground Acceleration, 02 Ground Friction, 03 Active Braking and 04 Lateral Drift. Its measured slip can drive **08 Momentum & skidding** here.

## Interactive demo

Download [Slipstream](demo/index.html) with **Download raw file** or open `demo/index.html` from the extracted repository. The page runs offline in a WebGL 2 browser.

Select a technique, pause with **P** and press **E** to compare the same instant with the effect on and off. Watch the speedometer while you switch. Choose **Combined 2D** or **Combined 3D** to see how cues work together.

The lab lets you try all 19 cues. Its combined modes use all eight side-view cues or all eleven chase-view cues. Each Blender comparison isolates six cues on a fixed 64 m run.

[Controls and source guide](demo/README.md)

## 21 animated examples

Start with the two comparisons, then [explore the 19 techniques](#explore-the-19-techniques) one at a time. Each pair follows the same 64 m run in four seconds, reaching 96 km/h. The left side shows the baseline. The right side adds six visual cues.

For a text-only walkthrough, see the [panel-by-panel study](skills/speed-in-motion/references/study.md).

### Combined 2D

![Two side views of the same run. On the right the cube stretches as it launches, trails dust and compresses as it brakes.](media/combined-2d.gif)

Watch the cube itself as it accelerates. Its solid body widens before the trail grows. When the cube brakes, the antenna swings forward and the camera lets the cube move ahead in the frame.

[Panel 09 · Build the 2D example](skills/speed-in-motion/references/combined.md#combined-2d) · Stretch, motion blur, secondary motion, dust trail, foreground motion and skidding.

### Combined 3D

![Two chase views of a cube on a winding road. On the right the view widens and banks, with subtle vibration, streaks and soft roadside posts.](media/combined-3d.gif)

Follow the horizon through a bend. The slow tilt follows the turn. The quicker vibration fades as the cube slows. Compare the width of the view and the distance between the camera and the cube.

[Panel 21 · Build the 3D example](skills/speed-in-motion/references/combined.md#combined-3d) · Dynamic FOV, camera lag, radial streaks, dynamic camera shake, camera banking and peripheral blur.

## 01B Impact Absorption

A companion to [01 Stretch](skills/speed-in-motion/references/body.md#01-stretch), previously Movement Physics 34. This additional Blender example sits outside the original 21-panel study and the Slipstream driving demo.

![Two matching drops. The lower shell briefly compresses while both pilots follow the same foot path.](media/impact-absorption.gif)

Both pilots touch down at 1.20 s. Watch the lower silhouette at 1.37 s. Its height changes while the floor contact stays fixed. [Build the visual response](skills/speed-in-motion/references/body.md#01b-impact-absorption). For a physical rebound, use Movement Physics 35.

## Explore the 19 techniques

Select a name to open its 2D and 3D instructions, tuning values and checks. Numbers below are technique IDs. The [panel map](skills/speed-in-motion/references/combined.md#panel-map) shows where each one appears in the original grid.

### Side view

| [01 Stretch](skills/speed-in-motion/references/body.md#01-stretch) | [02 Motion blur](skills/speed-in-motion/references/effects.md#02-motion-blur) |
| --- | --- |
| ![The dark cube stretches horizontally at speed and springs back as it slows.](media/gallery/01-stretch.gif) | ![The cube leaves a soft horizontal streak that vanishes at rest.](media/gallery/02-motion-blur.gif) |
| The cube gets longer and flatter at speed. | The trailing edge fades as the cube slows. |

| [03 Secondary motion](skills/speed-in-motion/references/body.md#03-secondary-motion) | [04 Dust trail](skills/speed-in-motion/references/effects.md#04-dust-trail) |
| --- | --- |
| ![An antenna bends backward on launch and swings forward under braking.](media/gallery/03-secondary-motion.gif) | ![Puffs of dust rise from the track behind the cube as it travels.](media/gallery/04-dust-trail.gif) |
| The antenna tip lags behind its base. | Fine dust hangs above heavier grains. |

| [05 Rotational smearing](skills/speed-in-motion/references/body.md#05-rotational-smearing) | [06 Foreground motion](skills/speed-in-motion/references/world.md#06-foreground-motion) |
| --- | --- |
| ![Spinning green spokes sweep into arcs inside a sharp black rim.](media/gallery/05-rotational-smearing.gif) | ![Stripes on the near rail pass faster than the track markings.](media/gallery/06-foreground-motion.gif) |
| Compare the spokes with the sharp rim. | The rail scrolls faster than the track. |

| [07 Object wake](skills/speed-in-motion/references/effects.md#07-object-wake) | [08 Momentum & skidding](skills/speed-in-motion/references/body.md#08-momentum--skidding) |
| --- | --- |
| ![The cube sends resting squares and circles into the air.](media/gallery/07-object-wake.gif) | ![The braking cube advances with a dust plume before settling.](media/gallery/08-momentum-skidding.gif) |
| Follow one shape as the cube passes. | Follow the contact mark and brake dust. The stop point stays fixed. |

### Chase view

| [09 Low camera](skills/speed-in-motion/references/camera.md#09-low-camera) | What to watch |
| --- | --- |
| ![The viewpoint drops closer to the asphalt as speed rises.](media/gallery/09-low-camera.gif) | Watch the roof disappear as the camera drops toward the road. Compare the same markings when the cube stops and the camera rises again. |

| [10 Dynamic FOV](skills/speed-in-motion/references/camera.md#10-dynamic-fov) | [11 Camera lag](skills/speed-in-motion/references/camera.md#11-camera-lag) |
| --- | --- |
| ![The view widens as the cube accelerates and narrows as it brakes.](media/gallery/10-dynamic-fov.gif) | ![The cube pulls away from the camera before the camera catches up.](media/gallery/11-camera-lag.gif) |
| The cube shrinks but stays centered. | The gap grows. The mountains stay put. |

| [12 Progressive spacing](skills/speed-in-motion/references/world.md#12-progressive-spacing) | [13 Radial streaks](skills/speed-in-motion/references/effects.md#13-radial-streaks) |
| --- | --- |
| ![Green road markings pass in increasingly close groups at 48 km/h.](media/gallery/12-progressive-spacing.gif) | ![Thin lines fan out near the frame edges while the center stays clear.](media/gallery/13-radial-streaks.gif) |
| Green marks pass faster as gaps shrink. | Follow the lines out toward the edges. |

| [14 Dynamic camera shake](skills/speed-in-motion/references/camera.md#14-dynamic-camera-shake) | [15 Camera banking](skills/speed-in-motion/references/camera.md#15-camera-banking) |
| --- | --- |
| ![The whole road and cube vibrate at speed, then settle as the cube slows.](media/gallery/14-dynamic-camera-shake.gif) | ![The horizon tilts into each bend and levels on the straight.](media/gallery/15-camera-banking.gif) |
| The horizon shakes. The display stays still. | The skyline tilts through each bend. |

| [16 Peripheral blur](skills/speed-in-motion/references/effects.md#16-peripheral-blur) | [17 Environmental compression](skills/speed-in-motion/references/world.md#17-environmental-compression) |
| --- | --- |
| ![Fast roadside posts soften near the edges while the cube stays sharp.](media/gallery/16-peripheral-blur.gif) | ![Tall walls narrow the corridor and then open out again at a fixed speed.](media/gallery/17-environmental-compression.gif) |
| Track one post from the center to the edge. | The walls close in around the same lane. |

| [18 Relative velocity](skills/speed-in-motion/references/world.md#18-relative-velocity) | [19 Oncoming traffic](skills/speed-in-motion/references/world.md#19-oncoming-traffic) |
| --- | --- |
| ![A black cube catches and overtakes a slower blue car in the next lane.](media/gallery/18-relative-velocity.gif) | ![Orange cars face the cube and sweep past in the opposite lane.](media/gallery/19-oncoming-traffic.gif) |
| The cube gains on the slower blue car. | Compare the closing speed with the blue car. |

## Install

1. Download this repository from **Code → Download ZIP** and extract it.
2. Copy the [`skills/speed-in-motion`](skills/speed-in-motion) folder into your Codex skills directory. If you already have a copy, check for local changes before replacing it.
3. Start a new Codex session in your game project and invoke `$speed-in-motion`.

| Platform | Expected entry point |
| --- | --- |
| Windows | `%USERPROFILE%\.codex\skills\speed-in-motion\SKILL.md` |
| macOS and Linux | `~/.codex/skills/speed-in-motion/SKILL.md` |

If you set `CODEX_HOME`, put the folder under `$CODEX_HOME/skills/`. Keep `agents/` and `references/` next to `SKILL.md`. The skill itself needs no packages or engine plug-ins.

## Try a prompt

**Compare a combination with the original movement**

```text
Use $speed-in-motion to build Combined 2D for this character.
Keep the same input, collision shape and stopping point. Show the original
and treated runs together, then hide the blur so I can check the stretch.
```

**Tune a dash**

```text
Use $speed-in-motion to make my 200 ms dash feel faster.
Keep its distance, hitbox and camera fixed. Implement the smallest useful
change and show me how to compare it with the original.
```

**Analyze a clip**

```text
Use $speed-in-motion to analyze the attached clip. Track the subject,
ground and camera through the turn. Separate what you can see from
what you infer. Explain how to reproduce it in 2D and 3D.
```

**Add weight to braking**

```text
Use $speed-in-motion to make this vehicle feel heavier when it stops.
Keep the braking distance unchanged. Show the effect on asphalt and dirt,
and make sure it still reads with camera motion disabled.
```

## What a 200 ms dash looks like

A side-view character can stretch briefly along its direction of travel. A rigid vehicle in perspective can use strokes near the edge of the screen. Both can follow the same pulse.

| Time | Phase | 2D character · length | 3D vehicle · stroke length¹ |
| ---: | --- | ---: | ---: |
| 0 ms | Start | 100% | 0% |
| 30 ms | Peak | 116% | 5.5% |
| 110 ms | Release | 105.6% | 1.93% |
| 200 ms | Rest | 100% | 0% |

¹ Relative to the shorter viewport dimension. These are starting values from the [worked example](skills/speed-in-motion/references/execution.md#example-request).

For the character, anchor the feet and scale the perpendicular axis by the reciprocal of the stretch. For the vehicle, keep the center clear so the player can see the next obstacle. In either case, replay the same input and check the final position and hit timing.

## How it adapts to your project

The skill asks Codex to inspect your movement controller, camera projection, rendering tools and accessibility settings before choosing an effect. In an orthographic game, for example, a change in visible world span can suggest a wider view. It cannot reproduce the depth of a perspective lens.

With a project available, Codex can implement the selected cues using its existing tools. Without a project, the skill guides Codex toward portable pseudocode or animation keyframes. Support for specific effects depends on the engine and renderer.

> **A useful comparison**
>
> Replay one input with effects on and off. If the dash lands earlier, the stopping point moves or an obstacle becomes harder to see, check the implementation before adding another effect.

## Blender studies

Run from the repository root with Blender 5.2.3 LTS on your PATH. Choose a new output filename for each build.

```sh
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/side/build.py -- --output Speed-in-Motion.blend
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/combined/build.py -- --output Combined-2D-3D.blend
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/impact/build.py -- --output 01B-Impact-Absorption.blend
```

Open `01B-Impact-Absorption.blend` for the paired landing. Scrub from contact on frame 37 to recovery on frame 50.

Open `Speed-in-Motion.blend` for the four side views. In `Combined-2D-3D.blend`, the opening scene pairs each baseline with six cues. Scrub to frames 49 and 193 to see the pilot at 48 km/h during launch and braking. The eyes, brows and smile follow the same timing across each pair. Render with **F12** to include the compositor effects.

To inspect a single technique, switch to **Edit shots** and choose **T01–T19** in the scene selector. The scene numbers match the gallery above. T05 uses a wheel so you can follow the spokes. Compare T12 and T17–T19 with **T00**, the straight-road reference. These five scenes hold 48 km/h for four seconds. Watch what changes as the markings, walls or traffic move past the pilot.

## Verification and packaging

The [maintainer guide](tests/README.md) covers the demo, Blender checks and standalone ZIP. The [verification workflow](.github/workflows/verify.yml) runs these checks before packaging. Only `skills/speed-in-motion/` belongs in the installation.

## Acknowledgments

Special thanks to **Daniel Davis** for [the original LinkedIn post and animated grid](https://www.linkedin.com/posts/daniel-%F0%9F%94%9Cgdc-davis-36670a410_okay-i-felt-this-would-be-a-good-quick-followup-share-7540522180590080002-379L/). His study inspired the 19 individual techniques and both combined examples.

One detail worth revisiting is the row of small marks along the ground. They give your eye a way to measure travel even when the camera holds the subject still. That simple choice inspired the road markings and speed displays in this gallery.

The animations here were drawn and animated specifically for this project. The skill builds on Davis’s examples with engine-independent recipes, separate 2D and 3D guidance and checks you can run in your own game. [See the original study and thank Daniel on LinkedIn](https://lnkd.in/p/dqAuU93s).

## License

The skill, documentation and original animations in this repository are available under the [MIT License](LICENSE). Anyone can use, modify, share or sell them, including in commercial projects. Keep the copyright and permission notices with copies or substantial portions.

Daniel Davis’s linked post and original artwork remain his own and are outside this license.
