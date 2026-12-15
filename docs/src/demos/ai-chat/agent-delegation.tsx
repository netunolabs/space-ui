import { IconCoin } from "@tabler/icons-react"

import { AgentDelegation } from "@/components/ui/ai-chat/agent-delegation"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function AgentDelegationDemo() {
  return (
    <AgentDelegation
      className="w-full max-w-xl"
      agent={{ name: "Controle de verba", hue: "nebulosa" }}
      task="verificar o limite"
      status="returned"
      duration={38}
      defaultOpen
      answer="Cabe. Com mais R$ 400/dia até 31 dez, dezembro fecha em R$ 27.300,00, 91% do limite de R$ 30.000,00."
    >
      <WorkRow
        icon={IconCoin}
        verb="Consultou"
        object="o limite de dezembro"
        duration={2}
      />
      <WorkRow
        icon={IconCoin}
        verb="Somou"
        object="o gasto previsto até 31 dez"
        duration={11}
      />
    </AgentDelegation>
  )
}
