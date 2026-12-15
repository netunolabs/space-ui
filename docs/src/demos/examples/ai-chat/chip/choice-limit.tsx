import { IconUsers } from "@tabler/icons-react"
import { useId, useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"

const audiences = [
  "Mães de 25 a 40 anos",
  "Presentes de última hora",
  "Quem já comprou",
  "Seguidores do perfil",
  "Interesse em skincare",
]

const LIMIT = 2

export default function ChipChoiceLimit() {
  const [chosen, setChosen] = useState(["Quem já comprou"])
  const [blocked, setBlocked] = useState<string>()
  const labelId = useId()

  return (
    <div className="grid w-full max-w-md gap-2.5 text-sm">
      <p id={labelId} className="font-medium">
        Escolha até {LIMIT} públicos para o teste A/B
      </p>
      <ul aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
        {audiences.map((audience) => {
          const on = chosen.includes(audience)
          return (
            <li key={audience}>
              <Chip
                icon={IconUsers}
                pressed={on}
                onClick={(event) => {
                  const full = !on && chosen.length >= LIMIT
                  setBlocked(full ? audience : undefined)
                  if (full) event.preventDefault()
                }}
                onPressedChange={(next) =>
                  setChosen((current) =>
                    next
                      ? [...current, audience]
                      : current.filter((item) => item !== audience),
                  )
                }
              >
                {audience}
              </Chip>
            </li>
          )
        })}
      </ul>
      <p
        aria-live="polite"
        className="min-h-5 text-[13px] text-muted-foreground"
      >
        {blocked
          ? `Já são ${LIMIT}. Para escolher ${blocked}, desmarque um.`
          : `${chosen.length} de ${LIMIT} escolhidos`}
      </p>
    </div>
  )
}
