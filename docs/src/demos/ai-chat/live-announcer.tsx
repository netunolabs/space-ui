import {
  IconArrowRight,
  IconChartBar,
  IconPlayerPlay,
} from "@tabler/icons-react"
import { type RefObject, useEffect, useRef, useState } from "react"

import { ShineIcon, ShineText } from "@/components/ui/ai-chat/activity-motion"
import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { Chip } from "@/components/ui/ai-chat/chip"
import {
  type AgentStatus,
  type Announcement,
  AnnouncementLog,
  LiveAnnouncer,
} from "@/components/ui/ai-chat/live-announcer"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const raise = `${formatCurrency(400, { cents: false })} por dia`

const request = `aumentar o orçamento da campanha Natal 2026 em ${raise}`

const applied = `Apliquei a mudança. A campanha Natal 2026 passa a gastar ${formatCurrency(1200)} por dia e eu sigo de olho no custo por compra.`

const followUps = [
  {
    label: "Ver o desempenho de ontem",
    reply: `Ontem a campanha Natal 2026 teve 38 compras, a ${formatCurrency(21.4)} cada.`,
  },
  {
    label: "Revisar o orçamento no domingo",
    reply:
      "Combinado: no domingo eu reviso o orçamento e te mostro antes de mudar.",
  },
]

type Turn = {
  id: number
  status: AgentStatus
  reply?: string
  suggests?: boolean
}

// Simula o agente: trabalha 1,5 s e pede a aprovação; uma sugestão escolhida vira um turno sem pedido.
function useBudgetTurn() {
  const [turn, setTurn] = useState<Turn>({ id: 0, status: "idle" })
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const later = (ms: number, next: Partial<Turn>) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => setTurn((current) => ({ ...current, ...next })),
      ms,
    )
  }
  const start = (reply?: string) => {
    setTurn((current) => ({ id: current.id + 1, status: "working" }))
    later(1500, reply ? { status: "done", reply } : { status: "waiting" })
  }
  const decide = (approved: boolean) => {
    setTurn((current) => ({ ...current, status: "working" }))
    const reply = approved
      ? applied
      : "Tudo bem, não mexi no orçamento. A campanha segue como está."
    later(900, { status: "done", reply, suggests: approved })
  }
  return { turn, start, decide }
}

type TurnViewProps = {
  turn: Turn
  approve: RefObject<HTMLButtonElement | null>
  answer: RefObject<HTMLParagraphElement | null>
  onDecide: (approved: boolean) => void
  onSuggestion: (reply: string) => void
}

function TurnView({
  turn,
  approve,
  answer,
  onDecide,
  onSuggestion,
}: TurnViewProps) {
  if (turn.status === "working")
    return (
      <p className="flex items-center gap-2 px-1 text-muted-foreground">
        <ShineIcon icon={IconChartBar} />
        <ShineText>Consultando o Meta Ads</ShineText>
      </p>
    )
  if (turn.status === "waiting")
    return (
      <div className="grid gap-1.5 rounded-xl p-3 ring-1 ring-border">
        <StatusLabel status="needs-you" className="justify-self-start" />
        <p>Aumentar o orçamento da campanha Natal 2026 em {raise}</p>
        <div className="flex gap-1.5">
          <Button ref={approve} size="xs" onClick={() => onDecide(true)}>
            Aprovar
          </Button>
          <Button variant="quiet" size="xs" onClick={() => onDecide(false)}>
            Recusar
          </Button>
        </div>
      </div>
    )
  if (turn.status !== "done") return null
  return (
    <>
      <p
        ref={answer}
        tabIndex={-1}
        className="rounded-md px-1 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {turn.reply}
      </p>
      {turn.suggests && (
        <div className="flex flex-wrap gap-1.5">
          {followUps.map(({ label, reply }) => (
            <Chip
              key={label}
              icon={IconArrowRight}
              onClick={() => onSuggestion(reply)}
            >
              {label}
            </Chip>
          ))}
        </div>
      )}
    </>
  )
}

function ShortcutHint({
  keyName,
  children,
}: {
  keyName: string
  children: string
}) {
  return (
    <span className="flex items-center gap-1.5">
      <KbdGroup>
        <Kbd>
          <span aria-hidden="true">⌥</span>
          <span className="sr-only">Option</span>
        </Kbd>
        <Kbd>{keyName}</Kbd>
      </KbdGroup>
      {children}
    </span>
  )
}

export default function LiveAnnouncerDemo() {
  const { turn, start, decide } = useBudgetTurn()
  const [log, setLog] = useState<Announcement[]>([])
  const approve = useRef<HTMLButtonElement>(null)
  const answer = useRef<HTMLParagraphElement>(null)
  const resting = turn.status === "idle" || turn.status === "done"

  return (
    <LiveAnnouncer
      agentName="Mídia paga"
      status={turn.status}
      turnId={turn.id}
      reply={turn.reply}
      suggestions={turn.suggests ? followUps.length : 0}
      request={request}
      onAnnounce={(said) => setLog((all) => [...all, said])}
      onPendingRequest={() => approve.current?.focus()}
      onLatestReply={() => answer.current?.focus()}
      className="@container w-full max-w-2xl overflow-hidden rounded-xl bg-background ring-1 ring-border"
    >
      <div className="grid @xl:grid-cols-2">
        <div className="grid content-start gap-3 p-4 text-sm leading-[22px]">
          <div className="flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent px-2">
            <AgentAvatar hue="mare" />
            <span className="font-medium">Mídia paga</span>
          </div>
          <TurnView
            turn={turn}
            approve={approve}
            answer={answer}
            onDecide={decide}
            onSuggestion={start}
          />
          {resting && (
            <Button
              variant="raised"
              size="compact"
              className="justify-self-start"
              onClick={() => {
                setLog([])
                start()
              }}
            >
              <IconPlayerPlay aria-hidden="true" />
              Pedir mais verba para o Natal
            </Button>
          )}
        </div>
        <AnnouncementLog
          entries={log}
          since={log[0]?.at}
          empty="Nada ainda. Peça mais verba para ouvir o turno."
          className="border-t border-border-subtle bg-surface-raised p-4 @xl:border-t-0 @xl:border-l"
        />
      </div>
      <p className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-border-subtle px-4 py-3 text-[13px] text-muted-foreground">
        <ShortcutHint keyName="A">vai para o pedido pendente</ShortcutHint>
        <ShortcutHint keyName="End">vai para a última resposta</ShortcutHint>
      </p>
    </LiveAnnouncer>
  )
}
