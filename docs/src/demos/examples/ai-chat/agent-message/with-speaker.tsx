import { IconSend } from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { WorkRow, WorkRowPill } from "@/components/ui/ai-chat/work-row"

export default function AgentMessageWithSpeaker() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <WorkRow
        icon={IconSend}
        verb="Handed the budget to"
        object={
          <WorkRowPill>
            <AgentAvatar hue="tide" size={14} />
            Paid media
          </WorkRowPill>
        }
      />
      <AgentMessage
        agentName="Paid media"
        hue="tide"
        showSpeaker
        time="2026-12-10T10:05:00-03:00"
      >
        <p>
          I'll take it from here. With $1,200 a week, we can keep cart
          remarketing and test a new audience of people looking for gifts.
        </p>
      </AgentMessage>
    </div>
  )
}
