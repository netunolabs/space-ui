import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"
import { Textarea } from "@/components/ui/textarea"

const quote = (text: string) => `> ${text}\n\n`

export default function TextSelectionMenuDemo() {
  const [draft, setDraft] = useState("")

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <SelectionMenu
        onQuote={(text) => setDraft((current) => quote(text) + current)}
        onAdjust={(text) =>
          setDraft((current) => `${quote(text)}Change this excerpt: ${current}`)
        }
      >
        <AgentMessage agentName="Community manager">
          <p>
            For the Holiday Kit, I highlighted delivery within 2 business days
            in state capitals and free shipping over $150.00 until December 20.
            The free gift is for the first 500 purchases.
          </p>
        </AgentMessage>
      </SelectionMenu>
      <Textarea
        aria-label="Message to the Community manager"
        placeholder="Write to Community manager"
        rows={3}
        value={draft}
        onValueChange={setDraft}
      />
    </div>
  )
}
