# ![Speed in Motion by LordRasier. The gray cube skids along a lakeside road with a trail of dust and speed lines.](media/banner.png)

**Speed in Motion** is a Codex skill for showing acceleration, braking and impact in 2D and 3D games. It ties visual cues to the movement and collisions already in your game. Version [1.0.0](CHANGELOG.md) includes **19 techniques** and **23 films at 60 fps**.

**[Install](#install)** · [Prompts](#usage) · [Gallery](#gallery) · [Slipstream demo](demo/index.html) · [Demo controls](#interactive-demo)

[![The gray pilot accelerates between two lighthouses, jumps for a gold relay and brakes on the finish stripe.](media/switchback-preview.gif)](media/Switchback.mp4)

[Watch Switchback · 9 s · 60 fps](media/Switchback.mp4) · [Film source](film/README.md) · [Pilot reference sheet](media/player-reference.png)

## Showcase

Watch the arch in **Switchback** as the pilot pulls away. The lens widens and the camera falls back. At **4.40 s** the cube catches the gold relay. Half a second later the shell compresses against the track. Look for the wink at the finish line.

### Same run, different feel

**Which side looks faster?** Both pilots cover **64 m in 4 seconds** and peak at **96 km/h**. The right side adds six visual cues. Check the counters when the pilot brakes, then select a preview to watch at 60 fps.

#### Combined 2D

[![At launch the right pilot stretches and kicks up dust. Both views stop at the 64 m mark.](media/combined-2d.gif)](media/clips/combined-2d.mp4)

**[Panel 09 · Side view](skills/speed-in-motion/references/side.md)** · At **0.80 s** the shell is 33% wider. Watch the gaze and lean follow the acceleration. During braking the pilot slips ahead in the frame as the camera catches up. Dust stays on the road.

<details>
<summary><strong>Compare the chase camera and the landing</strong></summary>

#### Combined 3D

[![The same bend in two chase views. The right frame banks and widens while roadside posts soften.](media/combined-3d.gif)](media/clips/combined-3d.mp4)

**[Panel 21 · Chase view](skills/speed-in-motion/references/chase.md)** · Follow one post from the horizon to the edge. Field of view and follow distance change together. A gentle bank follows the bend, with faster vibration and tapered lines at the edges.

#### 01B Impact Absorption

[![Two pilots drop onto identical pads. The right shell spreads around the planted contact point and recovers.](media/impact-absorption.gif)](media/clips/01B-impact-absorption.mp4)

**[Landing study](skills/speed-in-motion/references/impact.md)** · Both pilots touch down at **1.20 s**. Pause at **1.37 s** and compare shell height with the contact point. This companion to [01 Stretch](skills/speed-in-motion/references/body.md#01-stretch) sits outside the original 21 panels. For a physical rebound, use Movement Physics 35.

</details>

### Interactive demo

Open [Slipstream](demo/index.html) and choose **Download raw file** on GitHub. Open the downloaded HTML in a WebGL 2 browser. The demo runs offline.

Try **08 Momentum & skidding**. Pause with **P** during braking, then press **E** to toggle the effect. Compare the pilot’s angle with the marks on the road. The [controls and source guide](demo/README.md) covers driving, jumps and the high-contrast study.

Slipstream lets you explore all 19 cues. The combined modes activate all eight side-view or eleven chase-view cues. The two paired films above isolate six cues each.

## Features

| Player question | What the skill helps you design |
| --- | --- |
| How hard did I land? | Show contact and recovery with [impact absorption](skills/speed-in-motion/references/impact.md) at the existing touchdown time. |
| How fast did I launch? | Bind [stretch, lean and secondary motion](skills/speed-in-motion/references/body.md) to measured movement. |
| How fast am I moving past the scenery? | Use [foreground motion and relative speed](skills/speed-in-motion/references/world.md) to show travel even when the character stays centered. |
| Where is the road through the turn? | Tune [field of view and banking](skills/speed-in-motion/references/camera.md) and keep [peripheral effects](skills/speed-in-motion/references/effects.md) away from the center. |
| When will I come to a stop? | Make [braking and skidding](skills/speed-in-motion/references/body.md#08-momentum--skidding) visible at the existing stopping point. |

## Installation

Use the skill on its own in a game project. The demos and Blender scenes are optional.

### Install

1. Download this repository from **Code → Download ZIP** and extract it.
2. Copy the [`skills/speed-in-motion`](skills/speed-in-motion) folder into your Codex skills directory. If you already have a copy, check for local changes before replacing it.
3. Start a new Codex session in your game project and invoke `$speed-in-motion`.

### Verify the folder

| Platform | Expected entry point |
| --- | --- |
| Windows | `%USERPROFILE%\.codex\skills\speed-in-motion\SKILL.md` |
| macOS and Linux | `~/.codex/skills/speed-in-motion/SKILL.md` |

If you set `CODEX_HOME`, put the folder under `$CODEX_HOME/skills/`. Keep `agents/` and `references/` next to `SKILL.md`. The skill itself needs no packages or engine plug-ins.

## Usage

Share the move, the camera projection, the cue you want players to read and the timing or contact rules you need to preserve.

<a id="try-a-prompt"></a>

### Tune a 200 ms dash

```text
$speed-in-motion Make this 200 ms dash feel faster in my 2D platformer.
Keep the camera, distance and hitbox fixed. Add a short visual pulse
and show the untreated and treated replays on the same input.
```

**Expected result** · The sprite lengthens briefly at launch and returns to its resting shape. Both replays have the same hit timing and stopping point.

### Make braking feel heavier

```text
$speed-in-motion Add weight to braking in my chase-view racer. Keep
the stopping distance and steering intact. Show the cue on asphalt
and dirt, then check it with camera motion disabled.
```

**Expected result** · Body lean and surface feedback mark the braking phase in both replays. The vehicle stops at the same point, and the cue still reads with a fixed camera.

## Documentation

Start with the [skill entry](skills/speed-in-motion/SKILL.md) to choose a cue. The [combined studies](skills/speed-in-motion/references/combined.md) pair original and treated motion. The [execution guide](skills/speed-in-motion/references/execution.md) covers reading footage, engine signals and validation.

The pilot comes from [Camera Techniques](https://github.com/LordRasier/Camera-Techniques). Switchback uses the same `28_PlayerArt` [exported mesh](film/player.json) and facial controls. Match the [reference sheet](media/player-reference.png) when editing the pilot for the studies.

### Gallery

<details>
<summary><strong>Browse all 19 techniques</strong></summary>

Select a technique for its 2D and 3D recipes or open its **MP4** for 60 fps playback. The [panel map](skills/speed-in-motion/references/combined.md#panel-map) connects these technique numbers to [Daniel Davis’s animated study](https://lnkd.in/p/dqAuU93s). The [text guide](skills/speed-in-motion/references/study.md) describes each panel.

<details>
<summary><strong>01–04 · Shape and trails</strong></summary>

| [01 Stretch](skills/speed-in-motion/references/body.md#01-stretch) · [MP4](media/clips/01-stretch.mp4) | [02 Motion blur](skills/speed-in-motion/references/effects.md#02-motion-blur) · [MP4](media/clips/02-motion-blur.mp4) |
| --- | --- |
| ![The dark cube stretches horizontally at speed and springs back as it slows.](media/gallery/01-stretch.gif) | ![The cube leaves a soft horizontal streak that vanishes at rest.](media/gallery/02-motion-blur.gif) |
| The cube gets longer and flatter at speed. | The trailing edge fades as the cube slows. |

| [03 Secondary motion](skills/speed-in-motion/references/body.md#03-secondary-motion) · [MP4](media/clips/03-secondary-motion.mp4) | [04 Dust trail](skills/speed-in-motion/references/effects.md#04-dust-trail) · [MP4](media/clips/04-dust-trail.mp4) |
| --- | --- |
| ![The pilot leans back and shifts its gaze as it accelerates, then tips forward under braking.](media/gallery/03-secondary-motion.gif) | ![Puffs of dust rise from the track behind the cube as it travels.](media/gallery/04-dust-trail.gif) |
| The eyes and shell follow acceleration with a short delay. | Fine dust hangs above heavier grains. |

</details>

<details>
<summary><strong>05–08 · Rotation and contact</strong></summary>

| [05 Rotational smearing](skills/speed-in-motion/references/body.md#05-rotational-smearing) · [MP4](media/clips/05-rotational-smearing.mp4) | [06 Foreground motion](skills/speed-in-motion/references/world.md#06-foreground-motion) · [MP4](media/clips/06-foreground-motion.mp4) |
| --- | --- |
| ![Spinning green spokes sweep into arcs inside a sharp black rim.](media/gallery/05-rotational-smearing.gif) | ![Stripes on the near rail pass faster than the track markings.](media/gallery/06-foreground-motion.gif) |
| Compare the spokes with the sharp rim. | The rail scrolls faster than the track. |

| [07 Object wake](skills/speed-in-motion/references/effects.md#07-object-wake) · [MP4](media/clips/07-object-wake.mp4) | [08 Momentum & skidding](skills/speed-in-motion/references/body.md#08-momentum--skidding) · [MP4](media/clips/08-momentum-skidding.mp4) |
| --- | --- |
| ![The cube sends resting scraps into the air.](media/gallery/07-object-wake.gif) | ![The braking cube advances with a dust plume before settling.](media/gallery/08-momentum-skidding.gif) |
| Watch the orange and green scraps spin up after the pilot passes. | Follow the contact mark and brake dust. The stop point stays fixed. |

</details>

<details>
<summary><strong>09–13 · Chase distance, perspective and rhythm</strong></summary>

| [09 Low camera](skills/speed-in-motion/references/camera.md#09-low-camera) · [MP4](media/clips/09-low-camera.mp4) | What to watch |
| --- | --- |
| ![The viewpoint drops closer to the asphalt as speed rises.](media/gallery/09-low-camera.gif) | Watch the roof disappear as the camera drops toward the road. Compare the same markings when the cube stops and the camera rises again. |

| [10 Dynamic FOV](skills/speed-in-motion/references/camera.md#10-dynamic-fov) · [MP4](media/clips/10-dynamic-fov.mp4) | [11 Camera lag](skills/speed-in-motion/references/camera.md#11-camera-lag) · [MP4](media/clips/11-camera-lag.mp4) |
| --- | --- |
| ![The view widens as the cube accelerates and narrows as it brakes.](media/gallery/10-dynamic-fov.gif) | ![The cube pulls away from the camera before the camera catches up.](media/gallery/11-camera-lag.gif) |
| Both the far arch and the pilot shrink in frame. | The camera falls back at a fixed lens angle. |

| [12 Progressive spacing](skills/speed-in-motion/references/world.md#12-progressive-spacing) · [MP4](media/clips/12-progressive-spacing.mp4) | [13 Radial streaks](skills/speed-in-motion/references/effects.md#13-radial-streaks) · [MP4](media/clips/13-radial-streaks.mp4) |
| --- | --- |
| ![Green road markings pass in increasingly close groups at 48 km/h.](media/gallery/12-progressive-spacing.gif) | ![Thin lines fan out near the frame edges while the center stays clear.](media/gallery/13-radial-streaks.gif) |
| Green marks pass faster as gaps shrink. | Follow the lines out toward the edges. |

</details>

<details>
<summary><strong>14–19 · Banking, scenery and traffic</strong></summary>

| [14 Dynamic camera shake](skills/speed-in-motion/references/camera.md#14-dynamic-camera-shake) · [MP4](media/clips/14-dynamic-camera-shake.mp4) | [15 Camera banking](skills/speed-in-motion/references/camera.md#15-camera-banking) · [MP4](media/clips/15-camera-banking.mp4) |
| --- | --- |
| ![The whole road and cube vibrate at speed, then settle as the cube slows.](media/gallery/14-dynamic-camera-shake.gif) | ![The horizon tilts into each bend and levels on the straight.](media/gallery/15-camera-banking.gif) |
| The road vibrates beneath the steady speed display. | The skyline tilts through each bend. |

| [16 Peripheral blur](skills/speed-in-motion/references/effects.md#16-peripheral-blur) · [MP4](media/clips/16-peripheral-blur.mp4) | [17 Environmental compression](skills/speed-in-motion/references/world.md#17-environmental-compression) · [MP4](media/clips/17-environmental-compression.mp4) |
| --- | --- |
| ![Fast roadside posts soften near the edges while the cube stays sharp.](media/gallery/16-peripheral-blur.gif) | ![Tall walls narrow the corridor and then open out again at a fixed speed.](media/gallery/17-environmental-compression.gif) |
| Track one post from the center to the edge. | The walls close in around the same lane. |

| [18 Relative velocity](skills/speed-in-motion/references/world.md#18-relative-velocity) · [MP4](media/clips/18-relative-velocity.mp4) | [19 Oncoming traffic](skills/speed-in-motion/references/world.md#19-oncoming-traffic) · [MP4](media/clips/19-oncoming-traffic.mp4) |
| --- | --- |
| ![The gray pilot catches and overtakes a slower blue car in the next lane.](media/gallery/18-relative-velocity.gif) | ![Orange cars face the cube and sweep past in the opposite lane.](media/gallery/19-oncoming-traffic.gif) |
| The cube gains on the slower blue car. | Compare the closing speed with the blue car. |

</details>

</details>

<details>
<summary><strong>Inspect the timing of a 200 ms dash</strong></summary>

### What a 200 ms dash looks like

A side-view character can stretch briefly along its direction of travel. A rigid vehicle in perspective can use strokes near the edge of the screen. Both can follow the same pulse.

| Time | Phase | 2D character · length | 3D vehicle · stroke length¹ |
| ---: | --- | ---: | ---: |
| 0 ms | Start | 100% | 0% |
| 30 ms | Peak | 116% | 5.5% |
| 110 ms | Release | 105.6% | 1.93% |
| 200 ms | Rest | 100% | 0% |

¹ Relative to the shorter viewport dimension. These are starting values from the [worked example](skills/speed-in-motion/references/dash.md).

For the character, anchor the feet and scale the perpendicular axis by the reciprocal of the stretch. For the vehicle, keep the center clear so the player can see the next obstacle. In either case, replay the same input and check the final position and hit timing.

</details>

<details>
<summary><strong>Adapt the effects to your project</strong></summary>

### How it adapts to your project

The skill asks Codex to inspect your movement controller, camera projection, rendering tools and accessibility settings before choosing an effect. In an orthographic game, for example, a change in visible world span can suggest a wider view. It cannot reproduce the depth of a perspective lens.

With a project available, Codex can implement the selected cues using its existing tools. Without a project, the skill guides Codex toward portable pseudocode or animation keyframes. Support for specific effects depends on the engine and renderer.

> **A useful comparison**
>
> Replay one input with effects on and off. If the dash lands earlier, the stopping point moves or an obstacle becomes harder to see, check the implementation before adding another effect.

</details>

### Blender studies

<details>
<summary><strong>Build and inspect the editable scenes</strong></summary>

The editable Blender studies preserve the original framing experiments. Their side view uses an antenna to illustrate lag. The new [Switchback renderer](film/README.md) uses the original PlayerArt mesh, facial animation and body lean.

Run from the repository root with Blender 5.2.3 LTS on your PATH. Choose a new output filename for each build.

```sh
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/side/build.py -- --output Speed-in-Motion.blend
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/combined/build.py -- --output Combined-2D-3D.blend
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/impact/build.py -- --output 01B-Impact-Absorption.blend
```

Open `01B-Impact-Absorption.blend` for the paired landing. Scrub from contact on frame 37 to recovery on frame 50.

Open `Speed-in-Motion.blend` for the four side views. In `Combined-2D-3D.blend`, the opening scene pairs each baseline with six cues. Scrub to frames 49 and 193 to see the pilot at 48 km/h during launch and braking. The eyes, brows and smile follow the same timing across each pair. Render with **F12** to include the compositor effects.

To inspect a single technique, switch to **Edit shots** and choose **T01–T19** in the scene selector. The scene numbers match the gallery above. T05 uses a wheel so you can follow the spokes. Compare T12 and T17–T19 with **T00**, the straight-road reference. These five scenes hold 48 km/h for four seconds. Watch what changes as the markings, walls or traffic move past the pilot.

</details>

<details>
<summary><strong>Verify the films and package the skill</strong></summary>

### Verification and packaging

See [film verification](film/README.md#rebuild-from-the-repository-root) for the 23 MP4s. The [maintainer guide](tests/README.md) covers the demo, Blender checks and standalone ZIP. The [verification workflow](.github/workflows/verify.yml) runs these checks before packaging. Only `skills/speed-in-motion/` belongs in the installation.

</details>

## License

**LordRasier** · [MIT License](LICENSE)

The skill, documentation and original animations are available under MIT, including for commercial use. Keep the copyright and permission notices with copies or substantial portions.

### Acknowledgments

Special thanks to **Daniel Davis** for [the original LinkedIn post and animated grid](https://www.linkedin.com/posts/daniel-%F0%9F%94%9Cgdc-davis-36670a410_okay-i-felt-this-would-be-a-good-quick-followup-share-7540522180590080002-379L/). His study inspired the 19 individual techniques and both combined examples. The ground markings in the original study also inspired the road markings and speed displays in this gallery. Daniel Davis retains rights to his linked post and original artwork.
