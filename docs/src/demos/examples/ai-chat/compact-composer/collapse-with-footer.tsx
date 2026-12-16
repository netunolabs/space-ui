import { useState } from "react"

import {
  CollapsibleComposer,
  CompactComposer,
} from "@/components/ui/ai-chat/compact-composer"
import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerFooter } from "@/components/ui/ai-chat/composer-footer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { Button } from "@/components/ui/button"

const label = "Message to Support"
const placeholder = "Ask Support for something"

export default function CompactComposerCollapseWithFooter() {
  const [conversation, setConversation] = useState(1)
  const [collapsed, setCollapsed] = useState(true)
  const [draft, setDraft] = useState(
    "Reply to Carol about exchanging the serum",
  )
  const ready = draft.trim() !== ""
  const send = () => setDraft("")

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Conversation {conversation}
        </span>
        <Button
          variant="outline"
          size="compact"
          onClick={() => {
            setConversation((n) => n + 1)
            setDraft("")
          }}
        >
          New conversation
        </Button>
      </div>
      <div>
        <CollapsibleComposer
          auto={false}
          conversation={String(conversation)}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          expanded={({ collapse }) => (
            <Composer
              label={label}
              placeholder={placeholder}
              shortcut={null}
              value={draft}
              onValueChange={setDraft}
              onSubmit={send}
              onCollapse={collapse}
              end={<SendButton hasDraft={ready} onSend={send} />}
            />
          )}
          compact={({ expand }) => (
            <CompactComposer
              label={label}
              placeholder={placeholder}
              value={draft}
              onValueChange={setDraft}
              onExpand={expand}
              end={<SendButton hasDraft={ready} onSend={send} />}
            />
          )}
        />
        <ComposerFooter
          collapsed={collapsed}
          brands={[{ id: "lumi", name: "Lumi Cosmetics", hue: "mars" }]}
          defaultBrandId="lumi"
          accounts={[
            { id: "ig", platform: "instagram", status: "connected" },
            { id: "fb", platform: "facebook", status: "connected" },
          ]}
        />
      </div>
    </div>
  )
}
