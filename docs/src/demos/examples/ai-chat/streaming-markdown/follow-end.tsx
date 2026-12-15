import { IconRefresh } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { useMergedRef } from "@/components/ui/ai-chat/chat-hooks"
import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { ScrollToBottom } from "@/components/ui/ai-chat/scroll-to-bottom"
import {
  StreamingText,
  useFollowEnd,
} from "@/components/ui/ai-chat/streaming-text"
import { Button } from "@/components/ui/button"

const report = [
  "Relatório de dezembro do Instagram da Lumi, até o dia 14.",
  "O alcance somou 182 mil contas, 23% acima de novembro. Os Reels do Kit Natal responderam por quase metade disso, com destaque para o tutorial de embrulho.",
  "Os salvamentos subiram mais que o alcance: 4,1 mil, contra 2,6 mil no mês passado. Os carrosséis de presente por faixa de preço são o formato mais salvo.",
  "Os comentários pedindo preço e prazo de entrega dobraram. Respondi 318 deles, e 12 dúvidas de troca foram para o atendimento.",
  "Para a segunda quinzena, sugiro repetir o carrossel de presentes até o dia 20 e trocar para conteúdo de ano-novo depois do Natal.",
].join("\n\n")

const asParagraph = (markdown: string) => <p>{markdown}</p>

export default function StreamingMarkdownFollowEnd() {
  const [length, setLength] = useState(report.length)
  const streaming = length < report.length
  const follow = useFollowEnd<HTMLElement>()
  const viewport = useRef<HTMLElement>(null)
  const viewportRef = useMergedRef(viewport, follow.ref)

  useEffect(() => {
    if (!streaming) return
    const timer = window.setInterval(
      () => setLength((current) => Math.min(report.length, current + 5)),
      35,
    )
    return () => window.clearInterval(timer)
  }, [streaming])

  const jumpToEnd = () => {
    follow.scrollToEnd()
    viewport.current?.focus({ preventScroll: true })
  }

  return (
    <div className="grid w-full max-w-md justify-items-start gap-3">
      <div className="relative w-full">
        <section
          ref={viewportRef}
          aria-label="Prévia do relatório de dezembro"
          aria-busy={streaming}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a prévia rola pelo teclado, e o botão devolve o foco a ela
          tabIndex={0}
          className="h-56 overflow-y-auto rounded-xl bg-background p-4 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChatProse>
            <StreamingText
              text={report.slice(0, length)}
              streaming={streaming}
              renderMarkdown={asParagraph}
            />
          </ChatProse>
        </section>
        <ScrollToBottom
          visible={!follow.pinned}
          working={streaming}
          onClick={jumpToEnd}
        />
      </div>
      <Button
        size="compact"
        variant="outline"
        disabled={streaming}
        focusableWhenDisabled
        onClick={() => {
          setLength(0)
          follow.scrollToEnd()
        }}
      >
        <IconRefresh aria-hidden="true" />
        Gerar de novo
      </Button>
    </div>
  )
}
