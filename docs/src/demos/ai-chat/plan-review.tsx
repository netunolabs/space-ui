import { IconBrandMeta, IconListCheck } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const announcements: Partial<Record<PlanStatus, string>> = {
  approved: "Plano aprovado. A Mídia paga começou a criar os conjuntos.",
  adjusting: "Escreva no campo de mensagem o que mudar no plano.",
}

export default function PlanReviewDemo() {
  const [status, setStatus] = useState<PlanStatus>("pending")
  const [draft, setDraft] = useState("")
  const composer = useRef<ComposerApi>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const approve = () => {
    setStatus("resolving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus("approved"), 700)
  }

  const askForChanges = () => {
    window.clearTimeout(timer.current)
    setStatus("adjusting")
    setDraft("Mude no plano: ")
    composer.current?.focus()
  }

  const sendChanges = () => {
    if (!draft.trim()) return
    setDraft("")
    if (status === "adjusting") setStatus("pending")
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <PlanReview
        status={status}
        summary="Campanha Natal 2026, 3 conjuntos"
        planLabel="Plano da campanha"
        impact="Vai criar 3 conjuntos de anúncios no Meta Ads e usar até R$ 1.200/dia"
        announcement={announcements[status]}
        onApprove={approve}
        onAdjust={askForChanges}
        resolution={
          <>
            <WorkRow
              icon={IconListCheck}
              verb="Plano aprovado por você:"
              object="campanha Natal 2026"
            />
            <WorkRow
              icon={IconBrandMeta}
              status="running"
              verb="Criando"
              object="3 conjuntos de anúncios no Meta Ads"
            />
          </>
        }
      >
        <ChatProse>
          <p>
            <strong>Plano da campanha Natal 2026</strong>
          </p>
          <ol>
            <li>Público de recompra: R$ 500/dia</li>
            <li>Semelhante a compradores: R$ 400/dia</li>
            <li>Remarketing de carrinho: R$ 300/dia</li>
          </ol>
          <p>
            Começa amanhã, sex, 11 dez, às 8h e vai até 24/12. Os anúncios usam
            o carrossel do Kit Natal e o Reels de lançamento.
          </p>
        </ChatProse>
      </PlanReview>
      <Composer
        apiRef={composer}
        label="Mensagem para a Mídia paga"
        placeholder="Peça algo à Mídia paga…"
        value={draft}
        onValueChange={setDraft}
        onSubmit={sendChanges}
        end={
          <SendButton
            pendingRequest={status === "pending"}
            hasDraft={draft.trim() !== ""}
            onSend={sendChanges}
          />
        }
      />
    </div>
  )
}
