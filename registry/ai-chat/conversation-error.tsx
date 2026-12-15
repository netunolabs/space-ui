"use client"

import {
  type Icon,
  IconAlertCircle,
  IconAlertTriangle,
  IconChevronRight,
} from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import {
  Button,
  type ButtonProps,
  buttonVariants,
} from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { type DateInput, formatDuration, toDate } from "./chat-format"
import { useHydrated } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { useCopy } from "./icon-action"
import { IconBox } from "./icon-box"

type ErrorSeverity = "recoverable" | "blocking"

type RetryAttempt = { current: number; total: number }

type ConversationErrorProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** `blocking` é o alerta (o leitor interrompe); `recoverable`, o aviso âmbar que espera a vez. */
  severity?: ErrorSeverity
  /** O que deu errado, em linguagem simples: "O Instagram está limitando pedidos agora". */
  title: React.ReactNode
  /** O que acontece agora e se algo se perdeu: "Nada foi alterado nas campanhas." */
  description?: React.ReactNode
  /** A tentativa automática em curso: vira "2 de 5" depois do título. */
  attempt?: RetryAttempt
  /** A próxima tentativa sozinha: "Vou tentar de novo em 27 s." conta a cada segundo, sem ser lido de novo. */
  retryAt?: DateInput
  /** Relógio injetado (story, teste). */
  now?: DateInput
  /** Chamado uma vez quando a contagem que a linha viu andar chega a zero; montar já vencida não chama. */
  onRetryDue?: () => void
  /** Tentando agora: o ícone gira, o título vira `retryingTitle` e a contagem some. */
  retrying?: boolean
  retryingTitle?: string
  /** A ação, como `<ConversationErrorAction icon={IconRefresh}>Tentar agora</ConversationErrorAction>`; a segunda vem no mesmo fragmento. */
  action?: React.ReactNode
  /** O código técnico para o suporte, em "Detalhes": "meta_api 503 · req 8f2c". */
  details?: string
  /** `false` nas linhas do histórico: montam sem região viva e não são lidas de novo. */
  live?: boolean
  detailsOpen?: boolean
  defaultDetailsOpen?: boolean
  onDetailsOpenChange?: (open: boolean) => void
}

type CountdownProps = {
  retryAt: DateInput
  now?: DateInput
  onDue?: () => void
}

/* `aria-live="off"`: dentro do status, o número que muda a cada segundo não é lido de novo. */
function RetryCountdown({ retryAt, now, onDue }: CountdownProps) {
  const hydrated = useHydrated()
  const live = useNow(1000, now === undefined)
  const left = Math.max(
    0,
    Math.ceil(
      (toDate(retryAt).getTime() - toDate(now ?? live).getTime()) / 1000,
    ),
  )
  const armed = React.useRef(false)
  React.useEffect(() => {
    if (left > 0) armed.current = true
    else if (armed.current) {
      armed.current = false
      onDue?.()
    }
  }, [left, onDue])
  if (now === undefined && !hydrated) return null
  return (
    <span aria-live="off" data-slot="retry-countdown">
      Vou tentar de novo em{" "}
      <span className="tabular-nums">{formatDuration(left)}</span>.
    </span>
  )
}

const copyLabels = {
  idle: "Copiar para o suporte",
  copied: "Copiado",
  failed: "Não deu para copiar",
}

function SupportCode({ code }: { code: string }) {
  const { copy, state, announcer } = useCopy({
    text: code,
    announcement: "Detalhes copiados",
  })
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4">
      <code className="font-mono text-xs tracking-normal break-all text-faint-foreground">
        {code}
      </code>
      <button
        type="button"
        data-copy-state={state}
        onClick={copy}
        className={cn(
          textLink,
          "text-xs text-muted-foreground hover:text-foreground",
        )}
      >
        {copyLabels[state]}
      </button>
      {announcer}
    </div>
  )
}

const actionsRow = "mt-1.5 -ml-2 flex flex-wrap items-center gap-0.5"

type FooterProps = Pick<
  ConversationErrorProps,
  | "action"
  | "details"
  | "detailsOpen"
  | "defaultDetailsOpen"
  | "onDetailsOpenChange"
>

/* Fechado, o código sai do DOM; "Detalhes" fica na mesma linha da ação. */
function ErrorFooter({
  action,
  details,
  detailsOpen,
  defaultDetailsOpen,
  onDetailsOpenChange,
}: FooterProps) {
  if (!details)
    return action ? <div className={actionsRow}>{action}</div> : null
  return (
    <Collapsible
      open={detailsOpen}
      defaultOpen={defaultDetailsOpen}
      onOpenChange={(next) => onDetailsOpenChange?.(next)}
      render={(part) => (
        <div {...part} data-slot="conversation-error-details" />
      )}
    >
      <div className={actionsRow}>
        {action}
        <CollapsibleTrigger
          render={(part) => <button {...part} type="button" />}
          className="group/details inline-flex h-7 items-center gap-0.5 rounded-lg pr-1.5 pl-2 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
        >
          Detalhes
          <IconChevronRight
            aria-hidden="true"
            stroke={1.75}
            className="size-3 transition-[rotate] duration-150 group-data-open/details:rotate-90 reduced-motion:transition-none"
          />
        </CollapsibleTrigger>
      </div>
      <CollapsiblePanel>
        <SupportCode code={details} />
      </CollapsiblePanel>
    </Collapsible>
  )
}

function ErrorIcon({
  blocking,
  retrying,
}: {
  blocking: boolean
  retrying?: boolean
}) {
  if (retrying)
    return (
      <IconBox tone="faint">
        <Spinner />
      </IconBox>
    )
  return (
    <IconBox
      icon={blocking ? IconAlertCircle : IconAlertTriangle}
      tone={blocking ? "danger" : "warning"}
    />
  )
}

/* A região viva cobre só o título e a descrição: abrir "Detalhes" ou copiar não faz o leitor reler a linha. */
function ConversationError({
  severity = "recoverable",
  title,
  description,
  attempt,
  retryAt,
  now,
  onRetryDue,
  retrying = false,
  retryingTitle = "Tentando agora…",
  action,
  details,
  detailsOpen,
  defaultDetailsOpen,
  onDetailsOpenChange,
  live = true,
  className,
  ...props
}: ConversationErrorProps) {
  const blocking = severity === "blocking"
  const countdown = retryAt !== undefined && !retrying
  const role = blocking ? "alert" : "status"
  return (
    <div
      data-slot="conversation-error"
      data-severity={severity}
      data-retrying={retrying || undefined}
      className={cn("flex min-w-0 items-start gap-2 px-2 py-1", className)}
      {...props}
    >
      <span className="flex h-5 w-4 shrink-0 items-center justify-center">
        <ErrorIcon blocking={blocking} retrying={retrying} />
      </span>
      <div className="min-w-0 flex-1">
        <div
          role={live ? role : undefined}
          data-slot="conversation-error-message"
        >
          <p className="text-sm leading-5 text-foreground">
            {retrying ? retryingTitle : title}
            {attempt && !retrying && (
              <span className="tabular-nums">
                {" "}
                {attempt.current} de {attempt.total}
              </span>
            )}
          </p>
          {(description || countdown) && (
            <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
              {description}
              {description && countdown && " "}
              {countdown && (
                <RetryCountdown
                  retryAt={retryAt}
                  now={now}
                  onDue={onRetryDue}
                />
              )}
            </p>
          )}
        </div>
        <ErrorFooter
          action={action}
          details={details}
          detailsOpen={detailsOpen}
          defaultDetailsOpen={defaultDetailsOpen}
          onDetailsOpenChange={onDetailsOpenChange}
        />
      </div>
    </div>
  )
}

const actionLook =
  "h-auto min-h-7 justify-start gap-1.5 rounded-lg px-2 py-1 text-left whitespace-normal text-foreground has-[>svg]:px-2 [&>svg]:text-icon"

type ConversationErrorActionProps = Omit<
  ButtonProps,
  "variant" | "size" | "children"
> & {
  icon?: Icon
  children?: React.ReactNode
}

function ConversationErrorAction({
  icon: Glyph,
  className,
  children,
  ...props
}: ConversationErrorActionProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(actionLook, className)}
      {...props}
    >
      {Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />}
      {children}
    </Button>
  )
}

type ConversationErrorLinkProps = React.ComponentProps<"a"> & { icon?: Icon }

/* Para fora da Netuno, como a página de status da plataforma: abre numa aba nova. */
function ConversationErrorLink({
  icon: Glyph,
  className,
  children,
  ...props
}: ConversationErrorLinkProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        actionLook,
        className,
      )}
      {...props}
    >
      {Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />}
      {children}
      <span className="sr-only"> (abre numa aba nova)</span>
    </a>
  )
}

export type {
  ConversationErrorActionProps,
  ConversationErrorLinkProps,
  ConversationErrorProps,
  ErrorSeverity,
  RetryAttempt,
}
export { ConversationError, ConversationErrorAction, ConversationErrorLink }
