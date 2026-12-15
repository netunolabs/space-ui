import { IconCornerDownRight } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"

const suggestions = [
  "Agendar para sexta às 18h",
  "Ver o resultado por público",
  "Gerar 3 variações da imagem",
]

export default function ChipDemo() {
  const [sending, setSending] = useState<string | null>(null)

  useEffect(() => {
    if (!sending) return
    const sent = window.setTimeout(() => setSending(null), 1500)
    return () => window.clearTimeout(sent)
  }, [sending])

  return (
    <div className="w-full max-w-lg text-sm">
      <p>
        O Kit Natal fechou a semana com 48,2 mil pessoas alcançadas e CTR de
        2,4%, acima da meta da campanha.
      </p>
      <ul aria-label="Próximos passos" className="mt-3 flex flex-wrap gap-1.5">
        {suggestions.map((text) => (
          <li key={text}>
            <Chip
              icon={IconCornerDownRight}
              pending={sending === text}
              disabled={sending !== null && sending !== text}
              focusableWhenDisabled
              onClick={() => {
                if (!sending) setSending(text)
              }}
            >
              {text}
            </Chip>
          </li>
        ))}
      </ul>
    </div>
  )
}
