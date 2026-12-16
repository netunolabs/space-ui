import { useState } from "react"

import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5", description: "Strategy and copy" },
  {
    value: "opus-5.5-max",
    name: "Opus 5.5 Max",
    description: "Full-year reports",
    disabledReason: "Available on the Agency plan",
  },
  { value: "sonnet-4.6", name: "Sonnet 4.6", description: "For everyday work" },
  {
    value: "sonnet-4.6-mini",
    name: "Sonnet 4.6 Mini",
    description: "Captions and replies",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "DM triage" },
  {
    value: "vision-2",
    name: "Vision 2",
    description: "Reads photos and creatives",
  },
  { value: "voice-1", name: "Voice 1", description: "Voiceover scripts" },
]

const legacy: ModelOption[] = [
  {
    value: "sonnet-4",
    name: "Sonnet 4",
    description: "To compare with 2025",
  },
]

export default function ModelPickerSearchAndPlan() {
  const [model, setModel] = useState("sonnet-4.6")
  const chosen = [...models, ...legacy].find((item) => item.value === model)

  return (
    <div className="flex w-full max-w-xl items-center gap-3 rounded-xl border border-border px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Paid media's model</p>
        <p className="text-xs text-muted-foreground">
          The next conversations start with {chosen?.name}.
        </p>
      </div>
      <ModelPicker
        models={models}
        moreModels={legacy}
        value={model}
        onValueChange={setModel}
      />
    </div>
  )
}
