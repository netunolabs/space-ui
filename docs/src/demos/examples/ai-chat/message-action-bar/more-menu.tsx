import { IconBookmark, IconListDetails } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageActions,
  MessageMenuCopyItem,
  MessageMoreMenu,
} from "@/components/ui/ai-chat/message-actions"
import { MenuItem, MenuItemIcon } from "@/components/ui/menu"
import { toast } from "@/components/ui/toast"

const answeredAt = "2026-12-11T16:48:00-03:00"

const answer =
  "As buscas por kits de presente de skincare subiram 340% na última semana [1], e o pico é sempre na quinta à noite [2]."

const sources = [
  "[1] Google Trends · 8 dez",
  "[2] Relatório de audiência da conta · novembro",
]

export default function MessageActionBarMoreMenu() {
  return (
    <AgentMessage
      agentName="Analista de tendências"
      className="w-full max-w-xl"
      actions={
        <MessageActions reveal="always" time={answeredAt}>
          <CopyAction size="xs" side="bottom" text={answer} />
          <MessageMoreMenu time={answeredAt}>
            <MessageMenuCopyItem
              icon={IconListDetails}
              text={() => [answer, "", ...sources].join("\n")}
              done="Copiado com as fontes"
            >
              Copiar com fontes
            </MessageMenuCopyItem>
            <MenuItem onSelect={() => toast("Salvo nos rascunhos")}>
              <MenuItemIcon>
                <IconBookmark stroke={1.75} />
              </MenuItemIcon>
              Salvar nos rascunhos
            </MenuItem>
          </MessageMoreMenu>
        </MessageActions>
      }
    >
      <p>{answer}</p>
    </AgentMessage>
  )
}
