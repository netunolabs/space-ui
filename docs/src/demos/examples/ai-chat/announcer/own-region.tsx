import { IconBookmark } from "@tabler/icons-react"
import { useState } from "react"

import { useAnnouncer } from "@/components/ui/ai-chat/announcer"
import { IconAction } from "@/components/ui/ai-chat/icon-action"

const ideas = [
  "Bastidores da embalagem do Kit Natal",
  "Três presentes até R$ 150",
  "Rotina de skincare para o verão",
]

export default function AnnouncerOwnRegion() {
  const { announce, region } = useAnnouncer()
  const [saved, setSaved] = useState<string[]>([])

  const save = (idea: string, on: boolean) => {
    setSaved((current) =>
      on ? [...current, idea] : current.filter((item) => item !== idea),
    )
    announce(on ? "Ideia salva" : "Ideia removida das salvas")
  }

  return (
    <div className="w-full max-w-md text-sm">
      <ul aria-label="Ideias de post" className="grid gap-1">
        {ideas.map((idea) => {
          const on = saved.includes(idea)
          return (
            <li key={idea} className="flex items-center justify-between gap-3">
              {idea}
              <IconAction
                label={`Salvar a ideia: ${idea}`}
                tooltip={on ? "Salva" : "Salvar"}
                icon={IconBookmark}
                pressed={on}
                onPressedChange={(next) => save(idea, next)}
                iconClassName={on ? "fill-current" : undefined}
              />
            </li>
          )
        })}
      </ul>
      {region}
    </div>
  )
}
