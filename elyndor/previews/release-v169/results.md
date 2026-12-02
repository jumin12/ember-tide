# Alpha 1.69 water checks

Alpha 1.69 brings back the Alpha 1.67 water reflections. A new footprint test decides which meshes each reflection pass draws: a mesh is skipped only when its mirrored bounds miss every texel that any water surface on screen samples, allowing for ripples, small water-level changes and swaying trees.

All timings come from Chrome on the desktop test PC while another job held the CPU at 70–85%, so absolute frame rates are low. Compare rows with each other, not with other machines.

## Pixel check on the release page

Each view is frozen (same clock, camera and animation state) and rendered as a full frame with the skip off, on, and off again. "Different pixels" compares skip on with skip off.

| View | Draw calls, skip off → on | Different pixels |
|---|---|---|
| Brookstead, standing | 2,911 → 1,665 | 0 |
| Brookstead, walking right (D) | 3,090 → 1,625 | 0 |
| Brookstead, walking forward (W) | 3,004 → 1,552 | 0 |
| Brookstead, walking left (A) | 2,882 → 1,611 | 0 |
| Overworld near Brookstead, standing | 2,566 → 2,425 | 0 |
| Overworld near Brookstead, walking right (D) | 2,578 → 2,435 | 0 |
| Overworld near Brookstead, walking forward (W) | 2,553 → 2,404 | 0 |
| Overworld near Brookstead, walking left (A) | 2,562 → 2,412 | 0 |
| Fern, standing | 353 → 353 | 0 |
| Fern, walking right (D) | 314 → 314 | 0 |
| Fern, walking forward (W) | 274 → 274 | 0 |
| Fern, walking left (A) | 324 → 324 | 0 |
| Highmere, standing | 399 → 399 | 0 |
| Highmere, walking right (D) | 404 → 404 | 0 |
| Highmere, walking forward (W) | 381 → 381 | 0 |
| Highmere, walking left (A) | 370 → 370 | 0 |
| Alder, standing | 333 → 333 | 0 |
| Alder, walking right (D) | 392 → 392 | 0 |
| Alder, walking forward (W) | 345 → 345 | 0 |
| Alder, walking left (A) | 329 → 329 | 0 |
| Valenne Harbor, standing | 651 → 651 | 0 |
| Valenne Harbor, walking right (D) | 747 → 747 | 0 |
| Valenne Harbor, walking forward (W) | 649 → 649 | 0 |
| Valenne Harbor, walking left (A) | 554 → 554 | 0 |

24 views, 0 different pixels in every one.

## Frame time in one running game

The skip was switched on and off every 2 seconds while walking, 16 cycles per scene. Same build, same moment, so background load affects both columns alike.

| Scene | Skip off | Skip on |
|---|---|---|
| Brookstead | 42.96 ms | 30.73 ms |
| Overworld near Brookstead | 16.69 ms | 15.79 ms |
| Valenne Harbor | 12.54 ms | 11.85 ms |

## Against Alpha 1.67

Two alternating rounds per build. The 1.69 game code is the reviewed build; the release adds only this changelog entry.

| Measure | Alpha 1.67 | Alpha 1.69 |
|---|---|---|
| Brookstead standing, fps | 17.8 / 21.4 | 28.7 / 58.9 |
| Brookstead walking, fps | 17.1 / 19.3 | 27.2 / 55.2 |
| Brookstead walking, frames over 50 ms | 79 / 57 | 8 / 0 |
| Overworld standing, fps | 54.4 / 62.6 | 62.2 / 76.4 |
| Overworld walking, fps | 52.2 / 53.6 | 56.2 / 76.2 |

Alpha 1.68 was faster in Brookstead because it reused reflection images across frames, which made reflections trail behind the camera and the sluice.

## Other checks

- End to end on the release page: boot, new game, overworld walk (2.2 m), a random battle opened and closed, Fern, save, reload and continue to `overworld`. Page errors: 0.
- Save compatibility: `node elyndor/tools/check-persistence.mjs` passed all 13 cases, including older formats and recovery copies.
- Combat: `node elyndor/tools/check-combat.mjs` passed.
