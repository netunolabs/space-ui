import { useState } from "react"

import {
  type PostMetric,
  PostPreview,
  type PostStatus,
} from "@/components/ui/ai-chat/post-preview"
import { Button } from "@/components/ui/button"

const now = "2026-12-29T19:40:00-03:00"

const firstMetrics: PostMetric[] = [
  { label: "curtidas", value: 1240 },
  { label: "comentários", value: 86 },
  { label: "salvamentos", value: 312 },
]

export default function PostPreviewApproval() {
  const [status, setStatus] = useState<PostStatus>("pending")
  const [changesAsked, setChangesAsked] = useState(false)
  const published = status === "published"

  return (
    <div className="grid justify-items-start gap-2">
      <PostPreview
        handle="lumicosmeticos"
        media={[
          {
            src: "/scenery/twilight.jpg",
            alt: "Céu vermelho e dourado do entardecer sobre a floresta",
          },
        ]}
        defaultCaption="Que 2027 chegue com a pele leve e o coração mais ainda. Obrigada por este ano com a gente! #reveillon #skincare"
        status={status}
        note={
          published
            ? undefined
            : "Publica agora no Instagram de @lumicosmeticos, para 48,2 mil seguidores."
        }
        now={now}
        publishedAt={published ? "2026-12-29T19:20:00-03:00" : undefined}
        updatedAt={published ? "2026-12-29T19:38:00-03:00" : undefined}
        metrics={published ? firstMetrics : undefined}
        postUrl={
          published ? "https://www.instagram.com/lumicosmeticos/" : undefined
        }
        onApprove={() => setStatus("published")}
        onRequestChanges={published ? undefined : () => setChangesAsked(true)}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {changesAsked && !published && "Você pediu um ajuste ao agente."}
      </p>
      <Button
        variant="quiet"
        size="compact"
        disabled={!published}
        focusableWhenDisabled
        onClick={() => {
          setStatus("pending")
          setChangesAsked(false)
        }}
      >
        Voltar para a aprovação
      </Button>
    </div>
  )
}
