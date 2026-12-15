import { IconCalendarRepeat, IconPin, IconPinnedOff } from "@tabler/icons-react"
import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageAction,
  MessageActions,
} from "@/components/ui/ai-chat/message-actions"

const digest =
  "Segunda-feira: 4 posts publicados, 126 comentários respondidos e R$ 1.240 investidos em anúncios. Nada precisa de você hoje."

export default function MessageActionBarOwnMessage() {
  const [pinned, setPinned] = useState(false)

  return (
    <article className="group/message w-full max-w-xl">
      <h4 className="mb-1 text-xs font-medium text-muted-foreground">
        Resumo diário · rotina das 8h
      </h4>
      <ChatProse>
        <p>{digest}</p>
      </ChatProse>
      <MessageActions time="2026-12-14T08:00:00-03:00">
        <CopyAction size="xs" side="bottom" text={digest} />
        <MessageAction
          label={pinned ? "Desafixar" : "Fixar no topo"}
          icon={pinned ? IconPinnedOff : IconPin}
          onClick={() => setPinned(!pinned)}
        />
        <MessageAction
          label="Reagendar a rotina"
          icon={IconCalendarRepeat}
          disabledReason="Só quem criou a rotina pode reagendar"
        />
      </MessageActions>
    </article>
  )
}
