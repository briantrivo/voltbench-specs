import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import { findInteractablesByName } from "Leaf.lspkg/Interactors/InteractableUtils"
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { expect } from "Leaf.lspkg/Utils/common/Expect"

async function tap(interactor: DefaultLeafInteractor, objectName: string): Promise<void> {
  const btn = findInteractablesByName(objectName, undefined, true)[0]
  expect(btn).toBeTruthy()
  await interactor.trigger(btn)
  await sleep(250)
}

@component
export class VoltBenchFullFlowScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new DefaultLeafInteractor()
    await sleep(1000)

    const stepText = findSceneObjectByName("StepLabel").getComponent("Component.Text") as Text
    const progressText = findSceneObjectByName("ProgressLabel").getComponent("Component.Text") as Text
    const telemetryText = findSceneObjectByName("TelemetryLabel").getComponent("Component.Text") as Text

    expect(stepText.text).toBe("Step 1/4: 3V3 Power Rail")
    expect(progressText.text).toBe("0/4 Pads Complete")

    await tap(interactor, "ProbePadButton")
    expect(telemetryText.text.indexOf("3.31V") >= 0).toBe(true)

    await tap(interactor, "NextPadButton")
    expect(progressText.text).toBe("1/4 Pads Complete")
    expect(stepText.text).toBe("Step 2/4: GND Reference")

    await tap(interactor, "NextPadButton")
    await tap(interactor, "NextPadButton")
    await tap(interactor, "NextPadButton")
    expect(progressText.text).toBe("4/4 Pads Complete")

    await tap(interactor, "BenchPSUButton")
    expect(stepText.text).toBe("Board Verified")

    await tap(interactor, "ResetBenchButton")
    expect(stepText.text).toBe("Step 1/4: 3V3 Power Rail")
    expect(progressText.text).toBe("0/4 Pads Complete")
  }
}
