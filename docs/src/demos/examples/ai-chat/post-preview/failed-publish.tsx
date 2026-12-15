import { useState } from "react"

import { PostPreview } from "@/components/ui/ai-chat/post-preview"

const now = "2026-12-20T12:05:00-03:00"

export default function PostPreviewFailedPublish() {
  const [published, setPublished] = useState(false)
  const [showError, setShowError] = useState(false)

  return (
    <div className="grid justify-items-start gap-1">
      <PostPreview
        handle="lumicosmeticos"
        network="TikTok"
        formats={["tiktok"]}
        media={[
          {
            src: "/scenery/natural-arch.jpg",
            alt: "Arco de rocha à beira de um mar azul",
          },
        ]}
        defaultCaption="Última chamada: pedidos até hoje chegam antes do Natal. #kitnatal #presentedeultimahora"
        status={published ? "published" : "failed"}
        note={
          published
            ? undefined
            : "O TikTok desconectou a conta. Reconecte para publicar."
        }
        retryLabel="Reconectar e publicar"
        onRetry={() => setPublished(true)}
        onShowDetails={() => setShowError(true)}
        now={now}
        publishedAt={published ? now : undefined}
        postUrl={
          published ? "https://www.tiktok.com/@lumicosmeticos" : undefined
        }
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {showError &&
          !published &&
          "Erro da rede: o acesso da conta expirou em 19/12, às 23:10."}
      </p>
    </div>
  )
}
