import { useEffect, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  type RenderMarkdown,
  StreamingText,
} from "@/components/ui/ai-chat/streaming-text"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"

const reply = `Separei as 3 legendas:

1. **Afetiva:** Natal é cuidar de quem a gente ama. O Kit Natal da Lumi chega com hidratante, sérum e espaço para um bilhete seu.
2. **Direta:** Kit Natal Lumi: 3 produtos, 1 presente pronto. Frete grátis até 18 dez.
3. **Divertida:** Amigo secreto resolvido em 1 clique. O Kit Natal já vem embrulhado.

Para as hashtags, sugiro \`#KitNatalLumi\`, \`#PresenteDeNatal\` e \`#SkincareBrasil\`.`

const EMPHASIS = /(\*\*[^*]+\*\*|`[^`]+`)/

function inline(text: string) {
  return text.split(EMPHASIS).map((part, index) => {
    const key = `${index}:${part}`
    if (part.startsWith("**"))
      return <strong key={key}>{part.slice(2, -2)}</strong>
    if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>
    return part
  })
}

const ITEM = /^\d+\.\s+/

/* A cauda que ainda chega pode trazer a lista e o parágrafo seguinte no mesmo bloco. */
function blocksOf(markdown: string) {
  let at = 0
  return markdown.split("\n\n").map((text) => {
    const block = { at, text: text.trim() }
    at += text.length + 2
    return block
  })
}

// No app, `renderMarkdown` é o react-markdown com o GFM; aqui, um leitor mínimo de parágrafo, lista e negrito.
const renderMarkdown: RenderMarkdown = (markdown) =>
  blocksOf(markdown)
    .filter((block) => block.text)
    .map(({ at, text }) => {
      const items = text.split("\n").filter((line) => ITEM.test(line))
      if (items.length === 0)
        return <p key={at}>{inline(text.replaceAll("\n", " "))}</p>
      // A lista só cresce no fim enquanto chega: a posição, e não o número escrito, é a chave.
      return (
        <ol key={at} start={Number.parseInt(items[0], 10)}>
          {items.map((item, index) => (
            <li key={index}>{inline(item.replace(ITEM, ""))}</li>
          ))}
        </ol>
      )
    })

// Simula os pedaços que chegam do modelo; no app, o texto vem do stream da resposta.
function useReplyStream(full: string) {
  const [length, setLength] = useState(0)
  useEffect(() => {
    if (length >= full.length) return
    const timer = window.setTimeout(
      () => setLength((current) => Math.min(full.length, current + 3)),
      45,
    )
    return () => window.clearTimeout(timer)
  }, [length, full])
  return {
    text: full.slice(0, length),
    streaming: length < full.length,
    restart: () => setLength(0),
  }
}

export default function StreamingMarkdownDemo() {
  const stream = useReplyStream(reply)

  return (
    <div className="grid min-h-80 w-full max-w-xl content-start gap-4">
      <UserMessage text="Cria 3 legendas pro Kit Natal" />
      <div>
        <AgentMessage
          agentName="Community manager"
          streaming={stream.streaming}
          actions={
            <AgentMessageActions
              text={reply}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              onRetry={stream.restart}
            />
          }
        >
          <StreamingText
            text={stream.text}
            streaming={stream.streaming}
            renderMarkdown={renderMarkdown}
          />
        </AgentMessage>
        <WorkingIndicator visible={stream.streaming} />
      </div>
    </div>
  )
}
