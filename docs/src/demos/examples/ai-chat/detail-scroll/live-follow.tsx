import { IconTextSpellcheck } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { DetailBox } from "@/components/ui/ai-chat/detail-box"
import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const reviews = [
  { post: "Reels Rotina da noite", change: "tirou a palavra barato" },
  { post: "Carrossel Kit Natal", change: "encurtou para 140 caracteres" },
  { post: "Story do frete grátis", change: "pôs o prazo de 22 dez" },
  { post: "Post do sérum C", change: "trocou o tom para leve" },
  { post: "Reels de presentes", change: "sem alteração" },
  {
    post: "Carrossel antes e depois",
    change: "tirou uma promessa de resultado",
  },
  { post: "Story da enquete", change: "sem alteração" },
  { post: "Post do protetor", change: "corrigiu FPS 50 para FPS 60" },
  { post: "Reels do kit masculino", change: "pôs a hashtag da marca" },
  { post: "Post do cupom NATAL10", change: "pôs a validade do cupom" },
  { post: "Story da live", change: "trocou 19h por 20h" },
  { post: "Carrossel de depoimentos", change: "pediu autorização de 2 fotos" },
  { post: "Reels do unboxing", change: "sem alteração" },
  { post: "Post do amigo secreto", change: "encurtou o primeiro parágrafo" },
  { post: "Story de contagem regressiva", change: "sem alteração" },
  { post: "Post de Ano-Novo", change: "trocou o emoji do fim" },
]

const FIRST = 4

export default function DetailBoxFollow() {
  const [shown, setShown] = useState(FIRST)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const live = shown < reviews.length

  useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(() => setShown((count) => count + 1), 700)
    return () => window.clearTimeout(timer)
  }, [live, shown])

  const restart = () => {
    setShown(FIRST)
    setStartedAt(Date.now())
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <WorkRow
        className="w-full"
        icon={IconTextSpellcheck}
        verb={{ running: "Revisando", done: "Revisou" }}
        object={`${shown} legendas de dezembro`}
        status={live ? "running" : "done"}
        startedAt={startedAt}
        nested={false}
        defaultOpen
      >
        <DetailBox
          size="summary"
          nested
          follow={live}
          label="Legendas revisadas"
        >
          <WorkRowLines>
            {reviews.slice(0, shown).map((review) => (
              <p key={review.post}>
                <b>{review.post}:</b> {review.change}
              </p>
            ))}
          </WorkRowLines>
        </DetailBox>
      </WorkRow>
      <Button size="compact" variant="outline" onClick={restart}>
        Revisar de novo
      </Button>
    </div>
  )
}
