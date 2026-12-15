import { useState } from "react"

import { PlatformQuery } from "@/components/ui/ai-chat/platform-query"
import { Button } from "@/components/ui/button"

type Attempt = "error" | "running" | "done"

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export default function PlatformQueryRetry() {
  const [attempt, setAttempt] = useState<Attempt>("error")
  const [startedAt, setStartedAt] = useState(() => Date.now())

  const query = async () => {
    setAttempt("running")
    setStartedAt(Date.now())
    await wait(2500)
    setAttempt("done")
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <PlatformQuery
        className="w-full"
        platform="instagram"
        verb={{
          running: "Consultando o alcance no Instagram",
          done: "Consultou o alcance no Instagram",
          failed: "Consultar o alcance no Instagram",
        }}
        object="Reels Rotina da noite"
        status={attempt}
        startedAt={startedAt}
        duration={attempt === "error" ? 30 : 2}
        defaultOpen
        reason={
          attempt === "error" &&
          "O Instagram não respondeu em 30 s. O alcance citado na conversa pode estar desatualizado."
        }
        params={[
          { label: "Conta", value: "@lumicosmeticos" },
          {
            label: "Métricas",
            value: "alcance, salvamentos e compartilhamentos",
          },
        ]}
        result={
          attempt === "done" && (
            <p className="border-t border-border-subtle px-3 py-2.5 text-[13px] leading-5 text-foreground">
              O Reels alcançou 38,4 mil contas, com 2,1 mil salvamentos e 640
              compartilhamentos desde a publicação.
            </p>
          )
        }
      />
      <Button
        size="xs"
        variant="outline"
        pendingAnnouncement="Consultando o Instagram"
        onClick={query}
      >
        {attempt === "error" ? "Tentar de novo" : "Consultar de novo"}
      </Button>
    </div>
  )
}
