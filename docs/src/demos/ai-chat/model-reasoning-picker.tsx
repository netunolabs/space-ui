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
    description: "Melhor para estratégia e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Equilíbrio entre qualidade e velocidade",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Respostas rápidas" },
]

const moreModels: ModelOption[] = [
  {
    value: "opus-4.6",
    name: "Opus 4.6",
    description: "A versão anterior do Opus",
  },
  {
    value: "opus-5.5-max",
    name: "Opus 5.5 Max",
    description: "Contexto maior para relatórios do ano",
    disabledReason: "Disponível no plano Pro",
  },
]

export default function ModelReasoningPickerDemo() {
  const [model, setModel] = useState("opus-5.5")
  const [effort, setEffort] = useState<ModelEffort>("medium")

  return (
    <div className="w-full max-w-2xl pt-56">
      <Composer
        label="Mensagem para Mídia paga"
        placeholder="Peça algo à Mídia paga"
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
