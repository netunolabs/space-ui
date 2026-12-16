import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"

export default function ComposerMenuStartAPlan() {
  const [request, setRequest] = useState(
    "/briefing New Year campaign for people who bought over the holidays",
  )

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Composer
        label="Message to Strategy"
        shortcut={null}
        placeholder="Describe the campaign"
        value={request}
        onValueChange={setRequest}
        start={<ComposerMenu actions={["mention", "briefing", "plan"]} />}
      />
      <p className="px-1 text-xs text-muted-foreground">
        The agent gets: <code className="text-foreground">{request}</code>
      </p>
    </div>
  )
}
