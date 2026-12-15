import { useEffect, useState } from "react"

import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"
import { Button } from "@/components/ui/button"

const thoughts = [
  "A pessoa pediu três ideias de Reels para a semana do Natal.",
  "O público da Lumi salva mais vídeos de rotina do que de produto parado.",
  "Um tutorial de embrulho com o Kit Natal junta as duas coisas.",
  "O segundo pode mostrar a pele antes e depois do sérum, em 15 segundos.",
  "O terceiro, os bastidores da fábrica separando os pedidos de dezembro.",
]

type Thinking = { startedAt: number; arrived: number; seconds?: number }

const start = (): Thinking => ({ startedAt: Date.now(), arrived: 0 })

export default function ReasoningRowStreaming() {
  const [thinking, setThinking] = useState(start)
  const running = thinking.seconds === undefined

  useEffect(() => {
    if (!running) return
    const next = window.setTimeout(() => {
      setThinking((current) =>
        current.arrived < thoughts.length
          ? { ...current, arrived: current.arrived + 1 }
          : {
              ...current,
              seconds: Math.round((Date.now() - current.startedAt) / 1000),
            },
      )
    }, 1200)
    return () => window.clearTimeout(next)
  }, [running, thinking.arrived])

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <ReasoningRow
        key={thinking.startedAt}
        className="w-full"
        status={running ? "running" : "done"}
        startedAt={thinking.startedAt}
        duration={thinking.seconds}
      >
        {thoughts.slice(0, thinking.arrived).map((thought) => (
          <p key={thought}>{thought}</p>
        ))}
      </ReasoningRow>
      <Button
        size="xs"
        variant="outline"
        disabled={running}
        focusableWhenDisabled
        onClick={() => setThinking(start())}
      >
        Pensar de novo
      </Button>
    </div>
  )
}
