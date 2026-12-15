import { IconBrandInstagram } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import { ChatCard } from "@/components/ui/ai-chat/chat-card"
import { formatDayTime } from "@/components/ui/ai-chat/chat-format"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"

const sentAt = "2026-12-10T14:32:00-03:00"
const suggestedAt = "2026-12-11T18:00:00-03:00"

const intro =
  "Fiz três opções. A primeira puxa pelo presente, a segunda pelo frete e a terceira pela urgência:"

const options = [
  "Presente que cuida de quem você ama. O Kit Natal Lumi chega pronto para presentear. #presentedenatal",
  "Frete grátis no Kit Natal até 20/12, e o seu presente chega em até 2 dias úteis. #presentedenatal",
  "Os kits com brinde estão acabando. Garanta o seu antes do dia 20. #presentedenatal",
]

const outro =
  "As três têm menos de 150 caracteres. Deixei o carrossel em rascunho com a primeira:"

const reply = [intro, ...options.map((o, i) => `${i + 1}. ${o}`), outro].join(
  "\n",
)

function CarouselDraft() {
  const [scheduled, setScheduled] = useState(false)

  return (
    <ChatCard>
      <div className="flex min-w-0 gap-3 p-3">
        <img
          src="/scenery/zoroaster-peak.jpg"
          alt="Capa do carrossel do Kit Natal"
          width={800}
          height={608}
          className="h-32.5 w-26 shrink-0 rounded-lg object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
            <IconBox icon={IconBrandInstagram} />
            <span className="font-medium">@lumicosmeticos</span>
            <span className="truncate text-muted-foreground">· 3 imagens</span>
            <StatusLabel
              status={scheduled ? "scheduled" : "draft"}
              at={scheduled ? suggestedAt : undefined}
              className="ml-auto"
            />
          </div>
          <p className="line-clamp-3 text-sm leading-[22px]">{options[0]}</p>
          <div className="mt-auto flex items-center gap-1.5">
            <Button
              variant={scheduled ? "quiet" : "raised"}
              size="compact"
              onClick={() => setScheduled((current) => !current)}
            >
              {scheduled ? "Desfazer" : "Agendar"}
            </Button>
            {!scheduled && (
              <span className="truncate text-[13px] text-muted-foreground">
                Sugestão: {formatDayTime(suggestedAt)}
              </span>
            )}
          </div>
        </div>
      </div>
    </ChatCard>
  )
}

export default function AgentMessageDemo() {
  return (
    <AgentMessage
      agentName="Community manager"
      className="w-full max-w-xl"
      actions={
        <AgentMessageActions
          reveal="always"
          text={reply}
          plainText={reply}
          link="https://example.com/c/kit-natal#m-42"
          time={sentAt}
        />
      }
    >
      <p>{intro}</p>
      <ol>
        {options.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ol>
      <p>{outro}</p>
      <CarouselDraft />
    </AgentMessage>
  )
}
