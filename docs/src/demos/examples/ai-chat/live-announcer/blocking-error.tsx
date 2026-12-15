import { IconAlertCircle, IconSpeakerphone } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ShineIcon, ShineText } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import {
  type AgentStatus,
  type Announcement,
  AnnouncementLog,
  LiveAnnouncer,
} from "@/components/ui/ai-chat/live-announcer"
import { Button } from "@/components/ui/button"

const lostAccess =
  "O acesso ao Meta Ads expirou. Reconecte a conta para eu continuar"

export default function LiveAnnouncerBlockingError() {
  const [status, setStatus] = useState<AgentStatus>("idle")
  const [heard, setHeard] = useState<Announcement[]>([])
  const failTimer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(failTimer.current), [])

  const review = () => {
    setHeard([])
    setStatus("working")
    failTimer.current = window.setTimeout(() => setStatus("error"), 7000)
  }

  return (
    <LiveAnnouncer
      agentName="Mídia paga"
      status={status}
      error={status === "error" ? lostAccess : undefined}
      stillWorkingInterval={3000}
      onAnnounce={(said) => setHeard((all) => [...all, said])}
      className="grid w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border sm:grid-cols-2"
    >
      <div className="grid content-start gap-3 p-4 text-sm leading-[22px]">
        {status === "working" && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <ShineIcon icon={IconSpeakerphone} />
            <ShineText>Revisando as 12 campanhas ativas</ShineText>
          </p>
        )}
        {status === "error" && (
          <p className="flex gap-2.5">
            <IconBox icon={IconAlertCircle} tone="danger" className="mt-0.5" />
            {lostAccess}.
          </p>
        )}
        <Button
          variant="raised"
          size="compact"
          className="justify-self-start"
          disabled={status === "working"}
          focusableWhenDisabled
          onClick={review}
        >
          {status === "error"
            ? "Reconectar e tentar de novo"
            : "Revisar as campanhas"}
        </Button>
      </div>
      <AnnouncementLog
        entries={heard}
        since={heard[0]?.at}
        title="Leitor de tela"
        empty="Peça a revisão e espere uns 7 segundos."
        className="border-t border-border-subtle bg-surface-raised p-4 sm:border-t-0 sm:border-l"
      />
    </LiveAnnouncer>
  )
}
