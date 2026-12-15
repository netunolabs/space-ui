import { IconChartLine } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const findings = [
  "Instagram: o alcance subiu 18% na semana, puxado pelos Reels de bastidores.",
  "Os Stories com enquete tiveram o dobro de respostas dos Stories com link.",
  "TikTok: o vídeo do Kit Natal passou de 40 mil views, e 60% vieram do Para Você.",
  "Os comentários pedindo o preço caíram depois que o link entrou na bio.",
  "O melhor horário mudou: as 19h passaram as 12h em salvamentos e compartilhamentos.",
  "Resumo: mais Reels de bastidores e uma enquete por dia até o Natal.",
]

export default function ConversationColumnFollowReplies() {
  const [count, setCount] = useState(3)
  const [pinned, setPinned] = useState(true)
  const working = count < findings.length

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="flex items-center justify-between gap-3">
        <Button
          size="compact"
          variant="outline"
          disabled={!working}
          onClick={() => setCount((shown) => shown + 1)}
        >
          Chegar a próxima parte
        </Button>
        <span className="text-xs text-muted-foreground">
          {pinned ? "Seguindo o fim" : "Solta: você subiu"}
        </span>
      </div>
      <div className="flex h-56 flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          label="Conversa com Relatórios"
          working={working}
          onPinnedChange={setPinned}
        >
          <UserMessage text="Como foi a semana nas redes?" />
          <WorkRow
            icon={IconChartLine}
            verb="Leu"
            object="as métricas de Instagram e TikTok"
          />
          {findings.slice(0, count).map((finding) => (
            <AgentMessage key={finding} agentName="Relatórios">
              <p>{finding}</p>
            </AgentMessage>
          ))}
        </ConversationColumn>
      </div>
    </div>
  )
}
