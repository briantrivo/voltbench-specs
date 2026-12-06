---
status: ready-for-build
---

# Design brief: VoltBench SPECS

## The one spatial moment
You sit at your electronics workbench holding a soldering iron in one hand and solder wire in the other while looking down at a 24 cm x 16 cm circuit board. Instead of glancing away to a laptop schematic, bright cyan and amber spatial markers lock right next to the single target solder pad (`GPIO / SDA / 3V3 / GND`), show its polarity and thermal dwell timer only while you solder it, and chime with a subtle edge arrow if a peripheral safety check lies outside your current gaze.

## Why it belongs on glasses
- Uses: **shares your view** (focuses on the workbench spot you are inspecting) + **draws in the world** (anchors real-scale pad rings, pin names, and thermal countdown directly above the PCB at ~75 cm) + **leaves your body free** (keeps both hands holding tools without picking up a phone or turning toward a monitor).
- Why it's better than the phone or laptop version: Switching eyes between tiny 2 mm PCB silkscreen labels and a schematic on a laptop breaks hand steadiness while holding a 350°C soldering iron and risks bridging pads. SPECS keeps one forgiving reticle + status ring anchored at eye-rest distance right beside the active pad.

## Product or overlay
- Type: **overlay** (workbench spatial guide responding to active circuit board pads and soldering progress).
- What the real version would sense: On physical SPECS glasses, computer vision / board fiducial tracking would localize the PCB corners and detect soldering iron proximity + dwell duration per pad.
- Stand-in for the preview: Because Lens Studio Interactive Preview runs in a simulated room without physical glasses camera feed or a real PCB, the Lens places a real-scale virtual 3D PCB Workbench (60 cm wide table + 24 cm x 16 cm PCB with 4 color-coded pad stations + peripheral Safety Power Module station) 85 cm in front of the user and 25 cm below eye level. Two explicit SIK stand-in pinch buttons — **Verify Pad (`ProbePadButton`)** and **Soldering Complete / Next (`NextPadButton`)** — trigger pad validation and step progression so every flow is fully testable by mouse pinch and LEAF.

## Where things live
- Where the user is looking during the main task: Slightly downward (~15-20° below horizon) at the virtual PCB centered 85 cm ahead (`~0.85 m` focus plane, comfortably inside SPECS `37° tall x 32° wide` FOV).
- **Virtual Workbench & PCB**: Floor-anchored workbench 85 cm ahead, tabletop height 75 cm below camera, holding a 24 cm x 16 cm PCB with 4 spaced solder pads (`3V3 Power`, `GND Ground`, `I2C SDA`, `I2C SCL`) plus a peripheral `Bench PSU Toggle` 45 cm to the right.
- **Active Pad Halo & Pin Callout**: Sits 4 cm above the currently active pad (glowing high-contrast cyan ring + floating pin tag `12 cm` wide, bright white/cyan text on transparent additive backdrop — zero opaque black fills).
- **Thermal Dwell Arc & Progress Pill**: Compact light-cyan status badge `10 cm` to the upper-left of the active pad (`Step 1/4 | 3V3 Rail`), hiding detailed checklist rows while actively soldering so the board stays unobstructed.
- **Action Bar (2 oversized targets max)**: Anchored along the front edge of the workbench (75 cm ahead, 30 cm below eye level, 14 cm x 7 cm hitboxes) so arms stay low and comfortable: `NextPadButton` ("Mark Pad Done") and `ProbePadButton` ("Probe Voltage"), plus a compact `ResetBenchButton` (`10 cm x 6 cm`) tucked to the left edge.
- **Out-of-View Alert Chevron**: Appears at the inner edge of gaze (60 cm depth, bright amber directional arrow + soft audio chime) ONLY when Step 4 completes or Power Rail Inspection requires looking toward the peripheral `Bench PSU` module outside central FOV.

## Hands and input
- **Pinch (`NextPadButton`)**: Marks current pad soldered, plays soft confirmation tone, advances ring to the next pad (`1 -> 2 -> 3 -> 4 -> Complete`), and updates step indicator.
- **Pinch (`ProbePadButton`)**: Runs simulated multimeter continuity/polarity check on the active pad and shows `3.31V OK` / `GND 0.00V OK` / `Pull-up 4.7k OK` badge for 3 seconds before fading back out.
- **Pinch (`ResetBenchButton`)**: Resets all 4 pads to unsoldered (`Step 1/4`, `0/4 Complete`) and hides completion banner.
- **Pinch (`BenchPSUButton` on peripheral module)**: Toggles bench rail power test (`STANDBY` <-> `LIVE 3.3V VERIFIED`) when prompted by out-of-view chevron, clearing the chevron and chime.
- Targets are large (`>= 10 cm`), well-spaced, highlight brightly on hover/pinch via Spectacles Interaction Kit (`Interactable`) + UI Kit, and avoid raised-arm fatigue.

## When things show
- **Active Pad Ring & Pin Callout**: Shown only over the current target pad; completed pads shrink to a subtle quiet lime dot (`2 cm`) so visual noise disappears as you progress.
- **Probe Voltage Telemetry Pill**: Appears when `ProbePadButton` is pinched and auto-collapses to compact mode on step change or after timer tick.
- **Out-of-View Safety Chevron & Chime**: Hidden during Steps 1–4 while looking at the PCB; activates only after all 4 pads are soldered (`Step 4 -> Final PSU Check`) or if PSU alert fires off-axis, and clears once the user turns toward and pinches `BenchPSUButton`.

## Done criteria
Each criterion can be checked directly in Lens Studio Interactive Preview (SPECS 27) and automated via LEAF scenarios:
1. On scene start, the workbench (`24 cm x 16 cm` PCB) sits comfortably centered ~85 cm in front of the user, showing `StepLabel` = `Step 1/4: 3V3 Power`, active pad ring over Pad 1, and readable bright additive typography.
2. Pinching `ProbePadButton` via SIK updates `TelemetryLabel` from idle to the live pad check reading (e.g., `3.31V Rail OK`) and increments diagnostic count.
3. Pinching `NextPadButton` advances the active spatial ring sequentially through Pads 1 → 2 → 3 → 4, updating `StepLabel` and marking completed pads with subtle green completion indicators (`ProgressLabel` -> `1/4`, `2/4`, ..., `4/4`).
4. Reaching `4/4` triggers the peripheral `BenchPSUButton` final inspection phase (revealing the amber directional alert chevron + audio cue), and pinching `BenchPSUButton` clears the alert and sets status to `Board Verified`.
5. Pinching `ResetBenchButton` cleanly resets the workbench back to `Step 1/4: 3V3 Power` (`0/4` complete) for unlimited replay.

## Out of scope
- Live camera ML object detection of real physical PCBs or hot soldering irons (simulated explicitly via virtual PCB + SIK stand-in controls in preview).
- Multi-user shared network sessions or external cloud persistence.

## Risks and open questions
- **Logic proven (via Preview + LEAF):** Step progression, pad marker anchoring in real-scale cm, hover/pinch responsiveness via SIK/UI Kit, additive readability on bright colors, alert chevron + reset state machine.
- **Feel unproven (requires physical SPECS glasses):** True optical transparency contrast against varied workshop lighting, 6DoF drift on tiny 2.54 mm headers over 30+ minutes, and real hand-tracking occlusion when holding metallic soldering tools.

## Build notes for CLAD
- Target platform: **SPECS** (`SPECS 27` in Preview). Camera uses `Device Tracking (World)`.
- Use **Spectacles Interaction Kit (`Interaction Kit >= 4.0`)** + **UI Kit** + **LEAF (`>= 4.0`)** so every control supports mouse pinch in Interactive Preview and automated `DefaultLeafInteractor` scenarios.
- Keep all UI light/glowing on additive display (cyan `#38BDF8`, mint `#34D399`, amber `#FBBF24`, crisp white `#F8FAFC`; zero black opaque panels).
- Implement full TypeScript state controller (`VoltBenchController.ts`) + automated LEAF scenarios under `Assets/Tests/`:
  - `StartupAndProbeScenario.ts` (Criterion 1 & 2)
  - `PadProgressionScenario.ts` (Criterion 3)
  - `SafetyCheckAndResetScenario.ts` (Criterion 4 & 5)
