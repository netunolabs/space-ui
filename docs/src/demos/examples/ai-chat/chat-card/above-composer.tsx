import { IconChevronDown } from "@tabler/icons-react"
import { useId, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { Textarea } from "@/components/ui/textarea"

const tasks = [
  { text: "Separar as fotos da vitrine", done: true },
  { text: "Escrever 3 legendas para o carrossel", done: true },
  { text: "Montar o roteiro do Reels", done: false },
  { text: "Agendar os posts da semana", done: false },
]

export default function ChatCardAboveComposer() {
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  const done = tasks.filter((task) => task.done).length

  return (
    <div className="grid w-full max-w-md gap-2">
      <ChatCard variant="raised">
        <ChatCardHeader leading={<AgentAvatar hue="saturno" size={16} />}>
          <ChatCardTitle>Plano da semana</ChatCardTitle>
          <ChatCardMeta>
            {done} de {tasks.length}
          </ChatCardMeta>
          <ChatCardActions>
            <IconAction
              size="xs"
              label={open ? "Ocultar o plano" : "Mostrar o plano"}
              icon={IconChevronDown}
              aria-expanded={open}
              aria-controls={bodyId}
              iconClassName={open ? "rotate-180" : undefined}
              onClick={() => setOpen((current) => !current)}
            />
          </ChatCardActions>
        </ChatCardHeader>
        <ChatCardBody id={bodyId} hidden={!open}>
          <ol className="grid list-decimal gap-1 ps-5 text-[13px]">
            {tasks.map((task) => (
              <li
                key={task.text}
                className={
                  task.done ? "text-muted-foreground line-through" : ""
                }
              >
                {task.text}
                {task.done && <span className="sr-only">, feito</span>}
              </li>
            ))}
          </ol>
        </ChatCardBody>
      </ChatCard>
      <Textarea aria-label="Mensagem" placeholder="Peça algo ao agente" />
    </div>
  )
}
