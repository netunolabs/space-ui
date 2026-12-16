import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ModelEffort,
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Best for strategy and long texts",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Balance between quality and speed",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Quick replies" },
]

const moreModels: ModelOption[] = [
  {
    value: "opus-4.6",
    name: "Opus 4.6",
    description: "The previous Opus version",
  },
  {
    value: "opus-5.5-max",
    name: "Opus 5.5 Max",
    description: "Larger context for yearly reports",
    disabledReason: "Available on the Pro plan",
  },
]

export default function ModelReasoningPickerDemo() {
  const [model, setModel] = useState("opus-5.5")
  const [effort, setEffort] = useState<ModelEffort>("medium")

  return (
    <div className="w-full max-w-2xl pt-56">
      <Composer
        label="Message to Paid media"
        placeholder="Ask Paid media for something"
        start={
          <ModelPicker
            models={models}
            moreModels={moreModels}
            value={model}
            onValueChange={setModel}
            effort={effort}
            onEffortChange={setEffort}
            showEffort
            defaultOpen
          />
        }
      />
    </div>
  )
}
