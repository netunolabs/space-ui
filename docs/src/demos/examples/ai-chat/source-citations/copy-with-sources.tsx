import { IconBrandTiktok } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
  textWithSources,
} from "@/components/ui/ai-chat/citations"
import { Textarea } from "@/components/ui/textarea"

const references: CitationSource[] = [
  {
    kind: "social",
    site: "@rotinadepele",
    origin: "TikTok · @rotinadepele",
    title: "Rotina de 3 passos para o verão",
    metric: "840 mil curtidas",
    date: "2026-12-07",
    href: "https://www.tiktok.com/@rotinadepele",
    icon: IconBrandTiktok,
    openLabel: "Abrir no TikTok",
  },
  {
    site: "relatorio.example.com",
    title: "Vídeos curtos: retenção por duração",
    date: "2026-11-20",
    href: "https://relatorio.example.com/videos-curtos",
  },
]

export default function SourceCitationsCopyWithSources() {
  const body = useRef<HTMLDivElement>(null)
  const [pasted, setPasted] = useState("")
  const copyText = () =>
    body.current ? textWithSources(body.current, references) : ""

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Citations sources={references}>
        <AgentMessage
          agentName="Roteirista"
          sources={<CitationList className="m-0" />}
          actions={<AgentMessageActions reveal="always" text={copyText} />}
        >
          <div ref={body}>
            <p>
              Rotinas de pele em 3 passos estão entre os vídeos mais curtidos da
              semana
              <CitationMarker number={1} />. Vídeos de até 30 segundos são
              vistos até o fim duas vezes mais
              <CitationMarker number={2} />.
            </p>
          </div>
        </AgentMessage>
      </Citations>
      <Textarea
        rows={6}
        aria-label="Área para colar"
        placeholder="Copie a resposta e cole aqui"
        value={pasted}
        onValueChange={setPasted}
      />
    </div>
  )
}
