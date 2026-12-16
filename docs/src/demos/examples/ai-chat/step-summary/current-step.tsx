import { IconPhoto, IconSparkles } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const variations = [
  "red background with a bow",
  "table set for the holidays",
  "close-up of the serum bottle",
  "open package on the bed",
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
            verb: { running: "Generating", done: "Generated" },
            object: `${variations.length} variations of the creative`,
          },
        ]}
        current={
          running
            ? {
                icon: IconSparkles,
                verb: "Generating",
                object: `variation ${batch.made + 1} of ${variations.length}`,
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
              verb="Generated variation"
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
        Generate another batch
      </Button>
    </div>
  )
}
