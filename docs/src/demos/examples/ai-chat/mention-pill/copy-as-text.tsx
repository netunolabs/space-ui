import { useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  clipboardText,
  copyCleanText,
  MentionPill,
} from "@/components/ui/ai-chat/mention-pill"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export default function MentionPillCopyAsText() {
  const checklist = useRef<HTMLDivElement>(null)
  const [pasted, setPasted] = useState("")

  const copyChecklist = async () => {
    if (!checklist.current) return
    const range = document.createRange()
    range.selectNodeContents(checklist.current)
    try {
      await navigator.clipboard.writeText(clipboardText(range))
    } catch {
      // With no access to the clipboard, the list still copies clean with Cmd + C.
    }
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ChatProse ref={checklist} onCopy={copyCleanText}>
        <p>Before publishing Friday's Reel:</p>
        <ol>
          <li>
            Confirm the price with{" "}
            <MentionPill kind="person" label="Ana Lima" href="#ana" />.
          </li>
          <li>
            Use the cover from{" "}
            <MentionPill kind="file" label="reels-cover.jpg" href="#cover" />.
          </li>
          <li>
            Ask the{" "}
            <MentionPill
              kind="agent"
              label="Copy editor"
              hue="saturn"
              href="#reviewer"
            />{" "}
            for the short version of the caption.
          </li>
        </ol>
      </ChatProse>
      <Button
        size="compact"
        variant="outline"
        className="self-start"
        onClick={copyChecklist}
      >
        Copy the list
      </Button>
      <Textarea
        rows={5}
        aria-label="Paste area"
        placeholder="Copy an excerpt or the list and paste it here"
        value={pasted}
        onValueChange={setPasted}
      />
    </div>
  )
}
