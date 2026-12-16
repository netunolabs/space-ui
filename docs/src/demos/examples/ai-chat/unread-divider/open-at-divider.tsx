import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  type CutoffItem,
  findNewMessagesCutoff,
  NewMessagesDivider,
} from "@/components/ui/ai-chat/new-messages-divider"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

type Message = CutoffItem & { text: string }

const lastSeenAt = "2026-12-11T19:10:00-03:00"

const messages: Message[] = [
  {
    id: "request",
    own: true,
    createdAt: "2026-12-11T18:50:00-03:00",
    text: "Can you build the calendar for the holiday week?",
  },
  {
    id: "start",
    createdAt: "2026-12-11T18:52:00-03:00",
    text: "Sure. I'll start with the Holiday Kit posts and fit the Stories in after.",
  },
  {
    id: "monday",
    createdAt: "2026-12-11T19:05:00-03:00",
    text: "Monday gets a behind-the-scenes Reel, and Tuesday the gift carousel.",
  },
  {
    id: "wednesday",
    createdAt: "2026-12-11T19:06:00-03:00",
    text: "Wednesday gets a poll in Stories, and Thursday a customer testimonial.",
  },
  {
    id: "ready",
    createdAt: "2026-12-12T08:15:00-03:00",
    text: "Good morning! I finished the calendar: 7 posts and 12 Stories, all as drafts.",
  },
  {
    id: "approve",
    createdAt: "2026-12-12T08:17:00-03:00",
    text: "Here it is. Approve Monday and Tuesday first, since they go out sooner:",
  },
]

const week = [
  "Monday: behind-the-scenes Reel",
  "Tuesday: gift carousel",
  "Wednesday: poll in Stories",
  "Thursday: customer testimonial",
  "Friday: year-end thank you",
]

const cutoff = findNewMessagesCutoff(messages, { lastSeenAt })

export default function UnreadDividerOpenAtDivider() {
  const [visit, setVisit] = useState(0)

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-2">
      <Button
        size="compact"
        variant="outline"
        onClick={() => setVisit(visit + 1)}
      >
        Reopen the conversation
      </Button>
      <div className="flex h-44 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          key={visit}
          label="Conversation with Editorial calendar"
          initialScroll="anchor"
        >
          {messages.map((message) => (
            <Fragment key={message.id}>
              {message.id === cutoff && <NewMessagesDivider anchor />}
              {message.own ? (
                <UserMessage text={message.text} />
              ) : (
                <AgentMessage agentName="Editorial calendar">
                  <p>{message.text}</p>
                </AgentMessage>
              )}
            </Fragment>
          ))}
          <AgentMessage agentName="Editorial calendar">
            <ol>
              {week.map((day) => (
                <li key={day}>{day}</li>
              ))}
            </ol>
          </AgentMessage>
        </ConversationColumn>
      </div>
    </div>
  )
}
