import {
  TextRole,
  UI_THEME,
  DYNAMIC_TEXT_Z_OFFSET,
  applyTheme,
  rgba,
  panelRoot,
  obj,
  contentHost,
  flexColumn,
  flexRow,
  dynamicText,
  addButton,
  makeFixedFrame,
  makeCardRect,
  FlexItem,
  FlexLayout,
  FlexAlign,
  FlexJustify,
} from "./UIKitHelpers"
import { CanvasController } from "UIKit.lspkg/Scripts/Utility/CanvasController"
import Event from "InteractionKit.lspkg/Utils/Event"

interface DisplayState {
  step: string
  progress: string
  telemetry: string
  hint: string
}

/**
 * Spatial Workbench UI for VoltBench SPECS (UIKit 4.0 / System3).
 * Fixed HUD panel positioned comfortably below eye level above the PCB,
 * plus an auxiliary peripheral BenchPSUButton trigger mounted on the PSU unit.
 */
@component
export class VoltBenchPanelUI extends BaseScriptComponent {
  @input
  panelDistanceCm: number = 85

  @input
  @allowUndefined
  psuButtonMount?: SceneObject

  public readonly onProbePad = new Event<void>()
  public readonly onNextPad = new Event<void>()
  public readonly onResetBench = new Event<void>()
  public readonly onPsuTrigger = new Event<void>()

  private stepText: Text | null = null
  private progressText: Text | null = null
  private telemetryText: Text | null = null
  private hintText: Text | null = null
  private pendingState: DisplayState = {
    step: "Step 1/4: 3V3 Power Rail",
    progress: "0/4 Pads Complete",
    telemetry: "Standby — Probe active pad",
    hint: "Pinch Verify Pad or Next Pad",
  }

  onAwake(): void {
    applyTheme()
    const host = this.getSceneObject()
    const root = panelRoot(host, "VoltBenchHUD", new vec3(0, 2, -this.panelDistanceCm))
    new CanvasController(root).ensure(new vec2(46, 26))

    const frame = makeFixedFrame(root)
    frame.innerSize = new vec2(44, 24)
    frame.onInitialized.add(() => {
      const content = contentHost(root, "VoltBenchContent")
      const col = flexColumn(content, 42, 22, {
        gap: 0.9,
        padX: 1.5,
        padY: 1.2,
        justify: FlexJustify.SpaceBetween,
        align: FlexAlign.Center,
      })

      this.stepText = dynamicText(col, this.pendingState.step, "Headline2", 39, 3.6, new vec4(0.95, 0.98, 1.0, 1.0))
      this.stepText.getSceneObject().name = "StepLabel"

      this.progressText = dynamicText(col, this.pendingState.progress, "Callout", 39, 2.8, new vec4(0.35, 0.92, 0.85, 1.0))
      this.progressText.getSceneObject().name = "ProgressLabel"

      // Telemetry readout backed by rounded card plate inside the panel
      const cardRow = obj(col, "TelemetryCard")
      const cardItem = cardRow.createComponent(FlexItem.getTypeName()) as FlexItem
      cardItem.overrideWidth = 39
      cardItem.overrideHeight = 4.2
      makeCardRect(cardRow, 39, 4.2, {
        cornerRadius: 0.9,
        color: rgba(new vec3(0.11, 0.14, 0.18), 0.88),
        border: false,
      })
      const telFlex = flexRow(cardRow, 39, 4.2, {
        padX: 1.0,
        padY: 0.4,
        justify: FlexJustify.Center,
        align: FlexAlign.Center,
      })
      this.telemetryText = dynamicText(
        telFlex,
        this.pendingState.telemetry,
        "Body",
        37,
        3.2,
        new vec4(1.0, 0.95, 0.72, 1.0)
      )
      this.telemetryText.getSceneObject().name = "TelemetryLabel"
      this.telemetryText.getSceneObject().getTransform().setLocalPosition(new vec3(0, 0, DYNAMIC_TEXT_Z_OFFSET * 2))

      this.hintText = dynamicText(col, this.pendingState.hint, "Caption", 39, 2.4, new vec4(0.72, 0.82, 0.92, 1.0))
      this.hintText.getSceneObject().name = "HintLabel"

      const btnRow = flexRow(col, 40, 6.2, {
        gap: 1.4,
        justify: FlexJustify.SpaceBetween,
        align: FlexAlign.Center,
      })
      btnRow.name = "ControlButtonRow"
      const rowItem = btnRow.createComponent(FlexItem.getTypeName()) as FlexItem
      rowItem.overrideWidth = 40
      rowItem.overrideHeight = 6.2

      const probeBtn = addButton(btnRow, "Verify Pad", 13.5, 5.8, () => this.onProbePad.invoke(), {
        variant: { shape: "Capsule", style: "Secondary" },
      })
      probeBtn.button.getSceneObject().name = "ProbePadButton"

      const nextBtn = addButton(btnRow, "Next Pad", 13.5, 5.8, () => this.onNextPad.invoke(), {
        variant: { shape: "Capsule", style: "Primary" },
      })
      nextBtn.button.getSceneObject().name = "NextPadButton"

      const resetBtn = addButton(btnRow, "Reset", 10.0, 5.8, () => this.onResetBench.invoke(), {
        variant: { shape: "Capsule", style: "Ghost" },
      })
      resetBtn.button.getSceneObject().name = "ResetBenchButton"

      const colLayout = col.getComponent(FlexLayout.getTypeName()) as FlexLayout | null
      if (colLayout) colLayout.refreshChildren()
      const btnLayout = btnRow.getComponent(FlexLayout.getTypeName()) as FlexLayout | null
      if (btnLayout) btnLayout.refreshChildren()
    })

    this.buildPeripheralPsuPanel(host)
  }

  private buildPeripheralPsuPanel(fallbackParent: SceneObject): void {
    const psuRootHost = this.psuButtonMount ?? fallbackParent
    const psuRoot = panelRoot(psuRootHost, "VoltBenchPsuPanel", new vec3(0, 8.5, 3))
    new CanvasController(psuRoot).ensure(new vec2(22, 11))

    const psuFrame = makeFixedFrame(psuRoot)
    psuFrame.innerSize = new vec2(20, 9.5)
    psuFrame.onInitialized.add(() => {
      const content = contentHost(psuRoot, "PsuContent")
      const row = flexRow(content, 19, 8.5, {
        justify: FlexJustify.Center,
        align: FlexAlign.Center,
      })
      const psuBtn = addButton(row, "PSU 3.3V", 16.5, 6.0, () => this.onPsuTrigger.invoke(), {
        variant: { shape: "Capsule", style: "Primary" },
      })
      psuBtn.button.getSceneObject().name = "BenchPSUButton"
      const rowLayout = row.getComponent(FlexLayout.getTypeName()) as FlexLayout | null
      if (rowLayout) rowLayout.refreshChildren()
    })
  }

  public updateDisplay(stepLine: string, progressLine: string, telemetryLine: string, hintLine: string): void {
    this.pendingState = {
      step: stepLine,
      progress: progressLine,
      telemetry: telemetryLine,
      hint: hintLine,
    }
    if (this.stepText) this.stepText.text = stepLine
    if (this.progressText) this.progressText.text = progressLine
    if (this.telemetryText) this.telemetryText.text = telemetryLine
    if (this.hintText) this.hintText.text = hintLine
  }
}
