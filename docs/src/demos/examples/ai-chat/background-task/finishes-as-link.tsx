import { useState } from "react"

import { BackgroundTask } from "@/components/ui/ai-chat/background-task"
import { Button } from "@/components/ui/button"

const stages = ["imagens", "textos", "revisão"]

const channels = [
  { value: "netuno", label: "Na Netuno" },
  { value: "whatsapp", label: "No WhatsApp" },
  { value: "email", label: "Por e-mail" },
]

export default function BackgroundTaskFinishesAsLink() {
  const [stage, setStage] = useState(1)
  const [notifyOn, setNotifyOn] = useState(["netuno"])
  const ready = stage > stages.length

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      {ready ? (
        <BackgroundTask
          className="w-full"
          status="ready"
          object="Carrossel de presentes pronto"
          meta="5 imagens · 1080 × 1350"
          href="#carrossel-de-presentes"
        />
      ) : (
        <BackgroundTask
          className="w-full"
          verb="Gerando"
          object="o carrossel de presentes"
          meta={`etapa ${stage} de ${stages.length}: ${stages[stage - 1]}`}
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
        {ready ? "Gerar de novo" : "Próxima etapa"}
      </Button>
    </div>
  )
}
