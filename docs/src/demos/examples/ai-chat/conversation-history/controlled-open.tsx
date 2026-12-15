import { useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import {
  ConversationHistory,
  type ConversationSummary,
} from "@/components/ui/ai-chat/conversation-history"
import { Button } from "@/components/ui/button"

const briefs: ConversationSummary[] = [
  {
    id: "verao",
    title: "Campanha de verão",
    updatedAt: "2026-12-04T10:30:00-03:00",
  },
  {
    id: "natal",
    title: "Briefing do Natal",
    updatedAt: "2026-11-18T15:45:00-03:00",
  },
  {
    id: "dia-das-maes",
    title: "Dia das Mães",
    updatedAt: "2026-04-22T11:00:00-03:00",
  },
]

export default function ConversationHistoryControlledOpen() {
  const [historyOpen, setHistoryOpen] = useState(false)
  const [openedId, setOpenedId] = useState<string>()
  const opened = briefs.find(({ id }) => id === openedId)

  return (
    <div className="flex h-72 w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <AgentHeader
        agent={{ name: "Briefing de campanha", hue: "nebulosa" }}
        title={opened?.title}
        onNewConversation={() => setOpenedId(undefined)}
        history={
          <ConversationHistory
            conversations={briefs}
            currentId={openedId}
            agentName="Briefing de campanha"
            now="2026-12-10T15:00:00-03:00"
            open={historyOpen}
            onOpenChange={setHistoryOpen}
            onSelect={setOpenedId}
            onNewConversation={() => setOpenedId(undefined)}
          />
        }
      />
      <div className="grid flex-1 place-content-center justify-items-center gap-3 p-6 text-center text-muted-foreground">
        {opened ? (
          <p>
            Você voltou para{" "}
            <span className="text-foreground">{opened.title}</span>.
          </p>
        ) : (
          <>
            <p>Conversa nova. Quer continuar um briefing antigo?</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHistoryOpen(true)}
            >
              Ver os 3 briefings anteriores
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
