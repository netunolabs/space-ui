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
            { verb: "Read", object: "210 competitor posts" },
            { verb: "Searched", object: "8 terms" },
          ]}
        />
      )}
      <StepsSummary
        segments={[
          { verb: "Wrote", object: "20 captions" },
          { verb: "Generated", object: "12 images" },
        ]}
      />
      <WorkRow
        icon={IconCalendarTime}
        verb="Built"
        object="the January calendar, with 20 posts"
        duration={34}
      />
    </TurnSummary>
  )
}
