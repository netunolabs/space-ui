import { IconChartBar, IconPhoto, IconSparkles } from "@tabler/icons-react"
import { useState } from "react"

import {
  ShineIcon,
  ShineText,
  Skeleton,
  Spinner,
  SweepBar,
} from "@/components/ui/ai-chat/activity-motion"
import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { formatBytes } from "@/components/ui/ai-chat/chat-format"
import { ElapsedTime } from "@/components/ui/ai-chat/chat-time"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { Switch } from "@/components/ui/switch"

const row = "flex min-h-7 items-center gap-2 px-2"

export default function ActivityMotionDemo() {
  const [reduced, setReduced] = useState(false)
  const [queryStartedAt] = useState(() => Date.now() - 4000)
  const [videoStartedAt] = useState(() => Date.now() - 12_000)

  return (
    <div className="grid w-full max-w-md gap-3">
      <div
        data-motion={reduced ? "reduce" : undefined}
        className="grid gap-2.5 rounded-xl bg-background px-2 py-3 text-sm text-muted-foreground ring-1 ring-border"
      >
        <div className={row}>
          <IconBox icon={IconChartBar} />
          <ShineText>Consultando métricas no Meta Ads</ShineText>
          <ElapsedTime
            startedAt={queryStartedAt}
            className="text-faint-foreground"
          />
        </div>
        <div className={row}>
          <IconBox tone="inherit">
            <ShineIcon icon={IconSparkles} />
          </IconBox>
          <ShineText>Pensando</ShineText>
        </div>
        <div className={row}>
          <IconBox>
            <Spinner />
          </IconBox>
          <span>Gerando vídeo de 15 s para os Reels</span>
          <ElapsedTime
            startedAt={videoStartedAt}
            className="text-faint-foreground"
          />
        </div>
        <div className="grid gap-2 px-2">
          <div className="flex min-h-7 items-center gap-2">
            <IconBox icon={IconPhoto} />
            <span>Enviando 3 imagens</span>
            <span className="text-faint-foreground tabular-nums">
              {formatBytes(5_033_165)}
            </span>
          </div>
          <SweepBar label="Enviando 3 imagens" />
        </div>
        <div
          role="img"
          aria-label="Carregando a resposta"
          className="grid gap-2 px-2 pt-1"
        >
          <Skeleton className="w-11/12" />
          <Skeleton className="w-3/4" />
        </div>
        <div className="mx-2 flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-foreground">
          <AgentAvatar hue="mare" />
          <span className="min-w-0 flex-1 truncate font-medium">
            Mídia paga
          </span>
          <StatusDot pulse />
          <span className="sr-only">Trabalhando</span>
        </div>
      </div>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: o Switch do ui-sdk é o controle dentro do label */}
      <label className="flex items-center gap-2 px-1 text-[13px] text-muted-foreground">
        <Switch checked={reduced} onCheckedChange={setReduced} />
        Movimento reduzido
      </label>
    </div>
  )
}
