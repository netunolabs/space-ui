import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  FeedbackPanel,
  type FeedbackReason,
  type FeedbackSubmission,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const adsReasons: FeedbackReason[] = [
  { value: "wrong-audience", label: "Público errado" },
  { value: "budget-too-high", label: "Verba alta demais" },
  { value: "off-brand", label: "Criativo fora da marca", brandGuide: true },
  { value: "other", label: "Outro" },
]

const plan =
  "Sugiro dividir os R$ 3.000,00 da semana em dois conjuntos: 60% para quem visitou o site nos últimos 30 dias e 40% para um público parecido com quem já comprou."

export default function ResponseFeedbackCustomReasons() {
  const [saved, setSaved] = useState<FeedbackSubmission | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ResponseFeedback
        reasons={adsReasons}
        brandGuideHref="#marca"
        onSubmit={setSaved}
        onUndo={() => setSaved(null)}
      >
        <AgentMessage
          agentName="Gestor de anúncios"
          actions={
            <AgentMessageActions
              reveal="always"
              text={plan}
              feedback={<FeedbackThumbs />}
            />
          }
        >
          <p>{plan}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </ResponseFeedback>
      {saved && (
        <dl className="mx-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-surface-recessed p-3 font-mono text-xs">
          <dt className="text-muted-foreground">reasons</dt>
          <dd>{saved.reasons.join(", ") || "nenhum"}</dd>
          <dt className="text-muted-foreground">comment</dt>
          <dd>{saved.comment || "vazio"}</dd>
        </dl>
      )}
    </div>
  )
}
