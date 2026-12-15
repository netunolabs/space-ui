import { useState } from "react"

import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5", description: "Estratégia e textos" },
  {
    value: "opus-5.5-max",
    name: "Opus 5.5 Max",
    description: "Relatórios do ano inteiro",
    disabledReason: "Disponível no plano Agência",
  },
  { value: "sonnet-4.6", name: "Sonnet 4.6", description: "Para o dia a dia" },
  {
    value: "sonnet-4.6-mini",
    name: "Sonnet 4.6 Mini",
    description: "Legendas e respostas",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Triagem do direct" },
  { value: "visao-2", name: "Visão 2", description: "Lê fotos e criativos" },
  { value: "voz-1", name: "Voz 1", description: "Roteiros para narração" },
]

const legacy: ModelOption[] = [
  {
    value: "sonnet-4",
    name: "Sonnet 4",
    description: "Para comparar com 2025",
  },
]

export default function ModelPickerSearchAndPlan() {
  const [model, setModel] = useState("sonnet-4.6")
  const chosen = [...models, ...legacy].find((item) => item.value === model)

  return (
    <div className="flex w-full max-w-xl items-center gap-3 rounded-xl border border-border px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Modelo da Mídia paga</p>
        <p className="text-xs text-muted-foreground">
          As próximas conversas começam com {chosen?.name}.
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
