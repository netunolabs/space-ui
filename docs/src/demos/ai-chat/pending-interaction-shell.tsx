import { IconBrandInstagram } from "@tabler/icons-react"
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react"

import { ApprovalPost } from "@/components/ui/ai-chat/action-approval"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import {
  ApprovalRecord,
  type ApprovalRecordStatus,
} from "@/components/ui/ai-chat/request-record"

type RequestId = "publish" | "budget"

interface PendingRequest {
  id: RequestId
  label: string
  summary: string
  title: string
  description: string
  card?: ReactNode
  reject: string
  approve: string
  record: string
}

const requests: PendingRequest[] = [
  {
    id: "publish",
    label: "Aprovação necessária",
    summary: "Publicar no Instagram @lumicosmeticos",
    title: "Publicar no Instagram @lumicosmeticos agora",
    description: "Visível para 12,4 mil seguidores",
    card: (
      <ApprovalPost
        images={[
          {
            src: "/scenery/white-terraces.jpg",
            alt: "Terraços brancos de calcário à beira de um lago",
          },
        ]}
        icon={IconBrandInstagram}
        meta="@lumicosmeticos · Post com 1 imagem"
        caption="Últimos dias para o Kit Natal chegar antes da ceia: pedidos até 20/12 vão com frete expresso. Link na bio. #KitNatalLumi"
      />
    ),
    reject: "Não publicar",
    approve: "Publicar 1 post",
    record: "publicar no Instagram",
  },
  {
    id: "budget",
    label: "Proposta de orçamento",
    summary: "Mover R$ 400/dia para o Remarketing de carrinho",
    title: "Mover R$ 400/dia do Alcance amplo para o Remarketing de carrinho",
    description:
      "Nos últimos 7 dias, o remarketing vendeu com CPA de R$ 18,40, contra R$ 52,10 no alcance amplo.",
    reject: "Recusar",
    approve: "Mover a verba",
    record: "mover a verba ao remarketing",
  },
]

interface PendingBannerProps {
  request: PendingRequest
  open: boolean
  focusRef?: Ref<HTMLElement>
  onOpenChange: (open: boolean) => void
  onDecide: (status: ApprovalRecordStatus) => void
}

function PendingBanner({
  request,
  open,
  focusRef,
  onOpenChange,
  onDecide,
}: PendingBannerProps) {
  return (
    <RequestBanner
      ref={focusRef}
      tabIndex={-1}
      label={request.label}
      summary={request.summary}
      open={open}
      onOpenChange={onOpenChange}
      className="outline-none"
    >
      <RequestTitle>{request.title}</RequestTitle>
      <RequestDescription>{request.description}</RequestDescription>
      {request.card && <RequestCard>{request.card}</RequestCard>}
      <RequestActions
        start={
          <RequestButton look="ghost" onClick={() => onDecide("rejected")}>
            {request.reject}
          </RequestButton>
        }
      >
        <RequestButton look="primary" onClick={() => onDecide("approved")}>
          {request.approve}
        </RequestButton>
      </RequestActions>
    </RequestBanner>
  )
}

export default function PendingInteractionShellDemo() {
  const [decisions, setDecisions] = useState<
    Partial<Record<RequestId, ApprovalRecordStatus>>
  >({})
  const [open, setOpen] = useState<RequestId | null>("publish")
  const [last, setLast] = useState<RequestId>()
  const opened = useRef<HTMLElement>(null)
  const settled = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  // A faixa respondida sai com o foco: ele vai à próxima faixa ou, sem ela, ao registro da decisão.
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    ;(opened.current ?? settled.current)?.focus()
  })

  const decide = (id: RequestId, status: ApprovalRecordStatus) => {
    const next = requests.find(
      (other) => other.id !== id && !decisions[other.id],
    )
    setDecisions((all) => ({ ...all, [id]: status }))
    setOpen(next?.id ?? null)
    setLast(id)
    moveFocus.current = true
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {requests.map(({ id, record }) => {
        const status = decisions[id]
        return (
          status && (
            <div
              key={id}
              ref={id === last ? settled : undefined}
              tabIndex={-1}
              className="outline-none"
            >
              <ApprovalRecord status={status} action={record} />
            </div>
          )
        )
      })}
      {requests
        .filter(({ id }) => !decisions[id])
        .map((request) => (
          <PendingBanner
            key={request.id}
            request={request}
            open={open === request.id}
            focusRef={open === request.id ? opened : undefined}
            onOpenChange={(isOpen) => setOpen(isOpen ? request.id : null)}
            onDecide={(status) => decide(request.id, status)}
          />
        ))}
    </div>
  )
}
