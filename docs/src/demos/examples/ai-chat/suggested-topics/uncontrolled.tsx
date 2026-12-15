import { IconCalendarEvent, IconHash, IconSearch } from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"

const januaryIdeas: ContentIdea[] = [
  {
    id: "pos-praia",
    title: "Cuidados com a pele depois da praia",
    reason:
      "Boa parte das clientes passa janeiro no litoral, e o gel pós-sol da Lumi está com estoque alto.",
    evidence: [
      { icon: IconSearch, label: "“pele descascando” +65%" },
      { icon: IconCalendarEvent, label: "férias até 31 jan" },
    ],
    fit: "high",
  },
  {
    id: "metas",
    title: "Metas de autocuidado para 2027",
    reason:
      "Listas de metas dominam a primeira semana do ano, e um checklist de rotina costuma ser salvo.",
    evidence: [{ icon: IconHash, label: "#metas2027 em alta" }],
    fit: "medium",
  },
  {
    id: "professoras",
    title: "Lembrancinha para as professoras",
    reason:
      "Mães procuram presentes pequenos na volta às aulas, mas o público da Lumi compra pouco nessa data.",
    fit: "low",
  },
]

export default function SuggestedTopicsUncontrolled() {
  const [saved, setSaved] = useState<string[]>([])

  const keep = (idea: ContentIdea, on: boolean) =>
    setSaved((titles) =>
      on ? [...titles, idea.title] : titles.filter((t) => t !== idea.title),
    )

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <ContentIdeas ideas={januaryIdeas} onSavedChange={keep} />
      <p className="border-t px-2 pt-2 text-xs text-muted-foreground">
        {saved.length > 0
          ? `Na sua lista de pautas: ${saved.join(", ")}`
          : "Nenhuma pauta salva ainda"}
      </p>
    </div>
  )
}
