---
name: nature-scene-accuracy
description: Mandatory check before animating any scene with mountains, rivers, trees, clouds, sun, sea or sky. Catches the errors that make a nature scene look fake (a river starting on a peak, snow floating off the peak, trees on rock or all one size, clip-art clouds, no light direction) and says how to fix each. Use with drawing, procedural-clouds and procedural-landscapes whenever a video or picture shows a landscape.
---

# Nature scene accuracy

A landscape looks fake when it breaks how the world works, even if each shape is pretty.
Before drawing, read the `drawing` skill's `reference/landscape.md`, `reference/tree-and-plant.md` and `reference/light.md`.
For clouds also use `procedural-clouds`. For weather, `procedural-weather`.

Correct reference picture: `references/nature/river-valley-correct.png` (its code: `references/nature/river-valley-scene.py`).
Before/after of the common errors: `references/nature/river-before-after.png`.

## Decide before drawing (write it at the top of the scene code)
1. **Horizon (eye level)**: one y value. Everything is sized from it.
2. **Sun position**: one side. Every lit face, highlight and shadow follows it.
3. **Near / middle / far**: what is in each band.

## The checklist (every scene, on a still, before animating)

| # | Check | Wrong | Right |
|---|---|---|---|
| 1 | River source | Starts on a peak or in mid-air | Starts at snowmelt or a spring on a slope, runs down the valley between two mountains (the V) |
| 2 | River perspective | Same width and same regular S-bends from far to near; thick white outline (looks like a pipe or road) | Width grows in proportion to distance below the horizon; far bends are short and flat, near bends wide and open; straighter and steeper in the mountains, meanders only on flat ground; no outline, colour reflects the sky, lighter far away |
| 3 | Snow caps | A separate triangle that pokes outside the mountain edge | Follows both slopes of that peak, jagged lower edge, lit side white, shaded side pale blue-grey |
| 4 | Mountain light | Both faces the same colour (flat paper cut-out) | Face toward the sun lighter, the other darker; far ranges paler, bluer and lower contrast |
| 5 | Trees: where | On rock, floating, or standing in the water | Their base sits on the ground, with a small shadow on the side away from the sun |
| 6 | Trees: size | All about the same size | Height proportional to distance below the horizon: tiny far away, large and cut by the frame in the foreground; some trees in the foreground |
| 7 | Clouds: shape | One clip-art cloud (three bumps) copied and scaled | Each cloud different: many lumps of varied size, flat base; far clouds smaller, flatter, closer together near the horizon |
| 8 | Clouds: light | One flat colour or grey; visible seams where transparent clouds overlap | Top lit on the sun side, base darker, soft shading inside; opaque, no overlap seams |
| 9 | Vapour, rain, snow | Vapour drawn as white dots (reads as snow) | Vapour as soft haze or wisps; rain as thin slanted streaks; snow as dots that drift |
| 10 | Text on the scene | Words over a busy cloud or tree | Text over a calm area, or on a soft dark band, at least 44px at 1080 wide |

## How to check
1. Render one still per scene (`npx remotion still …` or a headless screenshot).
2. Open it and go through the 10 rows. Write one line per row: pass, or what is wrong.
3. Fix, render again, check again. At least two rounds. Only then animate.
4. In the delivery message, say which rows failed in round 1 and how they were fixed.
