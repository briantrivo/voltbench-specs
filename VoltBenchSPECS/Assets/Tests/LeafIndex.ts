import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {VoltBenchFullFlowScenario} from "./VoltBenchFullFlowScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "voltbench-full-flow",
      typename: VoltBenchFullFlowScenario.getTypeName(),
    },
  ]
}
