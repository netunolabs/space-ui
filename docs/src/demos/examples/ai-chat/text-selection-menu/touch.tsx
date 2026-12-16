import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"

export default function TextSelectionMenuTouch() {
  const [copied, setCopied] = useState("")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SelectionMenu touch onCopy={setCopied}>
        <AgentMessage agentName="Copy editor">
          <p>
            I changed “purchase now” to “get yours” and removed two emojis. The
            caption came to 132 characters, within the limit you asked for.
          </p>
        </AgentMessage>
      </SelectionMenu>
      {copied && (
        <p className="text-xs text-muted-foreground">Copied: “{copied}”</p>
      )}
    </div>
  )
}
