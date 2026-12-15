"use client"

import {
  IconAlertCircle,
  IconClock,
  IconCornerDownRight,
  IconPencil,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { ShineText } from "./activity-motion"
import { AnnouncerContext, useAnnouncer } from "./announcer"
import {
  useChange,
  useDelayed,
  useMergedRef,
  useRetryFocus,
} from "./chat-hooks"
import { textLink } from "./chat-prose"
import { CopyAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { LongMessage } from "./long-message"
import { copyCleanText } from "./mention-pill"
import {
  MessageAction,
  MessageActions,
  type MessageActionsProps,
  MessageMoreMenu,
  type MessageMoreMenuProps,
} from "./message-actions"

type WorkStatus = "sent" | "joining" | "rejected"

type Delivery = "sent" | "sending" | "failed" | "queued"

const smallIcon = "size-3 [&>svg]:size-3"

const workLabels: Record<WorkStatus, string> = {
  sent: "Enviada durante o trabalho",
  joining: "Entrando no trabalho…",
  rejected: "Não entrou no trabalho",
}

/* A linha é a própria região: a troca de "Entrando no trabalho…" para "Não entrou" é anunciada. */
function WorkLabel({ status }: { status: WorkStatus }) {
  return (
    <span
      data-slot="user-message-work"
      data-clipboard-ignore=""
      data-status={status}
      aria-live="polite"
      className={cn(
        "mb-1 inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground",
        status === "rejected" && "text-status-danger-text",
      )}
    >
      <IconBox
        icon={IconCornerDownRight}
        tone={status === "joining" ? "faint" : "inherit"}
        className={smallIcon}
      />
      <ShineText active={status === "joining"}>{workLabels[status]}</ShineText>
    </span>
  )
}

function DeliveryNote({
  delivery,
  onRetrySend,
  retryRef,
}: {
  delivery: Delivery
  onRetrySend?: () => void
  retryRef: React.Ref<HTMLButtonElement>
}) {
  if (delivery === "failed")
    return (
      <p className="mt-1 flex items-center gap-1 text-xs text-status-danger-text">
        <IconBox icon={IconAlertCircle} tone="inherit" className={smallIcon} />
        Não enviada ·
        <button
          ref={retryRef}
          type="button"
          onClick={onRetrySend}
          className={cn(
            textLink,
            "font-medium text-current decoration-current/35",
          )}
        >
          Tentar de novo
        </button>
      </p>
    )
  if (delivery === "queued")
    return (
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
        <IconBox icon={IconClock} tone="inherit" className={smallIcon} />
        Na fila · sai quando a conexão voltar
      </p>
    )
  return null
}

/* Ao fechar o editor, o foco volta ao "Editar" se ficou sem lugar (o editor saiu do DOM). */
function useFocusAfterEdit(row: HTMLElement | null, editing: boolean) {
  useChange(editing, (open) => {
    const active = document.activeElement
    const lost = !active || active === document.body || row?.contains(active)
    if (!open && lost)
      row?.querySelector<HTMLElement>("[data-action=edit]")?.focus()
  })
}

function focusableUntilBlur(element: HTMLElement | null) {
  if (element && !element.hasAttribute("tabindex")) {
    element.tabIndex = -1
    const restore = () => element.removeAttribute("tabindex")
    element.addEventListener("blur", restore, { once: true })
  }
  return element
}

/* O "Tentar de novo" sai ao reenviar: o foco fica na mensagem e volta ao botão se falhar de novo. */
function useFocusAfterRetry(
  row: HTMLElement | null,
  delivery: Delivery,
  onRetrySend?: () => void,
) {
  const retryRef = React.useRef<HTMLButtonElement>(null)
  const arm = useRetryFocus(delivery, {
    container: { current: row },
    target: (now) =>
      now === "failed" ? retryRef.current : focusableUntilBlur(row),
    settled: (now) => now !== "sending",
  })
  const onRetry =
    onRetrySend &&
    (() => {
      arm()
      onRetrySend()
    })
  return { retryRef, onRetry }
}

/* O envio otimista só esmaece se passar de 1 s: o rápido não pisca. */
const SLOW_SEND_MS = 1000

const bubble =
  "rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] font-normal whitespace-pre-wrap text-foreground [overflow-wrap:anywhere] transition-opacity duration-150 reduced-motion:transition-none"

type UserMessageProps = Omit<React.ComponentProps<"article">, "children"> & {
  /** O texto como foi enviado. */
  text?: string
  /** O conteúdo rico do balão, como as pílulas de menção. Sem ele, o balão mostra o `text`. */
  children?: React.ReactNode
  attachments?: React.ReactNode
  /** Mandada com o agente trabalhando: a linha acima do balão diz se entrou no trabalho. */
  workStatus?: WorkStatus
  delivery?: Delivery
  onRetrySend?: () => void
  /** A barra de ações, como `<UserMessageActions />`. Só aparece depois de enviada; antes, o espaço dela fica reservado. */
  actions?: React.ReactNode
  /** O seletor de versões de uma mensagem editada, acima do balão. */
  versions?: React.ReactNode
  /** Troca o balão e a barra pelo `editor` (o `<MessageEditor />`). */
  editing?: boolean
  editor?: React.ReactNode
  /** O nível do título "Você disse" na hierarquia da página do app; padrão 4. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

function UserMessage({
  text,
  children,
  attachments,
  headingLevel = 4,
  workStatus,
  delivery = "sent",
  onRetrySend,
  actions,
  versions,
  editing = false,
  editor,
  className,
  ref,
  onCopy,
  ...props
}: UserMessageProps) {
  const [row, setRow] = React.useState<HTMLElement | null>(null)
  const rowRef = useMergedRef(setRow, ref)
  const slow = useDelayed(delivery === "sending", SLOW_SEND_MS)
  /* O editor sai do DOM ao reenviar: ele anuncia o sucesso pela região da mensagem, que fica. */
  const { announce, region } = useAnnouncer("user-message-announcer")
  useFocusAfterEdit(row, editing)
  const retry = useFocusAfterRetry(row, delivery, onRetrySend)
  const content = children ?? text
  const faded = slow || delivery === "queued"
  const Heading = `h${headingLevel}` as const
  return (
    <article
      ref={rowRef}
      data-slot="user-message"
      data-delivery={delivery}
      className={cn("@container flex w-full flex-col outline-none", className)}
      onCopy={(event) => {
        copyCleanText(event)
        onCopy?.(event)
      }}
      {...props}
    >
      <Heading className="sr-only">Você disse</Heading>
      {editing ? (
        <AnnouncerContext value={announce}>{editor}</AnnouncerContext>
      ) : (
        <div className="group/message ml-auto flex w-fit max-w-[75%] min-w-0 flex-col items-end @max-[30rem]:max-w-full">
          {versions && (
            <div
              data-clipboard-ignore=""
              className="mb-1 flex *:data-[slot=version-switcher]:mr-0"
            >
              {versions}
            </div>
          )}
          {workStatus && <WorkLabel status={workStatus} />}
          <LongMessage
            side="end"
            bodyClassName={cn(bubble, faded && "opacity-60")}
          >
            {content || (
              <span className="text-muted-foreground">Enviou anexos</span>
            )}
          </LongMessage>
          {attachments && (
            <div className="mt-2 flex flex-wrap justify-end gap-2 *:data-[slot=message-attachments]:mt-0">
              {attachments}
            </div>
          )}
          <div aria-live="polite" data-clipboard-ignore="">
            {slow && <span className="sr-only">Enviando</span>}
            <DeliveryNote
              delivery={delivery}
              onRetrySend={retry.onRetry}
              retryRef={retry.retryRef}
            />
          </div>
          {delivery === "sent"
            ? actions
            : actions && <div aria-hidden="true" className="mt-1 h-6" />}
        </div>
      )}
      {region}
    </article>
  )
}

type UserMessageActionsProps = Omit<MessageActionsProps, "side" | "children"> &
  Pick<MessageMoreMenuProps, "link" | "onQuote" | "plainText"> & {
    /** O que o "Copiar" leva. */
    text: string | (() => string)
    onEdit?: () => void
    /** Bloqueia o "Editar" com o motivo: "Depois desta mensagem o agente publicou um post". */
    editDisabledReason?: string
  }

/* A ordem da pessoa: hora, copiar, editar e mais, encostados à direita. */
function UserMessageActions({
  text,
  onEdit,
  editDisabledReason,
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  ...props
}: UserMessageActionsProps) {
  return (
    <MessageActions
      side="end"
      time={time}
      now={now}
      timeZone={timeZone}
      {...props}
    >
      <CopyAction size="xs" side="bottom" text={text} />
      {(onEdit || editDisabledReason !== undefined) && (
        <MessageAction
          label="Editar"
          icon={IconPencil}
          data-action="edit"
          disabledReason={editDisabledReason}
          onClick={onEdit}
        />
      )}
      <MessageMoreMenu
        side="end"
        link={link}
        onQuote={onQuote}
        plainText={plainText}
        time={time}
        now={now}
        timeZone={timeZone}
      />
    </MessageActions>
  )
}

export type { Delivery, UserMessageActionsProps, UserMessageProps, WorkStatus }
export { UserMessage, UserMessageActions }
