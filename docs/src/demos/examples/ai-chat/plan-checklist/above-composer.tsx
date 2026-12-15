import { IconListCheck } from "@tabler/icons-react"
import { useId } from "react"

import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type PlanItem,
  PlanItemList,
} from "@/components/ui/ai-chat/plan-checklist"

const today: PlanItem[] = [
  {
    id: "enquete",
    text: "Publicar o story da enquete de presentes",
    status: "done",
  },
  { id: "cupom", text: "Publicar o story do cupom NATAL10", status: "done" },
  {
    id: "tiktok",
    text: "Repostar no TikTok: a conta pediu login de novo",
    status: "failed",
  },
  {
    id: "caixinha",
    text: "Responder as 18 perguntas da caixinha",
    status: "active",
  },
  { id: "resumo", text: "Mandar o resumo do dia", status: "pending" },
]

export default function PlanChecklistAboveComposer() {
  const titleId = useId()
  const done = today.filter((item) => item.status === "done").length

  return (
    <div className="grid w-full max-w-md gap-2">
      <ChatCard variant="raised">
        <ChatCardHeader icon={IconListCheck}>
          <ChatCardTitle id={titleId}>Stories de hoje</ChatCardTitle>
          <ChatCardMeta>
            {done} de {today.length} feitos
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="p-1.5">
          <PlanItemList aria-labelledby={titleId} items={today} />
        </ChatCardBody>
      </ChatCard>
      <Composer
        label="Mensagem para Community manager"
        placeholder="Peça algo ao Community manager"
      />
    </div>
  )
}
