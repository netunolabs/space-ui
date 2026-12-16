import { AgentDelegation } from "@/components/ui/ai-chat/agent-delegation"

export default function AgentDelegationFailedOrRefused() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <AgentDelegation
        agent={{ name: "Creatives", hue: "aurora" }}
        task="generate 3 variations of the banner"
        status="failed"
        duration={95}
        reason="The image generator is down. I'll go on with the current banner and try again at 15:00."
      />
      <AgentDelegation
        agent={{ name: "Budget control", hue: "nebula" }}
        task="double the Remarketing budget"
        status="refused"
        duration={6}
        defaultOpen
        answer="I won't double it: with $800/day more, December goes over the $30,000.00 limit on the 26th."
      />
    </div>
  )
}
