import { useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Textarea } from "@/components/ui/textarea"

const steps = [
  "Build the January calendar",
  "Compare with December 2025",
  "Suggest 5 Reels ideas",
]

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export default function NextStepSuggestionsWithComposer() {
  const [draft, setDraft] = useState("")
  const [dismissed, setDismissed] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  const composer = useRef<HTMLTextAreaElement>(null)

  const choose = async (text: string, { edit }: { edit: boolean }) => {
    if (edit) {
      setDraft(text)
      return
    }
    await wait(600)
    setSent((current) => [...current, text])
    setDismissed(true)
  }

  return (
    <div className="flex w-full max-w-xl flex-col">
      <AgentMessage agentName="Planning">
        <p>
          December closed with 42 posts and reach 18% above November. What do we
          do now?
        </p>
      </AgentMessage>
      <NextStepSuggestions
        suggestions={steps}
        open={!dismissed && draft === ""}
        onOpenChange={(open) => setDismissed(!open)}
        onSelect={choose}
        finalFocus={composer}
      />
      {sent.map((text) => (
        <UserMessage key={text} className="mt-4" text={text} />
      ))}
      <Textarea
        ref={composer}
        rows={2}
        aria-label="Message to Planning"
        placeholder="Write, or Shift + click a suggestion to edit it"
        value={draft}
        onValueChange={setDraft}
        className="mt-4"
      />
    </div>
  )
}
