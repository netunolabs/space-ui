import {
  type Icon,
  IconAlertCircle,
  IconCheck,
  IconLink,
} from "@tabler/icons-react"

import { type CopyState, useCopy } from "@/components/ui/ai-chat/icon-action"
import { Button } from "@/components/ui/button"

const reportLink = "https://example.com/relatorios/kit-natal-semana-49"

const looks: Record<CopyState, { text: string; icon: Icon }> = {
  idle: { text: "Copiar link", icon: IconLink },
  copied: { text: "Link copiado", icon: IconCheck },
  failed: { text: "Não deu para copiar", icon: IconAlertCircle },
}

export default function IconActionUseCopy() {
  const { copy, state, announcer } = useCopy({
    text: reportLink,
    announcement: "Link do relatório copiado",
  })
  const look = looks[state]

  return (
    <div className="flex w-full max-w-md flex-wrap items-center gap-3 text-sm">
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        Relatório do Kit Natal, semana 49
      </span>
      <Button size="compact" variant="outline" onClick={copy}>
        <look.icon aria-hidden="true" />
        <span>{look.text}</span>
      </Button>
      {announcer}
    </div>
  )
}
