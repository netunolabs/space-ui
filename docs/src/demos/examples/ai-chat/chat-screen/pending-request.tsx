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

  // The banner leaves with its button focused: focus goes back to the composer.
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
            agent={{ name: "Budget control", hue: "nebula" }}
            status={decision ? "idle" : "waiting"}
          />
        }
        banner={
          !decision && (
            <RequestBanner
              label="Approval needed"
              summary={`${daily}/day more for remarketing`}
            >
              <p className="font-medium">
                Raise cart remarketing by {daily}/day
              </p>
              <p className="text-xs text-muted-foreground">
                Until Sunday, when free shipping ends.
              </p>
              <div className="mt-2 flex justify-end gap-2">
                <Button
                  variant="raised"
                  size="sm"
                  onClick={() => decide("declined")}
                >
                  Decline
                </Button>
                <Button size="sm" onClick={() => decide("approved")}>
                  Approve
                </Button>
              </div>
            </RequestBanner>
          )
        }
        composer={
          <Composer
            apiRef={composer}
            label="Message to Budget control"
            shortcut={null}
            placeholder="Ask Budget control for something…"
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
        <ConversationColumn label="Conversation with Budget control">
          <AgentMessage agentName="Budget control">
            <p>
              Cart remarketing makes a sale for every {formatCurrency(14.9)} and
              already spent the day's budget by 15:00. Want me to raise it until
              Sunday?
            </p>
          </AgentMessage>
          {decision && (
            <AgentMessage agentName="Budget control">
              <p>
                {decision === "approved"
                  ? "Done: the new budget is in effect from now on."
                  : "All right, I'm keeping the budget as it is."}
              </p>
            </AgentMessage>
          )}
        </ConversationColumn>
      </ChatScreen>
    </div>
  )
}
