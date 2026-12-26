# Speed in Motion

**A Codex skill for making movement feel faster, heavier or more responsive in 2D and 3D games.**

![Two cubes follow the same speed curve from 96 km/h to a stop and back. The right cube stretches, trails dust and bends an antenna as it moves.](media/comparison.gif)

Both cubes follow the same path at the same speed. Watch the antenna when they brake, then follow the stripes along the bottom. The right side adds a sense of inertia and depth without changing the time it takes to stop.

[Install](#install) · [Try a prompt](#try-a-prompt) · [Explore the 19 techniques](#explore-the-19-techniques) · [Read the skill](skills/speed-in-motion/SKILL.md)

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

## Explore the 19 techniques

Each recipe describes what to look for, which signal drives it, how to implement it in 2D and 3D, and how to test the result.

| If the problem is… | Start here | Techniques |
| --- | --- | --- |
| The body feels rigid or stops without weight | [Body motion](skills/speed-in-motion/references/body.md) | Stretch · Secondary motion · Rotational smearing · Momentum & skidding |
| Movement leaves too little evidence behind | [Visual effects](skills/speed-in-motion/references/effects.md) | Motion blur · Dust trail · Object wake · Radial streaks · Peripheral blur |
| The camera hides acceleration or turning | [Camera](skills/speed-in-motion/references/camera.md) | Low camera · Dynamic FOV · Camera lag · Dynamic camera shake · Camera banking |
| The scene gives few clues about speed | [World and depth](skills/speed-in-motion/references/world.md) | Foreground motion · Progressive spacing · Environmental compression · Relative velocity · Oncoming traffic |

## How it adapts to your project

The skill asks Codex to inspect your movement controller, camera projection, rendering tools and accessibility settings before choosing an effect. In an orthographic game, for example, a change in visible world span can suggest a wider view. It cannot reproduce the depth of a perspective lens.

With a project available, Codex can implement the selected cues using its existing tools. Without a project, the skill guides Codex toward portable pseudocode or animation keyframes. Support for specific effects depends on the engine and renderer.

> **A useful comparison**  
> Replay one input with effects on and off. If the dash lands earlier, the stopping point moves or an obstacle becomes harder to see, check the implementation before adding another effect.

## Inspiration

The technique list draws on [Daniel Davis’s illustrated study of speed in games](https://lnkd.in/p/dqAuU93s). The animation above was created for this repository.
