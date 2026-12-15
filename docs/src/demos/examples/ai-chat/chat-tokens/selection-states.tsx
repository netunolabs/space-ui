import { useState } from "react"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"

const threads = [
  "Legendas de Natal",
  "Resposta à reclamação da entrega",
  "Calendário de dezembro",
  "Fotos do Kit Natal",
]
const working = "Calendário de dezembro"

export default function ChatTokensSelectionStates() {
  const [openThread, setOpenThread] = useState(threads[0])

  return (
    <nav
      aria-label="Conversas"
      className="w-full max-w-xs rounded-xl bg-surface-raised p-1.5 text-sm shadow-control"
    >
      <ul className="grid gap-px">
        {threads.map((thread) => (
          <li key={thread}>
            <button
              type="button"
              aria-current={thread === openThread || undefined}
              onClick={() => setOpenThread(thread)}
              className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-[current=true]:bg-state-active aria-[current=true]:text-foreground"
            >
              <span className="truncate">{thread}</span>
              {thread === working && (
                <>
                  <StatusDot pulse className="ml-auto" />
                  <span className="sr-only">, em andamento</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
