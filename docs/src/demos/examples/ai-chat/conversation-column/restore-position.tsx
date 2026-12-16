import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  ConversationColumn,
  type ScrollPosition,
} from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Thread = {
  id: string
  title: string
  turns: { ask: string; answer: string }[]
}

const threads: Thread[] = [
  {
    id: "window-display",
    title: "Holiday window",
    turns: [
      {
        ask: "Which products go in the holiday window?",
        answer:
          "The Holiday Kit opens the window because it has been the store's most searched item since November. Then come the vitamin C serum and the 50 ml moisturizer.",
      },
      {
        ask: "Why the serum and not the sunscreen?",
        answer:
          "The serum goes out with the kit in 1 of every 3 orders. Sunscreen sells more in January, so I saved it for the summer window.",
      },
      {
        ask: "Is there stock for all of this?",
        answer:
          "There are 420 units of the kit and 180 of the serum. At December's pace, the serum runs out before the 20th: it's worth ordering more.",
      },
    ],
  },
  {
    id: "exchanges",
    title: "Exchange policy",
    turns: [
      {
        ask: "Summarize the exchange policy for Stories",
        answer:
          "Exchanges within 30 days of delivery, with the receipt. Opened products can only be exchanged for a manufacturing defect.",
      },
      {
        ask: "And holiday gifts?",
        answer:
          "Gifts bought in December can be exchanged until January 31, even after the 30 days.",
      },
      {
        ask: "Who pays shipping for the exchange?",
        answer:
          "The store pays shipping for the first exchange. It all fits in three Stories: deadline, gifts and shipping.",
      },
    ],
  },
]

export default function ConversationColumnRestorePosition() {
  const [openId, setOpenId] = useState(threads[0].id)
  const [saved, setSaved] = useState<Record<string, number | undefined>>({})
  const thread = threads.find(({ id }) => id === openId) ?? threads[0]
  const position = saved[thread.id]

  const remember = ({ scrollTop, pinned }: ScrollPosition) =>
    setSaved((positions) => ({
      ...positions,
      [thread.id]: pinned ? undefined : Math.round(scrollTop),
    }))

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="flex items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Open conversation"
          size="compact"
          value={openId}
          onValueChange={(next) => next && setOpenId(next)}
        >
          {threads.map(({ id, title }) => (
            <SegmentedControlItem key={id} value={id}>
              {title}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <span className="text-xs text-muted-foreground tabular-nums">
          {position === undefined
            ? "Opens at the end"
            : `Returns to ${position}px`}
        </span>
      </div>
      <div className="flex h-52 flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          key={thread.id}
          label={`Conversation about ${thread.title}`}
          initialScroll={position ?? "end"}
          onScrollSettle={remember}
        >
          {thread.turns.map((turn) => (
            <Fragment key={turn.ask}>
              <UserMessage text={turn.ask} />
              <AgentMessage agentName="Online store">
                <p>{turn.answer}</p>
              </AgentMessage>
            </Fragment>
          ))}
        </ConversationColumn>
      </div>
    </div>
  )
}
