import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  ConversationOutline,
  type OutlineItem,
} from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const turns = [
  {
    id: "report-reach",
    request: "Compare November's reach with October's",
    reply:
      "Reach went up 18%: 412K accounts in November, against 349K in October. Reels drove the increase, with 61% of the accounts reached.",
  },
  {
    id: "report-posts",
    request: "Which posts did best?",
    reply:
      "The top three were Reels: the hydration tutorial, with 38K accounts, the factory behind-the-scenes, with 31K, and the Holiday Kit unboxing, with 27K.",
  },
  {
    id: "report-stories",
    request: "What about the stories?",
    reply:
      "Stories views fell 6%, but replies doubled after the question boxes came back on Tuesdays.",
  },
  {
    id: "report-summary",
    request: "Put together a summary for the leadership team",
    reply:
      "Reach up 18%, driven by Reels. Stories with fewer views and twice the replies. For December, the suggestion is to keep 3 Reels a week.",
  },
  {
    id: "report-pdf",
    request: "Export it as a PDF",
    reply:
      "Done: november-report.pdf, with 4 pages, is in the conversation files.",
  },
]

const items: OutlineItem[] = turns.map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-reply`,
  reply: turn.reply,
}))

export default function ConversationOutlineFollowCurrent() {
  const [current, setCurrent] = useState(turns[0].id)
  const request = turns.find((turn) => turn.id === current)?.request

  return (
    <div className="flex h-80 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-4">
        <span className="font-medium">Reports</span>
        <span className="truncate text-muted-foreground">{request}</span>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ConversationColumn
          label="Conversation with Reports"
          initialScroll="top"
          listClassName="pr-10 pb-40"
        >
          {turns.map((turn) => (
            <Fragment key={turn.id}>
              <UserMessage id={turn.id} text={turn.request} />
              <AgentMessage id={`${turn.id}-reply`} agentName="Reports">
                <p>{turn.reply}</p>
              </AgentMessage>
            </Fragment>
          ))}
        </ConversationColumn>
        <ConversationOutline
          items={items}
          currentId={current}
          onCurrentChange={setCurrent}
          minWidth={480}
        />
      </div>
    </div>
  )
}
