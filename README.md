# HOMURA RT-A — Spirit R Type A voxel interior · QA & release report

Scope: `HOMURA RT-A` (`id: 'homura'`, `type: 'rotaryCoupe'`) only. Modelled on the 2002 Mazda RX-7 FD3S Spirit R **Type A**
(2-seat, 5MT, RHD). Original AKATSUKI styling, no real-world logos, no runtime external assets.

## 1. Change list

| File | Status | What changed |
|---|---|---|
| `src/js/116_homura_interior_materials.js` | NEW | 24 interior materials (vertex-colour palettes, PBR values, emissive channels), `VH.HomuraVoxel` SDF shapes, multi-resolution `Grid` (clip / mirror / paint / cut), greedy mesher → one merged geometry per (parent, LOD layer, part, material). |
| `src/js/117_homura_interior.js` | NEW | `ENABLE_HOMURA_INTERIOR` kill-switch + `VH.HomuraInterior`: builder (tub, dash, cluster, steering, console, seats, door cards, roof, belts, pedals, rear), live update (independent L/R doors, gauges, lamps, hazard), driver-seat camera, HOMURA control bar logic. |
| `src/js/118_homura_interior_lod.js` | NEW | `VH.HomuraInteriorLOD`: independent 4-tier interior LOD with hysteresis + full `dispose()`. |
| `src/js/115_interiors.js` | +11 / −1 | Wiper code extracted to `wipers()` (byte-identical output); HOMURA branch at the top of `build()` when `HomuraInterior.handles()` is true. |
| `src/js/140_distance_detail.js` | +12 / −5 | Default `interior.visible` rule skipped for HOMURA (owned by interior LOD); interior meshes excluded from exterior tier pass; `HomuraInteriorLOD.update()` called beside the exterior tier. Exterior thresholds/tier rules unchanged. |
| `src/js/190_scene.js` | +7 / −3 | Calls `HomuraInterior.update()` after the stock door damping; cockpit camera after the orbit camera; centred frustum (`elements[8]=0`) only while in cockpit; interior LOD code in the stage label; dispose + cockpit exit on rebuild / car switch. |
| `src/js/500_ui.js` | +4 / −1 | `C` cockpit · `D` driver door · `A` passenger door · `H` hazard · `Esc` leave cockpit (HOMURA only, otherwise falls through); shared `O`/door button re-syncs both doors; `bindUI()`; F3 debug line. Save format untouched. |
| `src/template.html` | +1 | `#homuraBar` (hidden unless HOMURA interior is active): 運転席視点 / 運転席ドア / 助手席ドア / ハザード. Title unchanged. |
| `src/css/00_showroom.css` | +12 | `.homura-bar` styles incl. the 4 existing responsive breakpoints. |
| `tools/homura/*` | NEW | Headless loader, stats, rollback proof, runtime test, QA renderer, summary-sheet composer. |
| `references/homura-interior/ACQUISITION.md` | NEW | Reference acquisition table. |

Backup of every pre-interior file: `backup/homura-interior-before/` (src, tools, vendor, release html + zip).

## 2. Rollback

* `ENABLE_HOMURA_INTERIOR = false` in `117_homura_interior.js`, **or** open the page with `?homuraInterior=0`.
* Proof (`rollback-test.json`, `tools/homura/rollback-test.cjs`): every mesh of every car (geometry buffers, world matrices,
  material parameters, names, visibility) hashed at voxel 0.05 and 0.10 and compared with the backup sources:
  * flag ON — 23 other cars: **46/46 identical**; HOMURA differs only by the interior.
  * flag ON — HOMURA exterior only (interior group + door-card groups excluded): **identical at 0.05 and 0.10**.
  * `?homuraInterior=0`: **48/48 identical** (all 24 cars incl. HOMURA). `ENABLE_HOMURA_INTERIOR=false`: **48/48 identical**.
* Render 19 (`19_interior_disabled.png`) shows the stock cabin with `?homuraInterior=0`.

## 3. Voxel budget (headless, `interior-stats.json`)

| Exterior voxel | Interior voxels | 2 cm | 1 cm | 0.8 cm | Triangles | Meshes (browser) | Interior build (headless Node, 2 vCPU) |
|---|---|---|---|---|---|---|---|
| 0.05 m | 337,071 | 31,949 | 301,017 | 4,105 | 63,082 | 101 | 1.1–1.2 s (dash 0.31 s, mesh 0.28 s) |
| 0.10 m | 313,635 | 30,080 | 279,450 | 4,105 | 60,560 | 100 | 0.84–0.86 s |

Interior is not built at voxel 0.2 / 0.4 (same rule as the stock cabin: interior only below 0.2).
0.8 cm is used only for the meter cluster, needles and hazard cap. Interior voxels never mix with the 5 cm exterior grid.

`clipRemoved.dashboard` (33,384 @0.05 / 45,913 @0.10) was investigated: every removed voxel lies in the hidden forward
part of the dash buried in the cowl/firewall (z −0.635…−0.525). At 0.10 the coarser cowl cells additionally trim a
6 cm strip under the windscreen base (y 0.80–0.90, z −0.515…−0.455) that is covered by the exterior cowl voxels — intended
anti-penetration trimming; the visible dash surface is intact (renders 04 / 16).

## 4. Interior LOD (independent of the exterior LOD)

| Tier | Enter ≥ / leave < (m) | Content | Meshes / triangles @0.05 |
|---|---|---|---|
| INT_NEAR | — / 9.0 | everything | 101 / 63,084 |
| INT_MID | 9.6 / 12.9 | main assemblies (fine controls, numerals, needles, switches hidden) | 70 / 60,408 |
| INT_FAR | 13.8 / 17.8 | primary forms (tub, dash, seats, door cards, roof, rear) | 26 / 53,448 |
| INT_HIDDEN | 19.0 / — | nothing | 0 / 0 |

Forced to INT_NEAR in cockpit view. Shadows from interior meshes only at INT_NEAR. Exterior tier thresholds untouched;
voxels are never enlarged with distance. Verified in the browser (`runtime-test.json`: 6 m NEAR, 10 m MID, 15 m FAR, 24 m HIDDEN, back to NEAR).

## 5. Verification results (final build)

All runs below are on the final `release/voxel-horizon.html` (1,000,984 B).

| Check | Result |
|---|---|
| `tools/check.py` | Runtime external URLs NONE · JS syntax PASS · 2 script blocks · Three.js + MIT PASS |
| `tools/browser-test.cjs` | exit 0 · page errors [] · external requests [] |
| `tools/quality-regression.cjs` | exit 0 · `interior true` for 24/24 cars (HOMURA: interiorAudit pass, sync/beam true) |
| `tools/catalogue-test.cjs` | exit 0 (24 cars × 4 LODs) |
| `tools/homura/rollback-test.cjs` | fail 0 (see §2) |
| `tools/homura/runtime-test.cjs` → `runtime-test.json` | bar shown only for HOMURA · `D` opens only driver door (R 1.02 / L 0) · `A` adds passenger · `D` again closes driver only · shared `O` opens both and resets per-door targets · shared button closes both (0 / 0) · hazard on/off · cockpit eye at (0.375, 0.96, 0.335) local, fov 58, frustum offset 0 → restored to fov 36 / offset 0.2 on `Esc` · interior LOD NEAR→MID→FAR→HIDDEN→NEAR by distance · LOD rebuild disposes old interior · voxel 0.2 → no interior, bar hidden · switching car while in cockpit exits cockpit immediately, keys ignored on other cars · save keys unchanged (`version, modelRevision, selected, paint, finish, wheelColor, lights, lod, wheelDesign, quality`) · errors [] · external requests [] |
| `tools/homura/qa-render.cjs` | 30 renders, page errors [] (both pages) |
| Headless audit (`interior-stats.json`) | `interiorAudit.passed = true` at 0.05 and 0.10 (seat roof ≥ 0.065, side ≥ 0.04, rear ≥ 0.025) |

## 6. QA renders (`qa/homura-interior/`, summary: `00_summary_sheet.png`, per-shot stats: `qa-render-log.json`)

| # | File(s) | What to look at |
|---|---|---|
| 1 | `01_driver_door_open.png` | right (+X) driver door fully open, card inside, flush outer handle intact |
| 2 | `02_passenger_door_open.png` | left (−X) passenger door fully open |
| 3 | `03_doors_a_closed` … `e_reclosed`, `f_independent` | closed → slight → half → full → re-closed; driver full + passenger 0.35 |
| 4 | `04_dashboard.png` | wraparound dash, binnacle, centre stack, glovebox, passenger footrest |
| 5 | `05_meter_closeup.png` | 5 recessed white dials, chrome rings, red needles, tach 8–9 red zone |
| 6 | `06_steering_closeup.png` | 3-spoke wheel, horn pad without logo, column + stalks |
| 7–9 | `07_recaro_front`, `08_seat_side`, `09_seat_back` | bolsters, harness holes, carbon-kevlar shell, belts |
| 10–11 | `10_center_console`, `11_shifter_handbrake` | hazard, 3 climate dials, audio, red-stitched boot / knob / handbrake |
| 12 | `12_pedals_footwell.png` | RHD clutch / brake / accelerator, dead pedal |
| 13 | `13_door_card_driver`, `13_door_card_passenger` | individual cards: driver AC vent + switches + red lock tab; passenger grab handle |
| 14 | `14_headliner_mirror.png` | headliner, header rail, rear-view mirror, pillar trims |
| 15 | `15_rear_storage.png` | lidded bins, partition, no rear seats |
| 16 | `16_driver_view.png` | real cockpit toggle (button click), not a test camera |
| 17 | `17_through_window_driver`, `17_through_windscreen`, `17_through_rear_glass` | interior seen through glazing |
| 18 | `18_lod_a_near` … `d_hidden` | interior tier at 6 / 11.5 / 16 / 22 m |
| 19 | `19_interior_disabled.png` | `?homuraInterior=0` → stock cabin |

Renders 1–15 use a test-only camera pose injected through the cockpit pathway (QA script only, not shipped).
Renders are SwiftShader (software GL) captures at 1280×800.

## 7. Sec 24 checklist

| Item | Status |
|---|---|
| References downloaded, verified, viewed, table | ✅ `references/homura-interior/ACQUISITION.md` (ref13 direct GET 403 recorded) |
| Exterior 100% preserved (incl. flush handles, exterior LOD) | ✅ hash-identical at 0.05 / 0.10 |
| Other 23 cars, save, selection, common UI, title untouched | ✅ hash-identical / save keys identical / title verified in browser |
| 2-seater, Type A RECARO red buckets, no rear seats | ✅ |
| Driver right / passenger left; passenger seat mirrored | ✅ (`Grid.mirrorFrom`, renders 07–09) |
| Voxel sizes 2 cm / 1 cm / 0.8 cm sparingly; not mixed with 5 cm | ✅ |
| No real logos, no neon | ✅ (bright console strips replaced by satin; glow only on real lamps/dials) |
| Steering connected to `model.steering` | ✅ `steering wheel` group |
| Gauges driven only by real state | ✅ speedo from wheel-spin preview; tach/boost/temp/fuel rest at 0 (no engine data exists) |
| Independent L/R doors, no lag / gap / protrusion | ✅ cards are children of the door groups (zero lag); visual check renders 01–03, 13 |
| Glazing transparency sort intact | ✅ interior materials opaque; glass unchanged |
| Driver-seat camera toggles with orbit | ✅ `C` / button / `Esc` |
| 4-tier interior LOD, exterior LOD unchanged, voxels not enlarged | ✅ |
| Geometry merged per material, full dispose on rebuild | ✅ `HomuraInteriorLOD.dispose` (99 geometries, 23 materials, 1 texture @0.05) |
| Kill-switch + query rollback | ✅ |
| Backup, staged saves, release html + zip | ✅ |

## 8. Unresolved / known limitations (honest list)

1. **Window glass vs headliner**: the preserved exterior voxelises most of the greenhouse as glass; the headliner is
   therefore only built under the opaque roof (z 0.0–0.6). From inside, looking up toward the windscreen header shows the
   glass, not trim. Changing this would require touching the exterior (forbidden).
2. **Sun visors** are folded flush to the headliner and read only weakly in render 14.
3. **Steering stitching** at 1 cm reads as discrete red blocks rather than a fine seam (0.8 cm reserved for gauges per budget).
4. **Gauge values**: no RPM / boost / temperature / fuel simulation exists in the showroom, so those needles rest at 0;
   speedometer only moves while the wheel-spin preview runs. Dial numerals are generic (no unverifiable markings asserted).
5. **Interior LOD gains** are mostly in draw calls (101 → 70 → 26 meshes); triangles drop modestly (63 k → 60 k → 53 k)
   because the large primary forms (seats, tub, dash) live in the FAR layer by design.
6. **Headliner fill**: the headliner uses a constant low emissive "cabin bounce" term because the downward-facing
   fabric otherwise receives no light from the studio rig.
7. **Visual QA** was performed on SwiftShader captures; GPU rendering on real hardware was not available here.
8. Door-card fit was checked visually at closed / 0.15 / 0.5 / 1.0 / re-closed and in the browser runtime test; there is
   no automated per-frame gap metric for the door cards.
