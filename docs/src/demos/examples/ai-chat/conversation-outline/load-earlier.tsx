import { Fragment, useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  ConversationOutline,
  type OutlineItem,
} from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const earlier = [
  {
    id: "calendar",
    request: "Put together the December post calendar",
    reply:
      "I planned 12 posts, three a week, with the Holiday Kit always on Fridays.",
  },
  {
    id: "tone",
    request: "Make the tone lighter",
    reply:
      "I turned the calls to action into questions and took out the exclamation points.",
  },
]

const recent = [
  {
    id: "captions",
    request: "Write 3 captions for the Holiday Kit post",
    reply:
      "“Gift ready, no rush.”, “The Holiday Kit arrives in up to 3 business days.” and “Gift-wrapped, straight to your door.”",
  },
  {
    id: "schedule",
    request: "Schedule it for Friday at 18:00",
    reply: "Scheduled for Friday, December 11, at 18:00, on Lumi's Instagram.",
  },
  {
    id: "deadline",
    request: "Reply to everyone who asked about delivery time",
    reply: "I left 7 replies ready for you to approve.",
  },
]

const items: OutlineItem[] = [...earlier, ...recent].map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-reply`,
  reply: turn.reply,
}))

export default function ConversationOutlineLoadEarlier() {
  const messages = useRef(new Map<string, HTMLElement>())
  const [showEarlier, setShowEarlier] = useState(false)
  const [jumpTo, setJumpTo] = useState<string>()
  const turns = showEarlier ? [...earlier, ...recent] : recent

  useEffect(() => {
    const message = jumpTo ? messages.current.get(jumpTo) : undefined
    if (!message) return
    message.scrollIntoView({ block: "start" })
    message.focus({ preventScroll: true })
    setJumpTo(undefined)
  }, [jumpTo])

  const loadEarlier = (id: string) => {
    setShowEarlier(true)
    setJumpTo(id)
  }

  const keep = (id: string) => (element: HTMLElement | null) => {
    if (element) messages.current.set(id, element)
    else messages.current.delete(id)
  }

  return (
    <div className="relative flex h-72 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn
        label="Conversation with Community manager"
        listClassName="pr-10"
      >
        {!showEarlier && (
          <Button
            size="compact"
            variant="ghost"
            className="self-center"
            onClick={() => loadEarlier(earlier[0].id)}
          >
            View the {earlier.length * 2} previous messages
          </Button>
        )}
        {turns.map((turn) => (
          <Fragment key={turn.id}>
            <UserMessage
              ref={keep(turn.id)}
              tabIndex={-1}
              text={turn.request}
              className="scroll-mt-4 outline-none"
            />
            <AgentMessage
              ref={keep(`${turn.id}-reply`)}
              tabIndex={-1}
              agentName="Community manager"
              className="scroll-mt-4 outline-none"
            >
              <p>{turn.reply}</p>
            </AgentMessage>
          </Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline
        items={items}
        minWidth={480}
        getMessage={(id) => messages.current.get(id) ?? null}
        onMissing={loadEarlier}
      />
    </div>
  )
}
