import { useEffect, useRef, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const done =
  "Done: the 3 captions are in the carousel draft, and the cover is already the right size for the feed."

const suggestions = [
  "Generate 3 variations of the image",
  "Schedule for Friday at 18:00",
  "See the result by audience",
]

export default function NextStepSuggestionsDemo() {
  const [open, setOpen] = useState(true)
  const [sent, setSent] = useState<string | null>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (text: string) =>
    new Promise<void>((resolve) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setSent(text)
        setOpen(false)
        resolve()
      }, 700)
    })

  return (
    <div className="flex w-full max-w-xl flex-col">
      <AgentMessage
        agentName="Community manager"
        actions={
          <AgentMessageActions
            reveal="always"
            text={done}
            time="2026-12-10T14:32:00-03:00"
          />
        }
      >
        <p>{done}</p>
      </AgentMessage>
      <NextStepSuggestions
        suggestions={suggestions}
        open={open}
        onOpenChange={setOpen}
        onSelect={(text, { edit }) => (edit ? undefined : send(text))}
      />
      {sent && <UserMessage className="mt-5" text={sent} />}
    </div>
  )
}
