import { useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import {
  ConversationHistory,
  type ConversationSummary,
} from "@/components/ui/ai-chat/conversation-history"
import { Button } from "@/components/ui/button"

const briefs: ConversationSummary[] = [
  {
    id: "summer",
    title: "Summer campaign",
    updatedAt: "2026-12-04T10:30:00-03:00",
  },
  {
    id: "holiday",
    title: "Holiday briefing",
    updatedAt: "2026-11-18T15:45:00-03:00",
  },
  {
    id: "mothers-day",
    title: "Mother's Day",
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
        agent={{ name: "Campaign briefing", hue: "nebula" }}
        title={opened?.title}
        onNewConversation={() => setOpenedId(undefined)}
        history={
          <ConversationHistory
            conversations={briefs}
            currentId={openedId}
            agentName="Campaign briefing"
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
            You went back to{" "}
            <span className="text-foreground">{opened.title}</span>.
          </p>
        ) : (
          <>
            <p>New conversation. Want to continue an old briefing?</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHistoryOpen(true)}
            >
              See the 3 previous briefings
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
