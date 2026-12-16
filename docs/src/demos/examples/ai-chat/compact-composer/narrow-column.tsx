import { useState } from "react"

import {
  CollapsibleComposer,
  CompactComposer,
} from "@/components/ui/ai-chat/compact-composer"
import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { VoiceButton } from "@/components/ui/ai-chat/voice-recorder"

const label = "Message to Copywriting"
const placeholder = "Request changes to the caption"

export default function CompactComposerNarrowColumn() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string[]>([])
  const hasDraft = draft.trim() !== ""

  const send = () => {
    if (!hasDraft) return
    setSent((list) => [...list, draft.trim()])
    setDraft("")
  }

  const actions = (
    <>
      <VoiceButton />
      <SendButton hasDraft={hasDraft} onSend={send} />
    </>
  )

  return (
    <aside className="flex w-[400px] max-w-full flex-col gap-3 rounded-xl bg-surface-recessed p-3">
      <p className="text-xs font-medium text-muted-foreground">
        Caption for Friday's post
      </p>
      {sent.length > 0 && (
        <ol className="grid justify-items-end gap-1.5 text-sm">
          {sent.map((text, index) => (
            <li
              key={`${index}-${text}`}
              className="rounded-lg bg-background px-2.5 py-1"
            >
              {text}
            </li>
          ))}
        </ol>
      )}
      <CollapsibleComposer
        expanded={() => (
          <Composer
            label={label}
            placeholder={placeholder}
            shortcut={null}
            value={draft}
            onValueChange={setDraft}
            onSubmit={send}
            start={<ComposerMenu />}
            end={actions}
          />
        )}
        compact={({ expand }) => (
          <CompactComposer
            label={label}
            placeholder={placeholder}
            value={draft}
            onValueChange={setDraft}
            onExpand={expand}
            end={actions}
          />
        )}
      />
    </aside>
  )
}
