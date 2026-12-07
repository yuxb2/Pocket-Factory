# Pocket Factory — your production line in one HTML file

Think a production line in 3D before you build it. No install, no server: open the file in a browser and walk through your future line.

![Overview of the demo line](docs/hero.png)

**[▶ Open the live demo](https://yuxb2.github.io/Pocket-Factory/)** — a fictional e-bike packing line. Invented factory, invented dimensions.

## The idea

![From a floor plan to a decision in one meeting: 2D plan, 3D model, option tested live](docs/concept.png)

The same fictional line, as a classic 2D plan and in Pocket Factory:

| 2D plan | 3D model |
|---|---|
| ![2D plan of the demo line](docs/plan2d.png) | ![The same line in 3D, seen from above](docs/top3d.png) |

## Why

Laying out a production line is mostly a discussion about space: where does this rack go, can the stacker turn here, does the pallet fit, where do products cross each other. On a 2D plan, each person imagines something different and the meeting goes in circles.

This tool puts the line in 3D with its real dimensions, so the constraints become visible to everybody in the room. It is **not** a capacity or throughput simulator. It is a tool to think about locations, clearances and flows, and to decide faster.

## What it looks like

**Flows on the model.** Products in orange and purple, materials in blue: crossings and long walks are obvious.

![Product and material flows drawn on the 3D model](docs/flow.png)

**Manoeuvre mode.** Drive the stacker, pick up a pallet, try to turn. Here the turning circle is red: with the third buffer row, the stacker cannot rotate in front of station P1.

![The stacker picks up a pallet of bikes and drives it down the aisle](docs/stacker.gif)

![Stacker carrying a pallet of bikes, turning circle in red](docs/mani.png)

**A layout option, switched live.** Two buffer rows and a 2.70 m aisle, or three rows and a 1.50 m aisle.

| 2 rows | 3 rows |
|---|---|
| ![Dispatch buffer with two rows](docs/row3off.png) | ![Dispatch buffer with three rows and a narrow aisle](docs/row3on.png) |

**Racks with clickable locations.** Every bin has a code and a content.

![Small parts rack with 48 locations and the list of contents](docs/rack.png)

**Packing stations at eye level, and Edit mode.** Tool board, screen towards the operator, bubble wrap and kraft paper at hand. In Edit mode every object can be moved, resized or duplicated.

| Stations | Edit mode |
|---|---|
| ![Three packing stations](docs/stations.png) | ![Edit mode with the side panel of an object](docs/edit.png) |

## Try these in the demo

| Button | What it shows |
|---|---|
| **Flow** | Product and material flows drawn on the model: crossings and long walks are obvious. |
| **3rd buffer row** | A layout option, switched live: one more row of pallets, but the aisle goes from 2.70 m to 1.50 m. |
| **Manoeuvre** | Drive the pallet stacker with the mouse, pick up a pallet of bikes, try to turn. Red means it touches something or cannot rotate on the spot. Do it again with the 3rd row on. |
| **R1 / R2 / R3** | Racks with clickable storage locations: 87 in the demo, 48 of them in the small-parts rack R3. Click any bin to see or edit its content. |
| **Overview ▾ → Person** | Walk through the line at eye height (WASD or arrows). |
| **Dimensions** | Show or hide the dimension lines. |
| **Edit** | Move, rotate, duplicate objects, add new ones from the catalogue (N), then **Save**. |

## What you can do with it

- **See the future line** at scale: racks, workbenches, pallets, machines, floor marking, dimensions.
- **Simulate rack locations and product sizes**, so you see what fits and what does not.
- **Compare options during the meeting** instead of preparing three plans.
- **Check manoeuvres** of a stacker with its load: collisions, turning circle, aisle width (VDI 2198).
- **Export** object positions (CSV of footprints, to update a CAD plan) and location contents (CSV).

## Not only production lines

The engine only knows objects with dimensions on a floor. The same file format works for a warehouse with its storage locations, a workshop, a shop, a stand. Open [`engine.html`](engine.html) alone to see the catalogue of built-in objects.

## How it works

- One self-contained HTML file. Raw WebGL2, no library, no build step, works offline and on locked-down PCs.
- The file is split into blocks: the **engine** (rendering, camera, edit mode, object catalogue) and the **site** (scene as JSON, a few site-specific objects, location contents). Updating the engine never touches the scene.
- A scene is a list of objects in metres:

```json
{"type":"paleBicis","name":"Pallet P1","x":10.2,"z":9.3,"w":1.8,"d":1.0,"h":1.2,"p":{"n":2}}
```

- A new object type is a few lines of JavaScript made of boxes. See [`demo/site-objects.js`](demo/site-objects.js) for the e-bike.

| File | Role |
|---|---|
| `index.html` | The demo: engine + fictional scene, ready to open |
| `engine.html` | The engine alone, shows the object catalogue |
| `demo/scene.json` | The demo scene (source) |
| `demo/site-objects.js` | Objects specific to the demo (e-bike, pallet of boxed bikes, rolls of bubble wrap and kraft paper, stacks of empty pallets) |
| `tools/build.ps1` | Assembles engine + scene into one file, or updates the engine of an existing viewer (Windows PowerShell 5.1) |
| `docs/` | Images used in this README |

Code comments and identifiers are a mix of French, Spanish and English: the tool grew on a shop floor in Spain. The interface is available in English, French and Spanish (`meta.lang` in the scene).

## Built with an AI assistant

The idea came from [3D Model Anything](https://github.com/wesbos/3d-model-anything) by Wes Bos: describe a real place to a coding agent and iterate until the 3D model matches. That project starts from a LiDAR scan and uses Three.js. This one starts from a floor plan (PDF, CAD export, sketch, list of locations), shares no code with it, and produces a single dependency-free file. The engine and the scenes were written with Claude; the object catalogue, the options and the manoeuvre mode came from the questions asked in real layout meetings.

## About

Made by Yuri Muin, industrial engineer. The demo line is fictional and contains no company data.

[MIT License](LICENSE).
