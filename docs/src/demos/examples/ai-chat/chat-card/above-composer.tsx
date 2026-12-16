import { IconChevronDown } from "@tabler/icons-react"
import { useId, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { Textarea } from "@/components/ui/textarea"

const tasks = [
  { text: "Pick the shop window photos", done: true },
  { text: "Write 3 captions for the carousel", done: true },
  { text: "Put together the Reel script", done: false },
  { text: "Schedule the week's posts", done: false },
]

export default function ChatCardAboveComposer() {
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  const done = tasks.filter((task) => task.done).length

  return (
    <div className="grid w-full max-w-md gap-2">
      <ChatCard variant="raised">
        <ChatCardHeader leading={<AgentAvatar hue="saturn" size={16} />}>
          <ChatCardTitle>Plan for the week</ChatCardTitle>
          <ChatCardMeta>
            {done} of {tasks.length}
          </ChatCardMeta>
          <ChatCardActions>
            <IconAction
              size="xs"
              label={open ? "Hide the plan" : "Show the plan"}
              icon={IconChevronDown}
              aria-expanded={open}
              aria-controls={bodyId}
              iconClassName={open ? "rotate-180" : undefined}
              onClick={() => setOpen((current) => !current)}
            />
          </ChatCardActions>
        </ChatCardHeader>
        <ChatCardBody id={bodyId} hidden={!open}>
          <ol className="grid list-decimal gap-1 ps-5 text-[13px]">
            {tasks.map((task) => (
              <li
                key={task.text}
                className={
                  task.done ? "text-muted-foreground line-through" : ""
                }
              >
                {task.text}
                {task.done && <span className="sr-only">, done</span>}
              </li>
            ))}
          </ol>
        </ChatCardBody>
      </ChatCard>
      <Textarea
        aria-label="Message"
        placeholder="Ask the agent for something"
      />
    </div>
  )
}
