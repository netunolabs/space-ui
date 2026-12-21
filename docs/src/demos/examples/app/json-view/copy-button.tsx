import { IconCheck, IconCopy } from "@tabler/icons-react"

import { useCopy } from "@/components/ui/ai-chat/icon-action"
import { JsonView, stringifyJson } from "@/components/ui/app/json-view"
import { Button } from "@/components/ui/button"

const request = { model: "general-large", input: { text: "Hello" } }
const response = { id: "run_01J9Z4K7Q2", status: "completed" }

export default function JsonViewCopyButton() {
  const { copy, state, announcer } = useCopy({
    text: () => stringifyJson({ request, response }),
    announcement: "Request and response copied",
  })
  const Glyph = state === "copied" ? IconCheck : IconCopy

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <JsonView className="w-full" value={request} label="Request" />
      <JsonView className="w-full" value={response} label="Response" />
      <Button size="compact" variant="outline" onClick={copy}>
        <Glyph aria-hidden="true" />
        {state === "failed" ? "Couldn't copy" : "Copy both"}
      </Button>
      {announcer}
    </div>
  )
}
