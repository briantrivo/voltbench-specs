# Devpost Submission Pack — Learn AR with SPECS

- **Hackathon URL:** https://learn-specs.devpost.com/ (`$2,500 USD` cash prize pool, deadline `Dec 8, 2026 05:00 VN`)
- **Project Name:** `VoltBench SPECS`
- **Elevator Pitch (200 chars):** Hands-free spatial PCB soldering assistant for SPECS smart glasses (`37° × 32°` FOV): pad-locked voltage telemetry, UIKit 4.0 pinch controls, and peripheral audio/arrow safety cues.
- **GitHub Repository:** https://github.com/briantrivo/voltbench-specs
- **Demo Video (< 3 min):** https://youtu.be/ykblz4_yCdY (`66s`, `1920×1080 H.264 + AAC` in `SPECS 27` Interactive Preview; local source: `demo/voltbench_specs_demo_1080p.mp4`)
- **Built With:** `snap-lens-studio`, `spectacles`, `typescript`, `uikit`, `spectacles-interaction-kit`, `leaf`

## Inspiration
While soldering or probing fine-pitch electronics, glancing up from a `350°C` iron to a schematic or multimeter on a laptop breaks hand steadiness and risks bridging adjacent pins. Snap SPECS glasses solve this natively: the lens shares your downward workbench view, anchors bright additive guides onto the circuit board at rest distance, and keeps both hands free.

## What It Does
1. **World-Locked Spatial Workbench (`SPECS 27`)**: Places a real-scale `24 cm × 16 cm` emerald FR-4 PCB (`3V3`, `GND`, `I2C SDA`, `I2C SCL` copper pads, glowing cyan trace, MCU package silhouette) ~`58–82 cm` ahead and slightly below eye level so both your hands and board stay unobstructed.
2. **UIKit 4.0 `System3` Hands-Free Control Bar**: Oversized capsule pinch targets (`Verify Pad` / `ProbePadButton`, `Next Pad` / `NextPadButton`, `Reset` / `ResetBenchButton`) sit cleanly inside the `37° × 32°` narrow FOV, keeping arms low and resting.
3. **Step-by-Step Pad Progression & Green DoneLEDs**: Pinching `Verify Pad` displays instant rail telemetry (`3.31V DC OK (42mA)`, `0.00V / 0.2 Ohm OK`, `Pull-up 4.7k Ohm OK`, `400kHz Idle High OK`). Pinching `Next Pad` ignites a bright emerald `DoneLED` over each completed solder joint and glides the glowing cyan `ActiveHalo` to the next rail.
4. **Out-of-View Safety Cue (`PsuChevron` + Spatial Chime)**: Upon `4/4` completion, `VoltBench SPECS` triggers a synthesized two-tone multimeter chime (`bench_chime.wav`) localized at the off-axis **`PSUStation`** (`+35°` right) and displays an animated amber `CHECK PSU ->` arrow. Looking right reveals `PSUStation`; pinching **`BenchPSUButton`** (`PSU 3.3V`) clears the alert and confirms `Board Verified — 3.31V PSU Live`.

## How We Built It & Automated Verification
- Built in **Snap Lens Studio `5.25.1`** targeting **`SPECS 27`** (`Perspective Camera + DeviceTracking World`, `Sunlit Room` interactive simulation).
- **Zero-error TypeScript (`RecompileTypeScriptTool: succeeded`)** across [`VoltBenchPanelUI.ts`](../VoltBenchSPECS/Assets/Scripts/VoltBenchPanelUI.ts), [`VoltBenchMain.ts`](../VoltBenchSPECS/Assets/Scripts/VoltBenchMain.ts), and [`UIKitHelpers.ts`](../VoltBenchSPECS/Assets/Scripts/UIKitHelpers.ts).
- **Design Brief**: Includes full AR design brief at [`devpost/design-brief.md`](design-brief.md).
- **Verified End-to-End in Live Interactive Preview & LEAF**: Both live `PreviewInteractTool` simulation and automated **LEAF 4.0.1** scenario [`voltbench-full-flow`](../VoltBenchSPECS/Assets/Tests/VoltBenchFullFlowScenario.ts) (`DefaultLeafInteractor`) executed cleanly and passed all assertions (`Startup -> ProbePadButton -> NextPadButton 1..4 -> BenchPSUButton -> Board Verified -> ResetBenchButton`).

## SPECS Judge Criteria & Verification Matrix
| SPECS Design Criterion | Implementation in VoltBench SPECS | Automated & Live Verification |
| :--- | :--- | :--- |
| **Narrow `37° × 32°` FOV & Eye Comfort** | Compact PCB workbench anchored `~58–82 cm` away below eye level (`WorkbenchRoot Y=-16.5`) with single centered `VoltBenchHUD` (`Y=+2 cm`, `-7°` pitch). | Verified zero panel/PCB clipping across all 9 live `SPECS 27` (`Sunlit Room`) screenshots. |
| **Hands-Free Micro-Interaction** | Oversized UIKit 4.0 `System3` capsule pinch buttons (`ProbePadButton`, `NextPadButton`, `ResetBenchButton`) + localized `BenchPSUButton` keeping arms low. | Live `PreviewInteractTool` trigger + LEAF `voltbench-full-flow` `DefaultLeafInteractor` pass (`0` UI overlaps). |
| **Unobstructed Soldering Focus** | Bright additive telemetry + cyan `ActiveHalo` highlight ONLY the active solder pad; completed pads show concise emerald `DoneLED_0..3` indicators. | Verified sequential state transition `3V3 -> GND -> I2C SDA -> I2C SCL` in preview & LEAF. |
| **Out-of-View Spatial Guidance** | On `4/4` completion, spatial two-tone continuity chime (`bench_chime.wav`) fires at `PSUStation` (`+35°` right) paired with animated amber `PsuChevron` (`CHECK PSU ->`). | Verified camera pan (`+32°` right) reveals `PSUStation`; `BenchPSUButton` clears alert to `Board Verified — 3.31V PSU Live`. |
| **Code Quality & Judge Reproducibility** | Strictly typed TypeScript (`0` errors) + checked-in **Design Brief** ([`devpost/design-brief.md`](design-brief.md)) + 1-click LEAF E2E suite. | `RecompileTypeScriptTool: succeeded`; `run_leaf_scenario("voltbench-full-flow") -> status: succeeded`. |
