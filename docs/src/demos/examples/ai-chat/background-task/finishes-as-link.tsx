import { useState } from "react"

import { BackgroundTask } from "@/components/ui/ai-chat/background-task"
import { Button } from "@/components/ui/button"

const stages = ["images", "copy", "review"]

const channels = [
  { value: "app", label: "No app" },
  { value: "whatsapp", label: "No WhatsApp" },
  { value: "email", label: "By email" },
]

export default function BackgroundTaskFinishesAsLink() {
  const [stage, setStage] = useState(1)
  const [notifyOn, setNotifyOn] = useState(["app"])
  const ready = stage > stages.length

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      {ready ? (
        <BackgroundTask
          className="w-full"
          status="ready"
          object="Gift carousel ready"
          meta="5 images · 1080 × 1350"
          href="#gift-carousel"
        />
      ) : (
        <BackgroundTask
          className="w-full"
          verb="Generating"
          object="the gift carousel"
          meta={`step ${stage} of ${stages.length}: ${stages[stage - 1]}`}
          progress={{ value: stage, max: stages.length }}
          notifyMenu={{
            channels,
            value: notifyOn,
            onValueChange: setNotifyOn,
          }}
        />
      )}
      <Button
        size="compact"
        variant="outline"
        onClick={() => setStage((step) => (ready ? 1 : step + 1))}
      >
        {ready ? "Generate again" : "Next step"}
      </Button>
    </div>
  )
}
