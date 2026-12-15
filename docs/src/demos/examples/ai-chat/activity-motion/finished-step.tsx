import {
  IconCheck,
  IconMessageCircle,
  IconPencil,
  IconTags,
} from "@tabler/icons-react"
import { useState } from "react"

import { ShineIcon, ShineText } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

const steps = [
  {
    icon: IconMessageCircle,
    running: "Lendo os 48 comentários de ontem",
    done: "Li os 48 comentários de ontem",
  },
  {
    icon: IconTags,
    running: "Separando as dúvidas de preço e de entrega",
    done: "Separei 9 dúvidas de preço e 4 de entrega",
  },
  {
    icon: IconPencil,
    running: "Escrevendo as respostas",
    done: "Escrevi 13 respostas para você revisar",
  },
]

export default function ActivityMotionFinishedStep() {
  const [current, setCurrent] = useState(0)
  const finished = current === steps.length

  return (
    <div className="grid w-full max-w-md justify-items-start gap-3">
      <ol className="grid w-full gap-1 text-sm text-muted-foreground">
        {steps.slice(0, current + 1).map((step, index) => {
          const running = index === current
          return (
            <li key={step.done} className="flex min-h-7 items-center gap-2">
              <IconBox tone={running ? "inherit" : "success"}>
                {running ? (
                  <ShineIcon icon={step.icon} />
                ) : (
                  <IconCheck stroke={1.75} />
                )}
              </IconBox>
              <ShineText active={running}>
                {running ? step.running : step.done}
              </ShineText>
            </li>
          )
        })}
      </ol>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setCurrent(finished ? 0 : current + 1)}
      >
        {finished ? "Recomeçar" : "Concluir a etapa"}
      </Button>
    </div>
  )
}
