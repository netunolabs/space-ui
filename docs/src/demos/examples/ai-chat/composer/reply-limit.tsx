import { useId, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const LIMIT = 300

export default function ComposerReplyLimit() {
  const counter = useId()
  const [reply, setReply] = useState(
    "Hi, Marina! The Holiday Kit is back in stock on Monday, and we'll let you know here as soon as it arrives.",
  )
  const [published, setPublished] = useState<string>()
  const left = LIMIT - reply.length

  const publish = (text: string) => {
    setPublished(text)
    setReply("")
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Composer
        label="Reply to the comment by @marinasilva"
        placeholder="Write the reply that goes to Instagram"
        value={reply}
        onValueChange={setReply}
        onSubmit={publish}
        shortcut={null}
        editorProps={{ maxLength: LIMIT, "aria-describedby": counter }}
        end={
          <SendButton
            hasDraft={reply.trim() !== ""}
            onSend={() => publish(reply.trim())}
          />
        }
      />
      <p
        id={counter}
        className="px-1 text-right text-xs text-muted-foreground tabular-nums"
      >
        {left} of {LIMIT} characters left
      </p>
      {published && (
        <p className="text-sm text-muted-foreground">
          Posted on Instagram: “{published}”
        </p>
      )}
    </div>
  )
}
