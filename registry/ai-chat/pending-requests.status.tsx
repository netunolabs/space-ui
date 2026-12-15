"use client"

import {
  type Icon,
  IconCircleCheck,
  IconEyeOff,
  IconHeadset,
  IconPlayerSkipForward,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { type DateInput, formatCount } from "./chat-format"
import { textLink } from "./chat-prose"
import { ChatTime } from "./chat-time"

type ReplyStatus =
  | "suggested"
  | "queued"
  | "sent"
  | "skipped"
  | "hidden"
  | "forwarded"
  | "failed"

type ReplyAction =
  | "send"
  | "skip"
  | "hide"
  | "forward"
  | "undo"
  | "retry"
  | "direct"
  | "discard"

type ReplyCommand = ReplyAction | "edit"

type ReplyPlatform = {
  name: string
  icon: Icon
  /** A ação de levar a conversa para a mensagem privada, como "Mandar no direct"; sem ela, a ação some. */
  directLabel?: string
}

type ReplyItem = {
  id: string
  platform: ReplyPlatform
  /** Quem comentou, com a arroba: "@mari.souza". */
  author: string
  postedAt: DateInput
  /** A intenção que o agente leu: "dúvida de preço", "reclamação". */
  intent: string
  /** `negative` pinta a etiqueta de vermelho. */
  intentTone?: "neutral" | "negative"
  comment: string
  /** A resposta sugerida. Sem ela, o item é sensível e pede alguém da equipe. */
  reply?: string
  status?: ReplyStatus
  sentAt?: DateInput
  /** Onde ver a resposta publicada. */
  href?: string
  /** O complemento do status: quem do atendimento foi avisado, por que falhou. */
  note?: string
  /** Só estas ações aparecem, como numa autonomia que não deixa enviar; sem valor, todas as do status. */
  actions?: ReplyCommand[]
}

const spoken: Record<ReplyStatus, string | undefined> = {
  suggested: undefined,
  queued: "na fila para enviar",
  sent: "respondido",
  skipped: "pulado",
  hidden: "vai ser ocultado",
  forwarded: "encaminhado",
  failed: "falhou ao enviar",
}

const batchSpoken: Record<ReplyStatus, [string, string]> = {
  suggested: [
    "comentário voltou para a fila",
    "comentários voltaram para a fila",
  ],
  queued: ["resposta na fila para enviar", "respostas na fila para enviar"],
  sent: ["resposta enviada", "respostas enviadas"],
  skipped: ["comentário pulado", "comentários pulados"],
  hidden: ["comentário vai ser ocultado", "comentários vão ser ocultados"],
  forwarded: ["comentário encaminhado", "comentários encaminhados"],
  failed: ["resposta não foi enviada", "respostas não foram enviadas"],
}

const statusOf = (item: ReplyItem) => item.status ?? "suggested"

const statusText = (item: ReplyItem) =>
  ({
    queued: "Na fila para enviar",
    skipped: "Pulado, sem resposta",
    hidden: "Vai ser ocultado ao enviar a fila",
    forwarded: item.note
      ? `Encaminhado ao atendimento: ${item.note}`
      : "Encaminhado ao atendimento",
    sent: "Respondido",
    failed: `Não deu para enviar${item.note ? `: ${item.note}` : ""}`,
    suggested: "",
  })[statusOf(item)]

const statusIcon: Partial<Record<ReplyStatus, Icon>> = {
  queued: IconCircleCheck,
  sent: IconCircleCheck,
  skipped: IconPlayerSkipForward,
  hidden: IconEyeOff,
  forwarded: IconHeadset,
}

const itemLabel = (item: ReplyItem) =>
  [
    item.author,
    item.intent,
    item.reply === undefined && "precisa de humano",
    spoken[statusOf(item)],
  ]
    .filter(Boolean)
    .join(", ")

function batchText(changed: ReplyItem[]) {
  const counts = new Map<ReplyStatus, number>()
  for (const item of changed)
    counts.set(statusOf(item), (counts.get(statusOf(item)) ?? 0) + 1)
  const parts = [...counts].map(([status, count]) =>
    formatCount(count, ...batchSpoken[status]),
  )
  return `${parts.join(", ")}.`
}

function echoText(item: ReplyItem) {
  if (statusOf(item) === "suggested")
    return `${item.author} voltou para a fila.`
  const text = statusText(item)
  return `${item.author}: ${text.charAt(0).toLowerCase()}${text.slice(1)}.`
}

type EchoOptions = {
  items: ReplyItem[]
  nodes: React.RefObject<Map<string, HTMLElement>>
  announce: (text: string) => void
  /** O item em que a pessoa agiu por último: só ele pode receber o foco de volta. */
  touched: React.RefObject<string | null>
}

/* Fala o status novo que o app deu; o foco volta ao item só quando a troca veio de uma ação nele. */
function useStatusEcho({ items, nodes, announce, touched }: EchoOptions) {
  const previous = React.useRef(items)
  React.useEffect(() => {
    const before = new Map(previous.current.map((item) => [item.id, item]))
    previous.current = items
    const changed = items.filter((item) => {
      const old = before.get(item.id)
      return old !== undefined && statusOf(old) !== statusOf(item)
    })
    const [one] = changed
    if (!one) return
    announce(changed.length > 1 ? batchText(changed) : echoText(one))
    if (changed.length > 1 || one.id !== touched.current) return
    touched.current = null
    const node = nodes.current.get(one.id)
    const active = document.activeElement
    if (node && (active === document.body || node.contains(active)))
      node.focus()
  })
}

type StatusProps = {
  item: ReplyItem
  onUndo: () => void
}

function StatusLine({ item, onUndo }: StatusProps) {
  const Glyph = statusIcon[statusOf(item)]
  const sent = item.status === "sent"
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground">
      {Glyph && (
        <Glyph
          aria-hidden="true"
          stroke={1.75}
          className={cn(
            "size-3.5 shrink-0",
            sent && "text-status-success-text",
          )}
        />
      )}
      <span>
        {statusText(item)}
        {sent && item.sentAt !== undefined && (
          <>
            {" às "}
            <ChatTime date={item.sentAt} className="text-[13px] text-inherit" />
          </>
        )}
      </span>
      {sent && item.href && (
        <a
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className={cn(textLink, "ml-0.5 text-inherit hover:text-foreground")}
        >
          Ver no {item.platform.name}
          <span className="sr-only"> (abre numa aba nova)</span>
        </a>
      )}
      {!sent && (
        <Button
          size="compact"
          variant="quiet"
          className="-my-0.5 px-1.5 font-normal"
          onClick={onUndo}
        >
          Desfazer
        </Button>
      )}
    </div>
  )
}

export type { ReplyAction, ReplyCommand, ReplyItem, ReplyPlatform, ReplyStatus }
export { itemLabel, StatusLine, statusOf, statusText, useStatusEcho }
