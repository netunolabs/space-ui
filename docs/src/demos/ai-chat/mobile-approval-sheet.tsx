import { useEffect, useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  MobileApproval,
  type MobileApprovalAction,
  type MobileApprovalProps,
  type MobileApprovalStatus,
} from "@/components/ui/ai-chat/mobile-approval"

const now = "2026-12-10T14:32:00-03:00"

type PendingApproval = {
  id: string
  request: Pick<
    MobileApprovalProps,
    | "agentName"
    | "agentHue"
    | "requestedAt"
    | "summary"
    | "details"
    | "biometricHint"
  >
  outcomes: Partial<Record<MobileApprovalStatus, string>>
}

const pending: PendingApproval[] = [
  {
    id: "orcamento",
    request: {
      agentName: "Mídia paga",
      agentHue: "mare",
      requestedAt: now,
      summary:
        "Mídia paga quer aumentar o orçamento da campanha Natal 2026 de R$ 1.200 para R$ 1.600 por dia até 24/12.",
      details: [
        { label: "Hoje", value: "R$ 1.200/dia" },
        { label: "Proposto", value: "R$ 1.600/dia" },
        { label: "Até", value: "qui, 24 dez" },
        { label: "No período", value: "+R$ 5.600" },
      ],
      biometricHint: "Acima de R$ 1.000 por dia, a aprovação pede sua digital.",
    },
    outcomes: {
      approved: "O orçamento do Natal 2026 passa a R$ 1.600/dia em até 15 min.",
      rejected: "A Mídia paga mantém R$ 1.200/dia e fica sabendo na conversa.",
    },
  },
  {
    id: "carrossel",
    request: {
      agentName: "Community manager",
      agentHue: "netuno",
      requestedAt: "2026-12-10T14:20:00-03:00",
      summary:
        "Community manager quer publicar o carrossel do Kit Natal no Instagram @lumicosmeticos hoje às 18:00.",
      details: [
        { label: "Conta", value: "@lumicosmeticos" },
        { label: "Formato", value: "Carrossel, 3 imagens" },
        { label: "Quando", value: "qui, 10 dez, 18:00" },
      ],
    },
    outcomes: {
      approved: "O carrossel do Kit Natal entra no Instagram às 18:00.",
      rejected: "Nada vai ao ar. O Community manager fica sabendo na conversa.",
    },
  },
]

export default function MobileApprovalSheetDemo() {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [statuses, setStatuses] = useState<
    Record<string, MobileApprovalStatus>
  >({})
  const timers = useRef(new Map<string, number>())
  useEffect(() => {
    const all = timers.current
    return () => {
      for (const timer of all.values()) window.clearTimeout(timer)
    }
  }, [])
  const current = pending[index]
  const status = statuses[current.id] ?? "pending"
  const waiting = pending.filter(
    (item) =>
      item === current || (statuses[item.id] ?? "pending") === "pending",
  )
  const position = waiting.indexOf(current) + 1

  // Um timer por pedido: a pessoa pode passar ao próximo antes de o anterior responder.
  const settle = (next: MobileApprovalStatus) => {
    const { id } = current
    if (timers.current.has(id)) return undefined
    return new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        timers.current.delete(id)
        setStatuses((all) => ({ ...all, [id]: next }))
        resolve()
      }, 700)
      timers.current.set(id, timer)
    })
  }

  const onAction = (action: MobileApprovalAction) => {
    if (action === "approve") return settle("approved")
    if (action === "reject") return settle("rejected")
    if (action === "undo")
      setStatuses((all) => ({ ...all, [current.id]: "pending" }))
    if (action === "next")
      setIndex(pending.indexOf(waiting[position % waiting.length]))
    if (action === "previous") setIndex(pending.indexOf(waiting[position - 2]))
    if (action === "open-conversation" || action === "explain") setOpen(false)
    return undefined
  }

  return (
    <div className="w-full max-w-[360px] rounded-[28px] bg-surface-recessed p-3 ring-1 ring-border">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid w-full gap-1 rounded-2xl bg-background p-3 text-left text-sm shadow-popover outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <AgentAvatar hue="mare" size={16} />
          Netuno · Mídia paga
          <span className="ml-auto">agora</span>
        </span>
        <span className="font-medium text-foreground">
          Aprovação necessária
        </span>
        <span className="line-clamp-2 text-foreground">
          {pending[0].request.summary}
        </span>
      </button>
      <MobileApproval
        {...current.request}
        open={open}
        onOpenChange={setOpen}
        now={now}
        status={status}
        outcome={current.outcomes[status]}
        position={position}
        total={waiting.length}
        onAction={onAction}
        className="mx-auto max-w-md"
      />
    </div>
  )
}
