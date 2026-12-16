import { IconShare } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageAction,
  MessageActions,
  MessageMoreMenu,
} from "@/components/ui/ai-chat/message-actions"
import { toast } from "@/components/ui/toast"

const tip =
  "For tomorrow's Reel, shoot vertically with window light and keep the first 2 seconds on the closed kit only."

export default function MessageActionBarTouch() {
  return (
    <AgentMessage
      agentName="Creative director"
      className="w-[360px] max-w-full"
      actions={
        <MessageActions touch time="2026-12-14T07:30:00-03:00">
          <CopyAction size="xs" side="bottom" text={tip} />
          <MessageAction
            label="Send to the team"
            icon={IconShare}
            onClick={() => toast("Sent to the team")}
          />
          <MessageMoreMenu plainText={tip} />
        </MessageActions>
      }
    >
      <p>{tip}</p>
    </AgentMessage>
  )
}
