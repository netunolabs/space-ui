import { useEffect, useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestDescription,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { SendButton } from "@/components/ui/ai-chat/send-button"

export default function RequestBannerWhileTyping() {
  const [draft, setDraft] = useState(
    "Como foi o CPA das campanhas de Natal ontem?",
  )
  const [asking, setAsking] = useState(false)
  const composer = useRef<ComposerApi>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = () => {
    if (!draft.trim()) return
    setDraft("")
    if (asking) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAsking(true), 1200)
  }

  const answer = () => {
    setAsking(false)
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {asking && (
        <RequestBanner
          label="Aprovação necessária"
          summary="Pausar o Alcance amplo"
        >
          <RequestTitle>
            Pausar a campanha Alcance amplo no Meta Ads
          </RequestTitle>
          <RequestDescription>
            O CPA passou de R$ 50 nos últimos 3 dias. A verba volta para o saldo
            do mês.
          </RequestDescription>
          <RequestActions
            start={
              <RequestButton look="ghost" onClick={answer}>
                Manter ativa
              </RequestButton>
            }
          >
            <RequestButton look="primary" onClick={answer}>
              Pausar campanha
            </RequestButton>
          </RequestActions>
        </RequestBanner>
      )}
      <Composer
        apiRef={composer}
        label="Mensagem para a Mídia paga"
        placeholder="Peça algo à Mídia paga…"
        shortcut={null}
        value={draft}
        onValueChange={setDraft}
        onSubmit={send}
        end={
          <SendButton
            pendingRequest={asking}
            hasDraft={draft.trim() !== ""}
            onSend={send}
          />
        }
      />
    </div>
  )
}
