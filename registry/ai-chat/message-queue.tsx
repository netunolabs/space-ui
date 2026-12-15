"use client"

import { IconChevronDown } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import {
  useChange,
  useControllableState,
  useHydrated,
  useMediaQuery,
} from "./chat-hooks"
import { useNow } from "./chat-time"
import { useScrollEdges } from "./message-queue.edges"
import { QueueOrder } from "./message-queue.reorder"
import {
  type QueueActions,
  type QueuedMessage,
  QueueRow,
} from "./message-queue.row"

type MessageQueueProps = QueueActions & {
  messages: QueuedMessage[]
  /** Quem trabalha agora, com artigo: "Vai quando a Mídia paga terminar". */
  agentName?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  editingId?: string | null
  defaultEditingId?: string | null
  onEditingIdChange?: (id: string | null) => void
  /** A nova ordem, em ids, depois de soltar uma mensagem arrastada. */
  onReorder?: (ids: string[]) => void
  onEdit?: (message: QueuedMessage, text: string) => void
  /** Para onde vai o foco quando a última mensagem sai da fila: o campo do composer. */
  finalFocus?: () => HTMLElement | null | undefined
  /** O relógio das agendadas; sem ele, a fila acompanha a hora a cada 30 s. */
  now?: DateInput
  /** Celular: as ações de cada linha ficam atrás do botão "Ações". Num ponteiro grosso, liga sozinho. */
  touch?: boolean
  className?: string
}

/* A contagem pisca invertida por 1,2 s quando uma mensagem entra na fila; outra que chega recomeça a conta. */
function useArrivalFlash(count: number) {
  const [arrival, setArrival] = React.useState(0)
  useChange(count, (next, previous) => {
    if (next > previous) setArrival((n) => n + 1)
  })
  React.useEffect(() => {
    if (arrival === 0) return
    const timer = window.setTimeout(() => setArrival(0), 1200)
    return () => window.clearTimeout(timer)
  }, [arrival])
  return arrival > 0
}

type Departure = { id: string; order: string[]; action: string }

const DEPARTURE_MS = 3000

const busy = (message?: QueuedMessage) =>
  !message || message.status === "sending"

/* Só devolve o foco que se perdeu com a linha ou que ainda está na fila: quem já foi para o campo fica lá. */
function focusIsFree(section: HTMLElement | null) {
  const active = document.activeElement
  return !active || active === document.body || !!section?.contains(active)
}

function neighbourTarget(
  leaving: Departure,
  byId: Map<string, QueuedMessage>,
  section: HTMLElement | null,
) {
  const at = leaving.order.indexOf(leaving.id)
  const after = leaving.order.slice(at + 1)
  const before = leaving.order.slice(0, at).reverse()
  const next = [...after, ...before].find((id) => !busy(byId.get(id)))
  const row = next
    ? section?.querySelector(`[data-message-id="${CSS.escape(next)}"]`)
    : null
  return (
    row?.querySelector<HTMLElement>(`[data-action="${leaving.action}"]`) ??
    row?.querySelector<HTMLElement>('[data-action="more"]') ??
    row?.querySelector<HTMLElement>("button")
  )
}

/* Excluir ou enviar tira os botões da linha: o foco vai para a mesma ação da vizinha, ou para o cabeçalho. */
function useDepartureFocus(
  messages: QueuedMessage[],
  finalFocus: MessageQueueProps["finalFocus"],
) {
  const section = React.useRef<HTMLElement>(null)
  const header = React.useRef<HTMLButtonElement>(null)
  const pending = React.useRef<Departure | null>(null)
  const expiry = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(expiry.current), [])
  React.useEffect(() => {
    const leaving = pending.current
    if (!leaving) return
    const byId = new Map(messages.map((message) => [message.id, message]))
    if (!busy(byId.get(leaving.id))) return
    pending.current = null
    window.clearTimeout(expiry.current)
    if (!focusIsFree(section.current)) return
    const target =
      messages.length === 0
        ? finalFocus?.()
        : (neighbourTarget(leaving, byId, section.current) ?? header.current)
    target?.focus()
  }, [messages, finalFocus])
  /* Um envio que espera o servidor ou uma exclusão cancelada não deixam a saída armada para sempre. */
  const depart = (message: QueuedMessage, action: string) => {
    pending.current = {
      id: message.id,
      order: messages.map((item) => item.id),
      action,
    }
    window.clearTimeout(expiry.current)
    expiry.current = window.setTimeout(() => {
      pending.current = null
    }, DEPARTURE_MS)
  }
  return { section, header, depart }
}

function CountPill({ count, flash }: { count: number; flash: boolean }) {
  return (
    <span
      data-flash={flash || undefined}
      className="inline-block h-4 min-w-4 overflow-hidden rounded-full bg-surface-recessed px-1 text-center text-[0.6875rem] leading-4 font-normal text-faint-foreground tabular-nums transition-colors duration-300 data-flash:bg-foreground data-flash:text-background reduced-motion:transition-none"
    >
      <span
        key={count}
        className="inline-block transition-transform duration-280 ease-[cubic-bezier(0.16,1,0.3,1)] starting:translate-y-full reduced-motion:transition-none"
      >
        {count}
      </span>
    </span>
  )
}

function QueueHeader({
  count,
  ref,
}: {
  count: number
  ref: React.Ref<HTMLButtonElement>
}) {
  const flash = useArrivalFlash(count)
  return (
    <CollapsibleTrigger
      ref={ref}
      className="group/queue flex min-h-8 w-full items-center gap-1.5 rounded-t-xl pr-1.5 pl-3 text-left text-[0.8125rem] font-medium outline-ring hover:bg-background/80 focus-visible:-outline-offset-2 focus-visible:outline-2"
    >
      Fila
      <CountPill count={count} flash={flash} />
      <span className="sr-only">{count === 1 ? "mensagem" : "mensagens"}</span>
      <span className="ml-auto grid size-6 place-items-center">
        <IconChevronDown
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 rotate-180 text-faint-foreground opacity-0 transition duration-150 group-hover/queue:opacity-100 group-focus-visible/queue:opacity-100 group-aria-expanded/queue:rotate-0 pointer-coarse:opacity-100 reduced-motion:transition-none"
        />
      </span>
    </CollapsibleTrigger>
  )
}

/* As máscaras de 24px só aparecem do lado em que há mensagem escondida. */
function ScrollBox({ children }: { children: React.ReactNode }) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const edges = useScrollEdges(box)
  return (
    <div
      ref={setBox}
      data-fade-top={edges.top || undefined}
      data-fade-bottom={edges.bottom || undefined}
      className={cn(
        "max-h-[clamp(12.5rem,30vh,22.5rem)] overflow-y-auto border-t border-border-subtle",
        fades,
      )}
    >
      {children}
    </div>
  )
}

type Notify = {
  depart: (message: QueuedMessage, action: string) => void
  announce: (text: string) => void
}

function announcedActions(
  { onSendNow, onDelete, onReschedule }: QueueActions,
  { depart, announce }: Notify,
): QueueActions {
  return {
    onReschedule,
    onSendNow:
      onSendNow &&
      ((message) => {
        depart(message, "send")
        announce(`Enviando: ${message.text}`)
        onSendNow(message)
      }),
    onDelete:
      onDelete &&
      ((message) => {
        depart(message, "delete")
        announce("Mensagem excluída da fila")
        onDelete(message)
      }),
  }
}

function MoveHint({ id }: { id: string }) {
  return (
    <p id={id} className="sr-only">
      Espaço pega a mensagem, as setas mudam o lugar, Espaço solta e Esc
      cancela.
    </p>
  )
}

/* No servidor e na hidratação não há relógio: o tempo até a agendada só entra depois de montar. */
function useQueueClock(now?: DateInput) {
  const clock = useNow(30_000, now === undefined)
  const hydrated = useHydrated()
  return now ?? (hydrated ? clock : undefined)
}

const fades =
  "[--fade-b:0px] [--fade-t:0px] data-fade-bottom:[--fade-b:1.5rem] data-fade-top:[--fade-t:1.5rem] [mask-image:linear-gradient(to_bottom,transparent,var(--foreground)_var(--fade-t),var(--foreground)_calc(100%-var(--fade-b)),transparent)]"

function MessageQueue({
  messages,
  agentName,
  open,
  defaultOpen = false,
  onOpenChange,
  editingId,
  defaultEditingId = null,
  onEditingIdChange,
  onReorder,
  onEdit,
  finalFocus,
  now,
  touch,
  className,
  onSendNow,
  onDelete,
  onReschedule,
}: MessageQueueProps) {
  const coarse = useMediaQuery("(pointer: coarse)")
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [editing, setEditing] = useControllableState({
    value: editingId,
    defaultValue: defaultEditingId,
    onChange: onEditingIdChange,
  })
  const clock = useQueueClock(now)
  const hintId = React.useId()
  const { announce, region } = useAnnouncer()
  const { section, header, depart } = useDepartureFocus(messages, finalFocus)
  const byId = new Map(messages.map((message) => [message.id, message]))
  const labels = Object.fromEntries(messages.map((m) => [m.id, m.text]))
  const actions = announcedActions(
    { onSendNow, onDelete, onReschedule },
    { depart, announce },
  )
  return (
    <>
      {region}
      {messages.length > 0 && (
        <section
          ref={section}
          aria-label="Fila de mensagens"
          data-slot="message-queue"
          className={cn(
            "mx-3 -mb-5 rounded-t-xl border border-b-0 border-border bg-surface-raised pb-5",
            className,
          )}
        >
          <Collapsible open={isOpen} onOpenChange={(next) => setOpen(next)}>
            <QueueHeader ref={header} count={messages.length} />
            <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 reduced-motion:transition-none">
              <MoveHint id={hintId} />
              <ScrollBox>
                <QueueOrder
                  value={messages.map((message) => message.id)}
                  onValueChange={(ids) => onReorder?.(ids)}
                  labels={labels}
                >
                  {({ order }) =>
                    order.map((id) => {
                      const message = byId.get(id)
                      if (!message) return null
                      return (
                        <QueueRow
                          key={id}
                          message={message}
                          agentName={agentName}
                          now={clock}
                          hintId={hintId}
                          editing={editing === id}
                          editable={!!onEdit}
                          movable={!!onReorder}
                          touch={touch || coarse}
                          onEditingChange={(next) =>
                            setEditing(next ? id : null)
                          }
                          onSave={(text) => {
                            onEdit?.(message, text)
                            setEditing(null)
                          }}
                          {...actions}
                        />
                      )
                    })
                  }
                </QueueOrder>
              </ScrollBox>
            </CollapsiblePanel>
          </Collapsible>
        </section>
      )}
    </>
  )
}

export type { QueueActions, QueuedMessage } from "./message-queue.row"
export type { MessageQueueProps }
export { MessageQueue }
