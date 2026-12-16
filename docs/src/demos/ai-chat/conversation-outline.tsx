import { Fragment } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatDayTime } from "@/components/ui/ai-chat/chat-format"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { ConversationOutline } from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const turns = [
  {
    id: "captions",
    request: "Write 3 captions for the Holiday Kit post",
    reply:
      "Here are the 3 options, from shortest to longest: “Gift ready, no rush.”, “The Lumi Holiday Kit arrives in up to 3 business days, already gift-wrapped.” and “Gift ready, no rush: the Lumi Holiday Kit arrives in up to 3 business days, gift-wrapped. Get yours at the link in bio.”",
  },
  {
    id: "short",
    request: "Now a shorter version",
    reply: "“Gift ready, no rush. Link in bio.”",
  },
  {
    id: "schedule",
    request: "Schedule it for Friday at 18:00",
    reply: `Scheduled for ${formatDayTime("2026-12-11T18:00:00-03:00")}, on the Lumi Cosmetics Instagram. I'll let you know when it goes out.`,
  },
  {
    id: "deadline",
    request: "Reply to everyone who asked about delivery time",
    reply: "I left 7 replies ready for you to approve.",
  },
]

const outline = turns.map((turn) => ({
  id: `request-${turn.id}`,
  request: turn.request,
  replyId: `reply-${turn.id}`,
  reply: turn.reply,
}))

export default function ConversationOutlineDemo() {
  return (
    <div className="relative flex h-[360px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn
        label="Conversation with Community manager"
        listClassName="pr-10"
      >
        {turns.map((turn) => (
          <Fragment key={turn.id}>
            <UserMessage id={`request-${turn.id}`} text={turn.request} />
            <AgentMessage id={`reply-${turn.id}`} agentName="Community manager">
              <p>{turn.reply}</p>
            </AgentMessage>
          </Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline items={outline} minWidth={360} defaultOpen />
    </div>
  )
}
