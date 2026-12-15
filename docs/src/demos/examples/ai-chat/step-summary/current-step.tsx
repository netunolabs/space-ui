import { IconPhoto, IconSparkles } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const variations = [
  "fundo vermelho com laço",
  "mesa posta de Natal",
  "close no frasco do sérum",
  "embalagem aberta na cama",
]

type Batch = { id: number; made: number; stepStartedAt: number }

const newBatch = (id: number): Batch => ({
  id,
  made: 0,
  stepStartedAt: Date.now(),
})

export default function StepsSummaryCurrentStep() {
  const [batch, setBatch] = useState(() => newBatch(1))
  const running = batch.made < variations.length

  useEffect(() => {
    if (!running) return
    const next = window.setTimeout(() => {
      setBatch((current) => ({
        ...current,
        made: current.made + 1,
        stepStartedAt: Date.now(),
      }))
    }, 3500)
    return () => window.clearTimeout(next)
  }, [running, batch.made])

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <StepsSummary
        key={batch.id}
        className="w-full"
        status={running ? "running" : "done"}
        segments={[
          {
            verb: { running: "Gerando", done: "Gerou" },
            object: `${variations.length} variações do criativo`,
          },
        ]}
        current={
          running
            ? {
                icon: IconSparkles,
                verb: "Gerando",
                object: `variação ${batch.made + 1} de ${variations.length}`,
                startedAt: batch.stepStartedAt,
              }
            : undefined
        }
      >
        {!running &&
          variations.map((variation) => (
            <WorkRow
              key={variation}
              icon={IconPhoto}
              verb="Gerou a variação"
              object={variation}
              duration={3}
            />
          ))}
      </StepsSummary>
      <Button
        size="xs"
        variant="outline"
        disabled={running}
        focusableWhenDisabled
        onClick={() => setBatch(newBatch(batch.id + 1))}
      >
        Gerar outra leva
      </Button>
    </div>
  )
}
