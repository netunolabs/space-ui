import {
  IconExternalLink,
  IconPlugConnected,
  IconRefresh,
} from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  ConversationError,
  ConversationErrorAction,
  ConversationErrorLink,
} from "@/components/ui/ai-chat/conversation-error"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Cause = "limit" | "outage" | "revoked" | "unknown"

const causes: { value: Cause; label: string }[] = [
  { value: "limit", label: "Limite" },
  { value: "outage", label: "Fora do ar" },
  { value: "revoked", label: "Acesso" },
  { value: "unknown", label: "Desconhecido" },
]

type CauseErrorProps = {
  cause: Cause
  retrying: boolean
  onRetry: () => void
}

function CauseError({ cause, retrying, onRetry }: CauseErrorProps) {
  if (cause === "limit")
    return (
      <ConversationError
        title="O TikTok está limitando pedidos agora"
        description="Nada foi publicado. O limite reinicia às 15:10."
        retrying={retrying}
        action={
          <ConversationErrorAction icon={IconRefresh} onClick={onRetry}>
            Tentar agora
          </ConversationErrorAction>
        }
        details="tiktok_api 429 · req 51be"
      />
    )
  if (cause === "outage")
    return (
      <ConversationError
        title="O Google Ads está fora do ar desde 9:40"
        description="As campanhas continuam rodando. Volto a consultar quando o Google normalizar."
        action={
          <ConversationErrorLink
            icon={IconExternalLink}
            href="https://ads.google.com/status/publisher/"
          >
            Ver o status do Google Ads
          </ConversationErrorLink>
        }
        details="google_ads 503 · req 0c7d"
      />
    )
  if (cause === "revoked")
    return (
      <ConversationError
        severity="blocking"
        title="A Netuno perdeu o acesso à página Lumi Cosméticos no Facebook"
        description="Alguém removeu a permissão. Nada foi respondido desde as 8:15."
        retrying={retrying}
        retryingTitle="Reconectando ao Facebook…"
        action={
          <ConversationErrorAction icon={IconPlugConnected} onClick={onRetry}>
            Reconectar a página
          </ConversationErrorAction>
        }
        details="oauth 190 · página 2231"
      />
    )
  return (
    <ConversationError
      severity="blocking"
      title="Não consegui terminar o relatório de novembro"
      description="O rascunho até a seção de anúncios ficou salvo."
      retrying={retrying}
      action={
        <ConversationErrorAction icon={IconRefresh} onClick={onRetry}>
          Tentar de novo
        </ConversationErrorAction>
      }
      details="internal_error · turno 9a03"
      defaultDetailsOpen
    />
  )
}

export default function ErrorDisplayByCause() {
  const [cause, setCause] = useState<Cause>("limit")
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    if (!retrying) return
    const failedAgain = window.setTimeout(() => setRetrying(false), 1500)
    return () => window.clearTimeout(failedAgain)
  }, [retrying])

  return (
    <div className="grid w-full max-w-xl gap-4">
      <SegmentedControl
        size="compact"
        aria-label="Causa do erro"
        value={cause}
        onValueChange={(next) => {
          if (!next) return
          setCause(next)
          setRetrying(false)
        }}
      >
        {causes.map((item) => (
          <SegmentedControlItem key={item.value} value={item.value}>
            {item.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <CauseError
        key={cause}
        cause={cause}
        retrying={retrying}
        onRetry={() => setRetrying(true)}
      />
    </div>
  )
}
