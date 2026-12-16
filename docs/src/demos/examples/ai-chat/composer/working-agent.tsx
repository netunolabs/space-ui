import { useState } from "react"

import {
  Composer,
  type ComposerSubmitDetails,
} from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Message = {
  id: number
  text: string
  status: "queued" | "during-work" | "sent"
}

export default function ComposerWorkingAgent() {
  const [draft, setDraft] = useState("")
  const [working, setWorking] = useState(true)
  const [messages, setMessages] = useState<Message[]>([])
  const queued = messages.filter((message) => message.status === "queued")

  const submit = (text: string, { now }: ComposerSubmitDetails) => {
    const status = !working ? "sent" : now ? "during-work" : "queued"
    setMessages((list) => [...list, { id: list.length, text, status }])
    setDraft("")
  }

  const stop = () => {
    setWorking(false)
    setMessages((list) =>
      list.map(
        (message): Message => ({
          ...message,
          status: message.status === "queued" ? "sent" : message.status,
        }),
      ),
    )
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {messages
        .filter((message) => message.status !== "queued")
        .map((message) => (
          <UserMessage
            key={message.id}
            text={message.text}
            workStatus={message.status === "during-work" ? "sent" : undefined}
          />
        ))}
      {queued.length > 0 && (
        <ol className="flex flex-col gap-1 rounded-lg bg-surface-recessed px-3 py-2 text-[13px] text-muted-foreground">
          {queued.map((message) => (
            <li key={message.id}>Queued: {message.text}</li>
          ))}
        </ol>
      )}
      <Composer
        label="Message to Community manager"
        shortcut={null}
        placeholder={
          working
            ? "Send more instructions or wait for it to finish"
            : "Ask Community manager for something"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={submit}
        onRecall={() => messages.at(-1)?.text}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            working={working}
            stopHint="Stop Community manager"
            onStop={stop}
            onSend={() => submit(draft.trim(), { now: false })}
            onOption={(option) => {
              if (option === "now") submit(draft.trim(), { now: true })
            }}
          />
        }
      />
    </div>
  )
}
