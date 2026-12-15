import { useState } from "react"

import { MentionPill } from "@/components/ui/ai-chat/mention-pill"

export default function MentionPillKinds() {
  const [preview, setPreview] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="agent"
          label="Designer"
          hue="mare"
          href="#designer"
        />
        <MentionPill kind="person" label="Bruno Tavares" href="#bruno" />
        <MentionPill
          kind="conversation"
          label="Briefing de verão"
          href="#briefing-de-verao"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="campaign"
          label="Volta às aulas"
          status="active"
          href="#volta-as-aulas"
        />
        <MentionPill
          kind="campaign"
          label="Leads B2B"
          status="problem"
          href="#leads-b2b"
        />
        <MentionPill kind="campaign" label="Dia das Mães" status="paused" />
      </div>
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="post"
          platform="tiktok"
          label="Tutorial de pele oleosa"
          href="#tutorial"
        />
        <MentionPill
          kind="file"
          label="paleta-verao.png"
          onOpen={() => setPreview("paleta-verao.png")}
        />
        <MentionPill
          kind="file"
          label="roteiro-reels.docx"
          onOpen={() => setPreview("roteiro-reels.docx")}
        />
        <MentionPill
          kind="post"
          label="Sorteio de 1 ano"
          href="#sorteio-de-1-ano"
          removed
        />
      </div>
      <p className="min-h-5 text-xs text-muted-foreground" aria-live="polite">
        {preview && `Prévia aberta: ${preview}`}
      </p>
    </div>
  )
}
