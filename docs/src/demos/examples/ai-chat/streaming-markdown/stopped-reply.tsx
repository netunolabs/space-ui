import { useEffect, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  type RenderMarkdown,
  StreamingText,
} from "@/components/ui/ai-chat/streaming-text"
import { Button } from "@/components/ui/button"

const reply = `Separei as 3 legendas:

1. **Afetiva:** Natal é cuidar de quem a gente ama.
2. **Direta:** Kit Natal Lumi: 3 produtos, 1 presente pronto.
3. **Divertida:** Amigo secreto resolvido em 1 clique.`

type Status = "streaming" | "stopped" | "done"

type SavedReply = { text: string; status: Status }

const cut = "**Direta:"

const saved: SavedReply = {
  text: reply.slice(0, reply.indexOf(cut) + cut.length),
  status: "stopped",
}

const BOLD = /(\*\*[^*\n]+\*\*)/

// No app, `renderMarkdown` é o react-markdown, que também só deixa em negrito o par fechado.
const renderMarkdown: RenderMarkdown = (markdown) => (
  <div className="whitespace-pre-wrap">
    {markdown
      .split(BOLD)
      .map((part, index) =>
        BOLD.test(part) ? (
          <strong key={index}>{part.slice(2, -2)}</strong>
        ) : (
          part
        ),
      )}
  </div>
)

function useReply() {
  const [length, setLength] = useState(0)
  const [status, setStatus] = useState<Status>("streaming")
  useEffect(() => {
    if (status !== "streaming") return
    if (length >= reply.length) {
      setStatus("done")
      return
    }
    const timer = window.setTimeout(() => setLength((n) => n + 2), 60)
    return () => window.clearTimeout(timer)
  }, [length, status])
  return {
    text: reply.slice(0, length),
    status,
    stop: () => setStatus("stopped"),
    restart: () => {
      setLength(0)
      setStatus("streaming")
    },
  }
}

export default function StreamingMarkdownStoppedReply() {
  const live = useReply()

  return (
    <div className="grid w-full max-w-xl gap-5">
      <div className="grid gap-2">
        <p className="text-xs text-muted-foreground">Agora</p>
        <ChatProse>
          <StreamingText
            text={live.text}
            streaming={live.status === "streaming"}
            stopped={live.status === "stopped"}
            renderMarkdown={renderMarkdown}
          />
        </ChatProse>
        {live.status === "streaming" ? (
          <Button
            variant="raised"
            size="compact"
            className="w-fit"
            onClick={live.stop}
          >
            Parar
          </Button>
        ) : (
          <Button
            variant="raised"
            size="compact"
            className="w-fit"
            onClick={live.restart}
          >
            Gerar de novo
          </Button>
        )}
      </div>
      <div className="grid gap-2">
        <p className="text-xs text-muted-foreground">Reaberta do histórico</p>
        <ChatProse>
          <StreamingText
            text={saved.text}
            stopped={saved.status === "stopped"}
            renderMarkdown={renderMarkdown}
          />
        </ChatProse>
      </div>
    </div>
  )
}
