import { useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"
import { Button } from "@/components/ui/button"

const reasons = [
  "Cores fora da marca",
  "Produto distorcido",
  "Texto ilegível",
  "Não parece Natal",
]

export default function ChipFeedbackReasons() {
  const [chosen, setChosen] = useState<string[]>([])
  const [sent, setSent] = useState(false)

  const toggle = (reason: string, on: boolean) => {
    setSent(false)
    setChosen((current) =>
      on ? [...current, reason] : current.filter((item) => item !== reason),
    )
  }

  return (
    <fieldset className="grid w-full max-w-md gap-3 text-sm">
      <legend className="mb-2 font-medium">
        O que não ficou bom na imagem?
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((reason) => (
          <Chip
            key={reason}
            pressed={chosen.includes(reason)}
            onPressedChange={(on) => toggle(reason, on)}
          >
            {reason}
          </Chip>
        ))}
      </div>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-[13px] text-muted-foreground">
          {sent && "Obrigado: a próxima imagem leva isso em conta."}
        </p>
        <Button
          size="sm"
          disabled={chosen.length === 0 || sent}
          focusableWhenDisabled
          onClick={() => setSent(true)}
        >
          {sent ? "Enviado" : "Enviar"}
        </Button>
      </div>
    </fieldset>
  )
}
