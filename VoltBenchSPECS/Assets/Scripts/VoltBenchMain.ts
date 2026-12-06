import { VoltBenchPanelUI } from "./VoltBenchPanelUI"
import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"

interface PadSpec {
  id: string
  pinName: string
  reading: string
  localOffsetCm: vec3
}

const PCB_PADS: PadSpec[] = [
  { id: "pad_3v3", pinName: "3V3 Power Rail", reading: "3.31V DC OK (42mA)", localOffsetCm: new vec3(-7.5, 0.85, 2.5) },
  { id: "pad_gnd", pinName: "GND Reference", reading: "0.00V / 0.2 Ohm OK", localOffsetCm: new vec3(-2.5, 0.85, 2.5) },
  { id: "pad_sda", pinName: "I2C SDA Data", reading: "Pull-up 4.7k Ohm OK", localOffsetCm: new vec3(2.5, 0.85, 2.5) },
  { id: "pad_scl", pinName: "I2C SCL Clock", reading: "400kHz Idle High OK", localOffsetCm: new vec3(7.5, 0.85, 2.5) },
]

@component
export class VoltBenchMain extends BaseScriptComponent {
  @input
  panelUI!: VoltBenchPanelUI

  @input
  activeHalo!: SceneObject

  @input
  psuChevron!: SceneObject

  @input
  @allowUndefined
  benchPsuObject?: SceneObject

  @input
  @allowUndefined
  chimeAudio?: AudioComponent

  @input
  @allowUndefined
  doneLed0?: SceneObject

  @input
  @allowUndefined
  doneLed1?: SceneObject

  @input
  @allowUndefined
  doneLed2?: SceneObject

  @input
  @allowUndefined
  doneLed3?: SceneObject

  private currentIndex = 0
  private probeCount = 0
  private psuVerified = false
  private baseHaloScale: vec3 = vec3.one()

  onAwake(): void {
    if (!this.panelUI || !this.activeHalo || !this.psuChevron) {
      print("VoltBenchMain: missing required @input references — check VirtualScene wiring.")
      return
    }
    this.baseHaloScale = this.activeHalo.getTransform().getLocalScale()
    this.psuChevron.enabled = false

    this.panelUI.onProbePad.add(() => this.handleProbe())
    this.panelUI.onNextPad.add(() => this.handleNextPad())
    this.panelUI.onResetBench.add(() => this.handleReset())
    this.panelUI.onPsuTrigger.add(() => this.handlePsuVerify())

    // Optional physical collider interactable fallback on BenchPSU object if also wired
    if (this.benchPsuObject) {
      const psuInteractable = this.benchPsuObject.getComponent(Interactable.getTypeName()) as Interactable | null
      if (psuInteractable) {
        psuInteractable.onTriggerEnd.add(() => this.handlePsuVerify())
      }
    }

    // Subtle visual pulse on the active halo & peripheral chevron
    this.createEvent("UpdateEvent").bind(() => {
      const t = getTime()
      if (this.activeHalo.enabled) {
        const s = 1.0 + 0.12 * Math.sin(t * 4.0)
        this.activeHalo.getTransform().setLocalScale(new vec3(this.baseHaloScale.x * s, this.baseHaloScale.y, this.baseHaloScale.z * s))
      }
      if (this.psuChevron.enabled) {
        const bob = Math.sin(t * 5.0) * 0.8
        const p = this.psuChevron.getTransform().getLocalPosition()
        this.psuChevron.getTransform().setLocalPosition(new vec3(17.5 + bob, p.y, p.z))
      }
    })

    this.syncVisuals("Standby — Probe active pad")
  }

  private handleProbe(): void {
    this.probeCount += 1
    if (this.currentIndex < PCB_PADS.length) {
      const pad = PCB_PADS[this.currentIndex]
      print(`[VoltBench] Probed ${pad.pinName}: ${pad.reading}`)
      this.syncVisuals(`Probe #${this.probeCount}: ${pad.reading}`)
    } else {
      this.syncVisuals(this.psuVerified ? "Board Verified — All Rails Nominal" : "Turn right to pinch Bench PSU")
    }
  }

  private handleNextPad(): void {
    if (this.currentIndex < PCB_PADS.length) {
      this.currentIndex += 1
    }
    if (this.currentIndex >= PCB_PADS.length && !this.psuVerified) {
      this.psuChevron.enabled = true
      if (this.chimeAudio) {
        this.chimeAudio.play(1)
      }
      print("[VoltBench] 4/4 pads complete — PSU alert active.")
      this.syncVisuals("4/4 Soldered — Check Peripheral PSU")
    } else {
      this.syncVisuals("Pad soldered — ready to probe")
    }
  }

  private handlePsuVerify(): void {
    if (this.currentIndex >= PCB_PADS.length) {
      this.psuVerified = true
      this.psuChevron.enabled = false
      if (this.chimeAudio) {
        this.chimeAudio.play(1)
      }
      print("[VoltBench] PSU 3.31V verified — Board Verified.")
      this.syncVisuals("Board Verified — 3.31V PSU Live")
    }
  }

  private handleReset(): void {
    this.currentIndex = 0
    this.probeCount = 0
    this.psuVerified = false
    this.psuChevron.enabled = false
    print("[VoltBench] Bench reset to Pad 1/4.")
    this.syncVisuals("Standby — Probe active pad")
  }

  private syncVisuals(telemetry: string): void {
    const total = PCB_PADS.length
    const leds = [this.doneLed0, this.doneLed1, this.doneLed2, this.doneLed3]
    for (let i = 0; i < leds.length; i++) {
      const led = leds[i]
      if (led) led.enabled = i < this.currentIndex
    }
    if (this.currentIndex < total) {
      const pad = PCB_PADS[this.currentIndex]
      this.activeHalo.enabled = true
      this.activeHalo.getTransform().setLocalPosition(pad.localOffsetCm)
      this.panelUI.updateDisplay(
        `Step ${this.currentIndex + 1}/${total}: ${pad.pinName}`,
        `${this.currentIndex}/${total} Pads Complete`,
        telemetry,
        "Pinch Verify Pad or Next Pad"
      )
    } else {
      this.activeHalo.enabled = false
      const stepMsg = this.psuVerified ? "Board Verified" : "Final Check: Bench PSU"
      this.panelUI.updateDisplay(
        stepMsg,
        `${total}/${total} Pads Complete`,
        telemetry,
        this.psuVerified ? "Pinch Reset for next board" : "Follow amber arrow to BenchPSUButton"
      )
    }
  }
}
