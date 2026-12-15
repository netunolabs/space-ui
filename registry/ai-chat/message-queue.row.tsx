"use client"

import {
  type Icon,
  IconAlertCircle,
  IconCalendarTime,
  IconClock,
  IconDots,
  IconGripVertical,
  IconPaperclip,
  IconPencil,
  IconSend,
  IconTrash,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { Spinner } from "./activity-motion"
import {
  type DateInput,
  formatCount,
  formatRelative,
  formatTime,
} from "./chat-format"
import { useChange } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { QueueOrderHandle, QueueOrderItem } from "./message-queue.reorder"

type QueuedMessage = {
  id: string
  text: string
  /** A prévia da linha com as pílulas de menção; os nomes das ações e o editor seguem com o `text`. */
  preview?: React.ReactNode
  attachments?: number
  status?: "waiting" | "sending" | "failed" | "scheduled"
  scheduledAt?: DateInput
}

type QueueActions = {
  onSendNow?: (message: QueuedMessage) => void
  onReschedule?: (message: QueuedMessage) => void
  onDelete?: (message: QueuedMessage) => void
}

type QueueRowProps = QueueActions & {
  message: QueuedMessage
  agentName?: string
  now?: DateInput
  hintId: string
  editing: boolean
  /** Sem `onEdit` na fila, não há Editar; sem `onReorder`, não há puxador. */
  editable: boolean
  movable: boolean
  /** Toque: as ações ficam atrás de um botão "Ações", sem depender do hover. */
  touch?: boolean
  onEditingChange: (editing: boolean) => void
  onSave: (text: string) => void
}

function Status({
  message,
  agentName,
  now,
}: Pick<QueueRowProps, "message" | "agentName" | "now">) {
  if (message.status === "sending")
    return (
      <>
        <Spinner className="size-3" />
        Enviando…
      </>
    )
  if (message.status === "failed")
    return (
      <>
        <IconAlertCircle aria-hidden="true" stroke={1.75} className="size-3" />
        Não deu para enviar. Tente de novo
      </>
    )
  if (message.status === "scheduled" && message.scheduledAt)
    return (
      <>
        <IconClock aria-hidden="true" stroke={1.75} className="size-3" />
        Agendada para {formatTime(message.scheduledAt)}
        {now !== undefined && ` · ${formatRelative(message.scheduledAt, now)}`}
      </>
    )
  return agentName ? <>Vai quando {agentName} terminar</> : null
}

function Attachments({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-[0.6875rem] font-normal text-faint-foreground">
      <IconPaperclip aria-hidden="true" stroke={1.75} className="size-3" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{formatCount(count, "anexo", "anexos")}</span>
    </span>
  )
}

function QueueEditor({
  text,
  onCancel,
  onSave,
}: {
  text: string
  onCancel: () => void
  onSave: (text: string) => void
}) {
  const [draft, setDraft] = React.useState(text)
  const field = React.useRef<HTMLTextAreaElement>(null)
  React.useEffect(() => {
    const el = field.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])
  const save = () => draft.trim() && onSave(draft.trim())
  return (
    <div className="col-span-full grid gap-1.5 py-1">
      <Textarea
        ref={field}
        aria-label="Editar mensagem da fila"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            onCancel()
          }
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            save()
          }
        }}
        className="min-h-14 resize-none rounded-[0.625rem] border-0 bg-background px-2.5 py-1.5 text-[0.8125rem] leading-5 font-normal shadow-none ring-1 ring-ring ring-inset focus-visible:ring-1 focus-visible:ring-inset md:text-[0.8125rem] dark:bg-background"
      />
      <div className="flex justify-end gap-1.5">
        <Button variant="ghost" size="compact" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          variant="raised"
          size="compact"
          disabled={!draft.trim()}
          onClick={save}
        >
          Salvar
        </Button>
      </div>
    </div>
  )
}

type RowActionsProps = QueueActions & {
  message: QueuedMessage
  onEdit?: () => void
  touch?: boolean
}

type RowAction = {
  action: string
  short: string
  icon: Icon
  run: () => void
  className?: string
}

const actionsBar =
  "absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-0.5 bg-[linear-gradient(to_right,transparent,var(--color-surface-raised)_1rem)] pl-4 transition-opacity duration-120 group-data-moving/row:hidden reduced-motion:transition-none"

function rowActions(
  message: QueuedMessage,
  { onEdit, onSendNow, onReschedule, onDelete }: RowActionsProps,
): RowAction[] {
  const all: (RowAction | false | undefined)[] = [
    onSendNow && {
      action: "send",
      short: "Enviar agora",
      icon: IconSend,
      run: () => onSendNow(message),
    },
    onEdit && {
      action: "edit",
      short: "Editar",
      icon: IconPencil,
      run: onEdit,
    },
    onReschedule && {
      action: "reschedule",
      short: "Mudar horário",
      icon: IconCalendarTime,
      run: () => onReschedule(message),
    },
    onDelete && {
      action: "delete",
      short: "Excluir",
      icon: IconTrash,
      run: () => onDelete(message),
      className: "hover:text-status-danger-text",
    },
  ]
  return all.filter((item): item is RowAction => Boolean(item))
}

/* O nome de cada ação leva a prévia da mensagem, e o tooltip só a ação: na lista de botões do leitor de tela, as linhas se distinguem. */
function RowActions(props: RowActionsProps) {
  const { message, touch } = props
  const [revealed, setRevealed] = React.useState(false)
  const more = React.useRef<HTMLButtonElement>(null)
  const shown = !touch || revealed
  const hide = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !revealed) return
    event.stopPropagation()
    setRevealed(false)
    more.current?.focus()
  }
  return (
    <div
      data-slot="queue-row-actions"
      className={cn(
        actionsBar,
        !touch &&
          "opacity-0 group-focus-within/row:opacity-100 group-data-hovered/row:opacity-100",
      )}
    >
      {shown &&
        rowActions(message, props).map((item) => (
          <IconAction
            key={item.action}
            data-action={item.action}
            label={`${item.short}: ${message.text}`}
            tooltip={item.short}
            icon={item.icon}
            className={item.className}
            onClick={item.run}
            onKeyDown={hide}
          />
        ))}
      {touch && (
        <IconAction
          ref={more}
          data-action="more"
          label={`Ações: ${message.text}`}
          tooltip="Ações"
          icon={IconDots}
          aria-expanded={revealed}
          className="aria-expanded:bg-state-active aria-expanded:text-foreground"
          onClick={() => setRevealed(!revealed)}
          onKeyDown={hide}
        />
      )}
    </div>
  )
}

/* Sair do editor devolve o foco ao Editar da linha, ou ao "Ações" quando ele está escondido no toque. */
function useFocusAfterEdit(editing: boolean) {
  const row = React.useRef<HTMLDivElement>(null)
  useChange(editing, (now) => {
    if (now) return
    row.current
      ?.querySelector<HTMLElement>('[data-action="edit"], [data-action="more"]')
      ?.focus()
  })
  return row
}

/* Enquanto envia, a mensagem já saiu da mão de quem escreveu: sem puxador nem ações. */
function QueueRow({
  message,
  agentName,
  now,
  hintId,
  editing,
  editable,
  movable,
  touch,
  onEditingChange,
  onSave,
  ...actions
}: QueueRowProps) {
  const row = useFocusAfterEdit(editing)
  /* O hover do mouse vira estado da linha, que o teste captura; no toque, quem revela as ações é o botão "Ações". */
  const [hovered, setHovered] = React.useState(false)
  const sending = message.status === "sending"
  const count = message.attachments ?? 0
  return (
    <QueueOrderItem
      ref={row}
      value={message.id}
      data-message-id={message.id}
      data-status={message.status ?? "waiting"}
      data-hovered={hovered || undefined}
      data-touch={touch || undefined}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      className="group/row relative grid min-h-8 grid-cols-[0.875rem_minmax(0,1fr)_auto] items-center gap-x-1.5 border-t border-border-subtle bg-surface-raised py-1 pr-2.5 pl-2 text-[0.8125rem] leading-[1.125rem] font-medium first:border-t-0 data-touch:pr-10 data-moving:before:absolute data-moving:before:inset-x-1.5 data-moving:before:-top-1.5 data-moving:before:h-0.5 data-moving:before:rounded-full data-moving:before:bg-ring data-dragging:z-1 data-dragging:translate-x-(--drag-x) data-dragging:translate-y-(--drag-y) data-moving:z-1 data-moving:mx-1 data-moving:rounded-lg data-moving:border-transparent data-moving:bg-background data-moving:shadow-popover"
    >
      {editing ? (
        <QueueEditor
          text={message.text}
          onCancel={() => onEditingChange(false)}
          onSave={onSave}
        />
      ) : (
        <>
          {sending || !movable ? (
            <span />
          ) : (
            <QueueOrderHandle
              aria-label={`Mover: ${message.text}`}
              aria-describedby={hintId}
              className="grid h-[1.125rem] w-3.5 cursor-grab place-items-center rounded-sm text-faint-foreground opacity-0 outline-ring group-data-hovered/row:opacity-100 group-data-moving/row:opacity-100 group-data-touch/row:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 active:cursor-grabbing"
            >
              <IconBox icon={IconGripVertical} tone="inherit" />
            </QueueOrderHandle>
          )}
          <p className="truncate">{message.preview ?? message.text}</p>
          {count > 0 ? <Attachments count={count} /> : <span />}
          <p
            data-slot="queue-row-status"
            className="col-start-2 col-end-4 flex items-center gap-1 text-[0.6875rem] leading-[0.875rem] font-normal text-faint-foreground empty:hidden group-data-[status=failed]/row:text-status-danger-text"
          >
            <Status message={message} agentName={agentName} now={now} />
          </p>
          {!sending && (
            <RowActions
              message={message}
              touch={touch}
              onEdit={editable ? () => onEditingChange(true) : undefined}
              {...actions}
            />
          )}
        </>
      )}
    </QueueOrderItem>
  )
}

export type { QueueActions, QueuedMessage, QueueRowProps }
export { QueueRow }
