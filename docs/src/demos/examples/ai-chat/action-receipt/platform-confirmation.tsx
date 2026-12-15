import { useCallback, useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"
import { Button } from "@/components/ui/button"

type Publish =
  | { status: "pending" }
  | { status: "done"; at: Date }
  | { status: "failed" }

function PublishReceipt({
  publish,
  onRetry,
}: {
  publish: Publish
  onRetry: () => void
}) {
  if (publish.status === "failed")
    return (
      <ActionReceipt
        status="failed"
        meta="o vídeo passa de 90 s"
        action={{ label: "Cortar e publicar", onClick: onRetry }}
        announce
      >
        Reels não publicado no Instagram
      </ActionReceipt>
    )
  if (publish.status === "done")
    return (
      <ActionReceipt
        link={{
          href: "https://www.instagram.com/reel/kit-natal-2026/",
          label: "Ver Reels",
        }}
        meta="Aprovado por você"
        announce
      >
        {`Reels publicado no Instagram às ${formatTime(publish.at)}`}
      </ActionReceipt>
    )
  return (
    <ActionReceipt
      status="pending"
      meta="esperando o Instagram confirmar"
      announce
    >
      Publicando o Reels Kit Natal no Instagram
    </ActionReceipt>
  )
}

export default function ActionReceiptPlatformConfirmation() {
  const [publish, setPublish] = useState<Publish>({ status: "pending" })
  const timer = useRef(0)

  const waitForPlatform = useCallback((accepted: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setPublish(
        accepted ? { status: "done", at: new Date() } : { status: "failed" },
      )
    }, 2000)
  }, [])

  useEffect(() => {
    waitForPlatform(true)
    return () => window.clearTimeout(timer.current)
  }, [waitForPlatform])

  const send = (accepted: boolean) => {
    setPublish({ status: "pending" })
    waitForPlatform(accepted)
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <PublishReceipt publish={publish} onRetry={() => send(true)} />
      <div className="flex flex-wrap gap-2">
        <Button size="compact" variant="outline" onClick={() => send(true)}>
          Publicar de novo
        </Button>
        <Button size="compact" variant="outline" onClick={() => send(false)}>
          Publicar a versão de 2 min
        </Button>
      </div>
    </div>
  )
}
