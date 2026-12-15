import { IconShare } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageAction,
  MessageActions,
  MessageMoreMenu,
} from "@/components/ui/ai-chat/message-actions"
import { toast } from "@/components/ui/toast"

const tip =
  "Para o Reels de amanhã, grave na vertical com luz da janela e deixe os 2 primeiros segundos só com o kit fechado."

export default function MessageActionBarTouch() {
  return (
    <AgentMessage
      agentName="Diretor de criação"
      className="w-[360px] max-w-full"
      actions={
        <MessageActions touch time="2026-12-14T07:30:00-03:00">
          <CopyAction size="xs" side="bottom" text={tip} />
          <MessageAction
            label="Enviar para a equipe"
            icon={IconShare}
            onClick={() => toast("Enviado para a equipe")}
          />
          <MessageMoreMenu plainText={tip} />
        </MessageActions>
      }
    >
      <p>{tip}</p>
    </AgentMessage>
  )
}
