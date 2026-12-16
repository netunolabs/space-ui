import { AgentHandoff } from "@/components/ui/ai-chat/agent-delegation"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"

const community = { name: "Community manager", hue: "uranus" } as const
const paidMedia = { name: "Paid media", hue: "tide" } as const

const boost = [
  { label: "Post", value: "Holiday Kit carousel" },
  { label: "Audience", value: "women aged 25 to 44 in SP and RJ" },
  { label: "Budget", value: "$50.00 a day, for 7 days" },
  { label: "Goal", value: "saves" },
]

export default function AgentDelegationHandoff() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AgentHandoff
        from={community}
        to={paidMedia}
        reason="boost the Holiday Kit carousel"
        details={boost}
      />
      <AgentMessage agentName={paidMedia.name} hue={paidMedia.hue} showSpeaker>
        <p>
          The boost is live until December 21. In 48 h I'll check the cost per
          save and let you know if it's worth raising the budget.
        </p>
      </AgentMessage>
      <AgentHandoff
        from={paidMedia}
        to={community}
        kind="return"
        reason="the carousel is boosted"
      />
    </div>
  )
}
