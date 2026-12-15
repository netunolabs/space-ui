import { useRef, useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { Button } from "@/components/ui/button"

const daily = formatCurrency(250, { cents: false })

export default function ChatScreenPendingRequest() {
  const [decision, setDecision] = useState<"approved" | "declined">()
  const [draft, setDraft] = useState("")
  const composer = useRef<ComposerApi>(null)

  // A faixa sai com o botão focado: o foco volta ao composer.
  const decide = (answer: "approved" | "declined") => {
    setDecision(answer)
    composer.current?.focus()
  }

  return (
    <div className="h-[480px] w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-border">
      <ChatScreen
        pageShortcuts={false}
        header={
          <AgentHeader
            agent={{ name: "Controle de verba", hue: "nebulosa" }}
            status={decision ? "idle" : "waiting"}
          />
        }
        banner={
          !decision && (
            <RequestBanner
              label="Aprovação necessária"
              summary={`Mais ${daily}/dia no remarketing`}
            >
              <p className="font-medium">
                Subir o remarketing de carrinho em {daily}/dia
              </p>
              <p className="text-xs text-muted-foreground">
                Até domingo, quando o frete grátis acaba.
              </p>
              <div className="mt-2 flex justify-end gap-2">
                <Button
                  variant="raised"
                  size="sm"
                  onClick={() => decide("declined")}
                >
                  Recusar
                </Button>
                <Button size="sm" onClick={() => decide("approved")}>
                  Aprovar
                </Button>
              </div>
            </RequestBanner>
          )
        }
        composer={
          <Composer
            apiRef={composer}
            label="Mensagem para Controle de verba"
            shortcut={null}
            placeholder="Peça algo ao Controle de verba…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={() => setDraft("")}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                pendingRequest={!decision}
                onSend={() => setDraft("")}
              />
            }
          />
        }
      >
        <ConversationColumn label="Conversa com Controle de verba">
          <AgentMessage agentName="Controle de verba">
            <p>
              O remarketing de carrinho vende uma compra a cada{" "}
              {formatCurrency(14.9)} e já gastou a verba do dia às 15h. Quer que
              eu suba até domingo?
            </p>
          </AgentMessage>
          {decision && (
            <AgentMessage agentName="Controle de verba">
              <p>
                {decision === "approved"
                  ? "Feito: a verba nova vale a partir de agora."
                  : "Tudo bem, mantenho a verba como está."}
              </p>
            </AgentMessage>
          )}
        </ConversationColumn>
      </ChatScreen>
    </div>
  )
}
