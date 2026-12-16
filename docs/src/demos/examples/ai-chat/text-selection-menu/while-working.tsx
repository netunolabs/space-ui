import { useId, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"
import { Switch } from "@/components/ui/switch"

export default function TextSelectionMenuWhileWorking() {
  const [working, setWorking] = useState(true)
  const [quoted, setQuoted] = useState<string | null>(null)
  const switchId = useId()

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <label htmlFor={switchId} className="flex items-center gap-2 text-sm">
        <Switch id={switchId} checked={working} onCheckedChange={setWorking} />
        Agent working
      </label>
      <SelectionMenu
        disabledActions={
          working ? { adjust: "Wait for the agent to finish" } : undefined
        }
        onQuote={setQuoted}
        onAdjust={(text) => setQuoted(`Adjustment: ${text}`)}
      >
        <ChatProse>
          <p>
            For the sunscreen launch, I suggest three Reels a week in January,
            always at 19:00, and a carousel comparing SPF 30 and SPF 50 on the
            8th.
          </p>
        </ChatProse>
      </SelectionMenu>
      <p className="min-h-5 text-xs text-muted-foreground">
        {quoted && `In the message field: “${quoted}”`}
      </p>
    </div>
  )
}
