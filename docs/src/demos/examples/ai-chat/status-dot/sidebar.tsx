import { useState } from "react"

import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"

type Conversation = {
  id: string
  title: string
  status?: { tone: StatusTone; text: string; pulse?: boolean }
}

const conversations: Conversation[] = [
  {
    id: "budget",
    title: "Holiday Kit budget",
    status: { tone: "warning", text: "Waiting for your approval" },
  },
  {
    id: "replies",
    title: "Replies to comments",
    status: { tone: "info", text: "Agent working", pulse: true },
  },
  { id: "report", title: "November report" },
]

export default function StatusDotSidebar() {
  const [current, setCurrent] = useState("report")

  return (
    <nav aria-label="Conversations" className="w-full max-w-64 text-sm">
      <ul className="grid gap-0.5">
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              aria-current={current === conversation.id ? "page" : undefined}
              onClick={() => setCurrent(conversation.id)}
              className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring aria-[current=page]:bg-state-active"
            >
              <span className="min-w-0 flex-1 truncate">
                {conversation.title}
                {conversation.status && (
                  <span className="sr-only">, {conversation.status.text}</span>
                )}
              </span>
              {conversation.status && (
                <StatusDot
                  tone={conversation.status.tone}
                  pulse={conversation.status.pulse}
                  halo={conversation.status.tone === "warning"}
                />
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
