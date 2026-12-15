import { IconRefresh, IconThumbDown, IconThumbUp } from "@tabler/icons-react"
import { useState } from "react"

import { CopyAction, IconAction } from "@/components/ui/ai-chat/icon-action"

const captions = [
  "Presenteie quem você ama com o Kit Natal Lumi: hidratante, sérum e uma nécessaire exclusiva. #presentedenatal",
  "Natal com cuidado de verdade. O Kit Natal Lumi chegou com frete grátis até 20 de dezembro. #presentedenatal",
  "Três favoritos da Lumi numa caixa só: o Kit Natal é o presente que todo mundo usa. #presentedenatal",
]

type Rating = "up" | "down" | null

export default function IconActionDemo() {
  const [version, setVersion] = useState(0)
  const [rating, setRating] = useState<Rating>(null)
  const caption = captions[version]

  return (
    <div className="w-full max-w-md">
      <p className="rounded-xl border border-border bg-background px-3.5 py-3 text-sm">
        {caption}
      </p>
      <div className="mt-1 flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text={caption}
          label="Copiar legenda"
          announcement="Legenda copiada"
        />
        <IconAction
          size="xs"
          label="Gerar outra versão"
          icon={IconRefresh}
          onClick={() => {
            setVersion((current) => (current + 1) % captions.length)
            setRating(null)
          }}
        />
        <IconAction
          size="xs"
          label="Boa legenda"
          icon={IconThumbUp}
          pressed={rating === "up"}
          onPressedChange={(on) => setRating(on ? "up" : null)}
        />
        <IconAction
          size="xs"
          label="Legenda ruim"
          icon={IconThumbDown}
          pressed={rating === "down"}
          onPressedChange={(on) => setRating(on ? "down" : null)}
        />
        <span className="ml-auto text-xs text-faint-foreground tabular-nums">
          Versão {version + 1} de {captions.length}
        </span>
      </div>
    </div>
  )
}
