# VoltBench SPECS — Spatial PCB & Soldering Assistant

Built for **Learn AR with SPECS** (`$2,500 USD`), designed specifically for Snap SPECS glasses (`37° × 32°` narrow FOV, `~1 m` focus plane, additive display, hands-free Spectacles Interaction Kit pinch + UIKit 4.0 `System3` controls).

## What It Does
- Anchors a real-scale virtual electronics workbench (`24 cm × 16 cm` emerald FR-4 PCB with 4 gold solder pads: `3V3`, `GND`, `I2C SDA`, `I2C SCL`, MCU package silhouette, copper rails, and glowing cyan bus trace) comfortably below eye level (`~58–82 cm` depth).
- Shows bright additive telemetry beside only the **active** solder pad (`VoltBenchHUD` at `Y=+2 cm, Z=-82 cm`), keeping both soldering hands unobstructed.
- **`Verify Pad` (`ProbePadButton`)**: Simulates multimeter probe verification (`3.31V DC OK (42mA)` etc.) with probe counter.
- **`Next Pad` (`NextPadButton`)**: Lights a green completion LED (`DoneLED_0..3`) over each soldered pad and advances `ActiveHalo` sequentially across Pads `1 -> 4`.
- **Out-of-View Peripheral Alert**: Completing `4/4` pads fires a spatial continuity chime (`Assets/Audio/bench_chime.wav`) and an animated amber directional chevron (`PsuChevron`, `CHECK PSU ->`) pointing right toward **`PSUStation`** (`+35°` off-axis).
- **`BenchPSUButton` (`PSU 3.3V`)**: Turning right reveals `PSUStation`; pinching verifies live power (`Board Verified — 3.31V PSU Live`) and clears the alert chevron.
- **`Reset` (`ResetBenchButton`)**: Resets state cleanly back to `Step 1/4: 3V3 Power Rail` (`0/4 Pads Complete`).

## Verification & Quality Checks
- **Interactive Preview (`SPECS 27`, `Sunlit Room`)**: All 9 states (`Startup`, `ProbePadButton`, `NextPadButton 1..4` + green `DoneLED`s, `CHECK PSU ->` amber chevron, camera look-right `+32°` to `PSUStation`, `BenchPSUButton -> Board Verified`, `ResetBenchButton`) driven live with `PreviewInteractTool` & `MovePreviewCamera`.
- **Automated LEAF Scenario (`Assets/Tests/VoltBenchFullFlowScenario.ts`)**: `voltbench-full-flow` passes end-to-end in Lens Studio `5.25.1` using `DefaultLeafInteractor` (`UIKit 4.0.0`, `InteractionKit 4.0.0`, `Leaf 4.0.1`).

## Project Structure
- [`VoltBenchSPECS/`](VoltBenchSPECS) — Complete Snap Lens Studio `5.25.1` `.esproj` project (`Assets/Scripts/VoltBenchPanelUI.ts`, `VoltBenchMain.ts`, `UIKitHelpers.ts`, `Assets/Tests/VoltBenchFullFlowScenario.ts`, `LeafIndex.ts`, `Assets/Audio/bench_chime.wav`)
- [`devpost/design-brief.md`](devpost/design-brief.md) — Spatial AR design brief, FOV math, comfort targets, preview stand-ins, and done criteria
- [`devpost/DEVPOST_SUBMISSION.md`](devpost/DEVPOST_SUBMISSION.md) — Devpost judge criteria matrix, story, and submission metadata
- [`screenshots/`](screenshots) — Captured live `SPECS 27` Interactive Preview frames across all states

## SPECS Judge Criteria & Reproducibility
| Criterion | How VoltBench SPECS Solves It | Verification |
| :--- | :--- | :--- |
| **`37° × 32°` FOV Discipline** | Anchors PCB at `58–82 cm` below eye level (`Y=-16.5`) and keeps telemetry on one `System3` panel (`Y=+2, pitch=-7°`). | Zero clipping across 9 `SPECS 27` live screenshots. |
| **Hands-Free Ergonomics** | Low-arm UIKit 4.0 pinch capsules (`Verify Pad`, `Next Pad`, `Reset`, `PSU 3.3V`) with collider auto-fit (`fitElementCollider`). | `voltbench-full-flow` LEAF E2E scenario passes cleanly. |
| **Out-of-View Spatial Cue** | Localized `bench_chime.wav` + animated amber `CHECK PSU ->` chevron guide the user `+35°` right to `PSUStation`. | Verified right-pan pinch clears alert to `Board Verified`. |
| **Zero-Error Build** | Pure TypeScript (`VoltBenchMain.ts`, `VoltBenchPanelUI.ts`, `UIKitHelpers.ts`) + automated LEAF verification. | `RecompileTypeScriptTool: succeeded` (`0` errors). |
