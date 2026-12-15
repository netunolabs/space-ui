import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ModelEffort,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"

export default function ModelPickerPhoneSheet() {
  const [effort, setEffort] = useState<ModelEffort>("fast")

  return (
    <Composer
      touch
      className="w-full max-w-sm"
      label="Mensagem para Atendimento"
      shortcut={null}
      placeholder="Peça algo ao Atendimento"
      start={
        <ModelPicker
          touch
          presentation="sheet"
          models={[
            { value: "haiku-4.5", name: "Haiku 4.5" },
            { value: "sonnet-4.6", name: "Sonnet 4.6" },
          ]}
          effort={effort}
          onEffortChange={setEffort}
        />
      }
    />
  )
}
