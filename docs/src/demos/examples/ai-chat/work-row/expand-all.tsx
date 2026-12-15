import { IconHash, IconLink, IconPencil } from "@tabler/icons-react"
import { useState } from "react"

import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const checks = [
  {
    id: "captions",
    icon: IconPencil,
    verb: "Revisou",
    object: "6 legendas de dezembro",
    duration: 5,
    findings: [
      "Duas passavam de 150 caracteres e foram encurtadas.",
      "Uma usava a palavra barato, que o guia da marca evita.",
    ],
  },
  {
    id: "hashtags",
    icon: IconHash,
    verb: "Conferiu",
    object: "as hashtags da campanha",
    duration: 2,
    findings: ["#presentedenatal e #lumicosmeticos estão em todos os posts."],
  },
  {
    id: "links",
    icon: IconLink,
    verb: "Testou",
    object: "4 links da bio",
    duration: 3,
    findings: [
      "O link do Kit Natal leva à página certa.",
      "O cupom NATAL10 expirou ontem.",
    ],
  },
]

type OpenRows = Record<string, boolean>

export default function WorkRowExpandAll() {
  const [open, setOpen] = useState<OpenRows>({})
  const allOpen = checks.every((check) => open[check.id])

  const toggleAll = () =>
    setOpen(Object.fromEntries(checks.map((check) => [check.id, !allOpen])))

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <Button size="xs" variant="outline" onClick={toggleAll}>
        {allOpen ? "Recolher todas" : "Abrir todas"}
      </Button>
      <div className="grid w-full">
        {checks.map((check) => (
          <WorkRow
            key={check.id}
            icon={check.icon}
            verb={check.verb}
            object={check.object}
            duration={check.duration}
            open={open[check.id] ?? false}
            onOpenChange={(next) =>
              setOpen((current) => ({ ...current, [check.id]: next }))
            }
          >
            <WorkRowLines>
              {check.findings.map((finding) => (
                <p key={finding}>{finding}</p>
              ))}
            </WorkRowLines>
          </WorkRow>
        ))}
      </div>
    </div>
  )
}
