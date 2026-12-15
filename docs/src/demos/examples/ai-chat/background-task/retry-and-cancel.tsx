import { useEffect, useState } from "react"

import {
  BackgroundTask,
  type BackgroundTaskStatus,
} from "@/components/ui/ai-chat/background-task"
import { Button } from "@/components/ui/button"

type ExportStatus = Extract<
  BackgroundTaskStatus,
  "failed" | "queued" | "running" | "cancelled"
>

function ExportTask({
  status,
  onChange,
}: {
  status: ExportStatus
  onChange: (status: ExportStatus) => void
}) {
  const cancel = () => onChange("cancelled")
  if (status === "queued")
    return (
      <BackgroundTask
        status="queued"
        verb="Na fila:"
        object="relatório de novembro"
        meta="começa depois do vídeo do Sérum C"
        onCancel={cancel}
      />
    )
  if (status === "running")
    return (
      <BackgroundTask
        verb="Exportando"
        object="o relatório de novembro"
        meta="sem previsão"
        progress={{}}
        onCancel={cancel}
      />
    )
  return (
    <BackgroundTask
      status={status}
      verb="Exportar"
      object="o relatório de novembro"
      meta={
        status === "failed" ? "a planilha passou de 10 mil linhas" : undefined
      }
      onRetry={() => onChange("queued")}
    />
  )
}

export default function BackgroundTaskRetryAndCancel() {
  const [status, setStatus] = useState<ExportStatus>("failed")

  useEffect(() => {
    if (status !== "queued") return
    const timer = window.setTimeout(() => setStatus("running"), 2500)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <div className="grid w-full max-w-xl gap-3">
      <ExportTask status={status} onChange={setStatus} />
      <Button
        size="compact"
        variant="outline"
        className="justify-self-start"
        onClick={() => setStatus("failed")}
      >
        Voltar à falha
      </Button>
    </div>
  )
}
