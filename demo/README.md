# Slipstream

Open [Slipstream](index.html) in a WebGL 2 browser. The demo runs locally. Three.js is bundled in the HTML.

## Play

Auto drive demonstrates acceleration, cruising, braking and recovery. Select **Play run** to collect ten orange rings. In 3D, press Left or Right to change lanes. In 2D, press Up as the ring approaches. Hold Space to boost or Down to brake. The bottom controls accept touch and pointer input. The other vehicles are visual pace references.

Use **Combined 3D** or **Combined 2D** to open the technique menu. The first eight examples use a side camera and the other eleven use a chase camera. The wheel is an isolated spin study. The combined side view keeps the original PlayerArt pilot as the main character.

- **E** toggles the selected effects. Use it during a pause to compare the same instant.
- **I** removes the scenery for a high-contrast study. Orange rings remain visible.
- **2** and **3** switch views and start a fresh run when changing dimension.
- **P** pauses. **R** restarts. A, D, W and S mirror the arrow keys.

## Source

Use Node.js with npm. From the repository root run `npm ci`, then `npm run build` and open `demo/index.html`. The build embeds the Three.js MIT license. To change the demo, edit the source template and modules, then rebuild.

- `game.mjs` owns the 120 Hz fixed-step simulation, scoring, controls and technique list.
- `view.mjs` renders the camera, procedural scenery, actors and effects using Three.js and 2D canvas layers.
- `main.mjs` connects the interface, inputs and animation loop.
- `template.html` is the build template.

Run `npm test` for simulation tests. With Google Chrome installed, run `npm run test:browser` for offline gameplay, rendered frame comparisons and viewport checks. The browser checks produce local diagnostic screenshots.

The visual studies are based on Daniel Davis's [speed demonstration](https://lnkd.in/p/dqAuU93s). All scene geometry and motion in this demo are generated locally.
