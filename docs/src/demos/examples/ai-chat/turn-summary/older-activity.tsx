import { IconCalendarTime } from "@tabler/icons-react"
import { useState } from "react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export default function TurnSummaryOlderActivity() {
  const [olderLoaded, setOlderLoaded] = useState(false)

  const loadOlder = async () => {
    await wait(1200)
    setOlderLoaded(true)
  }

  return (
    <TurnSummary
      className="w-full max-w-xl"
      duration={612}
      defaultOpen
      onLoadOlder={olderLoaded ? undefined : loadOlder}
    >
      {olderLoaded && (
        <StepsSummary
          segments={[
            { verb: "Leu", object: "210 posts de concorrentes" },
            { verb: "Pesquisou", object: "8 termos" },
          ]}
        />
      )}
      <StepsSummary
        segments={[
          { verb: "Escreveu", object: "20 legendas" },
          { verb: "Gerou", object: "12 imagens" },
        ]}
      />
      <WorkRow
        icon={IconCalendarTime}
        verb="Montou"
        object="o calendário de janeiro, com 20 posts"
        duration={34}
      />
    </TurnSummary>
  )
}
