import { IconListCheck } from "@tabler/icons-react"
import { useId } from "react"

import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type PlanItem,
  PlanItemList,
} from "@/components/ui/ai-chat/plan-checklist"

const today: PlanItem[] = [
  {
    id: "poll",
    text: "Publish the gift poll story",
    status: "done",
  },
  { id: "coupon", text: "Publish the HOLIDAY10 coupon story", status: "done" },
  {
    id: "tiktok",
    text: "Repost on TikTok: the account asked to log in again",
    status: "failed",
  },
  {
    id: "question-box",
    text: "Answer the 18 questions from the question box",
    status: "active",
  },
  { id: "summary", text: "Send the day's summary", status: "pending" },
]

export default function PlanChecklistAboveComposer() {
  const titleId = useId()
  const done = today.filter((item) => item.status === "done").length

  return (
    <div className="grid w-full max-w-md gap-2">
      <ChatCard variant="raised">
        <ChatCardHeader icon={IconListCheck}>
          <ChatCardTitle id={titleId}>Today's stories</ChatCardTitle>
          <ChatCardMeta>
            {done} of {today.length} done
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="p-1.5">
          <PlanItemList aria-labelledby={titleId} items={today} />
        </ChatCardBody>
      </ChatCard>
      <Composer
        label="Message to Community manager"
        placeholder="Ask Community manager for something"
      />
    </div>
  )
}
