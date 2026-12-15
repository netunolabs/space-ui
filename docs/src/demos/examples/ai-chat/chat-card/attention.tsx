import { IconBrandInstagram } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  ChatCard,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { Button } from "@/components/ui/button"

type Stage = "waiting" | "failed" | "published"

const titles: Record<Stage, string> = {
  waiting: "Aprovação necessária",
  failed: "Não deu para publicar",
  published: "Publicado no Instagram",
}

const actions: Record<Stage, string> = {
  waiting: "Publicar agora",
  failed: "Tentar de novo",
  published: "Publicado",
}

export default function ChatCardAttention() {
  const [stage, setStage] = useState<Stage>("waiting")
  const publish = useRef<HTMLButtonElement>(null)

  const restart = () => {
    setStage("waiting")
    publish.current?.focus()
  }

  return (
    <ChatCard
      variant={stage === "published" ? "default" : "attention"}
      attentionTone={stage === "failed" ? "danger" : "warning"}
      className="w-full max-w-md"
    >
      <ChatCardHeader icon={IconBrandInstagram}>
        <ChatCardTitle>{titles[stage]}</ChatCardTitle>
      </ChatCardHeader>
      <ChatCardBody>
        <p className="font-medium">Reels de presentes do Kit Natal</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Visível para 12,4 mil seguidores da @lumicosmeticos
        </p>
        <div aria-live="polite">
          {stage === "failed" && (
            <p className="mt-3 rounded-lg border border-status-danger/25 bg-status-danger/6 px-2.5 py-1.5 text-[13px] text-status-danger-text">
              O Instagram não respondeu a tempo. Nada foi publicado.
            </p>
          )}
          {stage === "published" && (
            <p className="sr-only">{titles.published}</p>
          )}
        </div>
        <ChatCardFooter variant="inline">
          {stage === "published" && (
            <Button size="sm" variant="ghost" onClick={restart}>
              Recomeçar
            </Button>
          )}
          <Button
            ref={publish}
            size="sm"
            className="ml-auto"
            disabled={stage === "published"}
            focusableWhenDisabled
            onClick={() =>
              setStage(stage === "waiting" ? "failed" : "published")
            }
          >
            {actions[stage]}
          </Button>
        </ChatCardFooter>
      </ChatCardBody>
    </ChatCard>
  )
}
