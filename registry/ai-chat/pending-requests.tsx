"use client"

import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

import { Spinner } from "./activity-motion"
import type { AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { ChatCard, ChatCardHeader } from "./chat-card"
import { type DateInput, formatCount } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import { actionsOf, PendingRequest } from "./pending-requests.item"
import {
  type ReplyAction,
  type ReplyCommand,
  type ReplyItem,
  statusOf,
  useStatusEcho,
} from "./pending-requests.status"
import { QuietToggle } from "./request-frame"

type QueueFilter = {
  value: string
  label: string
  /** Sem `match`, o filtro mostra todos. */
  match?: (item: ReplyItem) => boolean
}

type PendingRequestsProps = Omit<
  React.ComponentProps<"section">,
  "ref" | "children" | "title"
> & {
  /** O nome da região para o leitor de tela. */
  label?: string
  /** O cabeçalho, como "32 comentários novos"; sem ele, a fila mostra só os itens. */
  title?: string
  /** O resto do cabeçalho, mais apagado: "5 precisam de atenção". */
  summary?: string
  items: ReplyItem[]
  filters?: QueueFilter[]
  filter?: string
  defaultFilter?: string
  onFilterChange?: (value: string) => void
  /** O item com a resposta aberta para editar. */
  editing?: string | null
  defaultEditing?: string | null
  onEditingChange?: (id: string | null) => void
  onAction?: (action: ReplyAction, item: ReplyItem) => unknown
  onReplyChange?: (id: string, reply: string) => void
  /** Marca (ou desmarca) todas as sugeridas para a fila. */
  onApproveAll?: (checked: boolean) => void
  /** Quantas vão no envio; sem valor, conta os itens na fila. */
  approvedCount?: number
  /** O envio em lote. Uma Promise deixa o botão girando até terminar. */
  onSendApproved?: () => unknown
  agentHue?: AgentHue
  /** A linha sob um item sensível, como "Este agente não sugere resposta para saúde ou dado pessoal". */
  sensitiveHint?: string
  /** A referência do "há 12 min"; sem ela, o relógio anda sozinho. */
  now?: DateInput
}

const SHORTCUTS: Record<string, ReplyCommand> = {
  e: "edit",
  s: "skip",
  enter: "send",
}

const focusTarget = (event: React.KeyboardEvent) => {
  const target = event.target as HTMLElement
  if (event.metaKey || event.ctrlKey || event.altKey) return null
  if (target.matches("input, textarea")) return null
  return target.closest<HTMLElement>("[data-slot=pending-request]")
}

function shortcutFor(item: ReplyItem, key: string) {
  const run = SHORTCUTS[key]
  if (!run || statusOf(item) !== "suggested") return undefined
  return actionsOf(item).some((def) => def.action === run) ? run : undefined
}

/* J e K andam de qualquer ponto do item; E, S e Enter só com o foco no próprio item. */
function queueKey(
  event: React.KeyboardEvent,
  visible: ReplyItem[],
  nodes: Map<string, HTMLElement>,
  act: (run: ReplyCommand, item: ReplyItem) => void,
) {
  const node = focusTarget(event)
  if (!node) return
  const key = event.key.toLowerCase()
  const at = visible.findIndex((item) => nodes.get(item.id) === node)
  if (key === "j" || key === "k") {
    event.preventDefault()
    const next = visible[at + (key === "j" ? 1 : -1)]
    if (next) nodes.get(next.id)?.focus()
    return
  }
  const item = visible[at]
  const run = item && event.target === node ? shortcutFor(item, key) : undefined
  if (!item || !run) return
  event.preventDefault()
  act(run, item)
}

function approvalOf(items: ReplyItem[]) {
  const approvable = items.filter(
    (item) =>
      item.reply !== undefined &&
      (!item.status || item.status === "suggested" || item.status === "queued"),
  )
  return {
    hasApprovable: approvable.length > 0,
    allApproved:
      approvable.length > 0 &&
      approvable.every((item) => item.status === "queued"),
  }
}

type QueueOptions = Pick<
  PendingRequestsProps,
  | "items"
  | "filters"
  | "filter"
  | "defaultFilter"
  | "onFilterChange"
  | "editing"
  | "defaultEditing"
  | "onEditingChange"
  | "onAction"
  | "onReplyChange"
  | "approvedCount"
>

function useQueue(props: QueueOptions) {
  const { items, filters = [] } = props
  const [filter, setFilter] = useControllableState({
    value: props.filter,
    defaultValue: props.defaultFilter ?? filters[0]?.value ?? "",
    onChange: props.onFilterChange,
  })
  const [editing, setEditing] = useControllableState({
    value: props.editing,
    defaultValue: props.defaultEditing ?? null,
    onChange: props.onEditingChange,
  })
  const { announce, region } = useAnnouncer("request-announcer")
  const nodes = React.useRef(new Map<string, HTMLElement>())
  const focus = React.useRef<string | null>(null)
  const touched = React.useRef<string | null>(null)
  const match = filters.find((item) => item.value === filter)?.match
  const visible = match ? items.filter(match) : items
  const queued = items.filter((item) => item.status === "queued").length
  const approved = props.approvedCount ?? queued
  const sendLabel = approved
    ? `Enviar ${formatCount(approved, "aprovada", "aprovadas")}`
    : "Nada aprovado para enviar"
  useStatusEcho({ items, nodes, announce, touched })

  React.useEffect(() => {
    const target = focus.current
    if (!target) return
    focus.current = null
    nodes.current.get(target)?.focus()
  })

  const edit = (id: string, open: boolean) => {
    setEditing(open ? id : null)
    if (!open) focus.current = id
  }
  const save = (item: ReplyItem, reply: string) => {
    props.onReplyChange?.(item.id, reply)
    setEditing(null)
    focus.current = item.id
    announce(`Resposta para ${item.author} salva.`)
  }
  const act = (action: ReplyAction, item: ReplyItem) => {
    touched.current = item.id
    return props.onAction?.(action, item)
  }
  const onKeyDown = (event: React.KeyboardEvent) =>
    queueKey(event, visible, nodes.current, (run, item) => {
      if (run === "edit") edit(item.id, true)
      else act(run, item)
    })
  return {
    filter,
    setFilter,
    editing,
    visible,
    approved,
    sendLabel,
    ...approvalOf(items),
    region,
    register: (id: string, node: HTMLElement | null) => {
      if (node) nodes.current.set(id, node)
      else nodes.current.delete(id)
    },
    edit,
    save,
    act,
    onKeyDown,
  }
}

type FooterProps = {
  sendLabel: string
  approved: number
  allApproved: boolean
  hasApprovable: boolean
  onApproveAll?: (checked: boolean) => void
  onSendApproved: () => unknown
}

function QueueFooter({ onApproveAll, onSendApproved, ...state }: FooterProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3 bg-surface-raised py-2 pr-2 pl-3">
      {onApproveAll && (
        // biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox do ui-sdk é o controle
        <label className="flex items-center gap-2 text-[13px] leading-[18px] text-muted-foreground">
          <Checkbox
            variant="neutral"
            checked={state.allApproved}
            disabled={!state.hasApprovable}
            onCheckedChange={(checked) => onApproveAll(checked === true)}
          />
          Aprovar todas as sugeridas
        </label>
      )}
      <Button
        size="sm"
        className="ml-auto"
        disabled={state.approved === 0}
        focusableWhenDisabled
        pendingAnnouncement="Enviando as respostas"
        onClick={() => onSendApproved()}
      >
        <span data-show="pending">
          <Spinner className="size-3" />
        </span>
        {state.sendLabel}
      </Button>
    </div>
  )
}

type HeaderProps = Pick<
  PendingRequestsProps,
  "title" | "summary" | "filters"
> & {
  filter: string
  onFilterChange: (value: string) => void
}

/* Sem espaço, os filtros descem para uma linha própria e rolam na horizontal. */
function QueueHeader({ title, summary, filters, ...state }: HeaderProps) {
  const choices = filters && filters.length > 1 ? filters : undefined
  if (!title && !choices) return null
  return (
    <ChatCardHeader className="flex-wrap gap-x-3 gap-y-1">
      {title && (
        <p className="min-w-0 truncate font-medium">
          {title}
          {summary && (
            <span className="font-normal text-muted-foreground">
              {" "}
              · {summary}
            </span>
          )}
        </p>
      )}
      {choices && (
        <div className="ml-auto flex max-w-full min-w-0 overflow-x-auto [scrollbar-width:none]">
          <QuietToggle
            label="Filtrar"
            value={state.filter}
            onValueChange={state.onFilterChange}
            options={choices}
          />
        </div>
      )}
    </ChatCardHeader>
  )
}

/* A fila de comentários com resposta sugerida: J e K passam, E edita, S pula, Enter envia. */
function PendingRequests({
  label = "Fila de respostas",
  title,
  summary,
  items,
  filters,
  filter,
  defaultFilter,
  onFilterChange,
  editing,
  defaultEditing,
  onEditingChange,
  onAction,
  onReplyChange,
  onApproveAll,
  approvedCount,
  onSendApproved,
  agentHue = "netuno",
  sensitiveHint,
  now,
  className,
  onKeyDown,
  ...props
}: PendingRequestsProps) {
  const queue = useQueue({
    items,
    filters,
    filter,
    defaultFilter,
    onFilterChange,
    editing,
    defaultEditing,
    onEditingChange,
    onAction,
    onReplyChange,
    approvedCount,
  })
  const view = { now, agentHue, sensitiveHint }
  const handlers = {
    register: queue.register,
    onEdit: queue.edit,
    onAction: queue.act,
    onSave: queue.save,
  }
  return (
    <section
      aria-label={label}
      data-slot="pending-requests"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented) queue.onKeyDown(event)
      }}
      className={cn("min-w-0", className)}
      {...props}
    >
      <ChatCard>
        <QueueHeader
          title={title}
          summary={summary}
          filters={filters}
          filter={queue.filter}
          onFilterChange={queue.setFilter}
        />
        {queue.visible.map((item) => (
          <PendingRequest
            key={item.id}
            item={item}
            editing={queue.editing === item.id}
            view={view}
            handlers={handlers}
          />
        ))}
        {onSendApproved && (
          <QueueFooter
            sendLabel={queue.sendLabel}
            approved={queue.approved}
            allApproved={queue.allApproved}
            hasApprovable={queue.hasApprovable}
            onApproveAll={onApproveAll}
            onSendApproved={onSendApproved}
          />
        )}
      </ChatCard>
      {queue.region}
    </section>
  )
}

export type {
  ReplyAction,
  ReplyCommand,
  ReplyItem,
  ReplyPlatform,
  ReplyStatus,
} from "./pending-requests.status"
export type { PendingRequestsProps, QueueFilter }
export { PendingRequests }
