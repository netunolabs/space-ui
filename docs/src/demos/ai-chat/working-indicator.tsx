import { IconChartBar } from "@tabler/icons-react"
import { useState } from "react"

import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

export default function WorkingIndicatorDemo() {
  const [stopping, setStopping] = useState(false)

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <div className="w-full">
        <WorkRow
          icon={IconChartBar}
          verb="Consultou"
          object="métricas de 3 campanhas no Meta Ads"
          duration={7}
        />
        <WorkingIndicator
          stopping={stopping}
          announcement="Mídia paga está trabalhando"
        />
      </div>
      <Button
        size="xs"
        variant="outline"
        onClick={() => setStopping((current) => !current)}
      >
        {stopping ? "Continuar" : "Parar"}
      </Button>
    </div>
  )
}
