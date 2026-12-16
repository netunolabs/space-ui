import { IconCoin } from "@tabler/icons-react"

import { AgentDelegation } from "@/components/ui/ai-chat/agent-delegation"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function AgentDelegationDemo() {
  return (
    <AgentDelegation
      className="w-full max-w-xl"
      agent={{ name: "Budget control", hue: "nebula" }}
      task="check the limit"
      status="returned"
      duration={38}
      defaultOpen
      answer="It fits. With $400/day more until Dec 31, December closes at $27,300.00, 91% of the $30,000.00 limit."
    >
      <WorkRow
        icon={IconCoin}
        verb="Checked"
        object="the December limit"
        duration={2}
      />
      <WorkRow
        icon={IconCoin}
        verb="Added up"
        object="the planned spend until Dec 31"
        duration={11}
      />
    </AgentDelegation>
  )
}
