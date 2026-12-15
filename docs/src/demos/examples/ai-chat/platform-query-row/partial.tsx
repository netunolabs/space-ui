import { useState } from "react"

import {
  PlatformQuery,
  PlatformQueryTable,
} from "@/components/ui/ai-chat/platform-query"

const reviews = [
  {
    id: "r1",
    author: "Renata A.",
    stars: 5,
    text: "Chegou antes do prazo e a embalagem é linda.",
  },
  {
    id: "r2",
    author: "Paulo M.",
    stars: 4,
    text: "Gostei do sérum, mas o frasco podia ser maior.",
  },
  {
    id: "r3",
    author: "Clara V.",
    stars: 5,
    text: "Dei o Kit Natal para minha irmã e ela amou.",
  },
  {
    id: "r4",
    author: "Tiago R.",
    stars: 2,
    text: "O pedido atrasou uma semana e ninguém avisou.",
  },
  {
    id: "r5",
    author: "Helena S.",
    stars: 5,
    text: "Atendimento rápido pelo direct, resolveram a troca.",
  },
  {
    id: "r6",
    author: "Marcos L.",
    stars: 3,
    text: "Bom produto, preço um pouco alto para o tamanho.",
  },
  {
    id: "r7",
    author: "Júlia P.",
    stars: 5,
    text: "Uso o hidratante toda noite, a pele mudou.",
  },
]

const FIRST = 4

export default function PlatformQueryPartial() {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? reviews : reviews.slice(0, FIRST)

  return (
    <PlatformQuery
      className="w-full max-w-xl"
      platform="google"
      verb={{
        running: "Lendo avaliações no Google",
        done: "Leu avaliações no Google",
        failed: "Ler avaliações no Google",
      }}
      object="Loja Pinheiros, dezembro"
      duration={4}
      defaultOpen
      params={[
        { label: "Perfil", value: "Lumi Cosméticos, Loja Pinheiros" },
        { label: "Período", value: "1 a 12 dez" },
        { label: "Ordem", value: "mais recentes" },
      ]}
      result={
        <PlatformQueryTable
          label="Tabela: avaliações de dezembro"
          columns={[
            { key: "author", label: "Cliente" },
            { key: "text", label: "Avaliação", wrap: true },
            { key: "stars", label: "Nota", align: "end" },
          ]}
          rows={shown.map((review) => ({
            id: review.id,
            author: review.author,
            text: review.text,
            stars: `${review.stars} de 5`,
          }))}
        />
      }
      partial={showAll ? undefined : { shown: FIRST, total: reviews.length }}
      onShowAll={showAll ? undefined : () => setShowAll(true)}
      resultLabel="Resultado da leitura no Google"
    />
  )
}
