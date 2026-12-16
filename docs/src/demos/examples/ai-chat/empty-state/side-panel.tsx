import { IconPackage, IconReceipt, IconTruckReturn } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Textarea } from "@/components/ui/textarea"

const starters: EmptyConversationSuggestion[] = [
  {
    id: "late-orders",
    icon: IconPackage,
    title: "Late orders",
    hint: "Who asked in messages",
    prompt:
      "List everyone who asked about a late order in this week's messages and suggest a reply for each one.",
  },
  {
    id: "returns",
    icon: IconTruckReturn,
    title: "Exchange policy",
    hint: "A reply ready for DMs",
    prompt:
      "Write a short reply about the exchange policy to use in Instagram DMs.",
  },
  {
    id: "invoice",
    icon: IconReceipt,
    title: "Invoice copy",
    hint: "Step by step for the customer",
    prompt:
      "Put together a step-by-step guide for the customer to request a copy of the invoice on the website.",
  },
]

type Sent = { id: number; text: string }

export default function EmptyStateSidePanel() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<Sent[]>([])
  const field = useRef<HTMLTextAreaElement>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setSent((current) => [...current, { id: current.length, text }])
    setDraft("")
  }

  return (
    <div className="flex h-120 w-90 max-w-full flex-col rounded-xl bg-background ring-1 ring-border">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {sent.length === 0 ? (
          <EmptyConversation
            name="Support"
            description="Answers customers in DMs and on WhatsApp."
            hue="aurora"
            suggestions={starters}
            typing={draft.trim() !== ""}
            composerRef={field}
            autoFocusComposer={false}
            onSuggestionSelect={(starter) => setDraft(starter.prompt)}
            onSuggestionSend={(starter) => send(starter.prompt)}
          />
        ) : (
          <div className="grid content-start gap-3 p-4">
            {sent.map((message) => (
              <UserMessage key={message.id} text={message.text} />
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-border p-3">
        <Textarea
          ref={field}
          aria-label="Message to Support"
          placeholder="Ask Support…"
          value={draft}
          onValueChange={setDraft}
          submitShortcut="enter"
          onSubmit={send}
        />
      </div>
    </div>
  )
}
